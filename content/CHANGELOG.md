# Changelog

## Unreleased

## 0.14.6 - 2026-11-27

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Added
- **Drag along the duration strip** (30m … ∞) to pick a time. The highlight follows the pointer like a drop of water: it stretches with speed, overshoots and settles with a bounce, and the trackpad taps on each step. With a countdown running, releasing asks before restarting it, as a click does.
- **Hovering a usage bar** (5-hour, Weekly) taps the trackpad and brightens its glow.
- Switches and colour swatches glow under the pointer.

## 0.14.5 - 2026-11-27

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Added
- **Cards and buttons glow when the pointer is over them.** A brighter hairline and a soft glow in your accent colour.
- **Settings → General → Report a problem.** Copies your version, macOS, Mac model and setup state to the clipboard, to paste into a message. Nothing is sent.

## 0.14.4 - 2026-11-27

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Changed
- **The Agent hustle card has no chart.** It shows today's agent time, steps, jobs done, time while you were away and time spent waiting for you. The 24h / 7d bars, their legend and the sleeping pug on an empty chart are gone.

### Fixed
- **The window no longer jumps when a card opens or closes near the bottom of the screen.** Home used to swap between a plain view and a scroll view at the screen edge, which replaced it in the middle of the animation. It now stays in one scroll view.

## 0.14.3 - 2026-11-27

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Changed
- **A new app icon.** The same open A, now glowing white on a graphite tile lit from the top, so it sits with the macOS 26 icons in the Dock and Finder. The menu bar icon is unchanged.

## 0.14.2 - 2026-11-27

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Added
- **Hide one agent from the Usage limits card.** An eye button beside each agent turns its limits off, so you can watch only Claude Code. It's the same switch as in Settings → Agents, which brings it back.
- **A reading older than 15 minutes says so** ("Last read 20m ago", in the warning color), instead of looking as fresh as a new one.

### Changed
- **An Agent's CPU in the This Mac card is a share of the whole Mac**, like the graph above it. It was counted per core, so a busy Agent could read 363%.
- **The "Needs you" badge in the menu bar is 20 pt tall** (it was 18), closer to the size of the input-language box beside it.
- The Codex usage row in Settings has the same gauge icon as the Claude Code row.

### Fixed
- **The window no longer bounces when a card opens at the bottom of the screen.** It grew past the screen, then snapped back mid-animation, so it dipped and jumped. It now stops at the screen edge and scrolls.

## 0.14.1 - 2026-11-26

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Changed
- **A fresh install starts in English.** Before, it followed the Mac's language. Pick Thai in the welcome or in Settings → General; Auto is still there. Installs that already chose a language keep it.
- **The welcome shows the new menu bar icon** and says a stroke appears beside the A for each Agent.
- **The duration strip and the folded "Keep awake for a set time" row have no outline.** They sit on the page like the rows in Settings. On macOS 26 and later the glass card had drawn a bright rim around them.

## 0.14.0 - 2026-11-25

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Changed
- **A new menu bar icon.** While Agents work, a stroke appears beside the A for each one, up to three. Kept awake without Agents, the A sits in a ring: a Go AFK timer empties it as time runs out, and Go AFK with no end keeps it full. The crossbar is gone, so the A no longer looks like the input-language menu.
- **The status beside the A shows only the time left.** The number of Agents is shown by the strokes instead.

## 0.13.1 - 2026-11-25

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Fixed
- **Switches take a new accent color right away.** Before, they kept the old color until Settings was opened again.
- **The This Mac card opens smoothly.** The window grows with the card instead of jumping to its new height.
- **The fan speed in the bottom bar moves with the rest of the bar** while the page slides to Settings or a card opens.

## 0.13.0 - 2026-11-25

Apple Silicon (M1 or newer) only, macOS 14 or later.

> After updating, fan control asks for your password once more (the fan helper was updated).

