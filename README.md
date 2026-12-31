# Beyond Games

A public browser-game portal for independent games by Grympha. Each game retains its own repository and save system.


### Optional usage analytics
The public game/portal entry pages offer adult opt-in Google Analytics, disabled by default. Declining does not affect gameplay or cloud saves. Privacy & analytics preferences are shared on the same website; they can be changed at any time. Game events contain a fixed game identifier and event name only, plus sanitized page/referral metadata. No player identity, scores, answers, company/band names or saved game content are intentionally sent. No ads or Google Signals. Guest analytics counts are browser-based estimates, not exact people; offline and opted-out visits are not recorded. Cloud, feedback and recovery pages do not load the tag.

Installation is done from each game's own URL, not the catalogue; each teaser includes a direct link and device-specific instructions. Keep game manifest IDs and scopes separate. Same-origin apps share storage; never recommend clearing browser/site data as an install fix.

### Dedicated installable launcher
The regular homepage remains the shareable catalogue (not an app manifest). Install Beyond Games Hub from /hub/; it has manifest ID, start URL and scope /hub/, avoiding the game scopes. The hub mirrors the catalogue and teaser HTML; regenerate with python scripts/refresh-hub.py after portal edits. Its cache is limited to hub routes and shared catalogue assets. The old root app, if previously installed by the browser, must be removed by the user after backups, retaining website storage.
