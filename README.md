# Spotify Listening Tracker

A self-hosted dashboard that records what you play on Spotify and turns it into statistics: top artists and tracks, listening habits, a calendar with streaks and a Wrapped for any month, not only in December.

**[Try the live demo](https://danilokorac.github.io/spotify-listening-tracker/)**: made-up music, no Spotify account needed.

![Dashboard with listening time, most played track and artist, and top lists](docs/screenshots/dashboard.png)

Spotify only gives apps your last 50 plays. This app syncs them every 30 minutes and keeps them, so the history grows for as long as it runs.

## Features

- **Overview** of listening time, plays, artists and daily average, for 7 days, 30 days or all time, with the change from the previous period
- **Artist and track pages** with rank, first listen and a timeline
- **Habits** by day, week, month and hour
- **Calendar** of the whole year, with current and longest streak
- **Wrapped** for any month or year, as a 1080 × 1920 picture to download or share
- **Demo** with made-up music, to look around without a Spotify account
- **Automatic sync**, two themes and a layout that works on phones

| Wrapped | Artist page, purple theme |
| --- | --- |
| ![Wrapped for one month with a shareable picture](docs/screenshots/wrapped.png) | ![Artist page with statistics and a timeline](docs/screenshots/artist.png) |

<details>
<summary>More screenshots: habits, calendar and phone</summary>

![Recently played tracks, listening timeline, listening by hour and calendar](docs/screenshots/habits.png)

<img src="docs/screenshots/mobile.png" alt="Dashboard on a phone" width="300">

</details>

The screenshots show made-up artists and generated covers.

## Built with

| Part | Technology |
| --- | --- |
| Backend | Java 21, Spring Boot 4, Spring Data JPA, PostgreSQL 16 |
| Frontend | React 19, TypeScript, Vite, TanStack Query, Recharts, Sass modules |
| Tests | JUnit 5, Mockito, AssertJ |
| Running it | Docker Compose, nginx |

## How it works

```mermaid
flowchart LR
  Browser["React app"] -->|session cookie| API["Spring Boot API"]
  API --> DB[("PostgreSQL")]
  Scheduler["Sync every 30 min"] --> API
  API -->|OAuth, plays, artwork| Spotify["Spotify Web API"]
```

Some decisions behind it:

- **Sign-in uses Spotify OAuth and the app's own session.** The browser holds an HTTP-only cookie and the database only a hash of it. Spotify tokens never reach the browser.
- **Syncs cannot save a play twice.** Manual and scheduled syncs run one at a time, and a database constraint covers the rest.
- **Comparisons are fair.** The last 7 days are compared with the 7 days before, up to the same time of day, so an unfinished today does not look like a drop.
- **The Wrapped picture is drawn in the browser** on a canvas, so the server does not need to render images.
- **The demo needs no server.** It answers the app's requests in the browser, so the same pages work as a static site.

## Run it

You need [Docker](https://www.docker.com/) and a Spotify account. Spotify requires the owner of a developer app to have Premium.

1. Create an app in the [Spotify dashboard](https://developer.spotify.com/dashboard), select the Web API and add this redirect URI:

   ```text
   http://127.0.0.1:8080/api/spotify/auth/callback
   ```

2. Create `backend/backend/src/main/resources/application-local.yaml` with the credentials from that app. The file is git-ignored; never commit it.

   ```yaml
   spotify:
     client-id: your-client-id
     client-secret: your-client-secret
   ```

3. Start everything from the root of the repository:

   ```sh
   docker compose --profile app up -d --build
   ```

4. Open <http://localhost:5173> and connect Spotify, or select **Try the demo**. <http://localhost:5173/demo> opens the demo directly.

The containers start again together with Docker, and the history stays in a Docker volume. Play times are saved in the `Europe/Belgrade` time zone; set the `TZ` environment variable before the first start to use another one.

To update, pull the changes and repeat step 3. To stop, run `docker compose --profile app down`.

### Adding friends

A Spotify app in development mode accepts [up to five users](https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security). Add each of them under **User Management** in the Spotify dashboard. The setup above is only reachable from your own computer, so friends either run their own copy or you put the app on a server.

### On a server

- Serve it over HTTPS and set `SECURE_COOKIES=true` for the backend.
- Keep the frontend and the API on the same domain, for example `app.example.com` and `api.example.com`.
- Set `app.frontend-url` and `spotify.redirect-uri` in `application-local.yaml`, and `VITE_API_URL` when building the frontend. Register the new redirect URI with Spotify too.
- Change the default database password.

## Develop

Requires JDK 21 or newer, Maven and Node.js 24. Stop the `backend` and `frontend` containers first, because they use the same ports.

```sh
docker compose up -d                            # database on port 5435
(cd backend/backend && mvn spring-boot:run)     # API on port 8080
(cd frontend && npm install && npm run dev)     # app on port 5173, in a second terminal
```

The API documentation is at <http://localhost:8080/swagger-ui/index.html>.

```sh
(cd backend/backend && mvn test)                # needs the database
(cd frontend && npm run lint && npm run build)
```

### Publish the demo

The [Publish demo](.github/workflows/demo.yml) workflow puts a demo-only build on GitHub Pages whenever the frontend changes on `master`. It needs a public repository with **Settings > Pages > Source** set to **GitHub Actions**.

The demo repeats the backend's statistics rules in [`frontend/src/demo/demoStats.ts`](frontend/src/demo/demoStats.ts), so change both together.

## Limitations

- History starts with the last 50 plays before you connect. Importing Spotify's extended streaming history is planned.
- Spotify does not report skips here, so every play counts with the full length of the track.
- If the app is off while you play more than 50 tracks, the oldest of them are lost.

This project is not affiliated with Spotify.
