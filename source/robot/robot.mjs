/* Starts the daily check. START = which line of the timetable started it (empty = by hand, "push" = the program changed) */
import fs from 'fs'; import { fileURLToPath } from 'url'; import { go } from './work.mjs';
let runs = []; try { runs = JSON.parse(fs.readFileSync(process.env.RUNS, 'utf8')).workflow_runs || []; } catch (e) {}   // GitHub's list of the last starts
const r = await go({ root: fileURLToPath(new URL('../../', import.meta.url)), start: process.env.START || '', runs, id: +process.env.GITHUB_RUN_ID || 0 }); if (r.line) fs.writeFileSync(process.env.LINE_FILE || '/tmp/robot-line.txt', r.line); process.exit(0);
