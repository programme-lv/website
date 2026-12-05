# Client startup interactions

Server-rendered HTML can arrive before React attaches its event handlers. In
touch tests, early taps on task filters, submissions filters, pagination and the
navbar login button were lost while those controls looked enabled. The same
controls worked once initialized in both Firefox and Chromium. This startup
window depends on the device, connection and build mode; it is not a fixed delay.

## Readiness invariant

JavaScript-dependent action buttons must not look ready before their handlers
are attached. `lib/use-hydration-ready.ts` provides `useHydrationReady()` using
React's `useSyncExternalStore`: the server snapshot and initial hydration snapshot
are both `false`, and the client snapshot is `true`. A stable no-op subscription
avoids custom listeners or timers. Client-only mounts are ready immediately.

Do not guess readiness with a timeout or derive the initial render from
`typeof window`; the latter can make server and client markup disagree.
Navigation is different: [pagination uses native links](pagination.md), so it
works even before JavaScript loads.

## Covered action controls

The shared `components/ui/button.tsx` guards task filters, navbar login, the
mobile menu and other callers of that wrapper. While initializing, it is
disabled and busy. Existing icons retain their box with a loading spinner
overlaid; text-only buttons retain their label without gaining a spinner.
Explicit disabled/loading states, form props, labels and click guards remain
in force. A caller-provided `aria-busy` value is respected.

The direct HeroUI buttons for the solved count, submissions filters, search and
test details use the same readiness hook and retain HeroUI's press handling.
Use `isDisabled` and `isPending` for these buttons: the installed React Aria button filters out
`aria-busy`, while its supported pending API emits `data-pending` and
`aria-disabled`. Search and test details are guarded as related controls; they
were not part of the original cold-tap reproduction. The submissions search
field is read-only until ready to prevent lost early typing. Its value and URL
synchronization are unchanged.

Firefox can restore a button's previous enabled state during reload, removing
`disabled` from the server markup before React attaches. This can cause a
hydration warning and leave the server's pending state on the button. The
shared native button emits `autocomplete="off"` to opt out. React Aria filters
out that prop, so the guarded HeroUI buttons use
`renderButtonWithoutPersistence` to set it on the final native button while
preserving the supplied props and ref.

Modal close buttons only appear after a client-side open, so they do not need
an additional startup guard. This is a targeted guard, not a blanket claim that
every custom control in the application has been audited.

## Verification

`npm test` checks that the hook consistently returns `false` during server
rendering. Browser checks must separately hold client scripts during a cold
load, confirm that action buttons are disabled/busy, release the scripts, and
confirm that the first enabled tap works. Check filter selection, close/reopen,
navbar login and search without submitting account changes. Verify pagination
with JavaScript disabled and with repeated touch navigation.

Use Firefox and Chromium tablet viewports plus mobile and desktop layouts.
Compare button boxes before and after initialization, and verify that existing
disabled/loading conditions still block activation. In Firefox, hard reload and
then reload normally. With scripts held during the normal reload, verify the
server's `disabled` attribute stays in the live DOM until hydration. These
checks do not prove WebKit behavior unless WebKit is also tested.
