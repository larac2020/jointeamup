# Reels source (find_athlete_team, get_found_solo)
Editable source for `reel_find_athlete_team_v6.mp4` and `reel_get_found_solo_v6.mp4`.
Restored from the saved v5 reel source. Only the logo changed:
- Light app screens (phone header, notification): `logo_final_dark_lime.svg`. This is the approved `logo_final.svg` with only the TU stroke recolored to #111111. It sits on a transparent background with no badge.
- Dark end card: `logo_final.svg`, the approved file unchanged (white TU, lime arrow). No circle behind it.
Render: copy this folder to /tmp/reels-build. Then link the fonts with `ln -s /tmp/creative-fonts /tmp/fonts`. Then run
`python3 cap2.py teamb video out.mp4` and `python3 cap2.py "solo&v=4" video out.mp4`.
Each render has silent AAC audio, runs at 30 fps and is 1080x1920.
