# React + TypeScript + Vite

## Container workflows

Run the Make commands from the repository root with the root `.env` copied from
`.env.example`. Docker supplies Node, pnpm, and the test browser.

- `make up` starts the optimized frontend with the initialized backend. NGINX
  listens on port 8080, matching the default `FRONTEND_PORT`.
- `make frontend` starts the development server on `http://localhost:${FRONTEND_PORT}`
  (default `http://localhost:8080`).
  Compose Watch syncs source edits for Vite hot reload and rebuilds on manifest
  or lockfile changes. Start the backend with `make up` for live API access.
- `docker compose build frontend` builds the production image independently.
- `make test-frontend` runs the mocked Chromium suite with two workers. Its
  private Vite server uses port 4173 inside the test container. Failure screenshots
  and traces survive container removal in `frontend/test-results/`. GitHub Actions
  runs the same command and uploads these files on failure.
- `docker compose run --build --rm --no-deps frontend-dev pnpm run lint` runs ESLint.

The browser calls the Go API directly at `http://${VITE_API_HOST}:${VITE_API_PORT}`.
For example, the default Compose configuration sends profile requests to
`http://localhost:8090/me/profile`. Set `API_HOST` and `API_HTTP_PORT` in the
root `.env` to the hostname and port reachable from the browser. Compose passes
these values into the frontend build. Rebuild the image after changing them.

When running Vite directly, set these values in `frontend/.env.local` and restart
the dev server. [Vite environment variables](https://vite.dev/guide/env-and-mode.html)

```dotenv
VITE_API_HOST=localhost
VITE_API_PORT=8090
```

## Browser tests

To run tests directly on the host, install dependencies and Chromium from `frontend/`.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

Run the browser tests with `pnpm test`. The suite uses two workers by default.
Use `pnpm test --workers=4` to run four. Playwright starts a private Vite server
at `http://127.0.0.1:4173`, so port 4173 must be free. It sets
`VITE_API_HOST=127.0.0.1` and `VITE_API_PORT=4173` for that server. The tests
mock API paths such as `/auth/me`, `/me/profile`, and `/search` on that origin
and run without a backend or credentials.

Failure screenshots and traces are saved in `messenger-playwright-results` inside the
system temporary directory (normally `/tmp`), outside the repository. Use
`npm test -- --headed` to watch the tests or `npm test -- --debug` to step through
them.

## Profile onboarding

After sign-up, `/onboarding/profile` collects a required display name and username.
The router checks `GET /me/profile` on authenticated visits; a 404 requires
onboarding, and other errors keep the messenger inaccessible until retried.
Successful creation is confirmed by reading the profile before navigating home.

Avatars are initialized through `POST /media/uploads`, uploaded directly to the
returned presigned URL, and finalized through the upload completion endpoint.
Profile creation then sends the resulting `avatarMediaId` as JSON. PNG, JPEG, and
WebP uploads are limited to 2 MiB by the profile form. The object-storage endpoint
must be reachable by the browser and allow `PUT` requests from the frontend origin
through its CORS configuration.

Run `pnpm test` for browser coverage of onboarding, session guards, media uploads,
validation, retry behavior, and the saved profile in the account menu. `make test`
also runs backend integration tests and requires Docker for their dependencies.
The route gate restricts frontend access; it does not add a server-side profile
authorization policy to the existing messaging endpoints.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
