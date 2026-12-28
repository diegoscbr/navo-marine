# Event evidence

Every event claim on the site comes from `lib/evidence/events.ts` and maps to a row here.

## The bar

Every published event links to a document about it. NAVO's role is either named in a document from outside NAVO, or labelled on `/about` as stated by NAVO. Both pages call NAVO the "event partner". The card says what NAVO supplied.

Status labels:

- **Confirmed by organizer**: the organizer replied to NAVO in writing and agreed to publication.
- **Supported by documents**: an organizer or class document names NAVO.
- **Stated by NAVO**: NAVO says so, and no public document found so far names its role.
- **Unconfirmed**: anything else. Code keeps these off the live site.

## Evidence table

Checked December 27, 2026.

| # | Event | Dates and venue | Organizer | Fleet | NAVO's role | Role source | Number source | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Snipe World Championship 2026 | Sept 19 to 26, 2026, Mahón, Spain | Club Marítimo de Mahón | 88 entries, 9 races | Supplied rental units | [Notice to Competitors No. 01](https://www.racingrulesofsailing.org/notices/15449.pdf?event_id=12973), July 18, 2026 | [Final results](https://snipe.org/wp-content/uploads/2026/09/Snipe-World-Championship-INDEX-5.pdf) | Supported by documents |
| 2 | Wawasee E Scow Open 2026 | June 13 to 14, 2026, Syracuse, Indiana | Wawasee Yacht Club | 38 boats, 4 races | Supplied rental units | [Notice of race](https://drive.google.com/file/d/1L6esqKYzanFRvx_Cn_wW213FeCKsoQsq/view), section 1.2.5 | [Final results](https://drive.google.com/file/d/1sKqmLx_UKvsB7NVTZ_uOK1af-r73itSx/view), also [Melges report](https://melges.com/blogs/news/takeaways-from-wawasee-e-scow-regatta) | Supported by documents, not featured |
| 3 | Club 420 Midwinters 2027 | Feb 13 to 15, 2027, Jensen Beach, Florida | Club 420 Association | None published | Rental supplier, upcoming | [Event page](https://theclubspot.com/regatta/1Cyis2K2Fr) links to navomarine.com/reserve | None | Supported by documents |
| 4 | Star World Championship 2026 | Nov 9 to 14, 2026, Coconut Grove, Florida | Coral Reef Yacht Club | None published | No source yet | None | None | Unconfirmed, not on the site |
| 5 | Halloween Howler 2026 | Oct 24 to 25, 2026, Miami, Florida | Coconut Grove Sailing Club | 216 entries | Event partner | None. NAVO stated it on December 27, 2026 | [Vakaros report](https://www.vakaros.com/blogs/news/youth-sailing-is-changing-miami-just-proved-it), November 2, 2026 | Stated by NAVO |

Notes:

- Row 1: the results list 88 entries. Two of them did not finish any race, so do not write "88 boats raced".
- Row 1: the notice site refuses automated requests. Open the link in a browser.
- Row 3: the class calls this a trial and will decide afterwards. Do not call it an adoption.
- Row 5: 216 entries, 107 Optimists on one start line, five races and no general recalls are what Vakaros reported. None has been checked against results.
- Row 5: the [club regatta page](https://www.cgsc.org/halloween-howler-2026/) says RaceSense covered every fleet except Opti Green Fleet. Do not write "every boat".
- No row supports "ran the races" or "operated RaceSense" yet.

## Used by

Coconut Grove Sailing Club, "Runs its racing on Vakaros." NAVO stated this on December 27, 2026. The [Vakaros report](https://www.vakaros.com/blogs/news/youth-sailing-is-changing-miami-just-proved-it) says the club "is already bringing RaceSense to more of their regattas". No public document says every race uses it, so do not write "all racing".

## Product and service claims

| Claim on the site | Source |
|---|---|
| RaceSense shows who started early. The committee sees it on a tablet and each unit tells its sailor | [Vakaros RaceSense page](https://www.vakaros.com/pages/racesense): OCS detection, Race Control app |
| One boat can be recalled instead of the whole fleet | Follows from the row above. Vakaros says organizers can stop waiting for "countless general recalls" |
| Accurate to within 25 centimeters at the start | [Vakaros questions](https://www.vakaros.com/pages/racesense-resources): "less than 25 cm" |
| A unit at each end of the line, and a tablet with Race Control | [Vakaros questions](https://www.vakaros.com/pages/racesense-resources) |
| Works only with Atlas 2 or Atlas Edge. Designed for more than 100 boats | [Vakaros questions](https://www.vakaros.com/pages/racesense-resources) |
| Live map, replay, and finish scoring | [Vakaros RaceSense page](https://www.vakaros.com/pages/racesense) |
| Classes can turn off distance to the line and speed. Standard at youth events | [Vakaros report](https://www.vakaros.com/blogs/news/youth-sailing-is-changing-miami-just-proved-it) |
| Atlas 2 shows a countdown, heading and distance to the line | [Vakaros Atlas 2 page](https://www.vakaros.com/products/atlas2) |
| NAVO supplies rental units and adds regattas to its booking page | Rows 1 to 3, and the booking page itself |
| NAVO supports RaceSense, sends a race director, replies within one business day | Stated by NAVO. No outside source |

## Trace any claim in five minutes

1. Open `/about` and pick a claim.
2. Click its source link. Role claims use the role source, numbers use the results link.
3. In the source, search for "navomarine" to check a role (row 5 has no role source). For numbers, count the last finishing position and the race columns.
4. Match it to the row above.
5. Product claims use the table above.
6. To recount every number, save the Snipe results PDF as `snipe-worlds-2026-results.pdf` and the Vakaros report as `halloween-howler-2026-article.html` in one folder, then run `node scripts/verify-evidence.mjs <folder>`. It exits with an error if the site and the files disagree.
7. If a link is dead or a claim has no row, take the event off the site by setting its status to `unconfirmed`.

## Add or change an event

1. Get a document or written confirmation from the organizer.
2. Edit the event in `lib/evidence/events.ts`: `role`, `roleSourceId`, `sources`, then `status`.
3. Add or update its row here, and its results file in `scripts/verify-evidence.mjs` if it shows numbers.
4. Run `npm test`.

Class, event and club logos belong to their owners. NAVO stated on December 27, 2026 that it may use the Snipe, Club 420 and Star logos. NAVO also asked for the Howler Regatta logo and the club burgee, both taken from cgsc.org. Get permission before adding another.
