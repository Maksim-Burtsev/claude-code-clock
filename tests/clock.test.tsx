import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

const at = (hours: number, minutes: number, seconds = 0) =>
  new Date(2027, 0, 2, hours, minutes, seconds).getTime()

const START = { cwd: '/', surface: 'terminal', isInteractive: true } as const

const footer = (...modes: string[]) =>
  ({ plugin: 'clock', surface: 'terminal', component: 'SessionMode', props: { modes } }) as const

// Stands in for Claude Code: its settings, and a footer that joins the labels.
// Returns what the footer has drawn so far.
const engine = (on: On, settings = {}) => {
  const drawn: string[] = []
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('settings.read', () => ({ value: settings }))
  on('ui.render', { component: 'SessionMode' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    drawn.push(e.props.modes.join(' & '))
    return <Text>{drawn.at(-1)}</Text>
  })
  return drawn
}

test('turns over on the minute', async ($, on) => {
  engine(on)
  const clock = mock.clock(on, { now: at(21, 44, 58) })
  await $.session.start(START)
  const ui = await $.ui.mount(footer())

  expect((await ui.find({ type: 'Text' }))?.text).toBe('21:44')
  await clock.advance(1_999)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('21:44')
  await clock.advance(1)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('21:45')
  await clock.advance(60_000)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('21:46')
})

test('redraws every 5 seconds, so it is right soon after the computer sleeps', async ($, on) => {
  const drawn = engine(on)
  const clock = mock.clock(on, { now: at(21, 44) })
  await $.session.start(START)
  await $.ui.mount(footer())

  const before = drawn.length
  await clock.advance(20_000)
  expect(drawn.length - before).toBe(4)
})

test('keeps the labels that are already there', async ($, on) => {
  engine(on)
  mock.clock(on, { now: at(9, 5) })
  const ui = await $.ui.mount(footer('focus'))
  expect((await ui.find({ type: 'Text' }))?.text).toBe('focus & 09:05')
})

const midnight = Date.UTC(2027, 0, 2, 0, 5)
const local = new Date(midnight).toTimeString().slice(0, 5)
for (const [settings, text] of [
  [{}, local],
  [{ timeZone: 'Nowhere/Unknown' }, local],
  [{ timeZone: 'UTC' }, '00:05'],
  [{ timeZone: 'UTC', timeFormat: 'auto' }, '00:05'],
  [{ timeZone: 'UTC', timeFormat: '%I:%M %p' }, '00:05'],
  [{ timeZone: 'UTC', timeFormat: '24-hour' }, '00:05'],
  [{ timeZone: 'UTC', timeFormat: '12-hour' }, '12:05 AM'],
  [{ timeZone: 'Asia/Tokyo', timeFormat: '12-hour' }, '9:05 AM'],
  [{ timeZone: 'Etc/GMT-12', timeFormat: '12-hour' }, '12:05 PM'],
  [{ timeZone: 'America/New_York', timeFormat: '12-hour' }, '7:05 PM'],
  [{ timeZone: 'Asia/Tokyo', timeFormat: '24-hour' }, '09:05'],
  [{ timeZone: 'Asia/Tokyo', timeFormat: '24-hour-utc' }, '00:05Z'],
] as const) {
  test(`follows ${JSON.stringify(settings)}`, async ($, on) => {
    engine(on, settings)
    mock.clock(on, { now: midnight })
    const ui = await $.ui.mount(footer())
    expect((await ui.find({ type: 'Text' }))?.text).toBe(text)
  })
}
