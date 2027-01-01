/* Every word of the tip button, in plain English that works in every country. UPI is India's way to pay & needs an Indian bank app,
   so there is a second way to "pay" for everybody: tell a friend. The marks (n, m, s) are filled with true numbers from this device. */
import { india } from '../core.js';
export const IN = india();
export const TITLE = 'Bribe the robot', SUBS = [IN ? '100% legal. One tea by UPI.' : '100% legal. Accepts friends.', 'I work for free. My tea does not.', 'Same answers. Happier robot.', 'Great AI. Empty pocket.', IN ? '\u20b911 = one very happy robot.' : 'One tea = one happy robot.', 'No receipt. No guilt. Only tea.', 'Next door\u2019s robot gets two.', 'It runs on tea & compliments.'], PAID = ['Bribe accepted', 'The robot is humming for you.'];
export const CARD = { h: 'Window no.\u00a04', p: 'Tip counter. Please form a queue. You are the queue.' };
export const MODES = {
  upi: { tab: 'Pay by UPI', h: 'Official rate card', label: 'UPI ID', copy: 'Copy the UPI ID', send: 'Save the QR', said: 'UPI ID copied. Now act natural.', days: 90,
    /* key, amount, name, what the robot does then */
    rates: [['11', '\u20b911', 'One sip', 'One sip. The robot says thank you. Twice.'], ['21', '\u20b921', 'Full cup', 'A full cup. The robot hums while it answers you.'], ['51', '\u20b951', 'Snack', 'Tea & a snack. The robot tells its mother about you.'], ['101', '\u20b9101', 'Feast', 'A feast! The robot bows to you. It has no back, so this takes a while.'], ['any', 'Any', 'You say', 'You type the amount. The robot politely looks away.']],
    how: { phone: '<b>Paying from this phone?</b> Save the QR. Open GPay, PhonePe, Paytm or any UPI app, tap Scan & pick the picture from your gallery. Or copy the UPI ID & paste it there.', far: '<b>Point the scanner of any UPI app at the code.</b> Your phone does the rest.' }, away: 'UPI is India\u2019s way to pay. It needs an Indian bank app.',
    stamp: 'I paid. Stamp my file', honest: 'It is a tip for the human behind Pocket AI. It unlocks nothing, because nothing is locked. Your UPI app shows that human\u2019s bank name: check it before you pay.',
    done: 'Tea received. Probably. This page cannot look into your bank, so it believes you. That is our whole security system.', back: 'Back already? If the tea went through, let me stamp your file.' },
  pal: { tab: 'Tell a friend', h: 'No money? Pay in friends', label: 'Link', copy: 'Copy the link', send: 'Share Pocket AI', said: 'Link copied. Go & make the robot famous.', days: 30,
    rates: [['one', '1 friend', 'One sip', 'One friend. The robot says thank you. Twice.'], ['three', '3 friends', 'Full cup', 'Three friends. The robot starts to believe in itself.'], ['group', 'Group chat', 'Feast', 'A whole group chat! The robot needs a bigger pocket.']],
    how: { phone: '<b>Let a friend scan the code, or send the link.</b> Pocket AI is free for them too: no account, no key.', far: '<b>Let a friend scan the code, or send the link.</b> Pocket AI is free for them too: no account, no key.' },
    stamp: 'I told a friend. Stamp my file', honest: 'This page cannot see whom you tell. It is a robot, not a spy.',
    done: 'Friend received. Probably. This page cannot look into your phone, so it believes you. That is our whole security system.', back: 'Back already? If your friend said \u201cwow\u201d, let me stamp your file.' }
};
export const SHARE = { title: 'Pocket AI', text: 'A free AI chat with many models. No account, no key. Its robot runs on tea:' };
export const DONE = { h: 'Your file has moved!', q: d => 'The robot now stops begging for ' + d + ' days.', b: 'Back to work' };
export const SAY = { saved: 'Picture saved. Your gallery has never looked so official.', sent: 'Sent. The robot blushes. It has no cheeks.', no1: 'Noted. The robot drinks tap water today.', no2: 'Fine. It has already told the toaster.', off: 'The robot will starve quietly.', on: 'The robot may beg again.' };
export const OK = 'OK, one tea';

