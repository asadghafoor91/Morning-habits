# Today

A one-page tracker for a five-habit morning. No login, no server, no tracking.
History is stored only on the phone; use **Total → Back up my history** to keep a copy elsewhere.

When a timer ends the next one starts, and the finished habit waits to be ticked off. The vote counts on the tick.

While a timer runs, the app plays one near-silent track with the sound placed at each finish, because iPhones freeze a locked page but let audio go on. It pauses other audio; **Change order or sound → Sound when locked** turns it off.

- `index.html` – the whole app
- `images/` – full-size pictures, loaded when one is tapped
- `sw.js` – lets it open instantly and offline
- `manifest.webmanifest`, `david-*.png` – home-screen name and icon

To put it online: repository **Settings → Pages → Deploy from a branch → main → / (root)**.

## Credits

- Icon: from ['David' by Michelangelo](https://commons.wikimedia.org/wiki/File:%27David%27_by_Michelangelo_Fir_JBU004.jpg) by Jörg Bittner Unna, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); cropped, cut out and made black and white.
- Inter typeface: The Inter Project Authors, SIL Open Font License 1.1. https://github.com/rsms/inter

The five habits run Sunday to Thursday. Friday and Saturday have their own screen: one 2-hour block of building with AI per weekend (`BLOCK_EACH_DAY` in `index.html` changes that to one a day) and the pages and minutes read each day. The strip of dates at the top, or a sideways swipe, shows other days, up to 12 weeks ahead.
