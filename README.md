# Pocket AI

A free AI chat app as a web page: no account, no key, no advertising, no tracking. It can live on the Home Screen of an iPhone with its own icon.

**Open the app:** the folder [`pocket-ai`](pocket-ai/) is the finished web page. GitHub Pages shows it under the address of this project, followed by `/pocket-ai/`.

## What is in here

| Folder | What it is |
|---|---|
| `pocket-ai/` | The finished app: one page, its icons, a PDF reader & `list.json` |
| `pocket-ai/list.json` | The live list. The app reads it at every start: models can be switched off, repaired or added here, without a new app |
| `source/app/` | The program behind the page. `npm ci`, then `node build.mjs` builds it again |
| `source/robot/` | A test robot. It can check all models once a day & renew `list.json`. It is not switched on |

## How the app stays up to date

1. **The page.** The app looks for a new version at every start & takes it by itself.
2. **The list.** At every start it reads `list.json`.
3. **The services.** At every start it asks Kilo, AI Horde & Pollinations which free models they offer now. New ones appear by themselves.
4. **The finder.** Settings, Services, "Find new free services" reads six public lists of free AI services. It tests every service that is new with two small sums & shows those that work. The user decides about each one, because chats would go there.

## Privacy

- Chats stay on the device of the user. This project never receives them.
- Questions go directly from the device to the free service that answers. Some of these services store them.
- The AI services do not learn the address of this page: all requests leave through a frame without an address. Only jsDelivr, which delivers Python when a program runs, can see it.
- An optional online copy of the chats is locked on the device (XChaCha20-Poly1305) before it goes to textdb.dev.

The licences of the parts by other people are in [`pocket-ai/LICENSES.txt`](pocket-ai/LICENSES.txt).
