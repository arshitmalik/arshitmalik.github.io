/* Starts the daily check. START = which timetable started it (empty = by hand, "push" = the program changed) */
import fs from 'fs'; import { fileURLToPath } from 'url'; import { go } from './work.mjs';
const r = await go({ root: fileURLToPath(new URL('../../', import.meta.url)), start: process.env.START || '' }); if (r.line) fs.writeFileSync(process.env.LINE_FILE || '/tmp/robot-line.txt', r.line); process.exit(0);
