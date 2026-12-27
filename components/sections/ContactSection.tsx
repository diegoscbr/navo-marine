import { Button } from '@/components/ui/Button'
import { EMAIL, PHONE, PHONE_HREF } from '@/lib/content/contact'

const link =
  'inline-flex min-h-11 items-center text-lg text-marine-300 underline underline-offset-4 hover:text-white'

export function ContactSection() {
  return (
    <section id="contact" className="py-24">
      <div className="mx-auto grid max-w-5xl gap-12 px-6 md:grid-cols-2">
        <div>
          <h1 className="font-heading text-4xl font-semibold text-white sm:text-5xl">
            Contact NAVO
          </h1>
          <p className="mt-6 text-lg text-white/85">
            Write or call about a rental, an order or a partnership. We reply within one business
            day.
          </p>
          <ul className="mt-6 space-y-2">
            <li>
              <a href={`mailto:${EMAIL}`} className={link}>
                {EMAIL}
              </a>
            </li>
            <li>
              <a href={PHONE_HREF} className={link}>
                {PHONE}
              </a>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-navy-800 p-8">
          <h2 className="font-heading text-2xl font-semibold text-white">Running a regatta?</h2>
          <p className="mt-4 text-base text-white/85">
            Our request page lists the details we need.
          </p>
          <div className="mt-8">
            <Button variant="primary" href="/regattas#request">
              Request help with your regatta
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
