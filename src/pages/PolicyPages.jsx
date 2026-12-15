import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const ICONS = {
  lock: "M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z",
  shield:
    "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
  alert:
    "M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285zM12 15.75h.008v.008H12v-.008z",
  phone:
    "M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z",
  mail: "M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75",
  calendar:
    "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
  id: "M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z",
  moon: "M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z",
  waves:
    "M3 8c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 3-1.5 4.5-1M3 14c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 3-1.5 4.5-1M3 20c2.25-2 4.5-2 6.75 0s4.5 2 6.75 0 3-1.5 4.5-1",
  users:
    "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
  arrow: "M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length || !("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -60% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return active;
}

function scrollToSection(event, id) {
  const el = document.getElementById(id);
  if (!el) return;
  event.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/* -------------------------------------------------------------------------- */
/*  Layout building blocks                                                    */
/* -------------------------------------------------------------------------- */

function TableOfContents({ items, active }) {
  return (
    <nav aria-label="On this page">
      <p className="mb-3 text-sm font-semibold text-stone-900">On this page</p>
      <ul className="space-y-1 border-l border-stone-200">
        {items.map((item) => {
          const id = slugify(item);
          const isActive = active === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => scrollToSection(e, id)}
                aria-current={isActive ? "location" : undefined}
                className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? "border-accent font-medium text-primary"
                    : "border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-900"
                }`}
              >
                {item}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function PolicyLayout({ title, intro, updated, highlights, toc, related, children }) {
  const active = useActiveSection(useMemo(() => toc.map(slugify), [toc]));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <main className="bg-stone-50 pb-20">
      {/* Header band */}
      <header className="bg-primary text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pb-14 sm:pt-20">
          <p className="text-sm font-medium text-white/70">MMT Resorts · Legal</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            {intro}
          </p>

          <p className="mt-6 inline-flex items-center gap-2 text-sm text-white/70">
            <Icon name="calendar" className="h-4 w-4" />
            Last updated <time dateTime={updated.iso}>{updated.label}</time>
          </p>

          <ul className="mt-10 grid gap-4 border-t border-white/15 pt-8 sm:grid-cols-3">
            {highlights.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                  <Icon name={item.icon} className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="block text-sm leading-snug text-white/70">
                    {item.text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto mt-8 grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        <aside className="print:hidden">
          {/* Mobile: collapsible */}
          <details className="rounded-2xl border border-stone-200 bg-white p-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-stone-900">
              On this page
            </summary>
            <div className="mt-4">
              <TableOfContents items={toc} active={active} />
            </div>
          </details>
          {/* Desktop: sticky */}
          <div className="sticky top-24 hidden lg:block">
            <TableOfContents items={toc} active={active} />
          </div>
        </aside>

        <div className="min-w-0">
          <article className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="divide-y divide-stone-200 text-base leading-relaxed text-stone-700 [&>section]:py-8 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0">
              {children}
            </div>
          </article>

          {related && (
            <Link
              href={related.href}
              className="group mt-6 flex items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>
                <span className="block text-sm text-stone-500">Also read</span>
                <span className="mt-0.5 block font-serif text-xl text-primary">
                  {related.label}
                </span>
              </span>
              <Icon
                name="arrow"
                className="h-5 w-5 text-accent transition-transform group-hover:translate-x-1"
              />
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

function PolicySection({ title, children }) {
  return (
    <section id={slugify(title)} className="scroll-mt-24">
      <h2 className="mb-3 font-serif text-2xl text-primary">{title}</h2>
      <div className="max-w-prose space-y-3">{children}</div>
    </section>
  );
}

function ContactCard() {
  const items = [
    { icon: "mail", label: "Email", value: "mmtresorts@gmail.com", href: "mailto:mmtresorts@gmail.com" },
    { icon: "phone", label: "Phone & WhatsApp", value: "+91 90803 99924", href: "tel:+919080399924" },
  ];
  return (
    <address className="not-italic mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 transition-colors hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-accent shadow-sm">
            <Icon name={item.icon} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm text-stone-500">{item.label}</span>
            <span className="block truncate font-medium text-stone-900">{item.value}</span>
          </span>
        </a>
      ))}
    </address>
  );
}

/* -------------------------------------------------------------------------- */
/*  Privacy Policy                                                            */
/* -------------------------------------------------------------------------- */

const privacyToc = [
  "Information we collect",
  "How we use your information",
  "Phone and WhatsApp communication",
  "When we share your information",
  "Advertising and third-party services",
  "Data security",
  "Requests about your information",
  "Changes to this policy",
  "Contact us",
];

export function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      intro="This policy explains what information MMT Resorts collects when you enquire about or book a stay, how we use it, and how you can contact us about your personal information."
      updated={{ iso: "2026-12-15", label: "15 December 2026" }}
      highlights={[
        { icon: "shield", title: "We never sell your data", text: "Your details are not sold or rented." },
        { icon: "phone", title: "Contact on your channel", text: "Phone or WhatsApp, only about your stay." },
        { icon: "lock", title: "You stay in control", text: "Ask us to access, correct or delete your data." },
      ]}
      toc={privacyToc}
      related={{ href: "/cancellation-refund-policy", label: "Cancellation & Refund Policy" }}
    >
      <PolicySection title="Information we collect">
        <p>
          When you submit an enquiry or booking request, we may collect your
          name, mobile number, email address if provided, preferred check-in
          date, guest count, accommodation requirements, and any other details
          you choose to share.
        </p>
      </PolicySection>

      <PolicySection title="How we use your information">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>Respond to villa and beach house enquiries.</li>
          <li>Share property details, availability, and pricing.</li>
          <li>Coordinate bookings and follow up on reservation requests.</li>
          <li>Provide customer support and improve our services and marketing.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Phone and WhatsApp communication">
        <p>
          We may contact you by phone, WhatsApp, or another channel you provide
          to respond to your enquiry, discuss your booking, or assist with your
          stay.
        </p>
      </PolicySection>

      <PolicySection title="When we share your information">
        <p>
          We do not sell or rent your personal information. We may share
          relevant details with property owners, service providers, or
          technology partners when needed to handle your enquiry or booking.
        </p>
      </PolicySection>

      <PolicySection title="Advertising and third-party services">
        <p>
          We may use platforms such as Meta, Google, and YouTube to advertise
          our properties and receive enquiries. If you interact with our ads
          or submit an enquiry through one of these platforms, the platform
          may process information or use cookies and similar technologies
          under its own privacy policy.
        </p>
      </PolicySection>

      <PolicySection title="Data security">
        <p>
          We take reasonable steps to protect your personal information
          against unauthorised access, misuse, or disclosure.
        </p>
      </PolicySection>

      <PolicySection title="Requests about your information">
        <p>
          You can contact us to ask for access to your personal information,
          request a correction, or ask us to delete it. We handle these
          requests subject to applicable legal requirements.
        </p>
      </PolicySection>

      <PolicySection title="Changes to this policy">
        <p>
          We publish updates on this page and revise the last-updated date
          when the policy changes.
        </p>
      </PolicySection>

      <PolicySection title="Contact us">
        <p>For privacy questions or requests, contact MMT Resorts.</p>
        <ContactCard />
      </PolicySection>
    </PolicyLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cancellation & Refund Policy                                              */
/* -------------------------------------------------------------------------- */

const refundTiers = [
  {
    window: "15 days or more before check-in",
    percent: 90,
    caption: "refunded after a 10% fee",
    terms: "Refund of the booking amount after deducting a 10% handling and administration fee.",
    tone: { text: "text-emerald-800", bar: "bg-emerald-600", chip: "bg-emerald-50 border-emerald-200" },
  },
  {
    window: "7 to 14 days before check-in",
    percent: 50,
    caption: "of the total booking amount",
    terms: "Refund of 50% of the total booking amount.",
    tone: { text: "text-amber-800", bar: "bg-amber-500", chip: "bg-amber-50 border-amber-200" },
  },
  {
    window: "Less than 7 days before check-in",
    percent: 0,
    caption: "no refund or date change",
    terms: "No refund or date change.",
    tone: { text: "text-rose-800", bar: "bg-rose-600", chip: "bg-rose-50 border-rose-200" },
  },
];

const villaRules = [
  {
    icon: "id",
    title: "Check-in identification",
    text: "Present original government-issued IDs for at least three guests to the caretaker at check-in.",
  },
  {
    icon: "moon",
    title: "Quiet hours",
    text: "Loud music and external speakers are prohibited after 9:00 PM.",
  },
  {
    icon: "waves",
    title: "Swimming pool",
    text: "The pool is open until 10:00 PM. Guests must wear proper swimwear.",
  },
  {
    icon: "users",
    title: "Additional guests",
    text: "A charge of ₹1,000 applies for each additional guest beyond the guest count confirmed at booking.",
  },
  {
    icon: "alert",
    title: "Cleaning and property damage",
    text: "A ₹1,000 cleaning or damage charge applies in the event of vomiting or broken bottles. Property damage is charged at the affected item’s maximum retail price (MRP) plus installation costs.",
  },
];

const refundToc = ["Refund schedule", "Emergency cancellations", "Villa rules and guest responsibilities"];

export function CancellationRefundPage() {
  return (
    <PolicyLayout
      title="Cancellation & Refund Policy"
      intro="Review the cancellation terms for your MMT Resorts booking, how much you may receive as a refund, and the villa rules that apply during your stay."
      updated={{ iso: "2026-12-15", label: "15 December 2026" }}
      highlights={[
        { icon: "calendar", title: "Earlier is better", text: "The refund shrinks as check-in gets closer." },
        { icon: "shield", title: "Emergency support", text: "Credit notes may be offered on valid proof." },
        { icon: "id", title: "Know the house rules", text: "Simple guidelines for a smooth stay." },
      ]}
      toc={refundToc}
      related={{ href: "/privacy-policy", label: "Privacy Policy" }}
    >
      <PolicySection title="Refund schedule">
        <p>Your refund depends on how many days remain before your check-in date.</p>
        <ol className="!mt-5 grid max-w-none gap-4 md:grid-cols-3">
          {refundTiers.map((tier) => (
            <li
              key={tier.window}
              className={`flex flex-col rounded-2xl border p-5 ${tier.tone.chip}`}
            >
              <p className="text-sm font-semibold text-stone-900">{tier.window}</p>
              <p className={`mt-4 font-serif text-5xl leading-none ${tier.tone.text}`}>
                {tier.percent}
                <span className="text-2xl">%</span>
              </p>
              <p className="mt-1 text-sm text-stone-600">{tier.caption}</p>
              <div
                aria-hidden="true"
                className="mt-4 h-1.5 overflow-hidden rounded-full bg-white"
              >
                <div
                  className={`h-full rounded-full ${tier.tone.bar}`}
                  style={{ width: `${Math.max(tier.percent, 2)}%` }}
                />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-stone-700">{tier.terms}</p>
            </li>
          ))}
        </ol>
      </PolicySection>

      <PolicySection title="Emergency cancellations">
        <div className="flex gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <span className="mt-0.5 text-amber-700">
            <Icon name="alert" className="h-6 w-6" />
          </span>
          <p className="text-stone-800">
            If you cancel less than 7 days before check-in due to an accident,
            health issue, or personal reason, the booking remains
            non-refundable. Upon receipt of valid supporting documents,
            management may issue a credit note at its discretion for a future
            weekday stay, Monday through Thursday.
          </p>
        </div>
      </PolicySection>

      <PolicySection title="Villa rules and guest responsibilities">
        <p>These rules help every guest enjoy the property and keep it in great condition.</p>
        <dl className="!mt-5 grid max-w-none gap-4 sm:grid-cols-2">
          {villaRules.map((rule) => (
            <div
              key={rule.title}
              className="rounded-2xl border border-stone-200 bg-stone-50 p-5"
            >
              <dt className="flex items-center gap-3 font-semibold text-stone-900">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-accent shadow-sm">
                  <Icon name={rule.icon} />
                </span>
                {rule.title}
              </dt>
              <dd className="mt-3 text-sm leading-relaxed text-stone-700">{rule.text}</dd>
            </div>
          ))}
        </dl>

        <div className="!mt-8">
          <p className="font-medium text-stone-900">Need to change or cancel a booking?</p>
          <ContactCard />
        </div>
      </PolicySection>
    </PolicyLayout>
  );
}