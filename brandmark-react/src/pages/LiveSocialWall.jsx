import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';
import { SEO } from '../components/SEO';
import { LiveWallDemo } from '../components/LiveWallDemo';
import { WallColumns } from '../components/livewall/WallColumns';
import { lw } from '../lib/liveWallApi';
import { looks, NAVY, ORANGE, WHITE } from '../data/liveWallLooks';

const PAGE_URL = 'https://www.brandmarksolutions.site/services/live-social-wall';
const PRICE = '₹30,000';
const WHATSAPP_URL = 'https://wa.me/917091863003?text=' + encodeURIComponent('Hi BrandMark, I would like to talk about a Live Social Wall for my event.\nEvent:\nDate:\nCity:\nGuests (approx):');

const pic = (id, w, h, name) => ({ id, photo: `/images/live-wall/${id}.webp`, w, h, name });
const heroLook = { ...looks.navy, notes: [[WHITE, NAVY], [ORANGE, NAVY]] }; // no navy cards here: they would vanish on the navy background
const heroPosts = [
  pic('mandap', 560, 420, 'Guest 1'), { id: 'm1', message: 'Shaadi mubarak ho!', name: 'Guest 2' }, pic('bride', 420, 540, 'Guest 3'), pic('saree', 520, 420, 'Guest 4'),
  { id: 'm2', message: 'What a night!', name: 'Guest 5' }, pic('banquet', 420, 520, 'Guest 6'), pic('camera', 520, 390, 'Guest 7'), { id: 'm3', message: 'So happy to be here', name: 'Guest 8' }, pic('store', 420, 520, 'Guest 9')
];
const steps = [
  { title: 'Pay and set up', desc: 'Pay online and your portal opens straight away. Add your event name, date, logo and look.' },
  { title: 'Guests scan', desc: 'They scan the QR code and send a photo or message. There is no app and no login.' },
  { title: 'You approve', desc: 'Each post waits on a private page. You or your team approve it from a phone.' },
  { title: 'It goes big', desc: 'The photo fills the screen for 5 seconds, then joins the moving wall.' }
];
const included = [
  'Your own portal, open as soon as you pay', 'QR code, guest page and big screen link', 'Up to 500 photos and messages', 'Private approval page to share with your team',
  'Three looks, with your event name and logo', 'Scrolling text for sponsors or announcements', 'A4 QR sign, ready to print', 'All approved photos in one download'
];
const events = ['Weddings and receptions', 'School and college functions', 'Product and store launches', 'Expos and exhibitions', 'Conferences', 'Festivals', 'Birthdays and anniversaries'];
const faqs = [
  { q: 'What is a live social wall?', a: 'It is a big screen at your event that shows photos and messages sent by your guests. They scan a QR code, share from their phone, and approved posts appear on the screen.' },
  { q: 'How much does it cost?', a: `${PRICE} for one event. You pay online through Razorpay and your portal opens straight away.` },
  { q: 'How long can I use it?', a: 'From the day you create your event until 2 days after the event date. Guests’ posts are erased 30 days after the event, so download them before then.' },
  { q: 'Do guests need an app or an Instagram account?', a: 'No. The QR code opens a web page on any modern phone.' },
  { q: 'Can someone post something unsuitable?', a: 'They can send it, but it will not show unless you approve it. You can also pause new posts or take a post off the screen at any time.' },
  { q: 'What do we need at the venue?', a: 'A TV, projector or LED screen, a laptop to open the big screen link, power and a steady internet connection.' },
  { q: 'Can guests send videos?', a: 'The online wall takes photos and messages. If you want videos, a fully designed border or our team at the venue, message us on WhatsApp for a separate plan.' }
];
const buy = 'inline-flex items-center justify-center min-h-14 px-8 py-4 rounded-xl bg-brand-orange text-brand-navy-dark text-lg font-extrabold hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white transition-colors';

