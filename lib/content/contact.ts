export const EMAIL = 'info@navomarine.com'
export const PHONE = '619-288-9746'
export const PHONE_HREF = 'tel:+16192889746'

export const REQUEST_DETAILS = [
  'Class and expected fleet size',
  'Dates and venue',
  'How many boats need a rental unit, and how many spares you want',
  'Where units should go, and the date you publish the notice of race',
]

const subject = 'Regatta request'
const body = `Hello NAVO,

Regatta name:
Class and expected fleet size:
Dates and venue:
Boats that need a rental unit:
Spare units wanted:
Where units should go:
Date the notice of race is published:
Best phone number:
`

/** Opens an email with the details NAVO needs already listed. */
export const REQUEST_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
