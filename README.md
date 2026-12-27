# busy-clawd

A small Clawd who stands on Claude Code's message box and acts out what Claude is doing, in the desktop app and in the terminal. Nothing else about Claude Code changes.

![Clawd thinks, edits code, writes a reply, works beside three helpers, sends one a paper plane and celebrates](docs/response.gif)

<sub>His real size next to the message box. The pictures further down are enlarged.</sub>

> Fan-made. Not made, endorsed or supported by Anthropic. Clawd and the Claude logo belong to Anthropic.

## Install

**In the desktop app:** click **+** next to the message box, then **Plugins**, then **Add marketplace**. Enter `samyin999/busy-clawd`, then choose **Add plugin**.

**From a command line:**

```
claude plugin install busy-clawd --marketplace samyin999/busy-clawd
```

**To update him**, run these two, then restart Claude:

```
claude plugin marketplace update busy-clawd
claude plugin update busy-clawd
```

**To remove him:** `claude plugin uninstall busy-clawd`

## What he does

<table>
<tr>
<td align="center" width="33%"><img src="docs/command.gif" alt="Clawd hops from key to key on a giant keyboard in front of a terminal"><br><b>Works when Claude does</b><br>Commands, edits, reading, the web and replies each have their own screen</td>
<td align="center" width="33%"><img src="docs/agents.gif" alt="Three mini Clawds with laptops pop up, work, hop and leave"><br><b>Has a mini for each subagent</b><br>Up to five, or as few as you like</td>
<td align="center" width="33%"><img src="docs/plane.gif" alt="A paper plane glides over two minis to the third, which reads it"><br><b>Passes messages on</b><br>Paper planes to subagents, letters to other sessions</td>
</tr>
<tr>
<td align="center"><img src="docs/compact.gif" alt="Clawd hops on a soft laptop and squashes lines of text into one"><br><b>Squashes the conversation</b><br>When it is compacted</td>
<td align="center"><img src="docs/idle.gif" alt="A butterfly visits Clawd"><br><b>Keeps himself busy</b><br>26 small things to do while he waits, and then a nap</td>
<td align="center"><img src="docs/click.gif" alt="Clawd is clicked, smiles and waves"><br><b>Says hello</b><br>Click him or a mini</td>
</tr>
</table>

He also shows when a command is still running, when there is no connection, when a subagent fails, when Claude says no and when you are out of usage. Each response gets one of five computers, and he turns up in one of nine ways.

<details>
<summary><b>See all his screens</b></summary>
<br>

<table>
<tr>
<td align="center" width="33%"><img src="docs/thinking.gif" alt="Clawd stands under a thought bubble"><br><b>Your message arrives</b><br>He thinks on his feet</td>
<td align="center" width="33%"><img src="docs/command.gif" alt="Clawd hops from key to key on a giant keyboard in front of a terminal"><br><b>Running a command</b><br>A terminal</td>
<td align="center" width="33%"><img src="docs/edit.gif" alt="A red line of code is swapped for a green one"><br><b>Editing a file</b><br>Red line out, green line in</td>
</tr>
<tr>
<td align="center"><img src="docs/read.gif" alt="A highlighted line moves down a page"><br><b>Reading or searching</b><br>A highlighted line</td>
<td align="center"><img src="docs/web.gif" alt="A web page loads and scrolls"><br><b>Browsing the web</b><br>Pages loading</td>
<td align="center"><img src="docs/thinking-again.gif" alt="Clawd sits at his desk under a thought bubble"><br><b>Thinking partway through</b><br>His work waits on the screen</td>
</tr>
<tr>
<td align="center"><img src="docs/reply.gif" alt="Clawd types behind a laptop and a page fills with lines"><br><b>Writing a reply</b><br>A page filling up</td>
<td align="center"><img src="docs/compact.gif" alt="Clawd hops on a soft laptop and squashes lines of text into one"><br><b>Compacting the conversation</b><br>Batch after batch, squashed flat</td>
<td align="center"><img src="docs/done.gif" alt="Clawd leaves his desk, hops twice with a few sparks and smiles"><br><b>Finished</b><br>Two small hops</td>
</tr>
</table>

