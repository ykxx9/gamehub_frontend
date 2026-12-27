# Vyntrix (GameHub): Frontend

A game discovery website: browse, search, get a random pick, save games and publish your own. Built as our web development capstone. The API is in [gamehub_backend](https://github.com/ykxx9/gamehub_backend).

**Live site:** https://ykxx9.github.io/gamehub_frontend/home.html

## Demo login

| Email | Password |
|---|---|
| `demo@gamehub.local` | `demo123` |

The API runs on a free plan, so the first load can take about a minute.

## Pages & Features
- Home and Explore game catalogs (`home.html`, `explore.html`)
- Random game discovery (`random.html`)
- Add / edit / delete games (`add.html`)
- User authentication (`login.html`, `register.html`) and profile (`profile.html`)
- Saved game collection (`collection.html`), About (`about.html`), and Coming Soon (`comingsoon.html`)

## Tech Stack
- HTML / CSS / JavaScript
- Connects to the Flask backend (`gamehub_backend`) via `base_url` in `script.js`

## How to Run
Open `home.html` with a local static server (for example, VS Code Live Server or `python3 -m http.server`). To use a local backend instead of the hosted Render URL, update `base_url` in `script.js`.

## Contributors
- Yash Kumar (`ykxx9`)
- Moksh Ajmeria (`MokshAjmeria`)
