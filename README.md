# TraderFX

A cryptocurrency marketplace for buying and selling Bitcoin, Ethereum and Tether (USDT) against the Nigerian Naira. It includes per-user BTC/ETH/USDT wallets, a Naira wallet, an admin control panel for rates, transactions and orders, and a small shop that takes crypto payments.

- **Server:** Node.js, Express, Sequelize (MySQL/MariaDB)
- **Client:** React 16 single-page app built with webpack 5 and Materialize CSS
- **Crypto:** bitcore-lib (BTC), ethers v6 (ETH and USDT)

## Requirements

- Node.js 22.12 or newer (`node -v`)
- MySQL 8+ or MariaDB 10.6+

## Quick start

```bash
git clone <this-repo> traderfx
cd traderfx
npm install
cp .env.example .env
```

Open `.env` and set at least the database values (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`). `SESSION_SECRET` can stay empty in development but is required in production.

Next, create an empty database and a user for it. In the MySQL/MariaDB shell:

```sql
CREATE DATABASE traderfx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'traderfx'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT ALL PRIVILEGES ON traderfx.* TO 'traderfx'@'localhost';
```

If your `.env` user is allowed to create databases, `npm run db:create` does the same thing.

Then create the tables, load the starter data, build the client and start the server:

```bash
npm run migrate
npm run seed
npm run build
npm start
```

Open http://localhost:1027 (or the `PORT` you set).

### Signing in

| Who | Where | How |
| --- | --- | --- |
| Admin | `/control/signin.html` | `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`. If you left `ADMIN_PASSWORD` empty, `npm run seed` prints a generated one. |
| Customers | `/signup.html` | Register a new account. Each new account gets its own BTC, ETH and USDT wallets. |

If you haven't configured SMTP (`MAIL_HOST`) or Twilio, emails and SMS messages are **printed to the server console** instead of sent. That includes the signup verification PIN and password-reset PINs, so you can complete those flows locally without either service.

### What `npm run seed` adds

| Seeder | Data | Needed? |
| --- | --- | --- |
| admin | The first admin account | Yes |
| rate | Sample buy/sell rates (edit them in the control panel) | Yes |
| path | Derivation counters for platform payment addresses | Yes |
| product | 12 hardware wallets (Ledger, Trezor and others) in a "Hardware Wallets" category, with sample naira prices | Optional demo data |
| user | 24 sample customers (`demo1@example.com` … `demo24@example.com`) for the admin lists | Optional demo data |

Run the seeders once. Running them again inserts duplicates. To start over:

```bash
npm run rollback:all && npm run migrate && npm run seed
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the server (`src/index.js`) |
| `npm run dev` | Start the server in development mode with auto-restart on file changes |
| `npm run build` | Production build of the React client into `public_html/assets` |
| `npm run start:client` | Rebuild the client on every change (development build if `NODE_ENV=development`) |
| `npm run db:create` | Create the database named in `.env` |
| `npm run migrate` | Run all pending migrations |
| `npm run seed` | Run all seeders |
| `npm run rollback` | Undo the last migration |
| `npm run rollback:all` | Undo all migrations (drops every table) |
| `npm run setup` | `migrate` + `seed` + `build` in one go |

## Configuration

All configuration comes from environment variables, which are loaded from `.env`. [`.env.example`](.env.example) lists every variable and documents each one. In short:

- **Required:** `NODE_ENV`, `PORT`, `SESSION_SECRET` (production), the `DB_*` settings (or a single `DATABASE_URL`), and `ADMIN_EMAIL`/`ADMIN_PASSWORD` for the first seed.
- **Optional integrations:** the app boots and runs without these. The matching feature stays off until you add the keys.

| Variables | Used for |
| --- | --- |
| `MAIL_*` | Emails: signup PINs, password resets, admin security codes |
| `TWILIO_*` | SMS phone verification |
| `ETHEREUM_RPC_URL` | Sending ETH/USDT and reading USDT balances (any mainnet JSON-RPC: Infura, Alchemy, a public node) |
| `ETHERSCAN_API_KEY` | ETH/USDT balances and transaction history |
| `BITCOIN_XPUB`, `ETHEREUM_XPUB` | Your platform's extended public keys. Addresses where customers send coins they sell are derived from these. |
| `COIN_KEY`, `COIN_SECRET` | CoinPayments checkout in the shop |
| `FLUTTERWAVE_*`, `PAYSTACK_PRIVATE_KEY` | Naira card payments |
| `TAWK_EMBED_ID` | Tawk.to live-chat widget |

`PWA_NAME`, `CONTACT_EMAIL`, `WHATSAPP_NUMBER`, `FLUTTERWAVE_PUBLIC_KEY` and `ETHERSCAN_API_KEY` are compiled into the browser bundle, so run `npm run build` again after changing them.

## Development

Run the server and the client watcher in two terminals, with `NODE_ENV=development` in `.env`:

```bash
npm run dev
```

```bash
npm run start:client
```

The server code is in `src/` (`routers/` → `middlewares/` controllers → `database/models/`). The React app is in `src/client/`. Migrations and seeders are in `src/database/`, and `.sequelizerc` points `sequelize-cli` at them.

## Running with Docker

The [`Dockerfile`](Dockerfile) builds the React client and produces a Node 22 Alpine image that runs as a non-root user. Settings are passed at runtime with `--env-file`. The values compiled into the browser bundle are build arguments instead: `PWA_NAME`, `CONTACT_EMAIL`, `WHATSAPP_NUMBER`, `FLUTTERWAVE_PUBLIC_KEY` and `ETHERSCAN_API_KEY`.

```bash
docker build -t traderfx \
  --build-arg PWA_NAME="TraderFX" \
  --build-arg ETHERSCAN_API_KEY=your-etherscan-key \
  .
```

Before running, adjust `.env` for the container:

- Set `NODE_ENV=production` and a `SESSION_SECRET`.
- `DB_HOST` must be reachable from inside the container. `127.0.0.1` is the container itself. For a database on the Docker host, use `host.docker.internal` (on Linux, also add `--add-host=host.docker.internal:host-gateway` to the commands below). The database user must also be allowed to connect from a non-local address, for example `'traderfx'@'%'` instead of `'traderfx'@'localhost'`.
- Don't put quotes around values. `--env-file` keeps them as part of the value.

Then create the tables, seed once, and start the app:

```bash
docker run --rm --env-file .env traderfx npm run migrate
docker run --rm --env-file .env traderfx npm run seed
docker run -d --name traderfx --env-file .env -p 1027:1027 \
  -v traderfx-uploads:/app/public_html/uploads/images \
  traderfx
```

The `traderfx-uploads` volume keeps product images uploaded through the admin panel when you replace the container. After an upgrade, rebuild the image and run `npm run migrate` the same way before starting the new container.

## Deploying

1. Provision a MySQL/MariaDB database and set the `DB_*` variables (or `DATABASE_URL`). Use `DB_SSL=true` for managed databases that require TLS.
2. Set `NODE_ENV=production`, a long random `SESSION_SECRET`, and your integration keys.
3. Build and migrate: `npm ci && npm run build && npm run migrate`. Seed once on the first deploy.
4. Start with `npm start`. Serve it over HTTPS behind your platform's proxy. `TRUST_PROXY=true` (the default) makes secure cookies work behind it. Production builds redirect plain HTTP to HTTPS on every host except localhost.

Sessions use express-session's in-memory store. Restarting the process logs everyone out, and the store does not work across multiple instances. Before scaling out, switch to a persistent store such as `connect-session-sequelize`.

The `pg` and `pg-hstore` drivers are installed, so `DB_DIALECT=postgres` should work. It has not been tested end to end; MySQL/MariaDB is what the app was built and tested on.

## Known limitations: read before handling real money

This project dates from 2020 to 2022. The dependencies are up to date (see below), but some of the application's own design choices are not suitable for production funds as they stand:

- **Passwords** are hashed with unsalted MD5 (`AuthController.encryptPassword`). Move to bcrypt or argon2 before any real use.
- **Wallet recovery phrases are stored in plaintext.** The app is custodial: each user's BIP-39 mnemonic is in `users.phrase` / `users.usdt_phrase`. Anyone with database access controls those funds.
- **Verification PINs** are generated with `Math.random()` rather than a cryptographically secure generator.
- **Some third-party APIs it calls no longer exist.** Bitcoin UTXO lookup and broadcast go through `insight.bitpay.com`, which has shut down. In-browser BTC balances go through `cors-anywhere.herokuapp.com`, which is no longer open to the public. Sending BTC and showing BTC balances need a new provider (for example mempool.space or Blockstream Esplora).
- `ETHERSCAN_API_KEY` and `FLUTTERWAVE_PUBLIC_KEY` are shipped to the browser. Use keys with appropriate restrictions.

## Dependency security

As of 2026-12-16, `npm audit` reports a single low-severity advisory: `elliptic` (GHSA-848j-6mx2-7j84), pulled in by `bitcore-lib`. No patched release exists upstream. A few transitive packages are pinned to patched versions through `overrides` in `package.json`.

## License

UNLICENSED. All rights reserved by the owner.
