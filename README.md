# AHK UI Hub

Secure UI component hosting for AutoHotkey scripts.
Your source stays on the server — scripts fetch it at runtime using a secret key.

---

## How it works

```
Your AHK script
    → sends GET /api/ui?name=X&key=SECRET
    → Netlify serverless function validates key
    → returns AHK source code
    → loader writes to temp file + runs it
```

Source code is **never** shipped with your script.

---

## Deploy (5 min)

### 1. Push to GitHub

Fork or push this folder to a new GitHub repo.

### 2. Connect to Netlify

1. Go to [netlify.com](https://netlify.com) → New site from Git
2. Pick your repo
3. Build settings are auto-detected from `netlify.toml`

### 3. Set environment variables

In **Netlify → Site settings → Environment variables**, add:

| Variable | Value |
|---|---|
| `AHK_API_KEYS` | Comma-separated keys, e.g. `ahkui_abc123,ahkui_xyz456` |
| `AHK_UI_STORE` | JSON of `"name": "ahk source"` (see below) |

#### AHK_UI_STORE format

```json
{
  "NoTitleBar_Rounded": "; your ahk source here\nGui, +LastFound...",
  "Overlay_Dark": "; another component..."
}
```

Tip: use an online JSON minifier before pasting.

### 4. Deploy

Netlify auto-deploys on every push. Your endpoints will be:

```
https://YOUR-SITE.netlify.app/api/ui?name=X&key=Y
https://YOUR-SITE.netlify.app/api/list?key=Y
```

---

## AHK Usage

1. Copy `ahkui_loader.ahk` to your project directory
2. Add to your script:

```ahk
#Include ahkui_loader.ahk

AHKUIHub("https://your-site.netlify.app/api/ui", {
    key:  "ahkui_your_secret_key",
    name: "NoTitleBar_Rounded",
    exec: true
})
```

Set `exec: false` to get the source as a string instead of running it.

---

## Test UI Component

The `ahkui_loader.ahk` file includes a sample component in a comment block at the bottom.
Extract it, paste into the dashboard, and test your setup end to end.

**Features:**
- No title bar (`-Caption`)
- Draggable via `WM_LBUTTONDOWN` → `WM_NCLBUTTONDOWN`
- Rounded corners via `DwmSetWindowAttribute` (Windows 11)

---

## Security notes

- Keys are stored in Netlify env vars (never in source code)
- Invalid/missing keys return `403 Forbidden` with no hints
- Component names are sanitized (alphanumeric + `_-` only)
- `Cache-Control: no-store` prevents CDN from caching responses
- For production: lock `Access-Control-Allow-Origin` in `ui.js` to your domain

---

## File structure

```
ahk-ui-hub/
├── index.html                  ← landing page
├── dashboard.html              ← component manager UI
├── ahkui_loader.ahk            ← AHK loader stub
├── netlify.toml                ← redirects + build config
└── netlify/
    └── functions/
        ├── ui.js               ← main secure endpoint
        └── list.js             ← list component names
```
