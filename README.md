<div align="center">

<img alt="" src="docs/logo.svg" width="96">

# Annual Planner

**The missing annual planner for Google Calendar.**

Your whole year on one page, like the planner on the kitchen wall,
but filled in for you from the calendar you already use.

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-3f6600?style=flat)](LICENSE)
[![Svelte 5](https://img.shields.io/badge/Svelte-5-a8123a?style=flat&logo=svelte&logoColor=white)](https://svelte.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-14656c?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![No server](https://img.shields.io/badge/server-none-6a3d9c?style=flat)](#private-by-design)

[Try it](#try-it-with-sample-events) · [Connect your calendar](#connect-your-google-calendar) · [Put it online](#put-it-online) · [Troubleshooting](#troubleshooting) · [Make it yours](#make-it-yours)

<img alt="The planner showing all twelve months of 2027 side by side in seasonal colours, with holidays drawn as bars, birthdays and meetings written on their days, and small icons beside them" src="docs/planner.png">

<sub>Every event shown is invented. They're the sample events that come with the project.</sub>

</div>

---

## What is it?

Google Calendar is good at today, this week and this month. Its year view shows you the dates, but
not what's happening on them. So the questions a family asks most, such as "when are we away?", "is
that weekend free?" and "how long until half term?", mean clicking through month after month.

Annual Planner answers them at a glance. It puts twelve months side by side with your real events
written in. You carry on adding and changing events in Google Calendar; this is the view it doesn't
have.

## See the year

- **Holidays look like holidays.** Anything lasting three days or more becomes a bar that runs down the month and on into the next.
- **Days say what's on.** Shorter events are written on the day. When there's more than one, a **+1** opens the full list.
- **Icons for the good bits.** Birthdays get a cake, camping gets a tent, and crafts and hobbies get a palette. If a gig is titled with just the name of the band, put "gig" in its title or description.
- **Colours that follow the seasons.** Cold blues in January, greens in spring, yellows in summer, and orange, russet and terracotta as the leaves turn.
- **Opens straight away.** The planner shows the last copy it fetched and says how old it is. Press **Refresh** when you want the latest.
- **One click to the event.** Click anything to open it in Google Calendar.
- **Big screen or phone.** The year fills a desktop window, and all twelve months fit across a 1440-pixel-wide laptop or tablet; on a phone, swipe through them.

<div align="center">
<img alt="October to December close up, with overlapping bars for a city break and half term, a birthday with a +1 beside it, and circled bank holidays" src="docs/close-up.png" height="560">
&nbsp;&nbsp;
<img alt="The planner on a phone, showing July and August" src="docs/phone.png" height="560">
<br>
<sub>Autumn into winter, close up, and the same planner on a phone.</sub>
</div>

## Private by design

- **There's no server.** The page runs in your browser and talks directly to Google. Your events are never sent to, or stored by, whoever hosts it.
- **It remembers your calendar.** Your browser keeps the last copy, so the planner opens without signing in. Press **Refresh** to fetch changes. Anyone using the same browser profile can see that copy, so press **Sign out** to delete it on a shared computer.
- **It can't change anything.** It only asks Google for permission to view events.
- **Google decides who gets in.** People sign in with Google, and only see events if the calendar is shared with them.

---

## Try it with sample events

You need [Node.js](https://nodejs.org) 22.12 or later. No Google setup is needed for this part.

```sh
git clone https://github.com/cprobert/annual-planner.git
cd annual-planner
npm install
npm run dev
```

Open <http://localhost:5187>. You'll see the planner filled with sample events.

## Connect your Google Calendar

This is the fiddly part, but you only do it once. You're telling Google that
your copy of the planner exists and is allowed to ask people to sign in. The planner doesn't need
billing to be set up.

You'll finish with two values:

- a **client ID**, which identifies your copy of the planner to Google
- a **calendar ID**, which says which calendar to show

### 1. Decide who will use it

Google calls this the **audience**, and asks for it in step 4. Choose now, because it affects which
account you should use for everything below.

| Who will use it | Choose | What to know |
| --- | --- | --- |
| People with accounts in your Google Workspace, such as `you@your-domain.com` | **Internal** | The smoothest option. Do the setup signed in with a Workspace account. |
| Only you | **Personal** | Only the account that creates the project can sign in. You can't change this choice later. |
| Family or friends with ordinary Gmail accounts | **External** | You list each person as a test user, up to 100. Google asks them to approve access again every seven days. |

### 2. Create a Google Cloud project

1. Go to [console.cloud.google.com](https://console.cloud.google.com), signed in with the account you chose above.
2. Open the project picker at the top of the page and create a new project. Any name will do, such as `Annual planner`.
3. For **Internal**, check that the project's organisation is your Workspace domain, not "No organisation".
4. Make sure the new project is selected in the picker before you carry on.

### 3. Switch on the Calendar API

1. Go to **APIs & Services > Library**.
2. Search for **Google Calendar API**, open it and press **Enable**.

### 4. Describe your app

1. Go to **Google Auth platform** and press **Get started**.
2. Enter an app name and a support email. People see these when they sign in.
3. Choose the **audience** you picked in step 1.
4. Add a contact email, agree to the policy and press **Create**.
5. **External only:** go to **Audience > Test users > Add users**, and add everyone's email address, including your own.

### 5. Create the client ID

1. Go to **Google Auth platform > Clients** and press **Create client**.
2. For the application type, choose **Web application**.
3. Under **Authorised JavaScript origins**, press **Add URI** and enter exactly this, with no slash at the end:

   ```
   http://localhost:5187
   ```

4. Leave **Authorised redirect URIs** empty, and press **Create**.
5. Copy the **client ID**. It ends in `.apps.googleusercontent.com`.

> [!NOTE]
> If Google also shows you a **client secret**, ignore it. The planner doesn't use one, and it should never go in this project.

### 6. Find the calendar ID

1. Open [Google Calendar](https://calendar.google.com) on a computer.
2. Under **My calendars**, point at the calendar, press the three dots, and choose **Settings and sharing**.
3. Scroll to **Integrate calendar** and copy the **Calendar ID**. A calendar you created has an ID ending in `@group.calendar.google.com`; your main one is usually just your email address.

While you're there, check who can see it. Under **Shared with**, everyone who'll use the planner needs
at least **See event details**.

> [!IMPORTANT]
> You **don't** need to tick "Make available to public". Leave your calendar private.

### 7. Give both values to the planner

Copy `.env.example` to a new file called `.env.local`, and fill it in:

```sh
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
VITE_GOOGLE_CALENDAR_ID=your-calendar-id@group.calendar.google.com
```

Git ignores `.env.local`, so your values won't be committed. Run `npm run dev` again, open
<http://localhost:5187> and press **Sign in with Google**. That's your year.

---

## Put it online

The planner builds to plain files, so any static host will do. Netlify is set up already:

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/cprobert/annual-planner)

1. Press the button, or import your own fork in Netlify.
2. Add `VITE_GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CALENDAR_ID` as environment variables. Don't mark them as **Contains secret values**: they end up in the page, so Netlify would stop the build.
3. Check that the project is public, so people can reach the sign-in page.
4. Back in **Google Auth platform > Clients**, open your client and add the site's address as another **Authorised JavaScript origin**, such as `https://your-site.netlify.app`. Google can take from five minutes to a few hours to accept it.

For another host, run `npm run build` with both values set, and publish the `dist` folder over HTTPS.

**Is it safe for those values to be visible?** Yes. Anyone can find them in the finished page, but
neither one gives access to anything. People still have to sign in with an account that can see your
calendar.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| **Error 400: origin_mismatch** | The address in your browser isn't on the client's list. Add it under **Authorised JavaScript origins**: `http` or `https` must match, with no slash at the end. If you've just added it, give it time. |
| **org_internal** | That account is outside your Workspace. Sign in with a Workspace account, or use the External audience. |
| **Access blocked**, with an External app | Add that person under **Audience > Test users**. |
| **"This Google account can't see the family calendar"** | Share the calendar with that account, and check the calendar ID. |
| **"The Google Calendar API isn't switched on"** | Do step 3, checking that the right project is selected, then wait a few minutes. |
| **The sign-in window doesn't open** | Allow pop-ups for the site. |
| **The live site shows sample events** | A value is missing. Add both to your host, then build the site again. |
| **A new event is missing** | The planner shows the copy it last fetched, with the time beside the calendar's name. Press **Refresh**. |
| **It asks you to reconnect** | Google's access only lasts about an hour. Press **Refresh**. |
| **An event opens as "not found" in Google Calendar** | Your browser opened it with a different Google account. Switch accounts in that tab. |

## Make it yours

| To change | Edit |
| --- | --- |
| Which words give an event an icon | `src/lib/doodles.ts` |
| The icons themselves, mostly from [Phosphor](https://phosphoricons.com) | `src/components/Doodle.svelte` |
| Colours | `src/app.css` |
| Time zone, which is UK time | `TIME_ZONE` in `src/lib/google.ts` |
| Season names and icons, which suit the northern hemisphere | `SEASONS` in `src/App.svelte` |
| How long an event must be to become a bar | `MIN_BAR_DAYS` in `src/lib/layout.ts` |

An event you've coloured in Google Calendar gets the planner's closest match. Otherwise its colour
comes from its title, so repeating events always match.

## Working on the code

```sh
npm run dev      # run it locally
npm test         # date, layout and Google Calendar tests
npm run check    # type checking
npm run build    # static files in dist/
```

It's [Svelte](https://svelte.dev), TypeScript and [Vite](https://vite.dev).
`src/lib` holds the logic: `google.ts` fetches events, `auth.ts` handles sign-in,
`cache.ts` remembers the last copy, and `layout.ts` decides where
everything goes. TypeScript stays on version 6 for now, because `svelte-check` support for version 7
is still experimental.

If you use [Claude Code](https://claude.com/claude-code), `/branch-open`, `/branch-pulse`, `/branch-close`
and `/branch-merged` take a change from idea to merged pull request.

## Licence

[MIT](LICENSE). Not affiliated with or endorsed by Google.
