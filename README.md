# Take or Trap

[Play in your browser](https://dixit18.github.io/take-or-trap/) · [Rally Arcade](https://dixit18.github.io/rally-arcade/)

Choose whether the marked capture is worth playing. Watch the example line or select a move to step through the position. Keyboard controls are Left for Take, Right for Trap and Enter to continue.

The Classic set includes ten opening tactics. Daily, Blitz, Survival and friend challenges draw from 168 practice positions. Your scores, settings and missed positions stay on the device. This game does not use ad or analytics SDKs.

## Development

The canonical game is in docs. Serve it with `python -m http.server 8000 --directory docs --bind 127.0.0.1`. GitHub Pages publishes main /docs. Bump the cache name in sw.js whenever assets change. Maintain the ID order in puzzles.js, extra.js, pack.js. A record contains FEN, UCI moves, space-delimited SAN, the Take verdict, and an explanation. Never insert or remove a position in the middle because links use numeric IDs.

Test after installing playwright and python-chess, with Microsoft Edge available. Run `python tests/qa.py` and `python tests/chess_check.py`. The first test opens a local browser, writes preview images to a temporary folder and exercises replay, links, Blitz and scoring. The second validates every recorded move. Stockfish was used during editorial review. It is not shipped.

Android uses system WebView with local assets. See android/README.md. No user data is needed to play. Open an issue with the puzzle link, device and expected result if a move looks wrong.
