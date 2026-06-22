# photos-share-client

React client for the [photo-share-api](../photo-share-api) GraphQL service:
GitHub sign-in, posting photos, browsing users/photos, and live updates via
GraphQL subscriptions.

## Stack

- React 19 + Vite
- `@apollo/client` v4 (note: hooks like `useQuery`/`useMutation` and
  `ApolloProvider` live under `@apollo/client/react`, not the root package,
  in this version)
- `graphql-ws` for the subscription WebSocket link

## Setup

```bash
npm install
```

Create a `.env` file in the project root:

```
VITE_GITHUB_CLIENT_ID=<same GitHub OAuth App client id as the server's CLIENT_ID>
```

This value is public (it's embedded in the GitHub OAuth authorize URL
client-side), so it's safe to expose — never put the matching client
*secret* here.

## Running

```bash
npm run dev
```

The dev server is pinned to **port 3000** (`strictPort: true` in
`vite.config.js`) because that's the callback URL registered on the GitHub
OAuth App. Make sure [photo-share-api](../photo-share-api) is running on
`http://localhost:4000` first — CORS on the server only allows
`http://localhost:3000` as an origin.

## How auth works here

1. `UnauthorizedUser` renders a link to GitHub's OAuth authorize endpoint.
2. GitHub redirects back to `http://localhost:3000/?code=...`.
3. `App.jsx` picks up `?code=` on mount, calls the `githubAuth` mutation,
   stores the returned token in `localStorage`, and strips the code from
   the URL.
4. A `SetContextLink` in `main.jsx` reads that token on every request and
   attaches it as a raw `Authorization` header (no `Bearer` prefix — the
   server expects an exact match against stored GitHub tokens).
5. The same token is sent as a `connectionParams.authorization` value when
   the WebSocket subscription link connects.

## Subscriptions

`main.jsx` builds a `split()` link: subscription operations go over a
`GraphQLWsLink` (WebSocket), everything else over the regular `HttpLink`.
`Users.jsx` and `Photos.jsx` both use `subscribeToMore` to merge `newUser`/
`newPhoto` events into their cached query results in real time.

## Security notes

- `index.html` sets a `Content-Security-Policy` meta tag restricting
  script/style/connect sources. It currently allows `'unsafe-inline'` and
  `'unsafe-eval'` for `script-src` because Vite's dev server needs them for
  HMR — tighten this (drop `'unsafe-eval'` at minimum) before shipping a
  production build.
- `.env` is gitignored.

### Known limitations (acceptable for a learning project, not production)

- The auth token lives in `localStorage`, which is readable by any script
  running on the page — fine for a tutorial app, but a real deployment
  should consider an httpOnly cookie instead to reduce XSS exposure.
- There's no CSRF protection on the OAuth redirect flow (no `state`
  parameter passed to GitHub's authorize URL).
