# Inbox Rail

All your Gmail™ accounts in one sidebar, right inside Gmail, with live unread counts and one-click switching.

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/mlpmaendkagjoeengojofalkgbpkpbmg)

Inbox Rail is free for personal and business use. It is source-available: anyone can read the code here and see exactly what it does. See the [license](LICENSE).

## Features

- Every signed-in account at a glance, with its unread count
- One click opens any account's Inbox, Starred, Sent, Drafts, Spam, Trash or your own labels, in the same tab
- Choose which folders show under each account
- Collapse the sidebar to a slim strip of avatars with unread badges
- Drag accounts into the order you want, hide the ones you don't need, and give each one a name and color
- Shows each account's profile picture (optional)
- Pick your own labels from a list, shown with their Gmail colors
- Total unread on the toolbar icon
- Follows Gmail's light or dark theme
- Show or hide it with Alt+Shift+A

## Privacy

Inbox Rail reads each account's unread count, from Gmail's own unread feed (`mail.google.com/mail/u/N/feed/atom`), using the sign-in you already have, and the address of your profile picture and your label names and colors, from the account's Gmail page. Inbox Rail loads that page in the background the first time and when you open its settings, and takes only those. The pictures load from Google. It doesn't read your emails, has no server, and sends nothing anywhere. Everything stays in Chrome's storage on your computer. Full policy: https://www.softwareplus.app/inbox-rail/privacy

## Run it from source

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose this folder.
4. Sign into all your Gmail accounts in one Chrome profile, then open Gmail.

## How it's built

| File | What it does |
| --- | --- |
| `manifest.json` | Extension setup and permissions |
| `content.js` | The sidebar inside Gmail: layout, rendering, settings |
| `feed.js` | Reads each account's unread count from Gmail's feed and caches it |
| `leave.js` | Avoids a needless "Leave site?" warning when switching accounts |
| `background.js` | Toolbar badge, keyboard shortcut, and a once-a-minute refresh |
| `options.html`, `options.js` | The settings page |

No build step and no dependencies: plain JavaScript.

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
