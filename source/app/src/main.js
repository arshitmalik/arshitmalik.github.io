import { start } from './ui.js';
start().catch(e => { const a = document.getElementById('app'); a.style.padding = '24px'; a.textContent = 'Pocket AI could not start: ' + (e && e.message || e); console.error(e); });
