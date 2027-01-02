# busy-clawd

A small Clawd who stands on Claude Code's message box and acts out what Claude is doing, in the desktop app, in the terminal and in VS Code. Nothing else about Claude Code changes, except that the desktop app's “Working…” becomes a word such as “Baking…”, which [you can turn off](#he-acts-out-the-working-words).

![Clawd thinks, edits code, writes a reply, works beside three helpers, sends one a paper plane and celebrates](docs/response.gif)

> Fan-made. Not made, endorsed or supported by Anthropic. Clawd and the Claude logo belong to Anthropic.

## Install

**Pick one of these:**

**Command line:** type this into any terminal with Claude Code installed. It is for the terminal, the desktop app and VS Code.

```
claude plugin install busy-clawd --marketplace samyin999/busy-clawd
```

**Desktop app:**
1. Click **+** next to the message box, then **Plugins**, then **Manage plugins**.
2. Click **Add** at the top right, then **Add marketplace**.
3. Enter `samyin999/busy-clawd` and click **Sync**.
4. Install **busy-clawd** from the list.

**Or ask Claude:** just paste this link into Claude Code and ask it to install it!

```
https://github.com/samyin999/busy-clawd
```

That's it. If Claude was already open, restart it. You need [Git](https://git-scm.com) for this.

## Updating

When there's a new version, run these two, then restart Claude:

```
claude plugin marketplace update busy-clawd
claude plugin update busy-clawd
```

## Removing

`claude plugin uninstall busy-clawd`, then restart Claude. What you picked in his wardrobe is kept, in case he comes back.

## What he does

<table>
<tr>
<td align="center" width="33%"><img src="docs/command.gif" alt="Clawd hops from key to key on a giant keyboard in front of a terminal"><br><b>Works when Claude does</b><br>Commands, edits, reading, the web, replies and the mouse each have their own screen</td>
<td align="center" width="33%"><img src="docs/plane.gif" alt="Three mini Clawds work beside him, and a paper plane glides over two of them to the third, which reads it"><br><b>Has a mini for each subagent</b><br>Up to five, or as few as you like</td>
<td align="center" width="33%"><img src="docs/compact.gif" alt="Clawd hops on a soft laptop and squashes lines of text into one"><br><b>Squashes the conversation</b><br>When it is compacted</td>
</tr>
<tr>
<td align="center"><img src="docs/idle.gif" alt="A butterfly visits Clawd"><br><b>Keeps himself busy</b><br>27 small things to do while he waits, and then a nap</td>
<td align="center"><img src="docs/click.gif" alt="Clawd is clicked, smiles and waves"><br><b>Says hello</b><br>Click him or a mini</td>
<td align="center"><img src="docs/usage.gif" alt="Clawd is asleep on his keyboard and fills page after page with the letter z"><br><b>And plenty more to catch him doing</b></td>
</tr>
</table>

<details>
<summary><b>See all types of animations</b></summary>
<br>

<sub>Most of these come in several versions, so he won't always do the same thing twice. Here is what he reacts to:</sub>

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
<tr>
<td align="center"><img src="docs/mouse.gif" alt="Clawd pokes at boxes on the screen with a large mouse pointer, then moves a mouse, then sits at a small desktop"><br><b>Using your mouse and keyboard</b><br>One of three ways for each answer</td>
<td align="center"><img src="docs/phone.gif" alt="A phone comes up beside Clawd, and a bubble hops out of it and becomes his thought"><br><b>A message from your phone</b><br>Straight into his head</td>
<td align="center"><img src="docs/note.gif" alt="Clawd takes a yellow note off his forehead, reads it, sticks it back on and sits down to think"><br><b>A loop or a reminder is waiting</b><br>A note, until it goes off</td>
</tr>
</table>

<table>
<tr>
<td align="center" width="50%"><img src="docs/agents.gif" alt="Three mini Clawds with laptops pop up, work, hop and leave"><br><b>Running subagents</b><br>A mini for each one, up to five</td>
<td align="center" width="50%"><img src="docs/failed.gif" alt="A mini's laptop shows a red cross, it shrugs and ducks away"><br><b>A subagent fails</b><br>Its laptop gives out. If you stopped it, the screen just goes dark</td>
</tr>
<tr>
<td align="center" colspan="2"><img src="docs/swarm.gif" alt="A number on Clawd's screen counts up while more and more dots swarm around it, until they rush into it and the screen turns green"><br><b>A workflow with a swarm of agents</b><br>His screen counts how many are done, and the swarm grows with it</td>
</tr>
<tr>
<td align="center"><img src="docs/plane.gif" alt="A paper plane glides over two minis to the third, which reads it"><br><b>Messaging a subagent</b><br>A paper plane…</td>
<td align="center"><img src="docs/screens.gif" alt="A mini's face appears on Clawd's screen, and his on the mini's laptop"><br><b>Messaging a subagent</b><br>…or a call</td>
</tr>
<tr>
<td align="center"><img src="docs/letter-out.gif" alt="Another small Clawd appears on the screen, takes a letter through the glass and reads it"><br><b>Messaging another session</b><br>He hands over a letter and waits while it is read</td>
<td align="center"><img src="docs/letter-in.gif" alt="A letter comes out through the screen, Clawd reads it, and the other one grins"><br><b>Hearing from another session</b><br>He reads it for as long as Claude does</td>
</tr>
</table>

<table>
<tr>
<td align="center" width="50%"><img src="docs/background.gif" alt="Clawd hums beside a small terminal, which ends with a green tick"><br><b>A command still running</b><br>A small terminal stays on</td>
<td align="center" width="50%"><img src="docs/monitor.gif" alt="Beside Clawd stands a monitor in which a tiny Clawd types on a laptop, hops, and ends beside a green tick"><br><b>A monitor still running</b><br>A tiny Clawd keeps watch, and hops when there is news</td>
</tr>
<tr>
<td align="center"><img src="docs/offline.gif" alt="A signal on the screen never gets through"><br><b>No connection</b><br>He keeps trying</td>
<td align="center"><img src="docs/usage.gif" alt="Clawd is asleep with his face on the keyboard, which fills the screen with the letter z, beside a small clock"><br><b>Out of usage</b><br>Asleep on his keyboard, until the clock rings</td>
</tr>
</table>

<table>
<tr>
<td align="center" width="33%"><img src="docs/idle.gif" alt="A butterfly visits Clawd"><br><b>Waiting for you</b><br>One of 27 small idles, every minute or so</td>
<td align="center" width="33%"><img src="docs/asleep.gif" alt="Clawd sleeps standing up"><br><b>Five quiet minutes</b><br>He falls asleep</td>
<td align="center" width="33%"><img src="docs/click.gif" alt="Clawd is clicked, smiles and waves"><br><b>You click him</b><br>A smile and a wave. The minis do it too</td>
</tr>
</table>

</details>

<details>
<summary><b>See his idles, and how he turns up</b></summary>
<br>

![25 of his idles, each with its name](docs/idles.gif)

![Clawd puts on a fedora, one white glove and shiny shoes, moonwalks away and back, and strikes a pose](docs/moonwalk.gif)

![Clawd trips over nothing, falls flat on his face, gets up, looks round to see who saw, and whistles his way home](docs/trip.gif)

![All nine arrivals, each with its name](docs/arrivals.gif)

</details>

## He acts out the working words

![Clawd bakes a loaf, becomes a burger, a cocoon and then a butterfly, cries over an onion and herds a sheep, each drawn for the desktop app and for a terminal](docs/words.gif)

While Claude thinks, its line says something like “Baking…” or “Onioning…”. In a long think he does just that, once for each answer. There are 132 of them, and **[here they all are](https://samyin999.github.io/busy-clawd/words/)**.

The desktop app has no such words, so he puts one there where it would only say “Working…”. What it says about a step, such as “Running a command”, stays as it is.

**Rather not?** Type `/clawd`, pick **Settings** and turn **Working words** off. Then that line stays as it was too.

**[Click here](https://samyin999.github.io/busy-clawd/)** for a wiki of his other animations.

## The wardrobe

![Clawd and his five minis change from gentlemen into builders, business people, doctors, cooks, pirates and a royal court](docs/wardrobe.gif)

**Right-click him, or type `/clawd`.**

- **Cosmetics:** 23 teams, and about 150 hats, clothes and accessories to mix yourself, in the desktop app and VS Code. They can change by the clock, or with the folder you are in. In a terminal he has four hats of his own: Santa, wizard, top hat and crown. Where he is [a real picture](#in-the-terminal-all-animations-redrawn), such as in kitty and Ghostty, he has everything.
- **Animations:** tick the ones you like.
- **Settings:** his size, how often he does things, how many minis he has and more.

### Make your own

Just ask Claude, and a few seconds later it is in his wardrobe:

> make busy-clawd a costume of a beekeeper

> make busy-clawd an animation in which he flies a kite

> make busy-clawd a character: a small robot in the place of Clawd and his minis

Each one is a small file in `~/.claude/busy-clawd`. A folder in there is a collection, with everything that belongs together: put in one that somebody gave you, and he has all of it. In each are folders for the kinds, such as `costumes-desktop` and `animations-desktop`, and what is in no collection is in `Yours`. Every costume he comes with is a file there too: open one and change it, and he wears it your way. Send a file to a friend, and they have it too. Making one for others? Here is [what a good one lives up to](https://github.com/samyin999/busy-clawd-marketplace/blob/main/making/STANDARDS.md).

<a href="https://samyin999.github.io/busy-clawd-marketplace/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/marketplace-light.gif"><img src="docs/marketplace-dark.gif" width="760" alt="The busy-clawd marketplace is open! Costumes and animations from other people, all free. Post yours too!"></picture></a>

## In the terminal: all animations redrawn

![In a terminal, Clawd thinks, runs a command, edits code beside a mini, sends it a paper plane, reads a letter from another session, writes a reply and celebrates](docs/terminal.gif)

- **In kitty and Ghostty he looks just as he does in the desktop app,** with every costume, in the fullscreen layout. He finds out by himself whether your terminal can show pictures. iTerm2 3.5 or newer should do as well, but nobody has tried it yet: please say how it looks. One that can't gets the drawings above, made of characters.
- **Another terminal that shows pictures the way kitty does?** Claude Code only trusts the ones it knows by name. Start it with `CLAUDE_CODE_FORCE_TERMINAL_IMAGES=1`, and he is a picture there as well. If you then see odd characters in his place, your terminal can't do it after all: leave that out again.
- **Don't see him?** Type `/tui fullscreen`.
- **In the way?** `/clawd off` sends him away, and `/clawd on` brings him back.
- **Rather somewhere else?** `/clawd left`, `/clawd center` and `/clawd right` move him. In the desktop app he stays on the right. Minis sit on his left, or on his right after `/clawd left`. In the fullscreen layout, left and center take six rows above the message box if the window is at least 24 rows high, because beside it nothing gets further than 40 columns from the right end.
- **Looks odd?** Type `/clawd` and change **Look in the terminal** under **Settings**: **Auto**, **Blocks**, **Quarters** or **Pixels**, which is the real picture.
- **What he wears there,** if he is made of characters, is from a short list of its own: a Santa hat, a wizard's hat, a top hat or a crown, for him and for each mini. What you picked in the desktop app stays there.

## Good to know

- **Where he works:** the desktop app's Code tab, the terminal and VS Code's chat panel, with Claude Code 2.1.334 or newer. Not on claude.ai, in Cowork or on phones.
- **In VS Code** he has a row of his own above the message box, and can't be clicked. `/clawd off` sends him away from there, `/clawd on` has him back, and `/clawd` opens his wardrobe. He holds still if animations are off on your computer, but VS Code's own **Reduce Motion** setting doesn't reach him.
- **He's gone while Claude asks you something,** because Claude Code takes his spot for that. He's back once you've answered.
- **He doesn't move?** Animations are turned off on your computer. Set **Movement** to **Always** in his wardrobe.

## Privacy

He sees **what kind** of thing Claude is doing, never what you or Claude write. The only files he opens are the costumes and animations in his own folder, where he also puts the ones he comes with. He uses no network and has no dependencies. Between sessions he only keeps what you chose in his wardrobe, and what he did last, so that he doesn't repeat himself.

<details>
<summary><b>Exactly what he uses</b></summary>

Mods run code with your permissions, so here is the whole list:

- which version of Claude Code this is, for the pictures in his wardrobe
- the names of the tools Claude calls, and whether it is thinking, writing or using a tool. He follows only a few of them from start to finish: commands, monitors, subagents and messages to other sessions. The rest never pass through him, so they work exactly as they do without him
- when a response starts and ends, what started it (you, here or from somewhere else such as your phone, a finished agent, news from something Claude watches, or a loop or reminder), and whether it was answered, refused or cut short, also by a no to a permission
- whether Claude Code is waiting for you to answer something, never what
- the ids and status of subagents, which of them started which, which workflow they belong to if any, and how each one ended
- that a request to Claude failed and is being tried again, and what kind of error ended a response
- that a message is being sent or has arrived, and whether it is for one of Claude's own subagents: only the name it is sent to, whether it got there, and the first word of the note Claude Code puts around one that arrives are looked at, never what it says
- that the conversation is being compacted, and whether that worked, or that another one takes its place, such as after `/clear`
- how full your account's usage windows are and when they start over: after an error that says a limit was reached, and while he waits, when that time comes, after `/clear`, a reload or a message you stopped. Until then he follows your computer's clock, and whether it counts to 12 or 24
- that the app lost his drawing, so that he can come back
- what you picked in the wardrobe. He saves the names of those things, how large he is, how many minis there may be, where he stands in a terminal, whether he always moves, how often and for how long he does things, what he is made of in a terminal, how many minis fit in there, whether he acts out working words, whether he is there in its fullscreen layout and comes to its classic one, whether he is there in VS Code, which animations you ticked or unticked, and which way he last turned up and last waited for usage, and looks up nothing else. While he is on the screen he looks that up again every two seconds, as you may have changed it in another session
- which folder and which session this is, but only once you tick **Costumes by folder and session**: the folder's path (its repository's, if it is in one) and the session's id. He saves them with what you picked for them, on this computer only
- what you scheduled there: the names of those things, their times, and what you skipped or changed by hand since. Only then does he follow your computer's clock. Until you pick something he also looks at the date, for his Santa hat
- the ids of commands, monitors and workflows running in the background, how long a monitor may go on at most, and whether each one finished, failed or was stopped. When something there ends or has news, Claude Code writes itself a note, and only the id and the status at the top of it are looked at
- the costumes and animations in `~/.claude/busy-clawd`: which files are in its folders for the app and VS Code, or for a terminal if you are in one, and what is in those that you made or changed. When a session starts he makes those folders and puts the costumes he comes with in them, with a short text on how to make one, and after an update he changes only the files you haven't touched. He looks at the list again with every message, every two seconds while he is on the screen, and when you open the wardrobe, and only opens a file again if it has changed. To find the folder he looks at where your home folder and Claude Code's settings are (`CLAUDE_CONFIG_DIR`, `USERPROFILE` and `HOME`). Such a file can only draw: it holds letters, colors and numbers, never code
- when Claude writes or changes one of those files, and no other: he tells Claude what is wrong with it or how it looks, and puts a picture of it in `pictures` beside them.
- how many loops and reminders are waiting when a response ends, and which of them come again. What they say comes along with that, and is never looked at
- in the desktop app: the line beside Claude Code's spinner. Where it only says `Working` he puts another word there, and anything else it says stays as it is
- in a terminal: whether it shows pictures, for which he has Claude Code show an empty one now and then until he knows, and how large a character is there
- in a terminal: the working word beside Claude Code's spinner, such as `Noodling`, the name your terminal gives itself (`TERM`, `TERM_PROGRAM` and `VTE_VERSION`), whether colors are turned off there (`NO_COLOR` and `FORCE_COLOR`), where there is something above the message box, but never what it says, and, when you type `/clawd`, whether screen reader mode is on
- in a terminal: whether `on`, `off`, `left`, `center` or `right` comes after `/clawd`
- in VS Code: whether `on` or `off` comes after `/clawd`
- when you type `/clawd` anywhere but in a terminal: whether this session is in VS Code
- in a terminal's classic layout: how large the window is, and that `/exit`, `/quit` or `/tui` is about to run, so that he is off the screen first. If you turned him on there, also whether screen reader mode or a survey is on, and which other mods have something above the message box
- only if you ticked it under **Experimental**, and not before:
  - for the pile: how many tokens the conversation has, and at how many Claude Code compacts it. That comes in a list of what takes up how much of it, of which he looks at nothing else
  - for your page: whether it was you, here or from your phone, who wrote something while Claude works, never what
  - for the red line: whether a command failed, by the first words of its answer, such as `Exit code 1`
  - for the padlock: whether the error that ended a response means that you aren't let in
  - for the blueprint: whether Claude is in plan mode

</details>

<details>
<summary><b>Working on him</b></summary>

```
claude --plugin-dir .                 # try your copy
claude plugin validate --strict .     # does he load, and is every type right
claude plugin test .                  # all his tests, in a few minutes
```

- **Your copy** goes before one you have installed, and has a wardrobe of its own.
- **`--strict` matters:** without it a wrong type is only a warning, and he passes all the same.
- **GitHub runs both** on Windows, Mac and Linux for every pull request. On a slow or busy computer some tests fail only because he was drawn too late. `node .github/test.mjs` gives those another go by themselves, and so does GitHub.
- **New tests** take `test` from `hooks/patient.ts`, which gives them time on slow computers too.

| File | What's in it |
|---|---|
| `hooks/mind.ts` | what he knows, what he makes of whatever happens, and which of it wins: **start here** |
| `hooks/news.ts` | everything that can happen, in his own words |
| `hooks/register.tsx` | hears it from Claude Code, and only puts it like that |
| `hooks/head.ts` | where the mind is: takes in the news, tells him, sets the clock |
| `hooks/lookups.ts` | what nobody says and he has to look up: his agents, usage, and how full the conversation is |
| `hooks/spots.tsx` | where he stands, and what his drawing is given |
| `hooks/takes.ts` | films him for VS Code, where he can't be drawn live |
| `hooks/swarm.ts` | a large workflow on his screen: the number, and the dots round it |
| `hooks/team.ts` | his agents: who is there, where each sits, how each ends |
| `hooks/line.ts` | whether he gets through to Claude |
| `hooks/aside.ts` | what is left running beside him |
| `hooks/note.ts` | the note on his forehead, while a loop or a reminder is waiting |
| `hooks/phone.ts` | a message that you send from your phone |
| `hooks/mouse.ts` | the three ways he uses the mouse and the keyboard, at each of his computers |
| `hooks/clock.ts` | what he waits for, by name |
| `hooks/acts.ts` | which tool gets which screen |
| `hooks/motion.ts` | timing, movement and blinking |
| `hooks/scenes.ts` | the computers, screens, helpers and celebration |
| `hooks/cases.ts` | no connection, the shield, out of usage, a subagent that fails, a command or a monitor left running, compacting |
| `hooks/mail.ts` | the planes, calls and letters |
| `hooks/post.ts` | when a message is played, and what cuts it short |
| `hooks/idles.ts` | the 27 idles |
| `hooks/held.ts` | what he holds: how it falls when he lets go, and where it lies |
| `hooks/thoughts.ts` | his thought bubble, and the six silly things he does with it |
| `hooks/words.ts` | what he does for a working word such as “Baking” |
| `hooks/wordbook.ts` | those 132, made by `words/pack.mjs` from the files in `words`: change them there |
| `hooks/wordplay.ts` | whether he does any of that |
| `hooks/arrivals.ts` | the nine ways he turns up |
| `hooks/entrance.ts` | which of them it is, and that it is only once |
| `hooks/falls.ts` | what he does when the app takes his drawing away |
| `hooks/pixels.ts` | colours, sizes and drawing |
| `hooks/clicks.ts` | how he and the minis answer a click |
| `hooks/wardrobe.ts` | everything there is to wear, and how it goes on him |
| `hooks/costumes.ts` | the hats, clothes and accessories themselves |
| `hooks/characters.ts` | somebody else in the place of a mini or of Clawd, with animations of its own |
| `hooks/crews.ts` | who wears what in each team |
| `hooks/packs.ts` | which collection each of those is in: Basic, Extra, or a folder of your own |
| `hooks/shelf.ts` | makes the folders for costumes and animations, puts in what he comes with, and notices what you change or throw away there |
| `hooks/minis.ts` | how it all looks on a mini |
| `hooks/tiny.ts` | the tiny ones: agents of an agent |
| `hooks/keeper.ts` | the one way that anything picked is kept: here, in other sessions, and until the store can take it |
| `hooks/closet.ts` | what everyone has on, and the favourites |
| `hooks/company.ts` | how many minis he may have beside him |
| `hooks/dials.ts` | his size, how often he does things and for how long: the steps there are to each |
| `hooks/dialled.ts` | which of them were picked |
| `hooks/stand.ts` | where along the message box he is in a terminal: right, center or left |
| `hooks/settings.ts` | the list of everything there is to set |
| `hooks/controls.tsx` | the Settings side of the window |
| `hooks/places.ts` | costumes for one folder or one session, and which of them counts |
| `hooks/scopes.tsx` | the panel for that |
| `hooks/window.tsx` | the wardrobe's window |
| `hooks/framed.tsx` | the frame around each picture in it, so that the page doesn't jump as you scroll |
| `hooks/search.ts` | finds what you type in it |
| `hooks/planner.tsx` | its Schedule tab |
| `hooks/schedule.ts` | the rules about time: what they wear when |
| `hooks/timetable.ts` | the schedule and its clock |
| `hooks/own.ts` | what people made themselves: where the folder is, what is in it, and what Claude is told as it writes one |
| `hooks/format.ts`, `json.ts` | what may be in such a file, and the sentence that says what is wrong with it |
| `hooks/tailor.ts` | makes something to wear of a costume in a file |
| `hooks/teams.ts` | puts a team in a file together |
| `hooks/puppet.ts` | plays an animation in a file |
| `hooks/parcel.ts` | how that gets to his drawing |
| `hooks/proof.ts` | the drawing and the picture that Claude gets of it |
| `hooks/stall.tsx` | what the window says about it |
| `skills/make/SKILL.md` | how Claude makes one |
| `hooks/repertoire.ts` | lists of what he can do, their ticks, and whose turn it is |
| `hooks/choices.ts` | what was ticked |
| `hooks/playbill.tsx` | the Animations side of the window |
| `hooks/reels.ts` | what each animation shows there, from beginning to end, and the order of the kinds |
| `hooks/film.ts` | makes one picture of that, which plays by itself |
| `hooks/trials.ts` | what is being tried out: its ticks and its drawings |
| `hooks/trying.ts` | when each of those comes and goes |
| `hooks/movement.ts` | whether he moves even if animations are turned off |
| `hooks/lookout.tsx` | noticing what was changed in another session |
| `hooks/fullscreen.ts` | whether he is in a terminal's fullscreen layout |
| `hooks/editor.ts` | the same for VS Code |
| `hooks/style.ts` | what he is made of in a terminal |
| `hooks/spent.ts`, `nap.ts`, `bar.ts`, `usage.ts` | out of usage: the three things he does, the clock, and waking up |
| `hooks/clawd.tsx` | draws each frame and hears clicks |
| `hooks/cells.ts` | turns a frame into characters for the terminal |
| `hooks/picture.ts`, `png.ts` | him as a real picture in a terminal: whether it can show one, and the picture itself |
| `hooks/crowd.ts` | how he and his minis fit in that |
| `hooks/caps.ts` | what there is to wear in a terminal, and what each has to live up to |
| `hooks/hatstand.ts` | what everyone has on there |
| `hooks/terminal.ts` | which look goes with which terminal |
| `hooks/perch.ts` | what he stands on there |
| `hooks/classic.ts` | when he comes to its classic layout, and when he is gone |

**Adding an animation:** every kind of moment is a list, and each animation is one entry in it: its `id`, its `name`, how long it lasts and how it is drawn. Add an entry and it takes its turn, and has its tick and picture in the window.

| Kind | List |
|---|---|
| turning up | `ARRIVE` in `arrivals.ts` |
| computers, celebrations | `COMPUTER`, `CHEER` in `scenes.ts` |
| mouse and keyboard | `MOUSE` in `mouse.ts` |
| a large workflow | `SWARM` in `swarm.ts` |
| silly thinks | `SILLIES` in `thoughts.ts` |
| messages, letters | `MESSAGE`, `LETTER` in `mail.ts` |
| out of usage | `SPENT` in `spent.ts` |
| idles | `IDLES` in `idles.ts` |

Never change or reuse an `id`: people's choices are kept by it. `share` makes one rarer, `isExtra` has it wait to be ticked, and `still` is the moment at which its picture in the wardrobe stands still for whoever has animations turned off. New ones go last. A whole new kind also takes a line in `SHELVES` in `reels.ts`, which says from when to when its pictures play. One for out of usage is a scene of its own, so it also needs its place in `sceneOf` in `motion.ts`, in `scenes.ts` and in `RESTING` and `RESTS` in `reels.ts`.

To see yours, open his wardrobe in your copy, pick **Animations** and choose **Only this one** beside it. He does an idle every minute or so, or every 20 seconds if you pick that under **Settings**.

Each kind has its own rules, and the tests hold yours to them. An idle, for one, begins and ends with him just standing there, never jumps, and takes 11 seconds at most. An `id` is small letters only. This readme says how many idles there are, so change that as well.

**Trying something out first:** add it to `TRIALS` in `trials.ts`, and it has a tick under Experimental and is off. Ask `isTried` in `choices.ts` before you look at anything for it, and `isTrying` before you draw it, as somebody may untick it at any time. `trying.test.tsx` holds that without the tick nothing is looked at and he is drawn as before.

**Adding a state:** something new that he notices, such as how much usage is left. In this order: say what happens in `news.ts`, hear it in `register.tsx`, and in `mind.ts` say what he makes of it (`takesIn`) and what he is told (`doingOf`, and `Doing` in `types/index.d.ts`). If it takes the place of what Claude is doing, it also gets a name in `Act`, in `types/index.d.ts`, and a line in `FIRST`. `validate` then asks for a line in `TELLS` in `head.ts`.

Something that only happens once, such as news from a monitor, is a line in `COUNTED` in `mind.ts` instead: he is told how often it was so far, and `hear` in `motion.ts` sees that there is one more. And a screen of its own for some of Claude's tools takes no news at all: a name in `OwnWork`, in `types/index.d.ts`, the tools in `acts.ts`, how it looks in `SCREENS` and where it can stop in `RESTS`, both in `scenes.ts`.

Last comes how it looks, which nothing asks for. In `motion.ts`, `live.doing` is all that he was told: hand on what his drawing needs in `betweenOf`, and in `stillOf` for when he holds still. Then draw it in `frame` in `scenes.ts`. A new `Act` has him stand there, unless `seatOf` in `motion.ts` puts him at his desk.

Add your news to `anything` in `mind.test.tsx` as well, which tries all of it in any order. If he looks at anything new for it, add that to "Exactly what he uses" above.

```ts
// news.ts
| { is: 'runsLow'; percent: number }
// register.tsx
on('session.measure', ($, e, next) => {
  const usage = e.rateLimits.find(({ kind }) => kind === 'five_hour')
  if (usage !== undefined) report($, { is: 'runsLow', percent: usage.percentUsed })

  return next(e)
})
// mind.ts, with `used?: number` in `Mind` and in `Doing`: first in `takesIn`, then in `doingOf`
case 'runsLow':
  return news.percent === mind.used ? mind : { ...mind, used: news.percent }
...(mind.used !== undefined && { used: mind.used }),
// head.ts, in `TELLS`
runsLow: 'told',
// motion.ts, in `betweenOf`, with `used?: number | undefined` in `Between` in scenes.ts
used: live.doing.used,
// scenes.ts, after `sew()` in `frame`: a candle on his other side, which burns down
if (scene === 'idle' && between.used !== undefined) r(46, 48 - (100 - between.used) / 5, 4, (100 - between.used) / 5, PAPER)
```

</details>

## Thanks

The terminal version began as [azidancorp's fork](https://github.com/azidancorp/busy-clawd), and VS Code is by [XanderJennie-JPG](https://github.com/XanderJennie-JPG), with ideas from [dfn-itech](https://github.com/dfn-itech). The working words were [Clintyroo](https://github.com/Clintyroo)'s idea, who also drew all 132 for the app, and the real pictures in kitty and Ghostty began as [ALinuxPerson's fork](https://github.com/ALinuxPerson/busy-clawd-kitty). Thanks also to [iamzenrobot](https://github.com/iamzenrobot), [sgvirtzman-ux](https://github.com/sgvirtzman-ux), [shiwng](https://github.com/shiwng) and [muhammadrauf786](https://github.com/muhammadrauf786).

The code is [MIT](LICENSE). That doesn't cover the Clawd character or the Claude logo, which are Anthropic's.