<table>
<tr>
<td align="center" width="50%"><img src="docs/agents.gif" alt="Three mini Clawds with laptops pop up, work, hop and leave"><br><b>Running subagents</b><br>A mini for each one, up to five</td>
<td align="center" width="50%"><img src="docs/failed.gif" alt="A mini's laptop shows a red cross, it shrugs and ducks away"><br><b>A subagent fails</b><br>Its laptop gives out. If you stopped it, the screen just goes dark</td>
</tr>
<tr>
<td align="center"><img src="docs/plane.gif" alt="A paper plane glides over two minis to the third, which reads it"><br><b>Messaging a subagent</b><br>A paper plane…</td>
<td align="center"><img src="docs/screens.gif" alt="A mini's face appears on Clawd's screen, and his on the mini's laptop"><br><b>Messaging a subagent</b><br>…or a call, taking turns</td>
</tr>
<tr>
<td align="center"><img src="docs/letter-out.gif" alt="Another small Clawd appears on the screen, takes a letter through the glass and reads it"><br><b>Messaging another session</b><br>He hands over a letter and waits while it is read</td>
<td align="center"><img src="docs/letter-in.gif" alt="A letter comes out through the screen, Clawd reads it, and the other one grins"><br><b>Hearing from another session</b><br>He reads it for as long as Claude does</td>
</tr>
</table>

<table>
<tr>
<td align="center" width="33%"><img src="docs/background.gif" alt="Clawd hums beside a small terminal, which ends with a green tick"><br><b>A command still running</b><br>A small terminal stays on</td>
<td align="center" width="33%"><img src="docs/offline.gif" alt="A signal on the screen never gets through"><br><b>No connection</b><br>He keeps trying</td>
<td align="center" width="33%"><img src="docs/usage.gif" alt="Clawd in a nightcap sips cocoa"><br><b>Out of usage</b><br>Nightcap and cocoa</td>
</tr>
<tr>
<td align="center"><img src="docs/idle.gif" alt="A butterfly visits Clawd"><br><b>Waiting for you</b><br>One of 26 small idles, every 40 seconds or so</td>
<td align="center"><img src="docs/asleep.gif" alt="Clawd sleeps standing up"><br><b>Five quiet minutes</b><br>He falls asleep</td>
<td align="center"><img src="docs/click.gif" alt="Clawd is clicked, smiles and waves"><br><b>You click him</b><br>A smile and a wave. The minis do it too</td>
</tr>
</table>

</details>

<details>
<summary><b>See his idles, and how he turns up</b></summary>
<br>

![24 of the idles, each with its name](docs/idles.gif)

![Clawd puts on a fedora, one white glove and shiny shoes, moonwalks away and back, and strikes a pose](docs/moonwalk.gif)

![Clawd trips over nothing, falls flat on his face, gets up, looks round to see who saw, and whistles his way home](docs/trip.gif)

![All nine arrivals, each with its name](docs/arrivals.gif)

</details>

## The wardrobe

![Clawd and his five minis change from gentlemen into pirates, doctors, wizards, elves and bees](docs/wardrobe.gif)

**Right-click him, or type `/clawd`.** There are 21 teams that dress all six of them at once, and about 130 hats, clothes and accessories to mix yourself, for him or for any mini.

- **Favourites** keep the looks you like.
- **Schedule** dresses them by the clock or the calendar: pyjamas in the evening, New Year at New Year. Afterwards they change back.
- **Minis beside him** sets how many there may be: five, one or none.

Until you pick something, he wears a Santa hat from 1 to 30 December.

## In the terminal

![In a terminal, Clawd thinks, runs a command, edits code beside a mini, sends it a paper plane, writes a reply and celebrates](docs/terminal.gif)

He does the same things there at half his size, made of nothing but text, with room for one mini.

- **He needs the fullscreen layout,** and a window at least 18 rows high. If you don't see him, type `/tui fullscreen`, or make it taller.
- **He looks odd?** Type `/config` and change **Look in the terminal**: `blocks` is finer, and `quarters` works with nearly every font.
- **It's new.** He was tested on Windows. If something is off in your terminal, please [open an issue](https://github.com/samyin999/busy-clawd/issues) and say which one you use.

## Good to know

| Where | Is he there? |
|---|---|
| Desktop app, Code tab | Yes, in sessions on your computer. Not in SSH or WSL sessions |
| Terminal, also the one inside VS Code | Yes, in the fullscreen layout |
| VS Code's chat panel, Cowork, claude.ai, phones | No, mods can't draw him there |