### Added
- **This Mac card.** CPU, memory, storage, battery and network on the home screen, as live graphs or plain bars, with what each Agent costs the Mac. Pick what it shows in Settings → Mac health.
- **Overload warning.** A notification when the Mac stays overloaded (CPU 90% or memory 92% for 90 s) or has less than 5 GB free. At most every 30 minutes; can be turned off.
- **Git status under each Agent** (off by default): the branch and unpushed commits, read from the local repository only.
- **Pick your own shortcut** in Settings → General.
- A sleeping pug in the empty Agent chart.

### Changed
- **Appearance is white, black or match Mac**, with six accent presets. Navy, Forest, Plum and the color pads are gone. A saved custom background becomes black.
- Settings rows sit on the page, without a card around each section.
- Each Agent in Settings says when it was last active, or that no activity was seen yet, instead of only "Connected".
- In Thai, the × buttons say what they do ("ข้ามเวอร์ชันนี้", "ปิดสรุปนี้") instead of "ปิด".

### Fixed
- **A fast trackpad scroll in Settings could jump to the top or bottom** while an Agent started or finished.
- **Serious heat for 20 minutes with the lid closed now lets the Mac sleep**, not only critical heat.
- A hand-set fan speed goes back to automatic after a minute of warming, and the fan helper refuses speeds below what macOS ran.
- Fan changes run in order, so the fans can't stay manual while the app shows automatic.
- The watchdog restores everything when the app hangs, and stops running after the app is deleted.
- Animations no longer stall every 10 s while Agents are held.
- File errors read in the app's language with the file's name, and the Appearance rows switch language with the rest of Settings.

## 0.12.0 - 2026-11-23

Apple Silicon (M1 or newer) only, macOS 14 or later.

### Added
- **Allow or deny Claude Code from the menu bar.** Turn on **Answer permission prompts in AFK Pug** in Settings → Agents. A permission prompt shows the command, file or web address with **Allow**, **Deny** and **Answer in terminal**. Allow takes a second click at least half a second after the first, so a double tap can't allow anything. When the card can't show everything the tool would do (a file's contents, an MCP tool's arguments, a command over 2,000 characters) there's no Allow: answer in the terminal. Without an answer in 5 minutes, or with the app closed, Claude Code asks in the terminal as usual.
- **Fan speed.** The fan's speed shows at the bottom of the app and in Settings → Fans. After a one-time permission you can set it by hand, but only faster than macOS runs it. The slider starts at that speed. The fans go back to automatic when the Mac gets hot, when AFK Pug quits, or, if it crashes, through the watchdog.
- **Open the app again to see the panel.** If the menu bar icon is hidden behind the notch, open AFK Pug from Applications: the panel opens in a window.
- **Undo.** Picking a new time while AFK runs asks first and can be undone for 5 seconds; so can the × that stops watching an Agent.
- A one-second HUD when AFK is turned on or off from another app (the shortcut or `afkpug://toggle`).
- The question card counts down the time left to reply, and its reply field is ready to type in.
- ⌘, opens Settings and ⌘Q quits from the panel.

### Changed
- **The shortcut is now ⌃⌥⌘A.** ⌥⌘A is Finder's Deselect All. Settings says so if another app already uses it.
- **Codex usage limits are off by default.** Reading them asks OpenAI with your Codex account, so it's now a switch in Settings → Agents, and never runs with the lid closed.
- The menu bar A no longer breathes while Agents work (that used 35% CPU or more); it draws in once and stays still. "Needs you" blinks three times, then stays lit.
- The panel opens with a quick fade, folds the timer into one row while Agents work, and shows a scroll bar when it's taller than the screen.
- Switches look like macOS switches. Text uses six sizes. Haptics only come from sliders. The chart grows in once a day.
- The header says "Waiting for you" while an Agent needs you, and "Waiting for the limit to reset · 19:31" during a usage-limit wait.
- A fresh install starts in the Mac's language. Password dialogs, uninstall messages and usage labels follow the app's language.
- Light themes use a clearer amber for waiting text.

### Fixed
- **Lid closed didn't turn on Low Power Mode** on Macs set up with an older version, for admin accounts. Set up lid-closed mode again once when the app asks.
- **An unanswered permission prompt kept the Mac awake for up to 6 hours.** It now sleeps after about 15 minutes, as promised.
- **Turning off Claude Code usage could break your own status line** if it used `if … else … fi`.
- An update without a checksum is refused instead of installed unchecked.
- Folding the usage card no longer cuts off the bottom of the panel for a moment; dragging the colour pad no longer re-colours the whole app on every move.

