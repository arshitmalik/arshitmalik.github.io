# Pocket AI

A free AI chat app as a web page: no account, no key, no advertising, no tracking. It can live on the Home Screen of an iPhone with its own icon.

**Open the app:** the folder [`pocket-ai`](pocket-ai/) is the finished web page. GitHub Pages shows it under the address of this project, followed by `/pocket-ai/`.

**See the daily check:** the same address, followed by `/pocket-ai/check.html`. A table shows every free model, its state, its last check & its next recheck.

## What is in here

| Folder | What it is |
|---|---|
| `pocket-ai/` | The finished app: one page, its icons & the folder `lib/` with parts that load only when a tool needs them |
| `pocket-ai/list.json` | The live list. The robot writes it about every 24 hours, & the app reads it at every start |
| `pocket-ai/status.json` | The result of the last daily check: every model with its call address, limit, last check & next recheck. Free to use for other programs |
| `pocket-ai/check.html` | The page that shows this result |
| `pocket-ai/tools/` | Small tools for photos, PDF, money, dates, units, text & more. Each one is a page of its own & works on the device. `tools/` without a name shows all of them |
| `pocket-ai/api.html` | The guide for **Pocket AI API**, with a test field |
| `pocket-ai/api.js` | The routing program of Pocket AI API. The shortcut loads it at every call, so it stays fresh |
| `pocket-ai/shortcuts/` | The two shortcuts, signed: **Pocket AI API** & ten examples |
| `source/app/` | The program behind the pages. `npm ci`, then `node build.mjs` builds it again |
| `source/robot/` | The robot, its memory (`state.json`) & its last report ([`report.md`](source/robot/report.md)) |
| `.github/workflows/` | The timetable of the robot. Delete the file in there to stop the robot |

## What the chat can do

- **Answers from many free models.** Auto picks the right one for each question & takes the next one when a service is busy. Three models can check each other.
- **Web search, deep research, photos & files:** PDF, Word, Excel, PowerPoint, text & code. A program in Python can open the files that you add & gives new files back.
- **Answers without a model:** sums, percentages, GST, loans, units, dates, times in other cities, exchange rates & the weather come at once.
- **Answers that you can use:** tables become Excel files & charts, lists can be ticked off, answers become Word files or pictures. Flashcards, quizzes, mind maps, flow charts, timelines & calendar entries are drawn in the chat.
- **Small apps:** 11 are ready to use: shared costs, a money notebook, a focus timer, habits, a countdown, attendance, a score sheet, a lucky wheel, a drawing board, mental sums & the game 2048. A page that a model wrote runs in the same locked window & can be kept beside them.
- **Sharing:** a chat or an answer becomes a link. The text lies inside the link, behind the sign #, so no server gets or keeps it.
- **Order:** folders with a note that the models know, search in all chats, good answers, a second try from any answer, an own library of prompts, about 90 ready ideas. Chats from ChatGPT & Claude can be brought along.

## Tools: one page for one job

People often search the web for a small helper: *make my photo 50 KB*, *EMI calculator*, *how many days until*. Each of these helpers is a page of its own under [`pocket-ai/tools/`](pocket-ai/tools/), without an account, advertisements or tracking. The same tools open inside the app, & the app offers one by itself when the words or the file fit.

- Files stay on the device. A tool that must ask a public service says so on its page, before it asks.
- Each tool is one file in [`source/app/src/tool/`](source/app/src/tool/). Its calculations are small functions with tests beside them. The parts that all tools share lie in [`source/app/src/kit/`](source/app/src/kit/).
- The page for photos & signatures shows the sizes that some well-known forms ask for, with the source & the day on which it was read. A form can change its rule, so compare before you send.

<!--TOOLS-->
136 tools at the moment:

