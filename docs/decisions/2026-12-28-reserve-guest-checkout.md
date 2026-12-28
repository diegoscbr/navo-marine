# Let people reserve without a Google account

**Recommendation: option A, guest checkout with the email typed on Stripe's page.** It is built on this
branch. Nothing is deployed, and no database migration is needed.

## What we compared
Each option ran as a real build of the site with its own Postgres database and every migration.
Stripe, Gmail and Google sign-in were local stand-ins.

| Test | A: guest, email on Stripe | B: guest, email code first | C: today, Google only |
|---|---|---|---|
| No Google account | **Books** | Books | **Stopped at sign-in** |
| Form fields and clicks before Stripe | **2 fields, 1 click** | 4 fields, 2 clicks, a trip to the inbox | 2 fields, 1 click, then Google |
| Mistyped email | Pays, and the confirmation goes astray. The success page shows the address | **Caught before paying** | Not possible |
| Cancel, then retry on the last unit | Works, form kept | Works, but asks for a new code | **"Sold out", blocked by their own hold.** Form emptied |
| Double click | 1 booking | 1 booking | 1 booking |
| Two people, one unit, 12 tries | Sold once, 12 of 12 | Sold once, 12 of 12 | **Sold twice, 12 of 12** |
| Payment notice 3 seconds late | Says "Payment received", then confirms | Same | Says "confirmed" without checking |
| Notice repeated in turn / at once | 1 order / **3 orders** | Same | Same |
| 25 fake bookings, one network, 20 units | 5 held | 5 held | 20 held, from one account |
| Same, from 25 networks | **20 held** | 20 held | 20 held |
| Emails a script could send a stranger | **0** | 25 of 25 (no limit built) | 0 |
| Seeing someone else's booking | No | No | No |

Google as a shortcut: signed-in people still book, and their email is filled in. It saved one field on
Stripe's page, less than signing in costs, so the form does not push it. Sign in stays in the menu.

## Why A
- **Observed:** B's one advantage is catching typos. It costs two more fields and an inbox trip for everyone,
  and lets strangers trigger email, the hole commit `1101e3c` closed.
- **Inferred:** fewer steps should mean more finished bookings. We have no visitor data to prove it.
- **Untested:** real Stripe pages and payments, real email delivery, Google's own sign-in screens, a real
  screen reader, and real sailors.

## How it works, and why
- **Identity without an account.** The browser gets a random secret in a cookie. Knowing someone's email or
  sail number is not enough to reach their booking.
- **Ask the source of truth.** The success page asks Stripe if the payment worked. Our database may not know
  yet, because Stripe tells it separately.
- **Check again after saving.** Two people can both see "1 left". Whoever saves second sees both bookings and
  steps back. This avoids a database lock. The cost is a retry of up to half a second at a time.
- **Close the payment page before freeing the unit.** The other order could sell a unit someone is paying for.

## Accessibility
- **Fixed:** low-contrast text on the form, a disabled button that gave no reason, and errors that were not
  announced to screen readers.
- **Passed:** keyboard only, and no sideways scrolling at 200% and 400% zoom.
- **Left:** axe still fails the shared blue button (4.44:1, needs 4.5:1) and two footer lines (3.77 and 2.67).
  They appear on every page, so changing them is a brand choice.

**Screen reader script** (VoiceOver on iPhone, or NVDA): open /reserve and turn the screen off. Choose an
event, press Reserve & Pay with no sail number, fix it, pay, cancel, come back. Pass if you always know which
field you are in, what went wrong, and that you were not charged.

## Changes outside /reserve
- **Webhook:** it now uses the email from Stripe when ours is empty. Other bookings already have one.
- **Success page:** shared with packages and purchases. They keep the old behaviour, apart from new wording.
- **Admin:** an unpaid guest booking has no email, so Send Invoice cannot work for it.

## Your decisions
1. **How long to hold an unpaid unit?** Now 24 hours. Shorter frees units and blunts fake bookings. Too short
   cuts off someone finding their card. Stripe's minimum is 30 minutes, and our cleanup runs hourly.
2. **Charge the $35 late fee?** The page shows it, but checkout never adds it. Charge it, or remove the text.
3. **How much fraud risk is fine?** A script on many networks can still hold every unit. Accept it and watch,
   shorten the hold, or add a bot check, which adds friction. The limit of 5 per network could also block a
   club on shared wifi.
4. **Should customers have accounts?** Only useful if you build a page where they can see bookings.
5. **$0 events:** guests must still sign in, because Stripe is not involved. None of the five live events is $0.

**Known problem, not changed:** if Stripe delivers the same notice several times at the same instant, we create
several orders and emails. This happens today too.

## Before and after
Measure started bookings that end up paid. Signing in was a step *before* a booking was recorded, so people
lost there never appear in the old numbers. **Compare paid bookings per event as well as the rate.**

```sql
select created_at >= 'DEPLOY_DATE' as after_change,
       user_id like 'guest:%' as guest,
       count(distinct (user_id, event_id)) as started,
       count(distinct (user_id, event_id)) filter (where status in ('reserved_paid', 'completed')) as paid
from reservations
where reservation_type = 'rental_event' and total_cents > 0
group by 1, 2;
```

Smallest extra tracking: page views for /reserve and /login, with Vercel Web Analytics. Turn it on **before**
deploying, or there is no baseline.

The rig, option B and its code are in commit `1f8db7f`.
