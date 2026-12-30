# Handoff: Nag

This is for the Claude chat helping the person who owns this app.

## Who you're helping
- They're on the free Claude plan, in a normal browser chat, with no Claude Code or terminal. Give only steps they can do by clicking in a browser or on their iPhone.
- Don't assume they code. Give one step at a time, in plain words, and say what they should see after it.
- Chat limits are tight. Ask only for the file you need, and don't rewrite files that aren't changing.
- To set up, walk them through `SETUP.md`. If you don't have it, ask for it.

## What it is
Nag stops you from mindlessly opening Instagram or TikTok. Opening one brings up a pink, sparkly, bossy to-do list instead. Finish enough timed tasks and you get a few minutes of scrolling. You can override it, but it's deliberately miserable.

It's a web app plus Apple's free Shortcuts app, because the family doesn't want to pay Apple's $99 a year. Apple's real app-blocking tools need that paid membership, so don't suggest them as a free fix.

## How it works
1. An iPhone automation runs the **Nag Gate** shortcut whenever Instagram or TikTok opens.
2. Nag Gate reads `nag.txt` (iCloud Drive, Shortcuts folder), which holds the time scrolling ends. If that time hasn't come, it does nothing. Otherwise it opens Nag.
3. When scrolling is earned, Nag opens `shortcuts://run-shortcut?name=Nag%20Unlock&input=text&text=202612301445%20Instagram`.
4. **Nag Unlock** saves that text to `nag.txt` and opens the app.

Times are local, written `yyyyMMddHHmm` and rounded up to the next minute, so the shortcuts can compare them as plain numbers.

## Files
All of them sit together at the top of the GitHub repository. It's plain HTML, CSS and JavaScript with nothing to build or install.

| File | What it's for |
|---|---|
| `nags.js` | Every nag line. The safest file to edit. |
| `style.css` | Colors and look. The main colors are at the top. |
| `app.js` | How everything works. Easy-to-change numbers are at the top. |
| `index.html` | Page skeleton and bottom tabs |
| `sw.js` | Makes it work offline. New files must be added to its list. |
| `manifest.webmanifest`, `icon-*.png` | Home Screen name and icon |

## Rules it follows
- Tasks are at least 5 minutes. **Done** works after half the task's time.
- Settings: 1, 2, 3 or all tasks per unlock, and 1 to 60 minutes of scrolling. Harder settings apply now. Easier ones apply tomorrow.
- Nagging gets worse at the 3rd and 5th visit of the day. There are three levels: sweet, mom and unhinged.
- Override: two "are you sure" screens, a look at the unfinished tasks, typing a sentence, a 45-second wait (plus 30 for each override already used that day, restarting if they leave), then a 10-second hold. It gives half the normal time.
- Finishing everything on the list unlocks scrolling for the rest of the day.
- At midnight, finished one-time tasks disappear and daily ones reset.

## When you change something
- Give back the **whole file**, with the same file name, ready to upload.
- Don't change `KEY` (`nag-v1`) in `app.js` or the names of saved fields. That would wipe or break their list and stats.
- The shortcut names must match exactly between the app and the iPhone.
- To add another app, such as YouTube: add it to `APPS` in `app.js`, add an If for it in Nag Unlock, and select it in the automation.
- Keep the look: hot pink `#FF3EA5` into purple `#7B2FF7`, plum `#2A0A4A` text, rounded letters, lots of sparkle. Keep it funny and bossy, never cruel, with no jokes about looks, weight or food.

## What's been tested
**Tested in an emulated iPhone browser (Chromium, not Safari):** adding and reordering tasks, timers, unlocking, settings, the full override, the midnight reset and offline use.

**Not tested on a real iPhone:**
- Both shortcuts and the automation. The steps in `SETUP.md` were written without a phone to check them on, so menu names may differ.
- The `webapp://` address that opens the Home Screen version. Apple doesn't document it. The iPhone setup page offers formats A and B, plus a normal Safari link (C) as a fallback.
- The spoken nags. iPhones may block sound until the screen has been tapped.

## Known limits
- Instagram may flash up before Nag appears.
- When time runs out mid-scroll, nothing happens until the app is next opened.
- Turning off the automation turns off Nag. Deleting tasks is a loophole too, though it asks first.
- One report says these automations can stop after a restart on iOS 26.6. If that happens, try turning the automation off and on.

## Ideas for later
- An alarm in Nag Unlock that goes off when time is up
- An "I already did this" button
- More nag lines and seasonal color themes
