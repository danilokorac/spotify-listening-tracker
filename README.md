# spotify-listening-tracker

Tracks your Spotify listening: time, top artists and tracks, habits, a calendar with streaks and a shareable Wrapped.

Spotify only returns the last 50 plays, so the backend syncs every 30 minutes and has to keep running to build a complete history.

## Setup

1. Create an app at https://developer.spotify.com/dashboard with the redirect URI
   `http://127.0.0.1:8080/api/spotify/auth/callback`.
2. Create `backend/backend/src/main/resources/application-local.yaml`. It is git-ignored; never commit it.

   ```yaml
   spotify:
     client-id: your-client-id
     client-secret: your-client-secret
   ```

## Run it all the time

```sh
docker compose --profile app up -d --build
```

Open http://localhost:5173. The containers start again together with Docker. Run the same command after changing the code, and `docker compose --profile app down` to stop. Your history stays in a Docker volume.

Set `TZ` if you are not in Europe/Belgrade.

## Develop

Stop the `backend` and `frontend` containers first, because they use the same ports.

```sh
docker compose up -d                      # database on port 5435
cd backend/backend && mvn spring-boot:run # API on port 8080
cd frontend && npm install && npm run dev # app on port 5173
```

Checks: `mvn test` (needs the database), and in `frontend` `npm run lint` and `npm run build`.

## Before putting it on the internet

- Serve it over HTTPS and set `SECURE_COOKIES=true`.
- Host the frontend and API under the same domain, for example `app.example.com` and `api.example.com`.
- Set `app.frontend-url`, `spotify.redirect-uri` and `VITE_API_URL` to the public addresses, and change the database password.
