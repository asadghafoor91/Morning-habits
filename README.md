# Today

A one-page tracker for a five-habit morning. No login, no tracking.
History is stored only on the phone; use **Total → Back up my history** to keep a copy elsewhere.

When a timer ends the next one starts, and the finished habit waits to be ticked off. The vote counts on the tick.

iPhones freeze a page when they lock or another app opens, so the finish alerts are notifications sent by a small Cloudflare service in `alerts/`. **Change order → Finish alerts** turns them off. With Today on screen, a piano chord plays instead. Nothing plays in the background, so dictation apps keep the microphone.

- `index.html` – the whole app
- `images/` – full-size pictures, loaded when one is tapped
- `sw.js` – lets it open instantly and offline, and shows the finish alerts
- `alerts/` – the service that sends them; the finish times of the running timers are all it is told
- `manifest.webmanifest`, `david-*.png` – home-screen name and icon

To put it online: repository **Settings → Pages → Deploy from a branch → main → / (root)**.

## Credits

- Icon: from ['David' by Michelangelo](https://commons.wikimedia.org/wiki/File:%27David%27_by_Michelangelo_Fir_JBU004.jpg) by Jörg Bittner Unna, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); cropped, cut out and made black and white.
- Inter typeface: The Inter Project Authors, SIL Open Font License 1.1. https://github.com/rsms/inter

The five habits run Sunday to Thursday. Friday and Saturday have their own screen without timers: three habits to tick off, focused AI minutes, and pages or minutes read. They add to the totals but never make or break a streak. The strip of dates at the top, or a sideways swipe, shows other days, up to 12 weeks ahead.

The timer sound is one piano chord, mixed from the [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) recordings by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

## People

The People tab holds no names in this code, because the code is public. The names, who I connected with on which day, and the notes come from the private Checklist server and open with its passcode. A copy stays on the phone so it works offline. It is not part of **Back up my history**.
