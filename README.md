# Registration Node Express

A learning (test) project implementing user registration and authentication with plain Node.js and Express, without any third-party ORM or frontend framework. The project shows how to build registration, login, sessions, password hashing and simple bot protection from scratch, using only basic Node.js tools.

## Table of Contents

- [About the project](#about-the-project)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [How authentication works](#how-authentication-works)
- [API](#api)
- [Requirements](#requirements)
- [Installation and running](#installation-and-running)
- [Checking that it works](#checking-that-it-works)
- [Database](#database)
- [Possible issues](#possible-issues)
- [How this project was built](#how-this-project-was-built)
- [Limitations and possible improvements](#limitations-and-possible-improvements)

## About the project

The project consists of two independent parts:

- **server** — an Express backend responsible for registration, login, sessions and storing users in SQLite.
- **client** — a plain HTML, CSS and JavaScript frontend (no React, Vue or bundlers) that talks to the server through the fetch API.

This separation is intentional: the frontend and backend run as two separate services on different ports, communicating through a REST API and cookie-based sessions.

## Features

- User registration with validation on both the server and the client.
- Login by username or email.
- Session-based authentication using cookies (express-session).
- Logout that destroys the session.
- A profile page available only to authenticated users.
- A simple math captcha ("how much is X + Y?") to protect the registration and login forms.
- Password hashing without third-party libraries, using the built-in crypto module.
- Data storage in a file-based SQLite database, with no separate database server required.

## Tech stack

Backend:

- Node.js
- Express 5
- express-session — session storage
- cors — cross-origin request configuration
- better-sqlite3 — a synchronous SQLite driver
- nodemon — automatic server restarts during development

Frontend:

- HTML5
- CSS3 (no frameworks or preprocessors)
- Vanilla JavaScript (fetch API)

## Project structure

```
Registration-Node-Express/
├── client/
│   ├── js/
│   │   ├── login.js
│   │   ├── profile.js
│   │   └── register.js
│   ├── style/
│   │   ├── login-style.css
│   │   ├── profile-style.css
│   │   └── register-style.css
│   ├── login.html
│   ├── profile.html
│   └── register.html
└── server/
    ├── config/
    │   └── db.js               SQLite connection and users table creation
    ├── controllers/
    │   └── authControllers.js  registration, login, logout, profile, captcha logic
    ├── middleware/
    │   └── authMiddleware.js   checks whether a user is authenticated
    ├── routes/
    │   └── authRoutes.js       /auth/* routes
    ├── utils/
    │   ├── captcha.js          captcha generation and verification
    │   └── password.js         password hashing and verification
    ├── sqlite/
    │   └── database.sqlite     database file (created automatically)
    ├── index.js                server entry point
    └── package.json
```

The server side follows a separation-of-concerns approach: routes describe which URL does what, controllers hold the business logic, middleware checks access, and utils contain helper functions that don't depend on Express.

## How authentication works

1. When the registration or login page is opened, the client requests a captcha from the server (`GET /auth/captcha`). The server generates two random numbers, stores the correct answer in the user's session, and sends only the question text to the client.
2. The user fills in the form. The client-side JavaScript pre-validates the fields with the same regular expressions used on the server, so obviously invalid data is never sent.
3. When the registration form is submitted (`POST /auth/registration`), the server:
   - checks that all fields are filled in;
   - validates the format of the username, email and password;
   - checks that the password and its confirmation match;
   - verifies the captcha answer;
   - checks that the username and email are not already taken;
   - hashes the password and stores the new user in the `users` table.
4. On login (`POST /auth/login`) the server looks up the user by username or email, verifies the captcha, and compares the password against the stored hash. If everything matches, `userId` and `username` are written into the session.
5. The private route `GET /auth/profile` is protected by the `authMiddleware`, which checks for `req.session.userId`. If there is no session, it returns a 401 error.
6. `POST /auth/logout` destroys the session on the server, after which the user is considered logged out.

Validation rules:

| Field | Rule |
| --- | --- |
| Username | Latin letters and digits only, 3 to 20 characters |
| Email | Standard `text@text.text` format |
| Password | At least 6 characters, must contain at least one letter and one digit |
| Captcha | A numeric answer to the question generated by the server |

Password hashing is done manually with `crypto.pbkdf2`: a random salt (16 bytes) is generated for every password, a key is derived from the password and the salt (100,000 iterations, SHA-512, 64 bytes), and the salt and the derived key are stored together in the database as a single `salt:hash` string. When a password is verified, the hash is recomputed with the same salt and compared using `crypto.timingSafeEqual`, which protects against timing attacks.

## API

Base server address: `http://localhost:3000`

| Method | Path | Requires session | Description |
| --- | --- | --- | --- |
| GET | `/` | No | Checks that the server is running |
| GET | `/auth/captcha` | No | Returns a new captcha question |
| POST | `/auth/registration` | No | Registers a new user |
| POST | `/auth/login` | No | Authenticates a user and creates a session |
| POST | `/auth/logout` | No | Ends the current session |
| GET | `/auth/profile` | Yes | Returns the current user's data |

Example registration request body:

```json
{
  "username": "ivan123",
  "email": "ivan@example.com",
  "password": "qwerty1",
  "confirmPassword": "qwerty1",
  "captchaAnswer": 7
}
```

Example login request body:

```json
{
  "login": "ivan123",
  "password": "qwerty1",
  "captchaAnswer": 4
}
```

The `login` field can contain either a username or an email address.

## Requirements

- Node.js 18 or newer (the latest LTS version is recommended).
- npm (installed together with Node.js).
- Any modern browser.
- A tool for serving the client files over a local web server (see the section below) — opening the HTML files directly by double-clicking them will not work.

## Installation and running

### 1. Clone the repository

```bash
git clone https://github.com/Empty-Developer/Registration-Node-Express.git
cd Registration-Node-Express
```

### 2. Install the server dependencies

```bash
cd server
npm install
```

The repository already contains a `node_modules` folder, but it is better not to rely on it directly: the `better-sqlite3` package includes a native module compiled for a specific operating system, and a build made on a different machine may not work. Before the first run, it's recommended to remove the existing folder and reinstall the dependencies:

```bash
rm -rf node_modules
npm install
```

### 3. Start the server

For development (the server restarts automatically on file changes):

```bash
npm run dev
```

Or in normal mode:

```bash
npm start
```

Once started, the console will show `db connected` and `Server started on http://localhost:3000`. The server listens on port 3000, which is hardcoded in `server/index.js`.

### 4. Run the client

This is the most important part. `server/index.js` configures CORS with a specific allowed origin:

```javascript
app.use(
    cors({
        origin: "http://localhost:63342",
        credentials: true
    })
);
```

This means the browser will only send and receive the session cookie if the client pages are opened from exactly `http://localhost:63342`. Port 63342 is the default port of the built-in web server in JetBrains WebStorm and IntelliJ IDEA. There are three ways to run the client:

**Option A. Using WebStorm or IntelliJ IDEA**

Open the project folder in the editor, right-click `client/register.html`, and choose "Open in Browser". The IDE will start its built-in static server on port 63342.

**Option B. Using the serve package on the same port**

If you don't have an IDE, you can start a static server on the same port manually:

```bash
npx serve client -l 63342
```

Then open `http://localhost:63342/register.html` in your browser.

**Option C. Change the port in the code to match your dev server**

If you use a different tool (for example, the Live Server extension in VS Code, which defaults to port 5500), change the `origin` value in `server/index.js` to the matching address and restart the server:

```javascript
origin: "http://localhost:5500",
```

Opening the HTML files directly from the file system (the `file://` protocol) will not work: in that case the browser doesn't send cookies and the CORS check fails.

## Checking that it works

1. Open `register.html`, fill in the form, and solve the captcha.
2. After a successful registration, you'll be redirected to the login page with a success message.
3. Log in with the newly created user on `login.html`.
4. After a successful login, `profile.html` will open, showing the username, email, registration date and role.
5. The "Log out" button ends the session and returns you to the login page.

## Database

The project uses a file-based SQLite database, located at `server/sqlite/database.sqlite`. When the server starts, the table is created automatically if it doesn't already exist:

```sql
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

The repository already includes a database file with some test records. To start with a clean database, simply delete `server/sqlite/database.sqlite` before starting the server — it will be recreated empty.

## Possible issues

**A CORS error in the browser console ("has been blocked by CORS policy").**
The client is being opened from a port different from the one set in `origin` inside `server/index.js`. Open the pages through port 63342, or change the port in the server code as described above.

**Port 3000 is already in use.**
Stop the process using port 3000, or change the port number in `app.listen(3000, ...)` in `server/index.js`, and also update the server address in every `client/js/*.js` file.

**An error occurs while installing better-sqlite3 (native module build).**
On some systems, building native modules requires extra tools: on Windows — "Build Tools for Visual Studio", on macOS — the Command Line Tools (`xcode-select --install`), on Linux — the `build-essential` package. Update Node.js to the latest LTS version and run `npm install` again.

**The captcha is always marked incorrect.**
The captcha is tied to the session. If the captcha request and the registration/login request are sent without cookies (for example, because the client is opened from the wrong port, or `credentials: "omit"` is used), the server won't be able to verify the answer.

## How this project was built

Below is the sequence of work reflected in the repository's structure and code, from the initial idea to a working example.

1. **The idea.** The goal was to implement registration and login "by hand", without ready-made solutions like Passport.js or Mongoose, in order to understand how sessions, password hashing and form protection actually work.

2. **Splitting client and server.** From the start, it was decided not to mix the backend and frontend in a single process: the server is a pure REST API built with Express, and the client is a set of static HTML pages that talk to the API via fetch. This made it necessary to explicitly think through CORS and cookie sharing across different ports.

3. **Server scaffolding.** A `package.json` was created, and `express`, `cors`, `express-session`, `better-sqlite3` and `nodemon` (for development) were installed. The `server` folder was split into `config`, `controllers`, `routes`, `middleware` and `utils` subfolders, following an MVC-like approach to keep the code easy to read and extend.

4. **The database layer.** Instead of a full-featured database system, `better-sqlite3` was chosen — it doesn't require a separate database server and works synchronously, which simplifies the controller code. In `config/db.js`, the `users` table is created right away on connection if it doesn't already exist.

5. **Password hashing.** Instead of a ready-made library like bcrypt, passwords are hashed with the built-in `crypto` module (PBKDF2 with a salt and a large number of iterations). This avoided extra dependencies and made it clear what secure password storage actually consists of.

6. **A simple captcha.** To practice working with sessions separately from authentication, a math captcha was added: the server generates the question itself, stores the correct answer in the session, and checks it when the form is submitted.

7. **Controllers and routes.** Next, the `registration`, `login`, `logout`, `profile` and `captcha` functions were written in `authControllers.js` with step-by-step input validation, and wired up to the corresponding routes in `authRoutes.js`.

8. **Authorization middleware.** To protect `/auth/profile`, a separate middleware was written that checks for `userId` in the session and returns a 401 if the user isn't authenticated.

9. **Assembling index.js.** In the server's entry point, the middleware was wired up in the correct order: first CORS, then JSON and form-data parsing, then sessions, and only after that the actual routes.

10. **The client side.** A separate CSS file and JS file were written for each page (`register.html`, `login.html`, `profile.html`). The client-side JavaScript duplicates part of the server's validation (so that obviously invalid requests are never sent), handles errors returned by the server, and manages navigation between pages.

11. **Testing and debugging.** As a final step, the server and client were tested together: the server ran on port 3000, while the client was served through the IDE's built-in web server on port 63342, so that the session cookie would be passed correctly between them across the cross-origin requests.

## Limitations and possible improvements

The project was written as a learning example and is intentionally simplified, so in its current form it is not production-ready:

- The session secret (`secret: "registration-secret"`) is hardcoded — it should be moved into environment variables (`.env`).
- The server port and the client address used for CORS are also hardcoded — it would be more convenient to read them from configuration.
- The math captcha only protects against the simplest bots, not against targeted attacks.
- There is no login rate limiting, which makes password brute-forcing possible.
- Sessions are stored in the server's memory by default (`express-session` without an external store), so all users are logged out whenever the server restarts, and sessions would not be shared across multiple server instances.
- There is no `.env` file and no `.gitignore` entry for `node_modules` — right now the compiled dependencies are stored directly in the repository.

These points can be treated as a to-do list for further development of the project.
