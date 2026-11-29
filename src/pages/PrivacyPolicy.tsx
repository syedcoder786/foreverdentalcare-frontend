import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/layout/PageHeader';
import { Seo } from '../components/content/Seo';
import { useSite } from '../hooks/usePublicData';
import { formatPhone, telHref } from '../utils/format';

/** Bump this whenever the policy text below changes. */
const LAST_UPDATED = '29 November 2026';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-3">
      <h2 id={`${id}-title`} className="font-display text-2xl font-semibold text-ink">
        {title}
      </h2>
      <div className="space-y-3 leading-relaxed text-slate-600 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

const CONTENTS = [
  ['who-we-are', 'Who we are'],
  ['what-we-collect', 'Information we collect'],
  ['how-we-use', 'How we use your information'],
  ['payments', 'Payments and refunds'],
  ['sharing', 'Who we share it with'],
  ['storage', 'Cookies and browser storage'],
  ['retention', 'How long we keep it'],
  ['security', 'How we protect it'],
  ['your-rights', 'Your rights'],
  ['children', 'Children'],
  ['changes', 'Changes to this policy'],
  ['contact', 'Contact us'],
] as const;

export default function PrivacyPolicy() {
  const { clinic } = useSite();
  const name = clinic.clinicName;

  return (
    <>
      <Seo title="Privacy policy" description={`How ${name} collects, uses and protects your personal information, and our consultation fee refund policy.`} />
      <PageHeader eyebrow="Legal" title="Privacy policy" description={`How ${name} handles your personal information when you use this website and book appointments.`} />

      <div className="container-page grid grid-cols-1 gap-12 py-14 lg:grid-cols-[16rem_1fr] lg:py-20">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28 space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] text-brand-700 uppercase dark:text-brand-300">On this page</p>
            <ol className="space-y-2 text-sm">
              {CONTENTS.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-muted transition hover:text-ink">
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="max-w-3xl space-y-12">
          <p className="text-sm text-muted">Last updated: {LAST_UPDATED}</p>

          <Section id="who-we-are" title="Who we are">
            <p>
              This website is run by {name}
              {clinic.address ? <>, {clinic.address}</> : null}. In this policy, &ldquo;we&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; mean {name}. We
              are responsible for the personal information you give us through this website, and we handle it in line with India&apos;s Digital
              Personal Data Protection Act, 2023 and the Information Technology Act, 2000.
            </p>
            <p>By using this website or booking an appointment, you agree to the practices described here.</p>
          </Section>

          <Section id="what-we-collect" title="Information we collect">
            <p>We only collect what we need to book and manage your appointments:</p>
            <ul>
              <li>
                <strong className="text-ink">Contact details:</strong> your full name, mobile number and, if you choose to give it, your email address.
              </li>
              <li>
                <strong className="text-ink">Appointment details:</strong> the specialty, doctor, treatment, date and time you choose, and any message you add
                to your booking (for example, symptoms or concerns you want the doctor to know about).
              </li>
              <li>
                <strong className="text-ink">Sign-in details:</strong> when you sign in with your mobile number, we send a one-time code to your WhatsApp and
                keep a record of the code request so it can be checked.
              </li>
              <li>
                <strong className="text-ink">Payment details:</strong> if you pay online, we receive the payment amount, status and reference numbers from our
                payment provider. We never see or store your card number, UPI PIN or bank login.
              </li>
              <li>
                <strong className="text-ink">Technical information:</strong> basic information your browser sends with every request, such as your IP address
                and device type, which our servers use to keep the website running and to protect it from misuse.
              </li>
            </ul>
            <p>
              Treatment records, X-rays and other clinical information created during your visit are kept at the clinic as part of your medical record and
              are not collected through this website.
            </p>
          </Section>

          <Section id="how-we-use" title="How we use your information">
            <ul>
              <li>To book, confirm, reschedule or cancel your appointments.</li>
              <li>To send you WhatsApp messages when your appointment is confirmed, rescheduled or cancelled.</li>
              <li>
                Occasionally, to send you clinic news and offers on WhatsApp. You can ask us to stop these at any time, and it won&apos;t affect messages
                about your appointments.
              </li>
              <li>To verify your identity when you sign in to your profile.</li>
              <li>To take consultation fee payments and keep payment records.</li>
              <li>To contact you about your appointment or answer your questions.</li>
              <li>To keep the website secure and prevent fraud or misuse.</li>
              <li>To meet our legal, tax and medical record-keeping obligations.</li>
            </ul>
            <p>We do not sell your personal information, and we do not use it for third-party advertising.</p>
          </Section>

          <Section id="payments" title="Payments and refunds">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
              <p className="font-semibold">The consultation fee is non-refundable.</p>
              <p className="mt-1 text-sm">
                Once paid, whether online or at the clinic, the consultation fee is not refunded if you cancel, do not turn up, or arrive too late
                for your appointment.
              </p>
            </div>
            <p>
              Online payments are processed securely by Razorpay. Your card, UPI and netbanking details go directly to Razorpay and are handled under{' '}
              <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">
                Razorpay&apos;s privacy policy
              </a>
              .
            </p>
            <p>
              The only exception is a booking that could not be confirmed: if your payment goes through after your time slot has been released or
              taken by someone else, we refund the full amount to your original payment method. Refunds usually take 5 to 7 working days to show,
              depending on your bank.
            </p>
            <p>Fees for treatments carried out at the clinic are explained and agreed with you at the clinic.</p>
          </Section>

          <Section id="sharing" title="Who we share it with">
            <p>We share your information only with the people and services needed to provide our service:</p>
            <ul>
              <li>
                <strong className="text-ink">Our doctors and clinic staff</strong>, who need it to prepare for and carry out your appointment.
              </li>
              <li>
                <strong className="text-ink">Razorpay</strong>, to process online payments and refunds.
              </li>
              <li>
                <strong className="text-ink">WhatsApp (Meta Platforms)</strong>, to deliver sign-in codes, appointment updates and, unless you have opted out, clinic news and offers to your number.
              </li>
              <li>
                <strong className="text-ink">Hosting and infrastructure providers</strong> that run our website, servers and database on our behalf. They may
                only use the data to provide that service to us.
              </li>
              <li>
                <strong className="text-ink">Government or legal authorities</strong>, when the law requires it.
              </li>
            </ul>
            <p>
              Our Contact page shows an embedded Google Map. When you view it, Google may collect information under its own privacy policy. Links to
              our social media pages take you to sites with their own policies.
            </p>
          </Section>

          <Section id="storage" title="Cookies and browser storage">
            <p>We do not use advertising or tracking cookies. We only store a few small items in your browser to make the website work:</p>
            <ul>
              <li>A secure sign-in cookie that keeps you signed in to your profile.</li>
              <li>Your light or dark theme choice.</li>
              <li>A copy of public website content (doctors, services, clinic hours) so pages load faster on your next visit.</li>
              <li>Whether you have closed certain pop-ups, so we don&apos;t show them again.</li>
            </ul>
            <p>You can clear these at any time from your browser settings. If you do, you will need to sign in again.</p>
          </Section>

          <Section id="retention" title="How long we keep it">
            <ul>
              <li>Appointment and payment records are kept for as long as the law requires for medical and tax records.</li>
              <li>One-time sign-in codes are deleted automatically shortly after they expire.</li>
              <li>Sign-in sessions expire and are removed automatically.</li>
            </ul>
            <p>When we no longer need your information, we delete it or make it anonymous.</p>
          </Section>

          <Section id="security" title="How we protect it">
            <p>
              The website uses encrypted (HTTPS) connections. Access to patient information is limited to authorised clinic staff with a password, and
              sign-in tokens are never stored where other websites can read them. No system is completely secure, but we take reasonable steps to
              protect your information from loss, misuse or unauthorised access.
            </p>
          </Section>

          <Section id="your-rights" title="Your rights">
            <p>You can ask us to:</p>
            <ul>
              <li>tell you what personal information we hold about you;</li>
              <li>correct or update information that is wrong or incomplete;</li>
              <li>delete your information, unless we have to keep it by law;</li>
              <li>stop sending you WhatsApp news and offers (appointment updates will still be sent).</li>
            </ul>
            <p>
              You can withdraw your consent at any time, though we may then be unable to book appointments for you online. You can update your name and
              email yourself from your <Link to="/profile" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">profile</Link>.
              For anything else, contact us using the details below and we will respond within 30 days. If you are not satisfied with our reply, you can
              complain to the Data Protection Board of India.
            </p>
          </Section>

          <Section id="children" title="Children">
            <p>
              Appointments for children under 18 should be booked by a parent or guardian, who gives consent on the child&apos;s behalf. We do not knowingly
              collect information directly from children without that consent.
            </p>
          </Section>

          <Section id="changes" title="Changes to this policy">
            <p>
              We may update this policy from time to time. When we do, we will change the &ldquo;Last updated&rdquo; date at the top of this page. Using the
              website after a change means you accept the updated policy.
            </p>
          </Section>

          <Section id="contact" title="Contact us">
            <p>For any questions about this policy, your information or a payment, please contact {name}:</p>
            <ul>
              {clinic.address && <li>Address: {clinic.address}</li>}
              {clinic.phone && (
                <li>
                  Phone:{' '}
                  <a href={telHref(clinic.phone)} className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">
                    {formatPhone(clinic.phone)}
                  </a>
                </li>
              )}
              {clinic.email && (
                <li>
                  Email:{' '}
                  <a href={`mailto:${clinic.email}`} className="font-medium break-all text-brand-700 underline underline-offset-2 dark:text-brand-300">
                    {clinic.email}
                  </a>
                </li>
              )}
              <li>
                Or use our <Link to="/contact" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">contact page</Link>.
              </li>
            </ul>
          </Section>
        </article>
      </div>
    </>
  );
}
