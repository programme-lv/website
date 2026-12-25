# Notifications

The bell in the header (`components/navbar-notifications.tsx`) lists messages for
the signed-in user. The rules for creating them are in the backend's
`docs/notifications.md`. They are shown only on the site and never emailed.

- The bell is hidden until the user has a notification, because most never get
  one. Read ones stay for 30 days, so the bell then disappears again.
- Everything judged again on one day is one notification
  (`lib/notification-groups.ts`), so rejudging many submissions cannot flood the
  bell. It lists up to five tasks. A task with one changed submission shows the
  old and new score; one with several shows how many.
- Opening the list marks everything in it as read. The new items stay
  highlighted until the list is opened again.
- The browser loads the list with React Query under the user's UUID. It is
  loaded again when the page changes or gets focus, at most once a minute.
- The list links to **Jaunumi** for the reason. After a fix that changes many
  results, add a [changelog](changelog.md) entry that explains it.

## Verification

Use the development backend. Change `received_score_tenths` of a finished
evaluation in the database, rejudge that submission (`POST /reeval`), and open
the site as its author. Check 320 px with a long username.
