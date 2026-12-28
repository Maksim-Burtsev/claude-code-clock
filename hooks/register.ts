import type { Register } from 'claude-code'

const MINUTE = 60_000

const show = (now: Date, hourCycle: 'h12' | 'h23', timeZone?: string) => {
  const options = { timeStyle: 'short', hourCycle } as const
  try {
    return now.toLocaleTimeString('en-US', { ...options, timeZone })
  } catch {
    // An unknown time zone: use the computer's, as Claude Code does.
    return now.toLocaleTimeString('en-US', options)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // Redraws on the minute, and every 5 s in case the computer slept through it.
    // `claude -p` ticks for nothing: at this point it can't be told from the desktop app.
    const tick = async () => {
      $.ui.invalidate('ui.render')
      const now = await $.clock.now()
      $.clock.after(Math.min(5_000, MINUTE - (now % MINUTE)), tick)
    }
    await tick()
    return next(e)
  })

  // SessionMode is the label at the right end of the permission mode line.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    // `/config timeFormat=12-hour` turns 21:44 into 9:44 PM. The settings are Claude Code's
    // own, for all the times it shows, so the clock matches its "done 9:44 PM".
    const { timeFormat, timeZone } = await $.settings.read()
    const now = new Date(await $.clock.now())

    const time =
      timeFormat === '24-hour-utc'
        ? `${show(now, 'h23', 'UTC')}Z`
        : show(now, timeFormat === '12-hour' ? 'h12' : 'h23', timeZone as string | undefined)

    return next({ ...e, props: { ...e.props, modes: [...e.props.modes, time] } })
  })
}