- **Photos:** [Background remover](https://arshitmalik.github.io/pocket-ai/tools/background-remover.html), [HEIC to JPG](https://arshitmalik.github.io/pocket-ai/tools/heic-to-jpg.html), [Image compressor](https://arshitmalik.github.io/pocket-ai/tools/image-compressor.html), [Image converter](https://arshitmalik.github.io/pocket-ai/tools/image-converter.html), [Image cropper](https://arshitmalik.github.io/pocket-ai/tools/image-cropper.html), [Image resizer](https://arshitmalik.github.io/pocket-ai/tools/image-resizer.html), [Passport size photo maker](https://arshitmalik.github.io/pocket-ai/tools/passport-photo-maker.html), [Photo & signature resizer](https://arshitmalik.github.io/pocket-ai/tools/photo-resizer.html), [PNG to JPG](https://arshitmalik.github.io/pocket-ai/tools/png-to-jpg.html), [Signature resizer](https://arshitmalik.github.io/pocket-ai/tools/signature-resizer.html), [WebP to JPG](https://arshitmalik.github.io/pocket-ai/tools/webp-to-jpg.html)
- **PDF & papers:** [Compress PDF](https://arshitmalik.github.io/pocket-ai/tools/compress-pdf.html), [Image to PDF](https://arshitmalik.github.io/pocket-ai/tools/image-to-pdf.html), [Merge PDF](https://arshitmalik.github.io/pocket-ai/tools/merge-pdf.html), [PDF to JPG](https://arshitmalik.github.io/pocket-ai/tools/pdf-to-jpg.html), [Split PDF](https://arshitmalik.github.io/pocket-ai/tools/split-pdf.html)
- **Video & sound:** [Audio cutter](https://arshitmalik.github.io/pocket-ai/tools/audio-cutter.html), [Compress video](https://arshitmalik.github.io/pocket-ai/tools/compress-video.html), [Mute video](https://arshitmalik.github.io/pocket-ai/tools/mute-video.html), [Trim video](https://arshitmalik.github.io/pocket-ai/tools/trim-video.html), [Video to MP3](https://arshitmalik.github.io/pocket-ai/tools/video-to-mp3.html)
- **Money:** [Cash counter](https://arshitmalik.github.io/pocket-ai/tools/cash-counter.html), [Compound interest calculator](https://arshitmalik.github.io/pocket-ai/tools/compound-interest-calculator.html), [Currency converter](https://arshitmalik.github.io/pocket-ai/tools/currency-converter.html), [Discount calculator](https://arshitmalik.github.io/pocket-ai/tools/discount-calculator.html), [Electricity bill calculator](https://arshitmalik.github.io/pocket-ai/tools/electricity-bill-calculator.html), [EMI calculator](https://arshitmalik.github.io/pocket-ai/tools/emi-calculator.html), [FD calculator](https://arshitmalik.github.io/pocket-ai/tools/fd-calculator.html), [GST calculator](https://arshitmalik.github.io/pocket-ai/tools/gst-calculator.html), [Hourly to salary calculator](https://arshitmalik.github.io/pocket-ai/tools/hourly-to-salary-calculator.html), [Inflation calculator](https://arshitmalik.github.io/pocket-ai/tools/inflation-calculator.html), [Profit margin calculator](https://arshitmalik.github.io/pocket-ai/tools/profit-margin-calculator.html), [RD calculator](https://arshitmalik.github.io/pocket-ai/tools/rd-calculator.html), [Salary hike calculator](https://arshitmalik.github.io/pocket-ai/tools/salary-hike-calculator.html), [Simple interest calculator](https://arshitmalik.github.io/pocket-ai/tools/simple-interest-calculator.html), [SIP calculator](https://arshitmalik.github.io/pocket-ai/tools/sip-calculator.html), [Split expenses](https://arshitmalik.github.io/pocket-ai/tools/split-expenses.html), [Tip calculator](https://arshitmalik.github.io/pocket-ai/tools/tip-calculator.html)
- **Numbers & study:** [Area calculator](https://arshitmalik.github.io/pocket-ai/tools/area-calculator.html), [Attendance calculator](https://arshitmalik.github.io/pocket-ai/tools/attendance-calculator.html), [Average calculator](https://arshitmalik.github.io/pocket-ai/tools/average-calculator.html), [CGPA to percentage](https://arshitmalik.github.io/pocket-ai/tools/cgpa-to-percentage.html), [Fraction calculator](https://arshitmalik.github.io/pocket-ai/tools/fraction-calculator.html), [GPA calculator](https://arshitmalik.github.io/pocket-ai/tools/gpa-calculator.html), [LCM & HCF calculator](https://arshitmalik.github.io/pocket-ai/tools/lcm-hcf-calculator.html), [Marks percentage calculator](https://arshitmalik.github.io/pocket-ai/tools/marks-percentage-calculator.html), [Number base converter](https://arshitmalik.github.io/pocket-ai/tools/number-base-converter.html), [Number to words](https://arshitmalik.github.io/pocket-ai/tools/number-to-words.html), [Percentage calculator](https://arshitmalik.github.io/pocket-ai/tools/percentage-calculator.html), [Quadratic equation solver](https://arshitmalik.github.io/pocket-ai/tools/quadratic-equation-solver.html), [Roman numerals converter](https://arshitmalik.github.io/pocket-ai/tools/roman-numerals-converter.html), [Scientific calculator](https://arshitmalik.github.io/pocket-ai/tools/scientific-calculator.html), [Statistics calculator](https://arshitmalik.github.io/pocket-ai/tools/statistics-calculator.html), [Triangle calculator](https://arshitmalik.github.io/pocket-ai/tools/triangle-calculator.html), [Volume calculator](https://arshitmalik.github.io/pocket-ai/tools/volume-calculator.html)
- **Dates & time:** [Age calculator](https://arshitmalik.github.io/pocket-ai/tools/age-calculator.html), [Alarm clock](https://arshitmalik.github.io/pocket-ai/tools/alarm-clock.html), [Calendar maker](https://arshitmalik.github.io/pocket-ai/tools/calendar-maker.html), [Countdown timer](https://arshitmalik.github.io/pocket-ai/tools/countdown-timer.html), [Date calculator](https://arshitmalik.github.io/pocket-ai/tools/date-calculator.html), [Day of the week](https://arshitmalik.github.io/pocket-ai/tools/day-of-the-week.html), [Days between dates](https://arshitmalik.github.io/pocket-ai/tools/days-between-dates.html), [Hours calculator](https://arshitmalik.github.io/pocket-ai/tools/hours-calculator.html), [Interval timer](https://arshitmalik.github.io/pocket-ai/tools/interval-timer.html), [Online timer](https://arshitmalik.github.io/pocket-ai/tools/online-timer.html), [Pomodoro timer](https://arshitmalik.github.io/pocket-ai/tools/pomodoro-timer.html), [Stopwatch](https://arshitmalik.github.io/pocket-ai/tools/stopwatch.html), [Time calculator](https://arshitmalik.github.io/pocket-ai/tools/time-calculator.html), [Time zone converter](https://arshitmalik.github.io/pocket-ai/tools/time-zone-converter.html), [Unix timestamp converter](https://arshitmalik.github.io/pocket-ai/tools/unix-timestamp-converter.html), [Week number](https://arshitmalik.github.io/pocket-ai/tools/week-number.html), [Working days calculator](https://arshitmalik.github.io/pocket-ai/tools/working-days-calculator.html), [World clock](https://arshitmalik.github.io/pocket-ai/tools/world-clock.html)
- **Units:** [Area converter](https://arshitmalik.github.io/pocket-ai/tools/area-converter.html), [Cooking converter](https://arshitmalik.github.io/pocket-ai/tools/cooking-converter.html), [Data storage converter](https://arshitmalik.github.io/pocket-ai/tools/data-storage-converter.html), [Height converter](https://arshitmalik.github.io/pocket-ai/tools/height-converter.html), [Land area converter](https://arshitmalik.github.io/pocket-ai/tools/land-area-converter.html), [Length converter](https://arshitmalik.github.io/pocket-ai/tools/length-converter.html), [Speed converter](https://arshitmalik.github.io/pocket-ai/tools/speed-converter.html), [Temperature converter](https://arshitmalik.github.io/pocket-ai/tools/temperature-converter.html), [Unit converter](https://arshitmalik.github.io/pocket-ai/tools/unit-converter.html), [Volume converter](https://arshitmalik.github.io/pocket-ai/tools/volume-converter.html), [Weight converter](https://arshitmalik.github.io/pocket-ai/tools/weight-converter.html)
- **Text:** [Case converter](https://arshitmalik.github.io/pocket-ai/tools/case-converter.html), [Character counter](https://arshitmalik.github.io/pocket-ai/tools/character-counter.html), [Emoji picker](https://arshitmalik.github.io/pocket-ai/tools/emoji-picker.html), [Fancy text generator](https://arshitmalik.github.io/pocket-ai/tools/fancy-text-generator.html), [Find & replace](https://arshitmalik.github.io/pocket-ai/tools/find-and-replace.html), [Lorem ipsum generator](https://arshitmalik.github.io/pocket-ai/tools/lorem-ipsum-generator.html), [Morse code translator](https://arshitmalik.github.io/pocket-ai/tools/morse-code-translator.html), [Remove duplicate lines](https://arshitmalik.github.io/pocket-ai/tools/remove-duplicate-lines.html), [Remove line breaks](https://arshitmalik.github.io/pocket-ai/tools/remove-line-breaks.html), [Reverse text](https://arshitmalik.github.io/pocket-ai/tools/reverse-text.html), [Sort lines](https://arshitmalik.github.io/pocket-ai/tools/sort-lines.html), [Speech to text](https://arshitmalik.github.io/pocket-ai/tools/speech-to-text.html), [Symbol picker](https://arshitmalik.github.io/pocket-ai/tools/symbol-picker.html), [Text cleaner](https://arshitmalik.github.io/pocket-ai/tools/text-cleaner.html), [Text compare](https://arshitmalik.github.io/pocket-ai/tools/text-compare.html), [Text repeater](https://arshitmalik.github.io/pocket-ai/tools/text-repeater.html), [Text to speech](https://arshitmalik.github.io/pocket-ai/tools/text-to-speech.html), [Word counter](https://arshitmalik.github.io/pocket-ai/tools/word-counter.html)
- **Codes & web:** [Barcode generator](https://arshitmalik.github.io/pocket-ai/tools/barcode-generator.html), [Base64 encode & decode](https://arshitmalik.github.io/pocket-ai/tools/base64-encode-decode.html), [Color converter](https://arshitmalik.github.io/pocket-ai/tools/color-converter.html), [Hash generator](https://arshitmalik.github.io/pocket-ai/tools/hash-generator.html), [JSON formatter](https://arshitmalik.github.io/pocket-ai/tools/json-formatter.html), [Password generator](https://arshitmalik.github.io/pocket-ai/tools/password-generator.html), [Password strength checker](https://arshitmalik.github.io/pocket-ai/tools/password-strength-checker.html), [QR code generator](https://arshitmalik.github.io/pocket-ai/tools/qr-code-generator.html), [QR code scanner](https://arshitmalik.github.io/pocket-ai/tools/qr-code-scanner.html), [URL encoder & decoder](https://arshitmalik.github.io/pocket-ai/tools/url-encoder-decoder.html), [UUID generator](https://arshitmalik.github.io/pocket-ai/tools/uuid-generator.html)
- **Tests for your device:** [Internet speed test](https://arshitmalik.github.io/pocket-ai/tools/internet-speed-test.html), [Keyboard tester](https://arshitmalik.github.io/pocket-ai/tools/keyboard-tester.html), [Microphone test](https://arshitmalik.github.io/pocket-ai/tools/microphone-test.html), [My device info](https://arshitmalik.github.io/pocket-ai/tools/my-device-info.html), [Screen test](https://arshitmalik.github.io/pocket-ai/tools/screen-test.html), [Typing test](https://arshitmalik.github.io/pocket-ai/tools/typing-test.html), [Webcam test](https://arshitmalik.github.io/pocket-ai/tools/webcam-test.html)
- **Papers for work:** [Invoice generator](https://arshitmalik.github.io/pocket-ai/tools/invoice-generator.html), [Meeting cost timer](https://arshitmalik.github.io/pocket-ai/tools/meeting-cost-timer.html), [Online notepad](https://arshitmalik.github.io/pocket-ai/tools/online-notepad.html), [Resume maker](https://arshitmalik.github.io/pocket-ai/tools/resume-maker.html), [Timetable maker](https://arshitmalik.github.io/pocket-ai/tools/timetable-maker.html), [To-do list](https://arshitmalik.github.io/pocket-ai/tools/to-do-list.html)
- **Fun & luck:** [Coin flip](https://arshitmalik.github.io/pocket-ai/tools/coin-flip.html), [Dice roller](https://arshitmalik.github.io/pocket-ai/tools/dice-roller.html), [Guitar tuner](https://arshitmalik.github.io/pocket-ai/tools/guitar-tuner.html), [Metronome](https://arshitmalik.github.io/pocket-ai/tools/metronome.html), [Online piano](https://arshitmalik.github.io/pocket-ai/tools/online-piano.html), [Random number generator](https://arshitmalik.github.io/pocket-ai/tools/random-number-generator.html), [Spin the wheel](https://arshitmalik.github.io/pocket-ai/tools/spin-the-wheel.html), [Sudoku](https://arshitmalik.github.io/pocket-ai/tools/sudoku.html), [Tambola number caller](https://arshitmalik.github.io/pocket-ai/tools/tambola-number-caller.html), [Tic-tac-toe](https://arshitmalik.github.io/pocket-ai/tools/tic-tac-toe.html)
<!--/TOOLS-->

## The Studio: more than 20 tools beside the chat

| Tool | Who does the work | Limit |
|---|---|---|
| Film from a topic, with pictures, moving camera, voice, captions & music | The device. Only the script & the pictures come from free services | None. The free painter makes one picture every 45 seconds, & fewer when many people order at once. With an own free key of Agnes AI or Hugging Face, a faster painter works first. When the film is about knowledge, a second, thinking model checks every sentence before anything is painted or spoken |
| AI video, song, sound effect, 3-D object, changing a photo | Public demos at Hugging Face: SANA-Video 2.5, LTX 2.5, MiniMax H3, ACE Music, Stable Audio 3, TRELLIS 2, FLUX.3 Klein, Qwen Image 2.1, Z-Image | The free graphics time of Hugging Face: about 2 minutes a day without an account, 5 with a free one |
| AI video of 5, 8 or 12 seconds & large pictures, **only with the person's own free key of Agnes AI** | Agnes Video 2.5 Flash, Agnes Image 2.5 Flash | The price list of the maker says 0 for both. It names a limit for each minute & no number for the day. The offer can end |
| Decide: compare, yes or no, rate, sort, find in a photo | The decision model Valen Decision 1.5. When it is silent, up to 5 text models vote | None known |
| Forecast from your own numbers | The device (Chronos 2 small). A free text model reads the numbers & explains the result | None |
| Voice, listening & subtitles, cut-out with a repair by touch, enlarging, living photo | The device (Supertonic 3, Whisper, IS-Net, SlimSAM, Real-ESRGAN, Depth Anything V2) | None |
| Slides: a topic, a text or a file becomes a PowerPoint file with pictures & notes, or a PDF | A free text model plans them, the free painter makes the pictures, the device writes the file | The limits of the free models |
| Podcast: two voices talk about a topic, a file or a web page | A free text model writes the talk, the device speaks it (Supertonic 3) | The limits of the free models |
| Talk (hands-free) & the interpreter for two people | The browser listens, or Whisper on the device. A free text model answers or translates. The device speaks | The limits of the free models |
| A photo for a form (exact KB & pixels), photos to PDF, QR codes, crop & hide | The device | None |

A model for the device is loaded only after a tap on a button that names its size (5 to 252 MB). Then it works without internet. The program is in [`source/app/src/studio/`](source/app/src/studio/). All demos & models are plain data in `kinds.js` there, so the live list can switch a broken one off or repair it.

Photos of people can be changed or moved only by demos with a safety filter that nobody can switch off. Films, videos & pictures get a small glass label "Made with AI". A switch in the settings leaves it out; then the app reminds the person to say it.

## The robot: it needs nobody

It works on GitHub's computers, about every 24 hours. GitHub starts a timetable when it has a free place, often hours late. So the robot asks for 12 starts a day: the start nearest to 24 hours after the last check does the work, & the others end after some seconds. Each check does this:

1. **It tests every model** with two small sums, exactly as the app would ask it. A model that is busy gets three rounds.
2. **It repairs the list.** A model without a right answer on 3 different days goes off. It is tested again every day & comes back by itself.
3. **It takes in new free models** of the known services, after two sums & 20 hard school questions.
4. **It takes in new services.** It reads 7 public lists of free AI services. A new service without a key must answer right on 3 different days. Services without safety rules, doubtful resellers & services that are closed for web pages stay out.
5. **Two free AI models read the help pages** & write names, limits & privacy notes with the instructions in [`prompt.txt`](source/robot/prompt.txt). Both must agree, & a program checks every value. An AI model never writes program code here.
6. **It marks models that are only for trials.** The owners of some free models write "trial use only". The robot tests the known ones too. In the app they stand at the end of the model list with the tag "Trial": everybody can pick one & try it, but Auto never uses them by itself. A switch in Settings, Services lets Auto use them, for a trial of one's own.
7. **It looks at the Studio.** Does every demo run, & does it still take the same orders? A demo with new rules goes off at once, a silent one on the second day. Both come back by themselves. The decision models get three real questions. For Agnes AI it reads the public price list: when a price is not 0 any more, the app stops using that model. The robot orders no video, because that uses up graphics time that everybody shares.
8. **It writes** `list.json`, `status.json`, its memory & its report. Then the web page is built again.

When more than half of all services are silent at once, the fault is more likely on the robot's side, so it switches nothing off. A service can also lock out GitHub's computers & still answer a phone. So the app asks such a service itself once a day, & keeps it when it answers there. When the robot is silent for 36 hours, the app does the daily test on the device of the user.

## How the app stays up to date

1. **The page.** The app looks for a new version at every start & takes it by itself.
2. **The list.** At every start it reads `list.json`.
3. **The services.** At every start it asks Kilo, AI Horde & Pollinations which free models they offer now. New ones appear by themselves.
4. **New companies** come last in Auto. A switch in Settings, Services keeps them out.

## Who pays for this?

Nobody gets a bill. The app has no server & no hidden key: the device of each person asks free public services directly, up to their daily limits. Most limits count for each internet connection. AI videos, songs & 3-D objects are made by public demos on the graphics cards of Hugging Face, which gives everybody about 2 minutes a day without an account. Films, voices & cut-outs run on the person's own device. The pages & the robot run on GitHub, on its free plan for public projects.

## The button "Bribe the robot"

A glass button in the app & on the page *Daily check* opens a card with a QR code. There are two ways to pay the robot:

- **By UPI**, India's way to pay. The code & the UPI ID work in every Indian UPI app.
- **In friends**, for people in every country: the code & the link lead to the app.

It unlocks nothing, because nothing is locked. The page cannot see a payment. After some answers a small glass of tea makes a joke & asks. It stays silent after sad or worrying topics, makes at most 3 jokes a day, & stops for 90 days after a tip. The card has a link that stops the jokes for good.

The program is in [`source/app/src/tip/`](source/app/src/tip/). In your own copy, put your own UPI ID into `make_codes.py` there & run it once.

## Pocket AI API

One Apple Shortcut that other shortcuts call with *Run Shortcut*. It sends a request to free AI services, takes the next one when a service is busy, & gives the answer back.

- Text in, text out. Dictionary in, Dictionary out.
- Only `prompt` is needed. Optional: `model`, `system`, `messages`, `memory`, `image`, `page`, `search`, `temperature`, `max_tokens`, `think`, `json`, `choices`, `decide`, `items`, `scale`, `tools`, `team`, `timeout`, an own key & about 25 more.
- When the page of the routing program cannot be reached, a copy inside the shortcut does the work.

```json
{ "prompt": "How does the writer feel? The parcel came late & broken!", "choices": ["happy", "neutral", "angry"] }
```

```json
{ "status": "ok", "text": "angry", "choice": "angry", "choice_number": 3, "model": "Beam 1.0", "service": "Kilo", "seconds": 1.2 }
```

A decision model gives every answer a probability, sorts a list or gives a mark:

```json
{ "prompt": "Which folder fits?", "items": ["Electricity bill", "Photo of the dog"], "choices": ["Bills", "Pets"] }
```

```json
{ "status": "ok", "groups": { "Bills": ["Electricity bill"], "Pets": ["Photo of the dog"] }, "count": 2, "model": "Valen Decision 1.5 4B", "seconds": 1.4 }
```

## Privacy

- The jokes of the tea glass count answers on the device only.
- Chats stay on the device of the user. This project never receives them.
- Questions go directly from the device to the free service that answers. Some of these services store them.
- The AI services do not learn the address of this page: all requests leave through a frame without an address. Only jsDelivr & PyPI can see it: they deliver Python & its parts, & jsDelivr also the letter tables that a few PDF files need.
- When the browser listens (dictation, Talk, the interpreter), its maker can get the sound: Apple for Safari, Google for Chrome. Where the browser cannot listen, a model on the device does it.
- A web search goes to Bing or Brave through the page reader Defuddle, to Google News through rss2json, to Wikipedia or DuckDuckGo, & sometimes to two public search tools on Hugging Face. A link that you send is opened by Defuddle or by one of these two tools, so never send a secret link.
- The weather comes from Open-Meteo. When a question names no place, or one that it does not know, wttr.in is asked: it guesses the place from the internet address. Exchange rates come from ExchangeRate-API, coin prices from CoinGecko. They get at most the name of the place, never the rest of the chat.
- **People here:** the number on the first screen comes from the free counter [Abacus](https://v2.jasoncameron.dev/abacus). Each device tells it "one more" once in 10 minutes & once a day. It gets no name, no number of the device, no word of a chat & not the address of this page, but like every website it sees the internet address. *Settings, People here* switches it off. A browser that asks not to be followed (Global Privacy Control, Do Not Track) is not counted. The pages of the small tools have no counter.
- Files made in the chat (Word, Excel, PowerPoint, PDF, pictures), QR codes, scans & photos for forms are made on the device.
- Descriptions & photos for AI videos, songs, 3-D objects & changed photos go to the public demo that makes them. Films, voices, subtitles, cut-outs & enlarged pictures are made on the device, & their files never leave it. Two things do go to a free text model first: the numbers for a forecast, so that it can read & explain them, & Hindi in English letters, before a voice reads it.
- An optional key of Hugging Face or Agnes AI stays on the device & goes only to that company. With a key of Agnes AI, descriptions of videos & pictures go there, never photos. Agnes AI can use them to train its models.
- An optional online copy of the chats is locked on the device (XChaCha20-Poly1305) before it goes to textdb.dev.

The licences of the parts by other people are in [`pocket-ai/LICENSES.txt`](pocket-ai/LICENSES.txt).
