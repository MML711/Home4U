<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.png">
    <img src="docs/logo-light.png" alt="Home4U logo: a white house on a blue rounded square, and the word Home4U" width="274">
  </picture>
</p>

# Home4U

Home4U is a full-stack real-estate listings app. Visitors search homes to buy or rent across New York City and see each one on a map. Signed-in users save the homes they like, post and edit their own listings with photos, and message owners in a live chat.

It is built with React and Vite on the front end, and Node.js, Express, Prisma and MongoDB on the back end, with Socket.IO for the live chat.

<!--
  Live demo: add the link here once deployed, for example
  **Live demo:** https://your-app.example.com. It runs on a free server that sleeps when nobody's using it, so the first visit can take up to a minute while it wakes up.
-->

![A tour of Home4U: searching from the home page for rentals up to $5,000, the four results beside a map of New York with price pins, a pin's popup, then the Bushwick loft's page and its photos, full screen](docs/screenshots/tour.gif)

| Home | Search results |
| --- | --- |
| ![The home page: a search box for buying or renting by area and price, over a photo of a modern house, and how many homes are listed](docs/screenshots/home.webp) | ![Search results: five rentals as cards with their photo, price, address and bedrooms, the filters above them, and a map of New York with a price pin for each home](docs/screenshots/list.webp) |
| **Listing** | **Profile and messages** |
| ![A listing: its photo gallery, bedrooms, bathroom and size, the description, and the monthly rent with the owner's name and a Send a message button](docs/screenshots/listing.webp) | ![The profile page: your details, your listings with Edit and Delete buttons, and your conversations, with one open](docs/screenshots/profile.webp) |
| **Editing a listing** | **On a phone** |
| ![Editing a listing: its title, type, property, price, rooms and size, a rich-text description, and its four photos with an Upload photos button](docs/screenshots/edit-listing.webp) | ![Home4U on a phone: the home page, the search filters above the first result, and a listing with its price and owner](docs/screenshots/phones.webp) |

The screenshots use the demo data from `npm run db:seed` (see [Getting started](#getting-started)).

## Features

- **Search**: search from the home page by buying or renting, area and price, or browse every home. The results page adds property type (apartment, house, condo, land) and bedrooms, and keeps the search in the address, so it can be shared or bookmarked.
- **Map**: the results sit beside a map of New York (Leaflet and OpenStreetMap) with a price pin for each home. A pin's popup shows the home's photo, title and price.
- **Listings**: a photo gallery with a full-screen viewer (arrow keys change photo, Escape closes it), rooms and size, a formatted description, policies on utilities, pets and income, distances to a school, a bus stop and restaurants, and the home on a map.
- **Accounts**: sign up and sign in. Passwords are hashed with bcrypt, and the API keeps you signed in for 7 days with a JSON Web Token (JWT) in an httpOnly cookie, which page scripts can't read. Failed sign-ins are rate-limited, so passwords can't be guessed by brute force.
- **Profile**: change your username, email and photo. Changing your password needs the current one, and signs you out everywhere else, live chat included.
- **Saved homes**: save a home from its card or its page; your profile lists the homes you've saved, most recent first.
- **Your listings**: post a home with up to 10 photos and a formatted description, then edit or delete it from your profile. The API checks every field, and that the listing is yours, whatever the form sent.
- **Messages**: message a home's owner from its page. Messages arrive live, your conversations move to the top when a new message comes in, and a badge counts the conversations you haven't read. Enter sends; Shift+Enter starts a new line.
- **Photo uploads**: photos go straight from the browser to Cloudinary, signed by the API for signed-in users only, so nobody else can upload to the account. The API accepts only photos uploaded this way, or the sample photos, so nobody can show a picture from elsewhere on the site. With uploads turned off, as on the live demo, the listing form offers 12 sample photos instead.
- **Fast pages**: photos are downloaded at the size they're shown, placeholder cards hold the page's shape while a list loads, and Back returns you to the same place in a list.
- **Phones and keyboards**: the layout adapts to phones, and the pages are built for keyboards and screen readers, with a skip link, labelled controls and visible focus.

**Live chat:** a new message moves its conversation to the top of the list and raises the badge, without reloading. In an open conversation, it appears at once.

![Live chat: a message from Sofia moves her conversation to the top of Daniel's list and raises his unread badge; he opens it and replies, and her answer appears in the conversation without reloading](docs/screenshots/live-chat.gif)

## Tech stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | React 18, React Router 7, Vite 8, Sass, Zustand, axios, Leaflet and React Leaflet, Socket.IO client, React Quill (rich text), DOMPurify, Lucide icons |
| Backend  | Node.js 22, Express 4, Prisma 5, Socket.IO 4, JSON Web Tokens (`jsonwebtoken`), bcrypt, express-rate-limit |
| Database | MongoDB (MongoDB Atlas) |
| Photos   | Cloudinary for uploads; the demo homes use photos from Pexels |

## How it works

The React app in `CLIENT/` is a single-page app. Each page loads its data through React Router loaders, which call the REST API in `API/` with axios. On sign-in, the API sets an httpOnly cookie holding a signed JWT, and the browser sends it with every request. The API checks the token and looks the account up each time, so a deleted account or a changed password ends older sessions at once. Data is stored in MongoDB through Prisma.

Live chat runs on the API's own server with Socket.IO. Only signed-in users can connect, and only from the client's site. Browsers only listen: a message is sent through the REST API, which saves it and then pushes it to the other person's open tabs, together with their new unread count.

Photos are uploaded from the browser straight to Cloudinary, with a signature from the API, and only their links are saved. Pages ask Cloudinary and Pexels for copies the size they're shown, so a card downloads a small copy rather than the original photo.

In production the API also serves the built app from `CLIENT/dist/`, so the app, the API and the live chat share one address (see [Deployment](#deployment)).

```
Home4U/
├── API/                    Express API, with the live chat
│   ├── app.js              Entry point: CORS, routes, errors, the built app; starts the live chat
│   ├── routes/             URL → handler, one file per resource
│   ├── controllers/        Request handlers
│   ├── middleware/         Sign-in check, rate limits
│   ├── lib/                Sessions, live chat (Socket.IO), input checks, chats, upload signing
│   └── prisma/
│       ├── schema.prisma   The data model
│       ├── seed.js         Adds, resets or removes the demo data
│       └── demo-data.js    The demo people, homes, saves and conversations
└── CLIENT/                 React app (Vite)
    └── src/
        ├── routes/         Pages: home, search results, listing, profile, new and edit listing, sign in, sign up
        ├── components/     Cards, filters, map, photo gallery, chat, listing form, upload button
        ├── context/        The signed-in user, and the live chat connection
        ├── lib/            API calls, page loaders, photo sizes, the unread badge
        └── App.jsx         Page routes
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 22 or later, which includes npm
- A MongoDB database. Prisma needs a replica set; a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster is one.
- Optional: a free [Cloudinary](https://cloudinary.com/) account, to upload photos. Without it, listings use the sample photos and profile photos can't be changed; everything else works, and the demo homes' photos come from Pexels.

### 1. Clone the repository

```bash
git clone https://github.com/MML711/Home4U.git
cd Home4U
```

### 2. Set up the API

```bash
cd API
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Open `API/.env` and set:

- `DATABASE_URL` to your MongoDB connection string, with a database name in it (for example `/realestate`).
- `JWT_SECRET_KEY` to a long random string. The file shows a command that makes one.

`CLIENT_URL` already points at the app's development address, `http://localhost:5173`.

Then create the database's indexes (unique usernames and emails, one save per person and home):

```bash
npm run db:setup
```

To try the app with sample data, also run:

```bash
npm run db:seed
```

This adds four people with 11 homes across New York City, some saved homes and three conversations. They all use the password `home4u-demo`:

| Username        | Who they are                                                |
| --------------- | ----------------------------------------------------------- |
| `sofia.marin`   | Someone looking for a place: 3 saved homes, 2 conversations |
| `daniel.okafor` | An owner with 4 homes and an unread message from Tom        |
| `maya.collins`  | An owner with 4 homes, talking to Sofia                     |
| `tom.becker`    | An owner with 3 homes and 2 saved homes                     |

Run it again to reset the demo data, or run `npm run db:seed -- --remove` to remove it. It only changes the demo accounts, and stops without changing anything if one of their usernames or emails belongs to someone else. Everyone shares the demo accounts, so their username, email, photo and password can't be changed; sign up to try that.

### 3. Turn on photo uploads (optional)

In the Cloudinary console:

1. Under **Settings → Upload → Upload presets**, add a preset and set its signing mode to **Signed**, so only uploads the API signs are accepted.
2. Under **Settings → API Keys**, find your cloud name, API key and API secret.

Put the four values in `API/.env` (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` and `CLOUDINARY_UPLOAD_PRESET`). Until they're all set, the API turns uploads off and says so when it starts, and the listing form offers the sample photos instead.

### 4. Set up the frontend

In a second terminal:

```bash
cd CLIENT
npm install
```

The app calls the API on `http://localhost:8800`, so nothing needs changing for local development. To use another address, copy `.env.example` to `.env` and set `VITE_API_URL`.

### 5. Run it

```bash
# Terminal 1, in API/
npm run dev      # API and live chat on http://localhost:8800, restarts on file changes

# Terminal 2, in CLIENT/
npm run dev      # App on http://localhost:5173
```

Open http://localhost:5173, and sign in with a demo account or sign up.

## Environment variables

**`API/.env`**

| Variable                   | Example                 | Purpose |
| -------------------------- | ----------------------- | ------- |
| `DATABASE_URL`             | `mongodb+srv://…/realestate` | MongoDB connection string, with the database name |
| `JWT_SECRET_KEY`           | a long random string    | Signs and checks sign-in tokens |
| `CLIENT_URL`               | `http://localhost:5173` | The app's address. The API and the live chat accept requests from this site only. It must match exactly, with no trailing slash. On Render it can be left out: the service's own address (`RENDER_EXTERNAL_URL`) is used. |
| `CLOUDINARY_CLOUD_NAME`    |                         | Cloudinary account, for photo uploads |
| `CLOUDINARY_API_KEY`       |                         | Cloudinary API key (sent with each upload; not a secret) |
| `CLOUDINARY_API_SECRET`    |                         | Cloudinary API secret, used only by the API to sign uploads |
| `CLOUDINARY_UPLOAD_PRESET` |                         | A **Signed** upload preset |
| `PORT`                     | `8800`                  | Optional. The port the API listens on (default 8800) |
| `NODE_ENV`                 | `production`            | Production only: the sign-in cookie is then sent over HTTPS only |
| `TRUST_PROXY`              | `1`                     | Production only, behind a hosting proxy: how many proxies are in front of the API, so the sign-in limits see each visitor's address. Leave unset otherwise. |

**`CLIENT/.env`** (optional)

| Variable       | Example                 | Purpose |
| -------------- | ----------------------- | ------- |
| `VITE_API_URL` | `http://localhost:8800` | The API's address, with no trailing slash. Without it, `http://localhost:8800` in development, and in a production build the address the app is served from. Built into the app, so never put a secret here. |

## Database

The data model is in [`API/prisma/schema.prisma`](API/prisma/schema.prisma). MongoDB stores each model as a collection.

```mermaid
erDiagram
    User ||--o{ Post : lists
    Post ||--o| PostDetail : has
    User ||--o{ SavedPost : saves
    Post ||--o{ SavedPost : "saved as"
    User }o--o{ Chat : "talks in"
    Chat ||--o{ Message : contains

    User {
        ObjectId id PK
        string username UK
        string email UK
        string password "bcrypt hash"
        string avatar "photo link"
        int tokenVersion "goes up when the password changes"
    }
    Post {
        ObjectId id PK
        ObjectId userId FK
        string title
        int price
        string_list images "photo links"
        string address
        string city
        int bedroom
        int bathroom
        string latitude
        string longitude
        enum type "buy or rent"
        enum property "apartment, house, condo or land"
    }
    PostDetail {
        ObjectId id PK
        ObjectId postId FK
        string desc "formatted description"
        string utilities
        string pet
        string income
        int size
        int school "metres away, shown in miles"
        int bus
        int restaurant
    }
    SavedPost {
        ObjectId id PK
        ObjectId userId FK
        ObjectId postId FK
    }
    Chat {
        ObjectId id PK
        ObjectId_list userIDs "the two people"
        ObjectId_list seenBy "who has read the last message"
        string lastMessage
    }
    Message {
        ObjectId id PK
        ObjectId chatId FK
        string userId "the sender"
        string text
    }
```

Each person saves a home at most once. Deleting a listing also deletes its details and everyone's saves of it, in one transaction.

## API reference

All endpoints are under `/api` and answer with JSON; errors are `{ "message": "…" }`. Endpoints marked **Signed in** need the `token` cookie that signing in sets: without a valid one, the API answers `401`.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST   | `/auth/register` | Create an account. Usernames are 3–20 letters, numbers, dots, dashes or underscores; passwords at least 8 characters. A username or email that's taken is a `409`. |
| POST   | `/auth/login` | Sign in with a username and password; sets the cookie and returns your details. After 10 failed attempts for one account from one address, or 50 from one address, it answers `429` for 15 minutes. |
| POST   | `/auth/logout` | Sign out: clears the cookie |
| GET    | `/posts` | Search. Optional: `city`, `type` (`buy`, `rent`), `property`, `minPrice`, `maxPrice`, `bedroom` (at least), `limit` (the newest 1–50). For a signed-in visitor, each home says whether they saved it. |
| GET    | `/posts/summary` | How many homes, areas and rentals there are, for the home page |
| GET    | `/posts/:id` | One home, with its details and its owner's username and photo |
| POST   | `/posts` | **Signed in.** Post a home: `postData` (with 1–10 photo links) and `postDetail`. Each photo must be uploaded to this site's Cloudinary account or be one of the sample photos. |
| PUT    | `/posts/:id` | **Signed in.** Edit one of your homes (someone else's is a `403`). Photos it already has may stay; new ones follow the same rule. |
| DELETE | `/posts/:id` | **Signed in.** Delete one of your homes |
| PUT    | `/users/:id` | **Signed in, yourself only.** Change your username, email, photo (uploaded to this site's Cloudinary account) or password. A new password needs `currentPassword`, and ends your other sessions. After 5 wrong current passwords it answers `429` for 15 minutes. The demo accounts can't be changed (`403`). |
| POST   | `/users/save` | **Signed in.** Save a home (`postId`), or unsave it if it's saved |
| GET    | `/users/profilePosts` | **Signed in.** Your homes and your saved homes |
| GET    | `/users/notification` | **Signed in.** How many of your conversations have a message you haven't read |
| GET    | `/chats` | **Signed in.** Your conversations, the most recent message first, each with the other person |
| GET    | `/chats/:id` | **Signed in.** One of your conversations with its messages; marks it read. Someone else's is a `404`. |
| POST   | `/chats` | **Signed in.** Start a conversation with `receiverId`, or get the one you already have |
| PUT    | `/chats/read/:id` | **Signed in.** Mark one of your conversations read |
| POST   | `/messages/:chatId` | **Signed in.** Send a message (up to 2,000 characters) in one of your conversations; the other person gets it live |
| GET    | `/uploads/config` | **Signed in.** The Cloudinary account and preset for the upload widget; `503` if uploads aren't set up |
| GET    | `/uploads/samples` | **Signed in.** The 12 sample photos a listing may use (`url`, `description`), for when uploads are off |
| POST   | `/uploads/signature` | **Signed in.** Sign one upload (`paramsToSign`): only the preset, the `posts` or `avatars` folder, and a current timestamp. 100 per account per 15 minutes. |

**Live chat events.** The Socket.IO connection is on the API's address and needs the same cookie. The server sends `getMessage` (a new message for you) and `unreadCount` (`{ number, at }`, your new unread count); browsers don't send any events.

## Scripts

| Folder    | Command            | What it does |
| --------- | ------------------ | ------------ |
| `API/`    | `npm run dev`      | Runs the API in Node's watch mode, restarting when a file changes |
| `API/`    | `npm start`        | Runs the API with Node, as a host does, and the built app too if `CLIENT/dist/` exists |
| `API/`    | `npm run db:setup` | Creates the database's indexes from `prisma/schema.prisma` |
| `API/`    | `npm run db:seed`  | Adds the demo data, or resets it. Add `-- --remove` to remove it |
| `CLIENT/` | `npm run dev`      | Runs the Vite development server |
| `CLIENT/` | `npm run build`    | Builds the app into `CLIENT/dist/` |
| `CLIENT/` | `npm run lint`     | Checks the code with ESLint |
| `CLIENT/` | `npm run preview`  | Serves the built app, to try it before deploying |

## Deployment

Home4U runs as one web service: the API serves the built app, so the app, the API and the live chat share one address, and the sign-in cookie stays on the same site. These steps use [Render](https://render.com)'s free plan; any host that runs Node and allows WebSockets works the same way.

**1. A database for the site.** In MongoDB Atlas, under **Database Access**, add a database user with a generated password and one privilege: `readWrite` on a new database, for example `home4u_demo`. Its connection string is your cluster's, with that user and the database name:

```
mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/home4u_demo?retryWrites=true&w=majority
```

**2. The web service.** On Render, choose **New → Web Service**, connect the GitHub repository and fill in:

| Setting        | Value |
| -------------- | ----- |
| Language       | Node |
| Branch         | `main` |
| Region         | The one nearest your Atlas cluster |
| Root Directory | Leave empty |
| Build Command  | `cd CLIENT && npm ci --include=dev && npm run build && cd ../API && npm ci && npm run db:setup` |
| Start Command  | `cd API && npm run db:seed; npm start` |
| Instance Type  | Free |

Under **Environment Variables**, add:

| Variable         | Value |
| ---------------- | ----- |
| `DATABASE_URL`   | The connection string from step 1 |
| `JWT_SECRET_KEY` | A long random string (`API/.env.example` shows a command that makes one) |
| `NODE_ENV`       | `production` |
| `TRUST_PROXY`    | `1` |

`CLIENT_URL` isn't needed: the API uses the service's own address. Without the four Cloudinary variables, photo uploads stay off: the site says so where you'd upload, and listings use the sample photos. Render runs Node 22, from `.node-version`.

**3. Let Render reach the database.** In the service's **Connect** menu, under **Outbound**, copy the IP ranges, and add each one in Atlas under **Network Access**. If the first deploy stopped at `npm run db:setup` because the database refused it, choose **Manual Deploy → Deploy latest commit**.

What the commands do:

- The build command builds the app, installs the API and creates the database's indexes, on every deploy. `--include=dev` is needed because `NODE_ENV=production` would otherwise make npm skip Vite, which builds the app.
- The start command resets the demo data, then starts the server. On the free plan the service sleeps after 15 minutes without visitors, and starts again on the next visit (which takes about a minute), so each visitor after a quiet spell finds the demo accounts as the table above describes. Visitors' own accounts and listings are left alone.
- While it wakes up, Render shows a visitor its own loading page. A page that's already open just waits, so the app says "The demo server is waking up; this can take up to a minute." when a request takes more than 5 seconds.

**Separate hosts.** To serve the app from a static host instead, set `VITE_API_URL` to the API's address before `npm run build`, and `CLIENT_URL` to the app's address on the API. The sign-in cookie is `SameSite=Lax`, so the app and the API must be on the same site, for example `home4u.example.com` and `api.home4u.example.com`.

## Credits

Home4U began as [Lama Dev](https://github.com/safak)'s real-estate tutorial (its code: [react-estate-ui](https://github.com/safak/react-estate-ui) and [full-stack-estate](https://github.com/safak/full-stack-estate)), which I followed in 2024–25. The tutorial's code comes without a licence, so this repository doesn't add one.

- Home page photo: [Luxury House with Garden](https://www.pexels.com/photo/luxury-house-with-garden-14686150/) by Iryna Varanovich, on Pexels.
- The demo homes' photos are from [Pexels](https://www.pexels.com/), loaded from Pexels.
- Maps: [Leaflet](https://leafletjs.com/), with map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## Author

[@MML711](https://github.com/MML711)

Built in 2024–25 by following the tutorial. In 2026 I reworked it with the help of Claude Code: its security and input checks, the live chat (now on the API's own server, with a live conversation list and unread badge), editing and deleting listings, signed photo uploads, a new design, faster pages, demo data and this documentation.