## 0.11.0 - 2026-11-23

### Added
- **Reply from the menu bar.** An MCP-connected agent can ask a question with `ask_user`. Open **Needs you**, type a reply, and send it back to the same session. A question can offer up to 8 answers: pick one, then press **Send reply**, so a misclick can still be changed.
- **Go to the exact VS Code terminal.** Install the optional AFK Pug Terminal VS Code extension to focus the existing integrated terminal and window when you click its agent.

### Fixed
- Clicking an editor's agent no longer reopens its workspace. If the original terminal cannot be located, AFK Pug brings the already-running editor forward.
- When a VS Code terminal inherits macOS Terminal's bundle identifier, AFK Pug now follows the integrated terminal's environment.
- **Activity kept the old language.** After switching language in Settings, earlier Activity entries stayed in the language they were logged in. They now follow the current language.

## 0.10.4 - 2026-11-19

### Fixed
- **An idle agent could keep the Mac awake for hours.** When a turn ended without the agent saying so (you pressed Esc, or it crashed), AFK Pug kept the job for up to 6 hours as long as the agent's process used a little CPU, so one long build wouldn't be cut off. But some agents use CPU just sitting at their prompt (Kiro CLI uses 10-15 %), so the Mac stayed awake with the lid closed and nothing to do. Now that only counts while a tool is actually running. Otherwise the job ends 15 minutes after its last step, as intended.
- **AFK Pug's own Codex usage check counted as Codex working.** Reading Codex's limits starts `codex app-server` every 5 minutes, and process detection could take it for Codex and keep the Mac awake for about 2.5 minutes each time.
- **CI passes again.** Two stress tests still expected four agent connections after Kiro CLI and Qwen Code were added.

### Changed
- The menu bar A stops breathing, and the "Needs you" badge stops blinking, while the lid is closed or the screen is asleep. Nobody can see them then, and they redrew up to 30 times a second.

## 0.10.3 - 2026-11-19

### Fixed
- **Qwen Code kept its request in the list.** Checked against Qwen Code 0.28.0: partway through a turn it reports a new prompt with no text, which blanked the request shown for the job. The request now stays until the turn ends. A tool that fails or is blocked also counts as activity now.

### Checked
- Kiro CLI 3.4.0 and Qwen Code 0.28.0 were tested end to end on a real Mac: a job appears with its request and current step, a permission prompt shows the red "Needs you" badge while the agent still waits for your answer, and the job goes away when the turn or session ends.

## 0.10.2 - 2026-11-19

### Fixed
- **The Mac stayed awake and hot with Kiro CLI open and nothing running.** An idle Kiro CLI session keeps its helper processes at 10-15% CPU for hours, so process detection counted it as working and kept the lid override on. Kiro CLI is no longer found by process; connect it in Settings → Agents instead, and it holds the Mac awake only while it works. If the Mac is running hot with AFK Pug in a bag, update to this version or quit AFK Pug.
- **A closed Mac stayed awake because of LINE.** LINE keeps an audio stream open for hours with nothing playing, and with "Keep music playing" on that counted as music, so closing the lid kept the Mac awake. A chat app (LINE, Slack, Discord, WhatsApp, Telegram, Messenger, Teams) now counts as sound only during a call or a voice message, when it also uses the microphone. Pausing chat apps while you're away works on an idle LINE again for the same reason.

## 0.10.1 - 2026-11-18

### Added
- **Kiro CLI tells you when it waits for you:** with Kiro CLI 3.4.0 or later, a permission prompt now shows the red "Needs you" badge and notifies you, like the other agents. It sits in its own file, `~/.kiro/hooks/afkpug-permission.json`, so an older Kiro CLI can't reject the main hooks. AFK Pug never answers the prompt for you. Press Connect again to upgrade an existing Kiro CLI connection.
- **Kiro CLI releases its hold when a session ends,** not only when a turn finishes.

### Fixed
- Kiro CLI's helper agents show as "Running a helper agent" instead of "Using invoke_sub_agent".