- **He needs Claude Code 2.1.334 or newer.** Before 2.1.337 his wardrobe is a plain list.
- **He hides while Claude asks you something,** and while the app has a session paused. He is back with your next message.
- **Narrow windows** show fewer minis, and **reduced motion** keeps him still. Type `/config` and turn on **Keep moving with reduced motion on** to have him move anyway.

## Privacy

He sees **what kind** of thing Claude is doing, never what you or Claude write. He opens no files, uses no network and has no dependencies. Between sessions he only keeps what you chose in the wardrobe and which way he last turned up.

<details>
<summary><b>Exactly what he uses</b></summary>

Mods run code with your permissions, so here is the whole list:

- the names of the tools Claude calls, and whether it is thinking, writing or using a tool. He follows only a few of them from start to finish: commands, subagents and messages to other sessions. The rest never pass through him, so they work exactly as they do without him
- when a response starts and ends, whether you or a finished agent started it, and whether it was answered, refused or cut short
- the ids and status of subagents, which of them started which, and how each one ended
- that a request to Claude failed and is being tried again, and what kind of error ended a response
- that a message is being sent or has arrived, and whether it is for one of Claude's own subagents: only the name it is sent to, whether it got there, and the first word of the note Claude Code puts around one that arrives are looked at, never what it says
- that the conversation is being compacted, and whether that worked, or that another one takes its place, such as after `/clear`
- how full your account's usage windows are, only after an error that says a limit was reached
- that the app lost his drawing, so that he can come back
- what you picked in the wardrobe. He saves the names of those things, how many minis there may be, and the number of the way he last turned up, and looks up nothing else
- what you scheduled there: the names of those things, their times, and what you skipped or changed by hand since. Only then does he follow your computer's clock. Until you pick something he also looks at the date, for his Santa hat
- the ids of commands running in the background, and whether each one finished, failed or was stopped. When one ends, Claude Code writes itself a note, and only the id and the status at the top of it are looked at
- in a terminal: the working word beside Claude Code's spinner, such as `Noodling`, the name your terminal gives itself (`TERM`, `TERM_PROGRAM` and `VTE_VERSION`), and whether colors are turned off there (`NO_COLOR` and `FORCE_COLOR`)

</details>

<details>
<summary><b>Working on him</b></summary>

```
claude --plugin-dir .          # try your copy
claude plugin validate .
claude plugin test .
```

| File | What's in it |
|---|---|
| `hooks/register.tsx` | follows the session and places him on the message box |
| `hooks/acts.ts` | which tool gets which screen |
| `hooks/motion.ts` | timing, movement and blinking |
| `hooks/scenes.ts` | the computers, screens, helpers and celebration |
| `hooks/cases.ts` | no connection, a refusal, out of usage, a subagent that fails, a command left running, compacting |
| `hooks/mail.ts` | the planes, calls and letters |
| `hooks/post.ts` | when a message is played, and what cuts it short |
| `hooks/idles.ts` | the 26 idles |
| `hooks/thoughts.ts` | his thought bubble, and the six silly things he does with it |
| `hooks/arrivals.ts` | the nine ways he turns up |
| `hooks/pixels.ts` | colours, sizes and drawing |
| `hooks/clicks.ts` | how he and the minis answer a click |
| `hooks/wardrobe.ts` | everything there is to wear, and how it goes on him |
| `hooks/costumes.ts` | the hats, clothes and accessories themselves |
| `hooks/crews.ts` | who wears what in each team |
| `hooks/minis.ts` | how it all looks on a mini |
| `hooks/tiny.ts` | the tiny ones: agents of an agent |
| `hooks/closet.ts` | what everyone has on, and keeping it |
| `hooks/company.ts` | how many minis he may have beside him |
| `hooks/window.tsx` | the wardrobe's window |
| `hooks/planner.tsx` | its Schedule tab |
| `hooks/schedule.ts` | the rules about time: what they wear when |
| `hooks/timetable.ts` | keeping the schedule, and the clock |
| `hooks/clawd.tsx` | draws each frame and hears clicks |
| `hooks/cells.ts` | turns a frame into characters for the terminal |
| `hooks/terminal.ts` | which look goes with which terminal |

</details>

## Thanks

The terminal version began as [azidancorp's fork](https://github.com/azidancorp/busy-clawd), and the moonwalk and the trip are from [sgvirtzman-ux's](https://github.com/sgvirtzman-ux/busy-clawd).

The code is [MIT](LICENSE). That doesn't cover the Clawd character or the Claude logo, which are Anthropic's.
