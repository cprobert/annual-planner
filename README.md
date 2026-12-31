# Annual planner

A read-only, whole-year view of the family Google Calendar. It runs entirely in the browser: Svelte, TypeScript and Vite, with no server.

    npm install
    npm run dev      # http://localhost:5187
    npm test
    npm run check
    npm run build    # static files in dist/

Without a Google client ID it shows made-up events.

## Connecting Google

Do this signed in to Google with an account in your Google Workspace.

1. At https://console.cloud.google.com, create a project. Its organisation must be your Workspace.
2. In APIs & Services > Library, enable **Google Calendar API**.
3. In Google Auth Platform, press Get started. Name the app, give a support email, and choose the **Internal** audience.
4. In Google Auth Platform > Clients, create a client of type **Web application**. Under Authorised JavaScript origins add `http://localhost:5187` (and later the live site's address). Leave redirect URIs empty.
5. Copy `.env.example` to `.env.local` and fill in the client ID and calendar ID. The client secret isn't used.

Each person needs their own Google account in that Workspace, with the calendar shared with it.

## Notes

- `src/lib/doodles.ts` lists the words that give an event a doodle.
- Access is limited by Google: only Workspace accounts can sign in, and only those the calendar is shared with see events. The IDs in the built page don't grant access.
- TypeScript is held at version 6 because svelte-check's support for 7 is experimental.
