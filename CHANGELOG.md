# Changelog

All notable changes to navo-marine are documented here.

## [Unreleased]

### Added
- `/regattas`: how a regatta runs with RaceSense, sourced results, packages, common questions and a request email with the details listed.
- Animated ASCII hero (React Bits GradientASCII, Atmosphere preset) with a pause button, in place of the 39 MB video.
- Cyan lightning around the hero logo (React Bits ElectricLogo). Adds the `ogl` package.
- Beads (`bd`) issue tracking. Setup steps are in `AGENTS.md`.
- "Used by" band on the landing page and `/about` with Coconut Grove Sailing Club.
- **Event evidence on the landing page**: a band under the hero, styled like the partner strip, lists three partner events with logos. Each item links to its sources.
- **About page** at `/about`, linked from the navbar: event cards with NAVO's exact role, sourced numbers and links to the organizer documents.
- **Evidence rules in code** (`lib/evidence/events.ts`): unconfirmed events and unsourced numbers cannot reach the site, roles stated only by NAVO are labelled, and an upcoming event drops off after its last day.
- `scripts/verify-evidence.mjs` recounts published numbers from the raw result files.

### Changed
- The menu is organized by visitor: Run a regatta, Rent Atlas 2, Buy Atlas 2, About, Contact.
- `/capabilities` redirects to `/regattas`. `/products` redirects to `/products/atlas-2`.
- Removed unused landing sections and the two background videos.

### Fixed
- Removed SailViewer from the partner strip.
- Atlas 2 accuracy now matches the Vakaros figure, 25 centimeters with RaceSense.
- Rewrote site and booking email copy in plain language, with one name for each service.
- The Premier Partner slot showed the Cyclops Marine logo. It now shows the UR Sailing logo.
- Products page photo description named the NAVO team. The photo shows the 2024 J/70 World Championship fleet.

## [1.0.2.0] - 2026-07-22

### Fixed
- **International customers can now pay for rentals and purchases**: all checkout flows (rental event, rental custom dates, product purchase, admin invoices) now accept a shipping address from any country Stripe supports (237 countries, was US-only). European and South American customers were previously unable to complete payment at all. The address stays on the form so each rental request can be reviewed for shipping viability. Verified against Stripe test mode.
- **Admin Send Invoice no longer emails an unusable payment link** when the checkout session can't be attached to the reservation — it now reports the failure instead of silently sending a link that couldn't be fulfilled.

### Added
- **Event attribution on admin reservations**: rental-event reservations now show the event name + location under the product on `/admin/reservations`, and the Send Invoice action uses `<Product> — <Event>` as the Stripe line-item description so customers can identify the event on their invoice.
- **Event-date snapshot on reservation insert**: `handleRentalEvent` now writes `start_date` and `end_date` from the parent event onto the reservation row at checkout time, so event rentals (including the zero-dollar direct-success path) carry their own dates instead of relying on the join.
- **Date fallback on the admin reservations table**: when a reservation row's own dates are null, the table falls back to the joined `rental_events` dates so legacy/zero-dollar registrations no longer render `—`.

### Tests
- All checkout flows (rental event, rental custom, purchase, admin invoice): regression tests assert the shipping country list is worldwide (never US-only) and excludes placeholder codes.
- Admin Send Invoice: covers the purchase (worldwide shipping) and rental_custom branches, and the new update-failure guard.
- Admin reservations page: renders event name + location for `rental_event` rows and falls back to event dates when reservation dates are null.
- `handleRentalEvent`: paid path persists `start_date`/`end_date` from the event; zero-dollar path skips Stripe and still records event dates on the reservation.

## [1.0.1.0] - 2026-03-23

### Added
- **Purchase checkout**: Buy Now flow on `/products/atlas-2` — quantity stepper, optional Vakaros Care warranty add-on, confirmation email pre-fill, redirects to Stripe Checkout with `shipping_address_collection` (US only)
- **Multi-unit assignment for package reservations**: Admin reservations page now shows N atlas2 dropdowns (matching `atlas2_units_required`) + optional tablet dropdown for `regatta_package` type; atomic `assign_reservation_units()` RPC prevents partial write failures
- **`handlePurchase` handler**: Server-side pricing from storefront products, Stripe session creation, reservation insert with `quantity`, fire-and-forget pending email
- **`requireAdmin()` helper**: Shared admin auth guard in `lib/auth-guard.ts`
- **`ACTIVE_STATUSES` export** from `lib/admin/unit-availability.ts` + 5th param `reservationUnits` to prevent double-booking across package-assigned units
- **Migration 007**: `unit_id` FK on `reservation_units` + `assign_reservation_units()` RPC
- **Migration 008**: `quantity INT DEFAULT 1` on `reservations`

### Changed
- Admin reservations page: conditional UI — `regatta_package` reservations show `PackageUnitAssignment`; other types show `AssignUnitDropdown`
- Checkout route: `purchase` type dispatches to `handlePurchase` (replaces 501)

## [1.0.0.0] - 2026-03-22

### Added
- Initial production release: rental event + rental custom + regatta package checkout flows
- Admin reservations, fleet, events, products management
- Google OAuth sign-in with post-login redirect (admin → `/admin`, user → `/`)
- Email confirmation (pending + confirmed) via Gmail API service account
- Payment success page at `/checkout/success`
- Unit assignment dropdown (single unit) on admin reservations
