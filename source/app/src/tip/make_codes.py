"""Makes codes.js: the QR codes of the tip card, as rows of hex. Each one holds an address of the kind upi://pay
   for a private UPI ID; "app" holds the address of the app, for friends. Error correction H, so that the logo may cover the middle.
   For your own copy of this project: change ID to your own UPI ID, APP to your own address, & run   python3 make_codes.py codes.js   (needs: pip install segno)"""
import segno, sys, pathlib
ID, NAME, APP = 'arshit@superyes', 'PocketAI', 'https://arshitmalik.github.io/pocket-ai/'
out = []
for am in ['', '11', '21', '51', '101', 'app']:
    text = APP if am == 'app' else f'upi://pay?pa={ID}&pn={NAME}' + (f'&am={am}.00' if am else '') + '&cu=INR'
    c = segno.make(text, error='h', micro=False, boost_error=False, version=6); m = [[1 if v else 0 for v in row] for row in c.matrix]; n = len(m); assert n == 41, n
    rows = [f"{int(''.join(map(str, r)), 2):011x}" for r in m]; out.append((am or 'any', text, ''.join(rows)))
js = "/* Made by make_codes.py. QR codes with 41 x 41 fields, level H, 11 hex digits a row. */\nexport const UPI = '" + ID + "', APP = '" + APP + "', N = 41, TEXT = {\n" + ',\n'.join(f"  {k!r}: {t!r}" for k, t, _ in out) + "\n}, CODES = {\n" + ',\n'.join(f"  {k!r}: '{r}'" for k, _, r in out) + "\n};\nexport const grid = k => { const s = CODES[k], g = new Uint8Array(N * N); for (let y = 0; y < N; y++) { const v = BigInt('0x' + s.slice(y * 11, y * 11 + 11)); for (let x = 0; x < N; x++) g[y * N + x] = Number((v >> BigInt(N - 1 - x)) & 1n); } return g; };\n"
pathlib.Path(sys.argv[1]).write_text(js); print(len(js), 'characters')
