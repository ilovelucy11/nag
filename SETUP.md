# Setting up Nag

You need an iPhone, a computer with a browser, and a free GitHub account. It costs nothing.

**Want help as you go?** Open a new chat at claude.ai, attach `HANDOFF.md` and this file, and say: "Walk me through setting this up one step at a time. Wait for me after each step." If you get stuck, send it a screenshot.

---

## Part 1: Put Nag online (computer)

1. Unzip the folder.
2. Make a free account at github.com. **Your username will be part of your app's address.**
3. Click **+** at the top right, then **New repository**. Name it `nag`, choose **Public**, and click **Create repository**.
   - Public means people could see the app's code. Your to-do list is never in there. It stays on your phone.
4. Click **uploading an existing file**. Open the unzipped folder, select **all the files inside it** (not the folder itself), and drag them in. Click **Commit changes**.
5. Go to **Settings**, then **Pages**. Under Branch, choose **main** and click **Save**.
6. Wait a few minutes, then open this, using your username:

   `https://YOURUSERNAME.github.io/nag/`

**You should see:** a pink and purple page saying "An empty list? Suspicious."

## Part 2: Put it on your iPhone

1. Open that same address in **Safari** on your iPhone.
2. Tap **Share**, then **Add to Home Screen**. If there's an **Open as Web App** switch, leave it on. Tap **Add**.
3. Open Nag from its new icon and add two or three to-dos.

From now on, always open Nag from the icon. Safari keeps its own separate list.

## Part 3: Make the "Nag Unlock" shortcut

This one lets you in once you've earned it. Open the **Shortcuts** app, tap **+**, and name the shortcut exactly `Nag Unlock`. Add these actions in order:

1. **Text**. Tap inside the box and insert the **Shortcut Input** variable.
2. **Save File**. It should save the **Text** from step 1. Tap the arrow to see its options:
   - Turn **Ask Where to Save** off
   - Folder: **Shortcuts** (in iCloud Drive)
   - Subpath: `nag.txt`
   - Turn **Overwrite If File Exists** on
3. **If**. Set it to: If **Text** **contains** `TikTok`
   - Under If: **Open App**, TikTok
   - Under Otherwise: **Open App**, Instagram

**Test it:** open Nag, go to **Settings**, then **iPhone setup**, and tap **Test with Instagram**. Allow anything it asks for.
**You should see:** Instagram opens. Do this before Part 4, because it also creates the `nag.txt` file that Part 4 needs.

## Part 4: Make the "Nag Gate" shortcut

This one decides whether to stop you. Make another shortcut named exactly `Nag Gate`:

1. **Format Date**. Date: **Current Date**. Date Format: **Custom**. Format String, with exactly these capitals: `yyyyMMddHHmm`
2. **Get Numbers from Input**, using the **Formatted Date**. Tap the result and rename it `NOW`.
3. **Get File from Folder**. Folder: **Shortcuts**. File path: `nag.txt`. Turn **Error If Not Found** off.
4. **Get Numbers from Input**, using the **File**. Rename the result `UNTIL`.
5. **If**. Set it to: If **NOW** **is less than** **UNTIL**
   - Under If: leave it empty (you still have scroll time)
   - Under Otherwise: **Open URLs**, and paste the address from Nag's **iPhone setup** page

**Test it:** tap the play button. **You should see:** Nag opens.

If it doesn't, go back to the iPhone setup page and try address **B**, then **C**. C opens Nag in Safari instead. If C is the only one that works, always use Nag in Safari, and add your to-dos again there.

## Part 5: Turn on the automation

1. In Shortcuts, open **Automation** and tap **+**.
2. Choose **App**. Select **Instagram** and **TikTok**, with **Is Opened** ticked.
3. Choose **Run Immediately** and turn **Notify When Run** off. On newer iOS versions you may see **Confirm Before Run** instead. Turn that off.
4. Choose the **Nag Gate** shortcut (or add **Run Shortcut** and pick it), then save.

Apple moves these menus around between iOS versions. If yours looks different, send your Claude chat a screenshot.

## Part 6: Try it for real

- [ ] Open Instagram. Nag takes over. (Instagram may flash up first. That's normal.)
- [ ] Finish a task in Nag, then tap **Instagram**. You get in and stay in.
- [ ] Close Instagram and reopen it within your time. Nag leaves you alone.
- [ ] Wait until your time is up and reopen it. Nag is back.

Now restart your phone and check the first one again.

## If something's wrong

| Problem | Try this |
|---|---|
| The page says 404 | Wait a few more minutes. Then check that `index.html` is at the top of your repository and not inside a folder. |
| Instagram opens and nothing happens | Check that the automation is on and set to run without asking. |
| Nag comes back even after you unlock | In Nag Unlock, check **Overwrite** is on and the name is `nag.txt`. In Nag Gate, check the capitals in `yyyyMMddHHmm`. |
| Nag never stops you | In Nag Gate, check it's NOW **is less than** UNTIL, and that Open URLs is under **Otherwise**. |
| "Shortcut not found" | The name must be exactly `Nag Unlock`. |

## Changing things later

1. In a Claude chat, attach `HANDOFF.md` plus the file you want to change:
   - what it says to you: `nags.js`
   - colors and look: `style.css`
   - how it works: `app.js`
2. Say what you want, and ask for the whole finished file back.
3. On GitHub, open your `nag` repository, click **Add file**, then **Upload files**. Drop in the new file with **the same name** and commit.
4. Wait a few minutes, then close Nag completely and reopen it. Your to-dos will still be there.

If an update breaks something, click the file on GitHub, then **History**, to get the old version back.
