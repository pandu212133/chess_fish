# SmallFish Studio 6.0 — offline intelligence beta
Cumulative update of 5.3. NVIDIA UI and network calls removed; settings retains a button to delete the previously saved encrypted key. Existing game library and storage names retained. Export a backup before upgrading.

Upload extracted contents to the existing chess_fish repository root, including hidden .github/workflows/main.yml (Finder Cmd+Shift+period shows hidden files). Replace old files. GitHub Settings > Pages > Source: GitHub Actions. Commit and wait for green deployment. Open https://pandu212133.github.io/chess_fish/?v=6.0 online once to cache assets. Chess.com sync requires internet. Offline analysis requires successful initial asset caching.

New coach detects isolated/doubled/passed pawns, open/semi-open rook files, geometrically undefended attacked pieces, potential double attacks and bishop pair. These are heuristic observations, not proof of tactical wins. Existing Academy, calculation lab, PGN, reports, themes and mobile interface retained in source. Comprehensive ECO database and advanced endgame/pin/skewer detectors are not yet implemented. See TEST-REPORT.txt for actual test scope.
