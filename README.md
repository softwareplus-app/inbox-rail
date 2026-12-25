<div align="center">

<a href="https://www.softwareplus.app/inbox-rail"><img src="docs/images/logo.svg" width="112" height="112" alt="Inbox Rail logo"></a>

<strong>Inbox Rail</strong>

# All your Gmail accounts. One tab.

Inbox Rail is a free Chrome extension that adds a Gmail sidebar for multiple Gmail accounts.<br>See every unread count and switch inboxes with one click.

<a href="https://chromewebstore.google.com/detail/inbox-rail/mlpmaendkagjoeengojofalkgbpkpbmg"><img src="docs/images/add-to-chrome.svg" height="56" alt="Add to Chrome, it's free"></a>

[Website and demo](https://www.softwareplus.app/inbox-rail) · [Privacy policy](https://www.softwareplus.app/inbox-rail/privacy) · [License](LICENSE)

<br>

<img src="docs/images/sidebar.jpg" alt="Inbox Rail sidebar in Gmail showing five accounts, each with its own inbox and unread count">

</div>

## Why Inbox Rail

Gmail keeps your other accounts behind the profile menu, and opening each one usually means another tab. Inbox Rail is a Gmail account switcher that stays in view: every account sits in a sidebar beside your mail, and clicking one opens it in the same tab. Your inboxes stay separate, and nothing is forwarded or merged.

<p align="center">
<img src="docs/images/switch-accounts.jpg" width="49%" alt="Switching to the Work Gmail account from the sidebar with one click">
<img src="docs/images/avatar-strip.jpg" width="49%" alt="Sidebar collapsed to a strip of account avatars with unread badges">
</p>

<sub>Images show sample accounts and mail.</sub>

## Features

- **Every account in view.** Up to 10 signed-in Gmail accounts, each with its unread count.
- **One-click switching.** Open any account's Inbox, Starred, Sent, Drafts or other folders in the same tab.
- **Your labels.** Add the labels you use, with their Gmail colors and unread counts.
- **Compact mode.** Collapse the sidebar to a strip of avatars with unread badges.
- **Your layout.** Drag accounts into order, hide the ones you don't need, and give each a name and color.
- **Unread total** on the toolbar icon.
- **Light and dark.** Follows your Gmail theme.

Unread counts refresh about once a minute while Gmail is open, and when you return to a Gmail tab.

## Install

1. Open [Inbox Rail in the Chrome Web Store](https://chromewebstore.google.com/detail/inbox-rail/mlpmaendkagjoeengojofalkgbpkpbmg) and click **Add to Chrome**.
2. Open or reload [Gmail](https://mail.google.com). Your signed-in accounts appear in the sidebar.
3. To add another, click **Add account** at the bottom of the sidebar and sign in.

All accounts need to be signed in to the same Chrome profile.

## Keyboard shortcut

| Action | Windows, Linux, ChromeOS | Mac |
| --- | --- | --- |
| Show or hide the sidebar | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd> | <kbd>Option</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd> |

You can change it at `chrome://extensions/shortcuts`. Clicking the toolbar icon does the same thing.

## Privacy

Inbox Rail has no server, no analytics and no ads. It sends none of your data to us or to anyone else.

- **What it uses:** your account addresses, unread counts, profile picture addresses, and label names and colors. It gets them from Gmail, with the sign-in you already have.
- **What it doesn't use:** your messages. The Gmail pages and feed it loads can include message details such as subject lines. Inbox Rail ignores them and never stores or shows them. It never sees your password.
- **Where it's kept:** in Chrome's extension storage on your device. If you use Chrome sync, your sidebar settings can sync through your own Google account. They include the account addresses they apply to and the labels you chose. Unread counts and picture addresses don't sync.
- **Where it runs:** only on `mail.google.com`.

The source code is here for anyone to inspect. Read the [full privacy policy](https://www.softwareplus.app/inbox-rail/privacy).

## FAQ

**Is it free?**<br>
Yes, for personal and business use. There is no subscription and no Inbox Rail account.

**Does it merge my inboxes?**<br>
No. Each account keeps its own mail, folders and labels. Inbox Rail only switches between them.

**Why don't I see one of my accounts?**<br>
It may be signed in to a different Chrome profile, signed out, or hidden. Use **Add account** to sign in, or the eye icon at the top of the sidebar to choose which accounts show.

**Why does the unread count differ from my total unread mail?**<br>
If your inbox uses category tabs such as Promotions and Social, Inbox Rail counts only the Primary tab, as Gmail does. It starts doing this once you've opened that account's inbox.

**Does it work on phones?**<br>
No. It's an extension for Chrome on a computer.

## For developers

Inbox Rail is plain JavaScript with no dependencies and no build step.

<details>
<summary>Run it from source</summary>

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose this folder.
4. Open Gmail.

</details>

<details>
<summary>How it's built</summary>

| File | What it does |
| --- | --- |
| `manifest.json` | Extension setup and permissions |
| `content.js` | The sidebar inside Gmail: layout, rendering, profile pictures and labels |
| `feed.js` | Reads each account's unread count from Gmail's feed and caches it |
| `leave.js` | Avoids a needless "Leave site?" warning when switching accounts |
| `background.js` | Toolbar badge, keyboard shortcut, and a once-a-minute refresh |
| `options.html`, `options.js` | The settings page |
| `package.sh` | Builds the Chrome Web Store zip |

</details>

## Contributing

Suggestions and fixes are welcome. Open an issue, or fork the repo and send a pull request. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first: pull requests need your agreement to its terms before they can be merged.

Only the maintainer publishes to the Chrome Web Store, so a merged change reaches users with the next store release.

## License

Inbox Rail is source-available under the [Inbox Rail Source-Available License](LICENSE).

- **Free to use**, for personal use and inside your business.
- **Open to inspect.** Anyone can read and audit the source code.
- **Yours to adjust.** You can change it for your own private or internal use, and send improvements back here.
- **Not for redistribution.** Selling it, republishing it, or putting it or a modified version on an extension store needs written permission from SoftwarePlus Tech Inc.

This is a summary; the [LICENSE](LICENSE) file is what applies. Some portions also carry their own notices, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Gmail is a trademark of Google LLC. Inbox Rail is an independent project and is not affiliated with or endorsed by Google.