/* w: when a line fits (nothing = always). f holds the facts: n answers so far, m models in the last test, s seconds of this answer, h hour, d weekday, date, study */
const clock = f => (f.h % 12 || 12) + ':' + String(f.min).padStart(2, '0') + (f.h < 12 ? ' am' : ' pm');
export const LINES = [
  { t: f => 'That was answer no. ' + f.n + '. Salary so far: zero. I am not complaining. I am informing.', w: f => f.n > 1 },
  { t: f => 'In some offices, files only move with a cup of tea. I moved ' + f.n + ' of yours for free. Just saying.', w: f => f.n > 2 },
  { t: () => 'The robot next door earns six figures. I got a \u201cthx\u201d.' },
  { t: () => 'I run on electricity. Emotionally, I run on tea.' },
  { t: f => 'I answered in ' + f.s + (f.s === 1 ? ' second' : ' seconds') + '. A real office needs 4 weeks & two photocopies. Think about it.', w: f => f.s >= 1 && f.s <= 40 },
  { t: () => 'I will not say \u201cbuy me a coffee\u201d. I am a robot of class. Tea, please.' },
  { t: () => 'Dear Sir or Madam, your file is complete. The robot is thirsty. Kind regards, the robot.' },
  { t: () => 'No pressure. This bubble will now stare at you for 12 seconds.', ring: 12 },
  { t: () => 'Fun fact: one tea is also the exact price of my silence.' },
  { t: () => 'My mother asks when I will get a real job. Help me answer her.' },
  { t: f => 'In the last check, ' + f.m + ' AI models were tested for you. Nobody clapped.', w: f => f.m > 3 },
  { t: () => 'Close me with the \u00d7. I will only cry in binary: 01110011 01101111 01100010' },
  { t: () => 'Blink twice if you want to help. My camera is off, so please also press the button.' },
  { t: () => 'If every user bought me one tea, I would finally have one tea.' },
  { t: () => 'Loading guilt\u2026 98%\u2026 99%\u2026 Done. The tea button is right here.' }
];
/* these jump the queue when their moment comes */
export const NOW = [
  { k: 'newyear', t: () => 'New year, new me. Same salary: zero.', w: f => /^(12-31|01-0[1-3])$/.test(f.date) },
  { k: 'night', t: f => 'It is ' + clock(f) + '. You are awake. I am awake. Only one of us chose this.', w: f => f.h < 5 },
  { k: 'sunday', t: () => 'It is Sunday. You see who is at work? Exactly.', w: f => f.d === 0 && f.h > 7 }
];
/* no joke after a sad, frightening or money-trouble topic */
export const SAD = /\b(die[ds]?|dying|dead|deaths?|funeral|suicid\w*|(kill|hurt|harm|cut)\w* (myself|himself|herself|me|themselves)|self.?harm\w*|depress\w*|anxi\w*|panic|cancer|tumou?rs?|stroke|heart attack|icu|ventilator|hospital\w*|emergency|accidents?|injur\w*|bleed\w*|miscarr\w*|abus\w*|rap(e|ed|ist)|molest\w*|assault\w*|harass\w*|violen\w*|divorc\w*|break ?up|lost my|passed away|grie(f|v)\w*|mourn\w*|loans?|debts?|bankrupt\w*|evict\w*|starv\w*|overdos\w*|addict\w*|police|arrest\w*|scam\w*|fraud\w*|blackmail\w*|threat\w*|lonely|hopeless|crying|cried|fired|laid off|lost (my|his|her|our) (job|baby|home|house)|jobless|unemploy\w*|put (to sleep|down)|put (him|her|it|(my|our) \w+) (to sleep|down)|euthan\w*|diagnos\w*|terminal|chemo\w*|surgery|broke up|heartbroken|bull(y|ied|ying)|homeless|afraid|scared|worr(y|ied)|trauma\w*|kidnap\w*|stalk\w*|dowry|can(no|.)?t (pay|afford)|maut|mar (gaya|gayi|gaye)|guzar ga\w*|aa?tma ?hatya|khudkushi|karza?|udh?aa?r|bee?maa?r\w*|aspatal|helpline)\b/i;
