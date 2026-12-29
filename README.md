# Today

A one-page tracker for a five-habit morning. No login, no server, no tracking.
History is stored only on the phone; use **Total → Back up my history** to keep a copy elsewhere.

When a timer ends the next one starts, and the finished habit waits to be ticked off. The vote counts on the tick.

While a timer runs, the app plays one near-silent track with the sound placed at each finish, because iPhones freeze a locked page but let audio go on. It pauses other audio, and can stop a dictation app from using the microphone, so it stays off during Checklist and never restarts from behind another app; **Change order → Sound when locked** turns it off.

- `index.html` – the whole app
- `images/` – full-size pictures, loaded when one is tapped
- `sw.js` – lets it open instantly and offline
- `manifest.webmanifest`, `david-*.png` – home-screen name and icon

To put it online: repository **Settings → Pages → Deploy from a branch → main → / (root)**.

## Credits

- Icon: from ['David' by Michelangelo](https://commons.wikimedia.org/wiki/File:%27David%27_by_Michelangelo_Fir_JBU004.jpg) by Jörg Bittner Unna, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); cropped, cut out and made black and white.
- Inter typeface: The Inter Project Authors, SIL Open Font License 1.1. https://github.com/rsms/inter

The five habits run Sunday to Thursday. Friday and Saturday have their own screen without timers: three habits to tick off, focused AI minutes, and pages or minutes read. They add to the totals but never make or break a streak. The strip of dates at the top, or a sideways swipe, shows other days, up to 12 weeks ahead.

The timer sound is one piano chord, mixed from the [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) recordings by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
