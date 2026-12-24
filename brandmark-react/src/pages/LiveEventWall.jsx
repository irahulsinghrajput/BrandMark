import React from 'react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';
import { SEO } from '../components/SEO';
import { LiveWallDemo } from '../components/LiveWallDemo';

const PAGE_URL = 'https://www.brandmarksolutions.site/services/live-event-wall';
const WHATSAPP_URL = 'https://wa.me/917091863003?text=' + encodeURIComponent('Hi BrandMark, I would like a Live Event Wall for my event.\nEvent:\nDate:\nCity:\nGuests (approx):');

const steps = [
  { title: 'Guests scan', desc: 'A QR code on the screen, standee or table opens a simple page. There is no app to install and no login.' },
  { title: 'They share', desc: 'They send a photo, a short video of up to 30 seconds, or a message, in English or Hindi.' },
  { title: 'You approve', desc: 'Each post waits on a private page. Your team approves or rejects it from a phone.' },
  { title: 'It goes big', desc: 'An approved photo fills the screen for about 5 seconds, then joins the moving wall.' }
];
const included = [
  { title: 'Designed for your event', desc: 'Your colours, logo, hashtag and artwork around the wall. For a themed event, we can design the full border.' },
  { title: 'Sponsor messages', desc: 'Scrolling text and sponsor slides between guest photos.' },
  { title: 'A QR sign to print', desc: 'A ready A4 sign for the entrance, tables or photo booth.' },
  { title: 'Photos to keep', desc: 'Download the approved photos and videos after the event, with names and messages.' },
  { title: 'Care with privacy', desc: 'Guests agree before sharing. Location details are removed from photos, and posts are erased after the date set for your event.' },
  { title: 'Set-up help', desc: 'We prepare the wall, test it with you and show your team how to approve posts.' }
];
const events = ['Weddings and receptions', 'School and college functions', 'Product and store launches', 'Expos and exhibitions', 'Conferences', 'Festivals and concerts', 'Birthdays and anniversaries'];
const faqs = [
  { q: 'What is a live event wall?', a: 'It is a big screen at your event that shows photos, short videos and messages sent by your guests. Guests scan a QR code, share from their phone, and approved posts appear on the screen.' },
  { q: 'Do guests need an app or an Instagram account?', a: 'No. The QR code opens a web page on any modern phone. Guests can share without an app, a login or a social media account.' },
  { q: 'Can someone post something unsuitable?', a: 'They can send it, but it will not show unless your team approves it. You can also pause uploads or take a post off the screen at any time.' },
  { q: 'What do we need at the venue?', a: 'A TV, projector or LED screen, a laptop to run the wall, power and a steady internet connection. Tell us what you have and we will help you plan the rest.' },
  { q: 'Do videos play with sound?', a: 'Videos play without sound on the wall, so they do not disturb the stage or music.' },
  { q: 'How much does it cost?', a: 'It depends on the event length, design and support you need. Send us the date, city and guest count for a quote.' }
];

