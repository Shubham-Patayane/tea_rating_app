# Tea rating app

React app for logging tea tastings with friends, scores, results, and charts.

## Real-time sync on your Wi‑Fi (recommended)

One computer runs the **host**. Everyone opens the **same URL** in the browser (the host’s LAN address — not `localhost` on their own phone).

1. On the host, from this folder:
   ```bash
   npm install
   npm run dev
   ```
   This starts:
   - **API + WebSocket** on port **4000**
   - **Vite** on port **5173** (proxies `/api` and `/socket.io` to 4000)

2. In the terminal, find the **Network** line, e.g. `http://192.168.1.23:5173`.

3. **You and your friends** all open that URL on your phones/laptops. Add/edit/delete tastings — updates appear for everyone in real time.

4. Data is stored on the host at `server/data/teas.json`.

### One-port “party” build (optional)

Serve the built UI and API together on **4000** only:

```bash
npm run build
npm run start
```

Then share `http://<HOST_IP>:4000` on the LAN.

## Offline / no server

Create `.env.local`:

```
VITE_LOCAL_ONLY=true
```

Then:

```bash
npm run dev:local
```

Data stays in each browser’s `localStorage` (original behavior).

### Vite terminal: `ws proxy socket error` / `ECONNABORTED`

That usually means a Socket.io connection closed while Vite was proxying it (refresh, reconnect, tab close). It is often harmless if the app still updates live. This project uses **HTTP polling only in dev** to reduce that noise; `npm run start` (production) still prefers WebSockets.

## Scripts

| Command | Purpose |
|--------|---------|
| `npm run dev` | Sync server + Vite (use for Wi‑Fi sessions) |
| `npm run dev:local` | Vite only, local storage |
| `npm run dev:server` | API only (port 4000) |
| `npm run build` | Production frontend → `dist/` |
| `npm run start` | Production: API + static app on port 4000 |