## 0.10.0 - 2026-11-18

### Added
- **Kiro CLI:** Settings → Agents → Kiro CLI connects it through its own hook file, `~/.kiro/hooks/afkpug.json` (Kiro CLI V3), so the Mac stays awake while Kiro works and its jobs show up with the project, your request and the current step. Disconnecting removes only AFK Pug's hooks. Older Kiro CLI versions are still found by process detection.
- **Qwen Code:** Settings → Agents → Qwen Code connects it through native hooks in `~/.qwen/settings.json` instead of process detection, so the list shows what it is doing and notifies you when it waits for an answer.

## 0.9.2 - 2026-11-13

### Added
- **The trackpad answers back:** dragging the Stop at battery slider clicks once for each 5% step, and Go AFK, Stop, the settings buttons, the dropdowns and "+N more" tap the Force Touch trackpad like the switches already did.

## 0.9.1 - 2026-11-13

### Fixed
- With two displays, the panel can scroll again. Its height was capped by the display holding the active window, so opening it from a shorter laptop screen while working on a taller monitor let the list run off the bottom with no way to scroll. It now uses the display the panel is on.

## 0.9.0 - 2026-11-13

### Added
- **A red “Needs you” badge:** while an agent waits for you, the menu bar shows a bright red badge with the A and “Needs you” (“รอคุณ” in Thai), blinking between full and dim, so it's noticed from across the room. It replaces the orange blink. With Reduce motion on it stays lit.
- **What the A tells you:** the README's menu bar section shows each state of the A, and the red badge, as a small clip in light and dark with what it means.
- **The welcome tour explains the hustle chart:** a new page after "See what each agent is doing" shows the chart with a sample week, what solid and faint bars mean, and that waiting and usage limits don't count. Hover the bars or switch 24h and 7d to try it.
- **A ? on the hustle card** shows the same explanation on the home screen, for anyone who already went through the welcome.

### Changed
- The A in the menu bar breathes smoothly while agents work: 30 frames a second instead of 8, so the crossbar fades instead of stepping and no longer reads as blinking.
- The README demo is rendered at 2× and downsampled, so the app screen stays sharp when the camera zooms and slow moves no longer step pixel by pixel. The README image is now an animated AVIF at 60 fps and 1600 px (was a 30 fps, 960 px WebP), about 1.5 MB instead of 2 MB, with no stale blocks on slow fades. The MP4 is 1920 px (was 1280) and tagged BT.709 so browsers show the right colors.
- The README demo is shorter, 13.5 s instead of 21, and shows the app being used: a cursor clicks the A, points at a job, closes the summary, picks 2h and presses Go AFK, and the timer counts down. The laptop's front edge is now one solid piece.

## 0.8.0 - 2026-11-10

### Added
- **Hide the hustle chart:** Settings → Agents → Agent hustle chart. Hidden or not, the hours are still counted.
- **Usage limits:** a card on the home screen shows how much of each AI's quota is used, with bars for the 5-hour and weekly windows and when each resets. Bars turn amber at 80% and red at 95%, and AFK Pug notifies you once per window when it crosses them. Codex is read from `codex app-server`. For Claude Code, press **Show** (or the switch in Settings → Agents): AFK Pug adds a small tap in front of your status line that saves only the limits, and your own status line keeps printing as before. Turning it off puts your status line back exactly.
- **While you were away:** the hustle card shows how much of the agents' work happened while you were away (lid closed, or nobody at the Mac for 5 minutes). Bars show that part solid and the rest faint.
- **Waited for you:** how long agents sat waiting for your answer today, in amber once it passes a minute.
- **A menu bar icon that shows what's happening:** the A breathes while agents work, blinks orange while one waits for you, and shrinks into a ring that empties as the Mac counts down to sleep. It stays still with Reduce motion on.
- **Done, with a little cheer:** a job that just finished draws its tick in the list with a soft glow, the jobs count pops and this hour's bar flashes.