export const LiveSocialWall = () => {
  const [gst, setGst] = useState('+ 18% GST'); // the server has the last word
  useEffect(() => { lw('/status').then((s) => { setGst(s.gst ? `+ ${s.gstRate}% GST` : ''); }).catch(() => {}); }, []);
  return (
  <PageTransition>
    <SEO
      title="Live Social Wall for Events in Patna, Bihar | BrandMark"
      description="Show your guests' photos and messages live on the big screen. They scan a QR code, you approve, it appears. ₹30,000 + GST per event, set up online."
      canonicalUrl={PAGE_URL}
      ogImage="https://www.brandmarksolutions.site/images/live-wall/share.jpg"
      schema={[
        {
          '@context': 'https://schema.org', '@type': 'Service', name: 'Live Social Wall', serviceType: 'Live event photo and message wall',
          description: 'Guests share photos and messages by QR code, and approved posts appear live on the event screen.', url: PAGE_URL,
          provider: {
            '@type': 'LocalBusiness', name: 'BrandMark Media Solutions Private Limited', url: 'https://www.brandmarksolutions.site', telephone: '+91-7091863003',
            address: { '@type': 'PostalAddress', addressLocality: 'Patna', addressRegion: 'Bihar', addressCountry: 'IN' }
          },
          areaServed: ['Patna', 'Bihar', 'India'],
          offers: { '@type': 'Offer', price: '30000', priceCurrency: 'INR', priceSpecification: { '@type': 'PriceSpecification', price: '30000', priceCurrency: 'INR', valueAddedTaxIncluded: false }, description: 'One event', url: 'https://www.brandmarksolutions.site/live-wall/buy' }
        },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
        {
          '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.brandmarksolutions.site/' },
            { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.brandmarksolutions.site/services' },
            { '@type': 'ListItem', position: 3, name: 'Live Social Wall', item: PAGE_URL }
          ]
        }
      ]}
    />
    <div className="bg-brand-bg-light">
      <section className="relative overflow-hidden bg-brand-navy text-white">
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-14 lg:py-0 lg:min-h-[min(860px,100svh)] grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 lg:pt-32 lg:pb-20 relative z-10">
            <Link to="/services" className="inline-flex items-center font-medium mb-8 hover:underline underline-offset-4">&larr; Back to Services</Link>
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight leading-[1.02]">Your guests’ photos, live on the big screen</h1>
            <p className="mt-7 text-lg md:text-xl leading-relaxed max-w-xl">Guests scan a QR code and share. You approve. Their photo fills the screen, then joins a moving wall that grows all evening.</p>
            <p className="mt-8 flex items-baseline gap-3"><span className="text-4xl md:text-5xl font-extrabold">{PRICE}</span><span className="text-lg">{gst && `${gst}, `}for one event</span></p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link to="/live-wall/buy" className={buy}>Get your wall</Link>
              <a href="#try" className="text-lg font-bold underline underline-offset-8 decoration-2 decoration-brand-orange min-h-11 inline-flex items-center">Try it first</a>
            </div>
          </div>
          <div aria-hidden="true" className="relative h-[380px] sm:h-[480px] lg:h-full lg:min-h-[620px] lg:col-span-6 -mx-6 lg:mx-0 lg:-mr-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
            <div className="absolute inset-0 text-[13px] xl:text-[15px]"><WallColumns posts={heroPosts} look={heroLook} count={3} speed={24} /></div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-20 md:py-28">
        <section id="try" className="mb-24 md:mb-32 scroll-mt-28">
          <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy mb-3">Try the wall</h2>
          <p className="text-lg text-brand-text-body mb-8 max-w-2xl">Send a message, approve it as the organiser, and watch the screen. The photos already on it are samples.</p>
          <LiveWallDemo />
        </section>

        <section className="mb-24 md:mb-32">
          <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy mb-12">From payment to party</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-4 border-brand-orange pt-5">
                <h3 className="text-xl font-bold text-brand-navy mb-2">{i + 1}. {s.title}</h3>
                <p className="text-brand-text-body leading-relaxed">{s.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-24 md:mb-32 grid lg:grid-cols-12 rounded-3xl overflow-hidden bg-white shadow-xl">
          <div className="lg:col-span-5 bg-brand-orange text-brand-navy-dark p-8 md:p-12 flex flex-col">
            <h2 className="text-2xl md:text-3xl font-extrabold">One event, one price</h2>
            <p className="mt-6 text-6xl md:text-7xl font-extrabold tracking-tight">{PRICE}</p>
            {gst && <p className="mt-2 text-xl font-bold">{gst}</p>}
            <p className="mt-4 text-lg font-medium">Your wall works until 2 days after the event.</p>
            <Link to="/live-wall/buy" className="mt-10 lg:mt-auto inline-flex items-center justify-center min-h-14 px-8 rounded-xl bg-brand-navy text-white text-lg font-extrabold hover:bg-brand-navy-dark focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-navy transition-colors">Pay and start</Link>
            <p className="mt-5 font-medium">Already paid? <Link to="/live-wall/portal" className="font-bold underline underline-offset-4">Open your portal</Link></p>
          </div>
          <div className="lg:col-span-7 p-8 md:p-12">
            <h3 className="text-2xl font-bold text-brand-navy mb-6">What you get</h3>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-brand-text-body">
              {included.map((t) => <li key={t} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 bg-brand-orange" />{t}</li>)}
            </ul>
            <p className="mt-8 border-t border-gray-300 pt-6 text-brand-text-body"><b className="text-brand-navy">Good for:</b> {events.join(', ').toLowerCase()}.</p>
            <p className="mt-4 text-brand-text-body"><b className="text-brand-navy">Want videos, custom artwork or our team at the venue?</b> <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-navy underline underline-offset-4">Ask for a plan on WhatsApp</a>.</p>
          </div>
        </section>

        <section className="mb-24 max-w-4xl">
          <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy mb-8">Questions people ask</h2>
          <div className="flex flex-col gap-4">
            {faqs.map((f) => (
              <details key={f.q} className="group bg-white rounded-2xl border border-brand-border-light p-6">
                <summary className="cursor-pointer list-none flex justify-between items-center gap-4 text-lg font-bold text-brand-navy">
                  {f.q}<span className="text-brand-orange text-2xl transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-4 text-brand-text-body leading-relaxed">{gst ? f.a.replace(`${PRICE} for`, `${PRICE} ${gst} for`) : f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-brand-text-body">
            Need the event covered too? See <Link to="/services/photography" className="text-brand-navy font-semibold underline">photography</Link> and <Link to="/services/videography" className="text-brand-navy font-semibold underline">videography</Link>.
          </p>
        </section>

        <section className="bg-brand-navy rounded-3xl p-8 md:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white max-w-xl leading-tight">Put your guests on the big screen</h2>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4 shrink-0">
            <Link to="/live-wall/buy" className={buy}>Get your wall</Link>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-white text-lg font-bold underline underline-offset-8 decoration-2 decoration-brand-orange">Ask on WhatsApp</a>
          </div>
        </section>
      </div>
    </div>
  </PageTransition>
  );
};
