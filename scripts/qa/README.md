# Play-to-finish tests

Test tools that play every game to a real finish through the game's own code (no shortcuts), so the finish screen,
the saved result and the score post are the ones a player gets.

- `drivers.py`: one solver per game (101). Each makes the game's own moves from the puzzle's answer, or steers a simple bot for the action games.
- `play.py <games>`: plays the Easy level of each game to its finish card.
- `post.py <part> <parts> [games]`: plays as a brand-new player and records what each game sends to the leaderboard.
- `finish_audit.py`, `journey.py`: finish-screen audit and hub-to-finish journey.

Paths inside the scripts point at the folders they were first run from (`/tmp/sv`, `/tmp/au`, `/tmp/e2e`); change them before running.