### Fixed
- A Claude Code turn that ended with only a Monitor running no longer keeps the Mac awake as if the agent were still working. A turn that leaves a background build drops its hold 3 minutes after the build goes quiet (was 15), so the countdown starts.
- **Keep music playing** no longer turns AFK on by itself while the lid is open. Any app holding the speaker open (a Safari tab, a muted video) used to count as music. macOS already stays awake while audio plays, so now music only counts when you close the lid on it.

## 0.7.1 - 2026-11-08

### Fixed
- Thai text writes **Agent** with a capital A, so the headline no longer starts with a lowercase word.

## 0.7.0 - 2026-11-08

### Added
- **Agent hustle** on the home screen: how long your agents worked today, how many steps they took and how many jobs they finished, with a bar chart for the last 24 hours or 7 days. Hover a bar for its numbers. Counted on your Mac only and kept for 8 days.

### Changed
- **Lid-closed mode**, **Keep the screen on** and **Keep music playing** moved to a new **Keep awake** section at the top of Settings, so the home screen shows only your agents and the chart.

## 0.6.1 - 2026-11-08

### Fixed
- The panel always opens on the agent list, even if it was closed on Settings.
- Red status text is more vivid, so warnings stand out.

## 0.6.0 - 2026-11-07

### Added
- Update check once a day, with a card and one-click install. The download is checked before it's installed, and the check can be turned off.
- Optional time left or agent count beside the A in the menu bar.
- Early battery warning, 5 points above the floor.
- Liquid Glass cards on macOS 26, rolling timer digits and light trackpad taps.
- A MacBook demo video in the README.
- A first-run tutorial: choose a language, then learn the app one part at a time.
- Each agent row shows its project, request and current step, and says when it's waiting for you. A **Just finished** list shows which jobs ended. Requests stay on your Mac and aren't sent to your phone.
- Click an agent row to go to its window: the exact tab in Terminal and iTerm2, the project's window in VS Code and Cursor when it's open, and the app itself elsewhere. macOS asks once before AFK Pug can control Terminal or iTerm2.
- Keep the screen on for agents: while they work, or 30 minutes or an hour after they finish. Only on the charger with the lid open.
- Colors are picked right in Settings: swatches for the background and accent, plus a color pad and hex field.

### Fixed
- Page changes and Settings scrolling no longer stutter when the pointer is customised in Accessibility settings.
- Phone messages now leave before a closed Mac goes to sleep.
- A finished agent is reported even when the Mac sleeps right away.
- A usage limit that reset just before midnight no longer lets the Mac sleep just after it.
- The home screen scrolls if it would be taller than the screen, and pickers stay readable when the app's look differs from macOS.
- The window stays still when you change pages, and its top stays on screen when a row goes away.
- Agent rows fade and slide when they come and go, and the window follows on the same curve instead of jumping.
- Reading audio and processes no longer blocks the main thread every few seconds, which could stutter animations.

### Changed
- Settings has no scrollbar over the switches; a soft fade at the bottom shows there's more.
- The panel is wider, and unfolds from the menu bar with a spring when it opens.
- New app icon: a white A on black.
- **Keep the screen on** moved to the home screen, because it changes from night to night.
- The defaults are now English, a black background and a white accent. This also applies if you updated and never chose a language or accent. White replaces red among the accent presets.
- The welcome opens once more after this update, and after a reinstall from a new version.
- The duration picker no longer dims while an agent works.
- A notification about an unanswered prompt under the lid says the Mac sleeps in about 15 minutes.
- **Sleep now** is now **Allow sleep**, because it stops keeping the Mac awake and leaves the sleeping to macOS.
- An agent dismissed with its × shows **Stopped watching**, not **Agents done**.

## 0.5.0 - 2026-11-06

### Added
- Appearance settings: background (match Mac, white, black or any color) and accent color. Text stays readable on every choice.
- Downloadable app in GitHub releases.
- Step-by-step README in English and Thai.

### Changed
- A simple A mark replaces the pug, in the app and the menu bar.

### Fixed
- The window no longer keeps empty space after a card or row goes away, and stays right under the menu bar.
- The agent name is no longer cut off while waiting for a usage limit.

## Earlier versions

See the [commit history](https://github.com/Pug-03/AFK_Pug/commits/main).
