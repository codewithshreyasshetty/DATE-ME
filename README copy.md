# will-you-date-me — backend

Records the final answer (date, time, and food choice) that gets submitted
on the planner screen, so you don't have to rely only on the "let him know"
email link.

## What it does

- Serves your existing page (`public/index.html`) at `/`
- When the "set the date!" button is clicked, the page now also sends the
  chosen date/time/food to `POST /api/submit`, which appends it to
  `data/responses.json`
- You can view everything that's been submitted at
  `GET /api/responses?key=YOUR_ADMIN_KEY`

The "let him know 💌" mailto button still works exactly as before — this
just adds a second, more reliable record on the server.

## Setup

```bash
npm install
```

## Run

```bash
# optional: set your own admin key instead of the default "changeme"
export ADMIN_KEY=some-secret-key

npm start
```

Then open **http://localhost:3000** — that's your page now being served by
the backend. Any final "yes" answer submitted there gets saved.

To see everything that's been recorded:

```
http://localhost:3000/api/responses?key=some-secret-key
```

## Files

```
date-project/
├── server.js            # Express server + API routes
├── package.json
├── data/
│   └── responses.json   # where answers are stored (auto-created)
├── public/
│   └── index.html       # your page, with the fetch() call added
└── README.md
```

## Notes / things worth knowing

- Storage is a plain JSON file — fine for a personal project like this,
  but it isn't safe for concurrent high-traffic use or for storing
  sensitive data.
- The `/api/responses` route is protected only by a shared key in the URL,
  not real authentication. Don't reuse this pattern for anything that
  matters more than a cute date-planner.
- To deploy somewhere public (Render, Railway, Fly.io, a VPS, etc.), just
  make sure `ADMIN_KEY` is set as an environment variable there and that
  the `data/` folder is on persistent storage (some free hosts wipe the
  filesystem on every deploy/restart).
