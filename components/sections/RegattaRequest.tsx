import { EMAIL, PHONE, PHONE_HREF, REQUEST_DETAILS, REQUEST_HREF } from '@/lib/content/contact'

const link =
  'inline-flex min-h-11 items-center text-marine-300 underline underline-offset-4 hover:text-white'

/** The request step for race organizers. The button opens an email with these details listed. */
export function RegattaRequest() {
  return (
    <section id="request" aria-labelledby="request-title" className="scroll-mt-20 py-16">
      <div className="mx-auto max-w-5xl px-6">
        <h2
          id="request-title"
          className="font-heading text-3xl font-semibold text-white sm:text-4xl"
        >
          Request help with your regatta
        </h2>
        <p className="mt-4 max-w-3xl text-lg text-white/85">
          Send us what you know now. We reply within one business day.
        </p>
        <ul className="mt-6 max-w-3xl list-disc space-y-2 pl-5 text-base text-white/85">
          {REQUEST_DETAILS.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
        <a
          href={REQUEST_HREF}
          className="glass-btn glass-btn-primary mt-8 inline-flex min-h-11 items-center px-6 py-3 text-base font-medium"
        >
          Email your regatta details
        </a>
        <p className="mt-4 text-base text-white/85">
          Or write to{' '}
          <a href={`mailto:${EMAIL}`} className={link}>
            {EMAIL}
          </a>{' '}
          or call{' '}
          <a href={PHONE_HREF} className={link}>
            {PHONE}
          </a>
          .
        </p>
      </div>
    </section>
  )
}
