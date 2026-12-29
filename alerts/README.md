# Today alerts

A small Cloudflare Worker that sends Today's notifications. When a timer starts, the page sends it the finish time of each habit still to come; it sends one notification at each. It keeps only those times, the wording and the phone's notification address, and drops them once the last alert is sent.

## Setup
Cloudflare dashboard: Workers & Pages > Create application > GitHub > `Morning-habits`. Name it `today-alerts` and set the root directory to `alerts`, then deploy. There are no keys or passwords to add.
Opening the Worker's address should say "Today's alerts service is running." If that address changes, change `ALERTS` in `../index.html` too.
