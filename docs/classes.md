# Classes

Teachers group pupils in classes, assign tasks and follow results. The API,
access rules and score rules are in the backend's `docs/classes.md`.

| Page | Who | What |
| --- | --- | --- |
| `/classes` | teacher | own classes, new class form |
| `/classes` | others | joined classes, how to get a teacher account |
| `/classes/[id]` | its teacher | pupil x task table, invite and assign dialogs, edit mode |
| `/classes/[id]` | its pupils | assigned tasks with own results, leave button |
| `/join/[code]` | anyone | what the teacher will see, sign-in, name, join button |
| `/tasks/[id]` | teacher | **Uzdot klasei** (`assign-to-class.tsx`): own classes, those that already have the task are marked |
| `/tasks` | pupils | strip with unsolved assigned tasks (`components/assigned-tasks.tsx`) |
| `/admin` | admin | marks teacher accounts |

The **Klases** tab appears only when `whoami` returns `is_teacher`.

## One source of data

Class pages render data fetched by the server component. Changes go through
`useClassAction` (`lib/class/use-class-action.ts`), which calls the API from the
browser and then `router.refresh()`. The teacher's table also refreshes every
15 seconds while the tab is visible. Do not copy class data into React Query:
its client is module-level and would be shared between server renders.

## Rules worth keeping

- The join page lists what the teacher will see. Update that list and the note
  in `pupil-view.tsx` whenever the backend shows teachers something new.
- First and last name are optional at registration but required to join. They
  are visible to teachers only; public pages show usernames.
- Due dates are calendar days in Latvian time, inclusive. The server computes
  "today" and passes it down, so both renders agree.
- Percentages are rounded down, so 100% always means a full score.

## Verification

Use the development backend; without `.env.local` the site talks to production.
Mark an account as a teacher on `/admin`, create a class, open its join link in
a second browser profile and join. Check the strip on `/tasks`, then submit a
solution and see it in the teacher's table. Open the result as the teacher (code
visible) and as an unrelated account (code hidden). Repeat at phone width.
