# How to run the car rental project

This app has a **Node/Express API** (`server`) and a **React + Vite** front end (`client`). The API uses **Microsoft SQL Server** via Sequelize.

---

## 1. Prerequisites

- **Node.js** (LTS recommended), with `npm` available in the terminal.
- **SQL Server** installed and running, and a login that can create/use the database (the server can create the database if it does not exist).
- **Two terminals** (or two VS Code integrated terminal tabs): one for the server, one for the client.

---

## 2. Install dependencies

From the project root, install each app once (or after copying the project to a new PC):

```powershell
cd server
npm install
```

```powershell
cd client
npm install
```

---

## 3. Configure the server (`server/.env`)

Create a file named **`.env`** inside the **`server`** folder (same folder as `package.json`).

**Required variables**

| Variable       | Purpose |
|----------------|---------|
| `DB_USER`      | SQL Server login user (required; app exits if missing). |
| `DB_PASSWORD`  | SQL Server login password (required). |
| `JWT_SECRET`   | Secret string used to sign auth tokens (use a long random value in production). |

**Optional variables** (defaults shown)

| Variable    | Default              | Notes |
|-------------|----------------------|--------|
| `PORT`      | `5000`               | HTTP port for the API. |
| `DB_SERVER` | `.`                  | SQL Server host (`localhost`, machine name, or IP). |
| `DB_PORT`   | `1433`               | SQL Server port. |
| `DB_NAME`   | `mercedes_platform`  | Database name; created automatically if missing. |

**Example `server/.env`**

```env
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret

DB_SERVER=.
DB_PORT=1433
DB_NAME=mercedes_platform
DB_USER=your_sql_login
DB_PASSWORD=your_sql_password
```

Ensure SQL Server allows the connection you expect (TCP enabled if remote, firewall rules, etc.).

---

## 4. Configure the client (`client/.env`)

Create **`client/.env`** (you can copy **`client/.env.example`**).

Point the UI at your API base URL (must include `/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

If you change `PORT` on the server, update this URL to match.

Restart the Vite dev server after changing `.env`.

---

## 5. Start the backend

```powershell
cd server
npm run dev
```

You should see a successful SQL connection message and **Server running on port 5000** (or your `PORT`).

- Health check in the browser: `http://localhost:5000/` → JSON saying the backend is online.

---

## 6. Start the frontend

In a **second** terminal:

```powershell
cd client
npm run dev
```

Open the URL Vite prints (usually **`http://localhost:5173`**).

---

## 7. Production-style commands (optional)

- **API:** `cd server` then `npm start` (runs `node src/index.js` without nodemon).
- **Client build:** `cd client` then `npm run build` → output in `client/dist`.
- **Preview built client:** `cd client` then `npm run preview`.

---

## Troubleshooting

- **Server exits on startup:** Check `DB_USER` / `DB_PASSWORD`, SQL Server is running, and `DB_SERVER` / `DB_PORT` are correct.
- **Client cannot reach API:** Confirm the server is running, CORS is open by default, and `VITE_API_URL` matches the server address and includes `/api`.
- **Auth errors:** Ensure `JWT_SECRET` is set and stable (changing it invalidates existing tokens).
