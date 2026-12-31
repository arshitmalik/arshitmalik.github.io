/* The ready-made small apps: short name, name, what it does, sign, colour. The pages themselves are a lazy part (index.js). */
export const MINIS = [
  ['split', 'Share the costs', 'Who paid, who owes whom', '\u20b9$', 262], ['money', 'Money notebook', 'What you spend, by kind & month', '\u00a4', 150], ['focus', 'Focus timer', 'Work in rounds, rest between', '25', 338], ['habits', 'Habits', 'Small things, every day', '\u2713', 28],
  ['days', 'Days until', 'Exams, birthdays & trips', '31', 206], ['attend', 'Attendance', 'How many classes can I miss?', '%', 188], ['scores', 'Score sheet', 'Points of any game', '\u2605', 44], ['wheel', 'Lucky wheel', 'Chance picks a name or a dinner', '?', 300],
  ['board', 'Drawing board', 'Draw with the finger', '\u270e', 226], ['sums', 'Quick sums', 'Train your head for a minute', '\u00d7', 12], ['2048', '2048', 'A game for the train', '2', 172]
].map(([k, n, d, s, h]) => ({ k, n, d, s, h }));