export const LiveEventWall = () => (
  <PageTransition>
    <SEO
      title="Live Event Photo Wall in Patna, Bihar | BrandMark"
      description="Show your guests' photos, videos and messages live on the big screen. They scan a QR code, you approve, it appears. For weddings, schools and events in Bihar."
      canonicalUrl={PAGE_URL}
      ogImage="https://www.brandmarksolutions.site/images/live-wall/share.jpg"
      schema={[
        {
          '@context': 'https://schema.org', '@type': 'Service', name: 'Live Event Wall', serviceType: 'Live event photo and message wall',
          description: 'Guests share photos, short videos and messages by QR code, and approved posts appear live on the event screen.', url: PAGE_URL,
          provider: {
            '@type': 'LocalBusiness', name: 'BrandMark Media Solutions Private Limited', url: 'https://www.brandmarksolutions.site', telephone: '+91-7091863003',
            address: { '@type': 'PostalAddress', addressLocality: 'Patna', addressRegion: 'Bihar', addressCountry: 'IN' }
          },
          areaServed: ['Patna', 'Bihar', 'India']
        },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
        {
          '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.brandmarksolutions.site/' },
            { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.brandmarksolutions.site/services' },
            { '@type': 'ListItem', position: 3, name: 'Live Event Wall', item: PAGE_URL }
          ]
        }
      ]}
    />
    <div className="pt-28 pb-20 bg-brand-bg-light min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <Link to="/services" className="inline-flex items-center text-brand-navy hover:text-brand-orange-dark font-medium mb-8">&larr; Back to Services</Link>

        <section className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-12">
          <h1 className="lg:col-span-7 text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-brand-navy leading-[1.08]">
            Your guests’ photos, live on the big screen
          </h1>
          <div className="lg:col-span-5">
            <p className="text-lg md:text-xl text-brand-text-body leading-relaxed mb-6">
              The Live Event Wall turns any event screen into a moving wall of photos, videos and messages. Guests scan a QR code to share, and nothing shows until you approve it.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="px-7 py-4 bg-brand-navy text-white font-bold rounded-xl hover:bg-brand-orange-dark transition-colors">Get a quote on WhatsApp</a>
              <a href="#try" className="px-7 py-4 bg-white text-brand-navy border border-gray-400 font-bold rounded-xl hover:border-brand-orange transition-colors">Try it here</a>
            </div>
          </div>
        </section>

        <section id="try" className="mb-24 scroll-mt-28">
          <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-2">Try the wall</h2>
          <p className="text-brand-text-body mb-6 max-w-2xl">Send a message, approve it as the organiser, and watch the screen. The photos already on it are samples.</p>
          <LiveWallDemo />
        </section>

        <section className="mb-24">
          <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-10">How it works at your event</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-4 border-brand-orange pt-5">
                <h3 className="text-xl font-bold text-brand-navy mb-2">{i + 1}. {s.title}</h3>
                <p className="text-brand-text-body leading-relaxed">{s.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-24 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-6">What you get</h2>
            <p className="font-semibold text-brand-navy mb-3">Good for</p>
            <ul className="space-y-2 text-brand-text-body">{events.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
          <dl className="lg:col-span-8 grid sm:grid-cols-2 gap-x-10">
            {included.map((f) => (
              <div key={f.title} className="border-t border-gray-300 py-6">
                <dt className="text-lg font-bold text-brand-navy mb-1">{f.title}</dt>
                <dd className="text-brand-text-body leading-relaxed">{f.desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mb-24 max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-8">Questions people ask</h2>
          <div className="flex flex-col gap-4">
            {faqs.map((f) => (
              <details key={f.q} className="group bg-white rounded-2xl border border-brand-border-light p-6">
                <summary className="cursor-pointer list-none flex justify-between items-center gap-4 text-lg font-bold text-brand-navy">
                  {f.q}<span className="text-brand-orange text-2xl transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-4 text-brand-text-body leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-brand-text-body">
            Need the event covered too? See <Link to="/services/photography" className="text-brand-navy font-semibold underline">photography</Link> and <Link to="/services/videography" className="text-brand-navy font-semibold underline">videography</Link>.
          </p>
        </section>

        <section className="bg-brand-navy rounded-3xl p-8 md:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3">Have an event coming up?</h2>
            <p className="text-lg text-gray-200 max-w-xl">Send us the date, city and number of guests. We will reply with a plan and a price.</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="px-7 py-4 bg-white text-brand-navy font-bold rounded-xl hover:bg-gray-200 transition-colors">Get a quote on WhatsApp</a>
            <Link to="/contact" className="px-7 py-4 border border-white/60 text-white font-bold rounded-xl hover:bg-white hover:text-brand-navy transition-colors">Contact us</Link>
          </div>
        </section>
      </div>
    </div>
  </PageTransition>
);
