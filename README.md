<h1 align="center">claude-code-clock</h1>

<p align="center">The time, in the corner of Claude Code. <a href="#24-hour-or-ampm">24-hour or AM/PM</a>.</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/clock-dark.png">
    <img src="assets/clock-light.png" width="880" alt="The bottom of a Claude Code session: “auto mode on” at the left, the time at the right end of the same line">
  </picture>
</p>

A fullscreen terminal hides the menu bar, and the clock goes with it. This plugin puts the time at the right end of the permission mode line, so it takes no extra row.

## Install

In a Claude Code session:

```text
/plugin install clock --marketplace Maksim-Burtsev/claude-code-clock
```

Press `y` to add the marketplace, then pick a scope. The clock shows up right away, no restart needed. In other open sessions, run `/reload-plugins`.

## 24-hour or AM/PM

The clock starts out 24-hour. To switch to AM/PM, type:

```text
/config timeFormat=12-hour
```

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/clock-12h-dark.png">
    <img src="assets/clock-12h-light.png" width="880" alt="The same corner with the time as 12:11 AM, and “done 12:03 AM” after the reply">
  </picture>
</p>

`/config timeFormat=24-hour` switches back. It's Claude Code's own setting, so the `done 12:03 AM` after a reply changes too. Every open session follows within five seconds.

You can also ask Claude to switch it: the key is `timeFormat` in `~/.claude/settings.json`.

| You see | You set |
| :-- | :-- |
| `17:44Z` | `/config timeFormat=24-hour-utc` |
| the time in another zone | [`timeZone`](https://code.claude.com/docs/en/settings-reference#timezone) in `settings.json`, handy over SSH |

A custom strftime pattern in `timeFormat` doesn't apply to the clock: it stays 24-hour.

## Good to know

- The clock turns over on the minute, whether Claude is working or idle. After the computer sleeps, it catches up within five seconds.
- It uses no network, files or model calls. The whole plugin is [about 40 lines of TypeScript](hooks/register.ts).
- Requires Claude Code 2.1.287 or later. Tested in the terminal, not in the desktop app.
- In a terminal narrower than about 75 columns, Claude Code may move the time to a row of its own.

## Develop

The clock is a [mod](https://code.claude.com/docs/en/plugins/mods/overview), a plugin that draws in Claude Code's interface.

```sh
claude --plugin-dir .             # run it from this folder; edits reload
claude plugin validate --strict .
claude plugin test .
```

## License

[MIT](LICENSE)
