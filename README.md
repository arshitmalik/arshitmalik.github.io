# Pocket AI

A free AI chat app as a web page: no account, no key, no advertising, no tracking. It can live on the Home Screen of an iPhone with its own icon.

**Open the app:** the folder [`pocket-ai`](pocket-ai/) is the finished web page. GitHub Pages shows it under the address of this project, followed by `/pocket-ai/`.

**See the daily check:** the same address, followed by `/pocket-ai/check.html`. A table shows every free model, its state, its last check & its next recheck.

## What is in here

| Folder | What it is |
|---|---|
| `pocket-ai/` | The finished app: one page, its icons & a PDF reader |
| `pocket-ai/list.json` | The live list. The robot writes it about every 24 hours, & the app reads it at every start |
| `pocket-ai/status.json` | The result of the last daily check: every model with its call address, limit, last check & next recheck. Free to use for other programs |
| `pocket-ai/check.html` | The page that shows this result |
| `pocket-ai/api.html` | The guide for **Pocket AI API**, with a test field |
| `pocket-ai/api.js` | The routing program of Pocket AI API. The shortcut loads it at every call, so it stays fresh |
| `pocket-ai/shortcuts/` | The two shortcuts, signed: **Pocket AI API** & ten examples |
| `source/app/` | The program behind the pages. `npm ci`, then `node build.mjs` builds it again |
| `source/robot/` | The robot, its memory (`state.json`) & its last report ([`report.md`](source/robot/report.md)) |
| `.github/workflows/` | The timetable of the robot. Delete the file in there to stop the robot |

## The robot: it needs nobody

It works on GitHub's computers, about every 24 hours. GitHub starts a timetable when it has a free place, often hours late. So the robot asks for 12 starts a day: the start nearest to 24 hours after the last check does the work, & the others end after some seconds. Each check does this:

1. **It tests every model** with two small sums, exactly as the app would ask it. A model that is busy gets three rounds.
2. **It repairs the list.** A model without a right answer on 3 different days goes off. It is tested again every day & comes back by itself.
3. **It takes in new free models** of the known services, after two sums & 20 hard school questions.
4. **It takes in new services.** It reads 7 public lists of free AI services. A new service without a key must answer right on 3 different days. Services without safety rules, doubtful resellers & services that are closed for web pages stay out.
5. **Two free AI models read the help pages** & write names, limits & privacy notes with the instructions in [`prompt.txt`](source/robot/prompt.txt). Both must agree, & a program checks every value. An AI model never writes program code here.
6. **It leaves out models that are only for trials.** Some free models carry a note such as "trial use only". They are off in the app & come back by themselves when the note goes. Everybody can switch the known ones on for a trial: Settings, Services.
7. **It writes** `list.json`, `status.json`, its memory & its report. Then the web page is built again.

When more than half of all services are silent at once, the fault is more likely on the robot's side, so it switches nothing off. A service can also lock out GitHub's computers & still answer a phone. So the app asks such a service itself once a day, & keeps it when it answers there. When the robot is silent for 36 hours, the app does the daily test on the device of the user.

## How the app stays up to date

1. **The page.** The app looks for a new version at every start & takes it by itself.
2. **The list.** At every start it reads `list.json`.
3. **The services.** At every start it asks Kilo, AI Horde & Pollinations which free models they offer now. New ones appear by themselves.
4. **New companies** come last in Auto. A switch in Settings, Services keeps them out.

## The button "Bribe the robot"

A glass button in the app & on the page *Daily check* opens a card with a QR code. There are two ways to pay the robot:

- **By UPI**, India's way to pay. The code & the UPI ID work in every Indian UPI app.
- **In friends**, for people in every country: the code & the link lead to the app.

It unlocks nothing, because nothing is locked. The page cannot see a payment. After some answers a small glass of tea makes a joke & asks. It stays silent after sad or worrying topics, makes at most 3 jokes a day, & stops for 90 days after a tip. The card has a link that stops the jokes for good.

The program is in [`source/app/src/tip/`](source/app/src/tip/). In your own copy, put your own UPI ID into `make_codes.py` there & run it once.

## Pocket AI API

One Apple Shortcut that other shortcuts call with *Run Shortcut*. It sends a request to free AI services, takes the next one when a service is busy, & gives the answer back.

- Text in, text out. Dictionary in, Dictionary out.
- Only `prompt` is needed. Optional: `model`, `system`, `messages`, `memory`, `image`, `page`, `search`, `temperature`, `max_tokens`, `think`, `json`, `choices`, `tools`, `team`, `timeout`, an own key & about 25 more.
- When the page of the routing program cannot be reached, a copy inside the shortcut does the work.

```json
{ "prompt": "How does the writer feel? The parcel came late & broken!", "choices": ["happy", "neutral", "angry"] }
```

```json
{ "status": "ok", "text": "angry", "choice": "angry", "choice_number": 3, "model": "Beam 1.0", "service": "Kilo", "seconds": 1.2 }
```

## Privacy

- The jokes of the tea glass count answers on the device only.
- Chats stay on the device of the user. This project never receives them.
- Questions go directly from the device to the free service that answers. Some of these services store them.
- The AI services do not learn the address of this page: all requests leave through a frame without an address. Only jsDelivr, which delivers Python when a program runs, can see it.
- An optional online copy of the chats is locked on the device (XChaCha20-Poly1305) before it goes to textdb.dev.

The licences of the parts by other people are in [`pocket-ai/LICENSES.txt`](pocket-ai/LICENSES.txt).
