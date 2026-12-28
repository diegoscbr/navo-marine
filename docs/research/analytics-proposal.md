# Proposal: count visits to the request path

Status: proposed. Nothing is installed or turned on.

**Tool:** Vercel Web Analytics. The site already runs on Vercel. Vercel says it uses no cookies and stores no personal data. Confirm that and the current price before you turn it on. This also answers issue 23.

**Count:**
1. Visits to `/`
2. Visits to `/regattas`
3. Clicks on "Email your regatta details" and on the phone number. This needs custom events, which may need a paid Vercel plan.
4. Visits to `/reserve` and `/products/atlas-2`, to check that renting and buying did not drop

**Compare:** turn it on before this redesign goes live and leave it for two weeks, then compare with the two weeks after. Traffic is probably low, so read the counts as a direction, not proof. Emails that arrive with the subject "Regatta request" are the best measure, and they need no tool.

**Limit:** a click on an email link does not prove an email was sent.

**To turn it on:** approve this, enable Web Analytics in the Vercel project, then add `@vercel/analytics` and its component in `app/layout.tsx`.
