# -*- coding: utf-8 -*-
"""Text for the /guides/ section. Edit here, then run: python3 scripts/build-guides.py .
Every rule statement below comes from the game's own How-to-play screen; the tips are
reasoning from those rules. Kiwi should review and add personal notes."""

GUIDES = [
 dict(slug='tally', game='Tally', family='Number', tag='Domino sum puzzle',
  title='How to play Tally: a daily domino sum puzzle',
  desc='Learn how Tally works, how to read the totals, and a simple order for solving each daily domino puzzle. Free, no sign-up.',
  intro='Tally is a daily number puzzle played with dominoes. You are given a tray of dominoes and a grid with a total at the end of every row and column. Your job is to place every domino so that each line adds up to its total.',
  sections=[
   ('The rules in short', [
    'Pick a domino from the tray, tap an empty cell to drop it in, and tap it again to spin it. Every domino from the tray has to be placed, and every row and column has to reach the number at its end.',
    'The buttons along the bottom help when you are stuck: Flip turns a domino around, To tray takes one back, Undo steps back, Clear empties the board, and Hints and Reveal are there for when you are stuck. There is also a short two-domino lesson if you have never played.']),
   ('A solving order that works', [
    ['Start with the extremes. A line with a very small total, or one close to the largest it can be, leaves you very little choice, so settle those first.',
     'Work from the ends of lines inward. Once a domino is down, subtract its dots from the total of both its row and its column. The totals shrink and the remaining choices narrow.',
     'Use the tray as information. If only one domino has a particular number of dots, it has to go somewhere that needs that number.',
     'When two placements both look possible, look at the other direction. A domino sits in a row and a column at once, so a placement that fits the row can still break the column.']]),
   ('Common mistakes', [
    ['Placing a domino because it fits one line, without checking the line crossing it.',
     'Forgetting to spin a domino. The same domino gives different numbers to a row and a column depending on which way it faces.',
     'Guessing early. On the harder levels, a wrong early guess costs more than a minute of thinking.']]),
  ],
  faq=[('Is Tally free?','Yes. Every puzzle is free and there is nothing to sign up for.'),
       ('When does the puzzle change?','A new set of puzzles appears each day, at midnight in your own time zone.'),
       ('Is there a related game?','Yes. Tally Slide, Tally Stack and Tally Duel use the same idea with different rules. See the Tally Slide guide for the sliding version.')],
  related=['slide','lineup','spark']),

 dict(slug='slide', game='Tally Slide', family='Number', tag='Domino sliding puzzle',
  title='How to play Tally Slide: sliding dominoes that add up',
  desc='A clear guide to Tally Slide: how the sliding works, how lines clear, how combos score, and tips for the daily run.',
  intro='Tally Slide takes the domino-sum idea of Tally and makes it move. Dominoes slide in from the edge, the whole board shifts, and your goal is to make a row or column add up to its number exactly so it clears.',
  sections=[
   ('The rules in short', [
    'Tap a square and the next domino slides in along that row. The whole board shifts with it. Tap again to drop it. Tap the Next domino to turn it: standing up, it slides in down a column instead.',
    'A row or column that adds up to its number exactly clears and scores that number. Each line shows what it still needs: a minus number such as -6 means 6 to go, and a plus number such as +2 means 2 over. You can also swipe up, down, left or right, and every domino slides as far as it can with the next one following.',
    'When a row clears, everything above drops down. When a column clears, the gap closes from the right. Clearing lines on moves in a row builds a combo of x2, x3 and x4. Clearing 2 lines at once scores double and 3 at once scores triple.']),
   ('Tips', [
    ['Read the -6 and +2 labels before every move. They tell you at a glance which lines are close and which are already over.',
     'Do not chase a clear with every move. A combo needs clears on consecutive moves, so setting up a second line before you finish the first can pay off.',
     'Remember that the board shifts when a domino slides in. A line that was one short can be pushed out of position by the move that was meant to fix it.',
     'Turn the Next domino before you choose the row. Whether it slides in along a row or down a column changes the whole move.']]),
   ('Runs and levels', [
    'A daily run is 60 dominoes, or fewer if nothing fits, and the daily run counts once. Practice is free. The level mode has 50 levels in 5 worlds, and each world adds a twist such as gems, double-value dominoes, a hold slot, odd dots, stones that block slides, and frozen dominoes that only a clear can free.']),
  ],
  faq=[('Do dominoes only have even dots here?','In Tally Slide the dots are 0, 2, 4 or 6, according to the how-to-play screen.'),
       ('Can I play it against someone?','Tally Duel uses the same sliding board and lets you play against a bot.')],
  related=['tally','lineup','twofold']),

 dict(slug='lineup', game='LineUp', family='Word', tag='Word grid game',
  title='How to play LineUp: the daily word grid with no repeated letters',
  desc='How LineUp works, what the colors mean, and a method for solving the daily word grid where no letter repeats in a column or box.',
  intro='LineUp is a daily word game with one extra rule that changes everything: every row is a hidden word, but no letter can repeat in a column or in a box. It plays a little like a crossword and a little like a number-placement puzzle, using letters.',
  sections=[
   ('The rules in short', [
    'Tap a row and type a word. After you guess, colors show how close that row is. Some letters are given to you in gold. A letter shown in red is a repeat that breaks the column or box rule.',
    'A wrong guess adds 5 seconds. The Hint button gives you a letter.']),
   ('How to think about it', [
    ['Start from the gold letters. They are fixed, so every word on their row and every column through them has to work around them.',
     'Use the column and box rule as a filter. If a letter is already in a column, no other row can use it in that column. That removes many candidate words before you type anything.',
     'Pick rows where the gold letters leave the fewest possible words, and guess those first. Each confirmed row tightens the rows around it.',
     'Treat a guess as a question. A wrong guess still gives you color clues, so a well-chosen wrong word can be worth the 5 seconds.',
     'Watch for red. Red means your word repeats a letter, so you can fix it before it costs you.']]),
   ('When you are stuck', [
    'Look at the columns instead of the rows. Writing down which letters each column can no longer use often shows that one row can only take a few letters in one spot. Keep Hint for the end, because it gives you a letter but not the thinking behind it.']),
  ],
  faq=[('Is LineUp like Wordle?','It shares the color clues, but here you solve several words at once and the column and box rule links them together.'),
       ('Are there other LineUp games?','Yes, LineUp Run and LineUp Duel use the same grid idea. LineUp also has a levels page.')],
  related=['twofold','tally','spark']),

 dict(slug='spark', game='Spark', family='Brain', tag='Fuse logic puzzle',
  title='How to play Spark: finding where the fuse was lit',
  desc='A guide to Spark, the daily fuse puzzle: how to read burn times and bomb seconds, and how to work backwards to find the match.',
  intro='In Spark every bomb shows the second it went off. The fuses between them have numbers too. Your job is to work back along the fuses and find the spot where the match was lit.',
  sections=[
   ('The rules in short', [
    'Each bomb shows when it blew. The number on a fuse is its burn time. Tap where the fuse was lit, then press Light it. Fewer lights is better. On the Hard and Insane levels there are two sparks, which means two lit spots.']),
   ('How to solve it', [
    ['Think in time, not in distance. Since a fuse number is how long it burns, the second a bomb goes off is the total burn time along the fuses from the lit spot to that bomb.',
     'Start at a bomb and walk backwards. Subtract the burn time of the fuse that reaches it. That tells you what the time must have been at the spot where that fuse begins.',
     'Check a second bomb. If two bombs share a stretch of fuse, their seconds must agree there. When they do not, your lit spot is wrong.',
     'On two-spark levels, split the bombs into two groups, one for each match, and solve each group on its own.']]),
   ('Why it is satisfying', [
    'There is no guessing speed here and no dexterity, only a short chain of subtraction. Once you see that the lit spot is the one place where all the numbers agree, the puzzle opens up.']),
  ],
  faq=[('What does "fewer lights is better" mean?','The rules say fewer lights is better, so the best result is to work the answer out first and press Light it as few times as you can.'),
       ('Is it hard?','The early levels are quick. Hard and Insane add a second spark and are worth saving for after you have the idea.')],
  related=['tally','lineup','pin']),

 dict(slug='pin', game='Pin', family='Sport', tag='3D putting puzzle',
  title='How to play Pin: learn how the green really rolls',
  desc='Tips for Pin, the daily 3D putting puzzle: how to aim off the dashed line, read the grain and contours, and sink three putts in as few strokes as possible.',
  intro='Pin is a putting puzzle in 3D. You sink three putts in as few strokes as you can, and every putt starts from a new spot. The twist is that the green has its own speed, slopes and grain, and the game only tells you how a flat, normal green would behave.',
  sections=[
   ('The rules in short', [
    'Drag on the green to aim. The dashed line shows how the putt would roll on a flat, normal green. Then putt and watch the real roll. That green has its own speed, slopes and grain, so the ball will not follow the dashed line.',
    'Use every miss to learn the green. Stripes show the grain direction, and contours show the shape of the green, not how strong the slope is. You can fine-tune your aim and pace with the left and right arrows and the minus and plus buttons.']),
   ('How to get better at it', [
    ['Treat the first putt as a test. The way it differs from the dashed line is the most useful information you will get all round.',
     'Compare, then adjust. Note how far the ball finished from where the dashed line said it would, then aim off by that much on the next spot.',
     'Look at the grain stripes. They show which way the grass lies, which affects how the ball slows down and how much it bends.',
     'Use the contours for direction only. They show where the green rises and falls, but a close pair of lines does not tell you the slope is steep.',
     'Use the fine-tune buttons for the last small change instead of dragging again. It is easier to repeat a small adjustment exactly.']]),
  ],
  faq=[('Does the green change each day?','Yes. A new putting puzzle appears every day, and every putt comes from a new spot.')],
  related=['darts','archery','spark']),

 dict(slug='twofold', game='Twofold', family='Word', tag='Two-theme word search',
  title='How to play Twofold: a word search with two hidden themes',
  desc='How Twofold works and how to solve it: finding words, sorting them into the right theme, and using span words and ringed letters.',
  intro='Twofold is a word search with a second job. Today\'s grid mixes two themes, and you only get a clue for each. You find every word in the grid and sort each one into the theme it belongs to.',
  sections=[
   ('The rules in short', [
    'Drag through touching letters, sideways, up, down or diagonally, to spell a word. You can also tap letters one by one and tap the last one again. When you find a word that fits a theme, tap the theme to sort it. A wrong sort costs 5 seconds.',
    'Each theme has a span word that names it and stretches from the left edge of the grid to the right edge. Find it and the theme\'s name appears. Ringed letters are where a Theme 1 word and a Theme 2 word cross, so both words use that letter. Every other letter belongs to exactly one word.']),
   ('Tips', [
    ['Look for the span words first. Each runs the full width of the grid, so they are easier to spot, and finding one tells you what its theme is.',
     'Do not sort until you know the theme. A wrong sort costs 5 seconds, so it is cheaper to wait than to guess.',
     'Use the ringed letters. A ring is a crossing between the two themes, which tells you that the two words through it belong to different themes.',
     'Count what is left. The counters show how many words remain in each theme, so you know when one theme is finished.',
     'Use Show a word only when you are stuck. It outlines one word for you.']]),
  ],
  faq=[('Do I get a word list?','No. You get a clue for each theme instead of a list of words, so part of the puzzle is working out what belongs.'),
       ('Which directions can a word run?','The how-to-play screen says to drag through touching letters sideways, up, down or diagonally.')],
  related=['lineup','tally','spark']),

 dict(slug='darts', game='Darts', family='Sport', tag='Daily darts game',
  title='How to play Darts: beat the daily rival to zero',
  desc='A guide to Darts in 3D: how aiming works, why the darts pull the same way each day, and how to finish on a double without going bust.',
  intro='Darts is a daily 3D darts game. You race a rival to zero. You throw three darts, then they do, and everyone faces the same rival each day. The last dart has to land in a double or the bull.',
  sections=[
   ('The rules in short', [
    'Drag anywhere on the picture to move the sight, or nudge it with the arrow keys. Your hand sways and lifts as you breathe, so press Throw when the sight settles and glows green.',
    'Every day the darts pull the same way. The white ring shows where the sight was, so you aim off by the gap. The chalkboard keeps the score.',
    'You must finish exactly on zero with a double or the bull. If you go past zero, or leave 1, the turn is bust.']),
   ('Why leaving 1 is a bust', [
    'A double always scores an even number, and the bull counts as a double too. Leaving 1 means no double can finish, so the turn is lost. This is also why it helps to leave yourself an even number as you get close to zero.']),
   ('Tips', [
    ['Spend your first dart working out the pull. Note the gap between the white ring and where the dart landed, then aim off by that amount.',
     'Remember the ring layout. Triples are the thin inner ring and doubles are the thin outer ring.',
     'Plan the finish early. Aim to leave an even number so one double can finish it. Leaving 40 needs double 20, and leaving 32 needs double 16.',
     'Expect more shake on a finish. The rules say your hand shakes more when you need a double, so wait for the sight to settle before you throw.',
     'Use the target. The game shows a number of darts to beat.']]),
  ],
  faq=[('Do I play the same rival as everyone else?','Yes. Everyone faces the same rival each day.'),
       ('Who throws first?','You do.')],
  related=['archery','pin','tally']),

 dict(slug='archery', game='Archery', family='Sport', tag='Daily archery game',
  title='How to play Archery: draw, settle and loose against the daily rival',
  desc='How to play Archery in 3D: drawing the bow, waiting for the sight to settle, reading the wind, and outscoring the daily rival over nine arrows.',
  intro='Archery is a daily 3D archery game. You and the day\'s rival each shoot nine arrows, in three ends of three, and the higher score wins. The rival shoots after each of your arrows, and everyone faces the same rival each day.',
  sections=[
   ('The rules in short', [
    'Hold the button to draw the bow. The picture zooms in and the sight appears. Drag anywhere on the picture to move the sight, or nudge it with the arrow keys.',
    'The sight is wild at first, then settles and glows green. Let go then. If you hold too long, your arm starts to shake. The gold center is worth 10, and gold is 9 and 10. The X is the inner ten.',
    'The wind carries every arrow sideways. The flags and the windsock show it, and longer ranges drift further. The white ring shows where the sight was, so you aim off by the gap.']),
   ('Tips', [
    ['Wait for green. Releasing while the sight is still wild is the quickest way to drop points.',
     'Do not hold on. A held draw makes your arm shake, so if you miss the green moment, let the sight settle again.',
     'Read the wind before you aim. Look at the flags and windsock first, then move the sight upwind of the gold.',
     'Learn from each arrow. The gap between the white ring and where the arrow landed is the wind and drift you need to correct for.',
     'Look at the range. Longer ranges drift further, so allow more correction there.']]),
  ],
  faq=[('How is it scored?','The gold center is worth 10, and gold is 9 and 10. The X is the inner ten. Highest total over nine arrows wins.'),
       ('How do I see the wind?','Flags and a windsock show it. Longer ranges drift further.')],
  related=['darts','pin','tally']),
]
