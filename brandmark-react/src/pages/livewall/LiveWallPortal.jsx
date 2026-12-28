import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { lw, niceDate, rupees, shrink, svgSrc, HELP_URL } from '../../lib/liveWallApi';
import { looks } from '../../data/liveWallLooks';
import { AccountForm } from './AccountForm';
import { Field, PageTitle, PortalShell, Problem, primary, secondary } from './ui';

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const panel = 'bg-white rounded-2xl border border-brand-border-light p-5 md:p-7';

const LookChoice = ({ value, onChange }) => (
  <fieldset>
    <legend className="font-semibold text-brand-navy mb-2">Look</legend>
    <div className="grid grid-cols-3 gap-3">
      {Object.entries(looks).map(([id, l]) => (
        <label key={id} className="cursor-pointer grid gap-2 text-center text-sm font-semibold text-brand-navy">
          <input type="radio" name="look" value={id} checked={value === id} onChange={() => onChange(id)} className="peer sr-only" />
          <span className="block rounded-lg p-1.5 border border-gray-300 ring-offset-2 peer-checked:ring-3 peer-checked:ring-brand-navy peer-focus-visible:ring-3 peer-focus-visible:ring-brand-orange" style={{ background: l.frame }}>
            <span className="grid grid-cols-2 gap-1 p-1.5 rounded" style={{ background: l.bg }}>
              {[l.notes[0][0], '#C9D3DD', '#C9D3DD', l.notes[1][0]].map((c, i) => <span key={i} className="h-5 md:h-7" style={{ background: c }} />)}
            </span>
          </span>
          {l.label}
        </label>
      ))}
    </div>
  </fieldset>
);

const EventForm = ({ event, onSave }) => {
  const [look, setLook] = useState(event?.look || 'orange');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setError('');
    try { await onSave({ ...d, look }); } catch (x) { setError(x.message); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field id="name" label="Event name" defaultValue={event?.name} required maxLength={60} />
      {event?.dateLocked
        ? <p><b className="text-brand-navy">Event date:</b> {niceDate(event.date)}. The event is over, so the date is fixed.</p>
        : <Field id="date" label="Event date" type="date" defaultValue={event?.date} min={today()} required />}
      <Field id="subtitle" label="Line under the name (optional)" hint="For example the venue or your hashtag" defaultValue={event?.subtitle} maxLength={80} />
      <Field id="prompt" label="Text above the QR code (optional)" defaultValue={event?.prompt} placeholder="Scan and share your photo" maxLength={80} />
      <Field id="ticker" as="textarea" rows={2} label="Scrolling text on the screen (optional)" hint="Announcements or sponsor names" defaultValue={event?.ticker} maxLength={300} />
      <LookChoice value={look} onChange={setLook} />
      <Problem>{error}</Problem>
      <button className={`${primary} justify-self-start`} disabled={busy}>{busy ? 'Saving' : event ? 'Save changes' : 'Create my event'}</button>
    </form>
  );
};

const copy = async (text) => { try { await navigator.clipboard.writeText(text); toast('Link copied'); } catch { window.prompt('Copy this link:', text); } };
const LinkRow = ({ title, note, url, children }) => (
  <div className="py-5 border-t border-gray-300 first:border-0 first:pt-0">
    <h3 className="text-lg font-bold text-brand-navy">{title}</h3>
    <p className="mb-3">{note}</p>
    <div className="flex flex-wrap gap-2">
      <a href={url} target="_blank" rel="noopener noreferrer" className={secondary}>Open</a>
      <button type="button" onClick={() => copy(url)} className={secondary}>Copy link</button>
      {children}
    </div>
  </div>
);

const Manage = ({ id }) => {
  const [e, setE] = useState(null);
  const [error, setError] = useState('');
  const [zip, setZip] = useState('');
  const fileRef = useRef(null);
  const load = useCallback(() => lw(`/events/${id}`).then((d) => { setE(d); setError(''); }).catch((x) => setError(x.message)), [id]);
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [load]);
  if (!e) return error ? <Problem>{error}</Problem> : <p>Opening your event…</p>;

  const origin = window.location.origin;
  const approve = `${origin}/live-wall/approve#${e.modToken}`;
  const run = async (fn, done) => { try { await fn(); await load(); if (done) toast(done); } catch (x) { toast.error(x.message); } };
  const logo = async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    await run(async () => lw(`/events/${id}/logo`, { method: 'POST', body: { image: await shrink(f, 800, 'image/png') } }), 'Logo saved');
    if (fileRef.current) fileRef.current.value = '';
  };
  const download = async () => {
    try {
      setZip('Getting the list');
      const [posts, { zip: pack, strToU8 }] = await Promise.all([lw(`/events/${id}/photos`), import('fflate')]);
      const files = {}, photos = posts.filter((p) => p.photo);
      for (const [i, p] of photos.entries()) {
        setZip(`Photo ${i + 1} of ${photos.length}`);
        const r = await fetch(p.photo);
        if (r.ok) files[`photos/${String(i + 1).padStart(3, '0')}.webp`] = [new Uint8Array(await r.arrayBuffer()), { level: 0 }];
      }
      const cell = (v) => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`; // the quote mark stops Excel running a guest's text as a formula
      let n = 0;
      files['messages.csv'] = strToU8(`\uFEFFPhoto,Name,Message,Time\n${posts.map((p) => [p.photo ? String(++n).padStart(3, '0') : '', p.name, p.message, new Date(p.at).toLocaleString('en-IN')].map(cell).join(',')).join('\n')}`);
      const data = await new Promise((ok, no) => { pack(files, (x, d) => (x ? no(x) : ok(d))); });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: 'application/zip' }));
      a.download = 'live-social-wall-photos.zip';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch (x) { toast.error(x.message); }
    setZip('');
  };
  return (
    <>
      <PageTitle>{e.name}</PageTitle>
      <Link to="/live-wall/portal" className="font-medium text-brand-navy underline underline-offset-4">All events</Link>
      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-3xl md:text-5xl font-extrabold text-brand-navy break-words">{e.name}</h1>
          <p className="mt-2 text-lg">{niceDate(e.date)}. {e.live ? 'Guests can send posts.' : e.open ? 'The event is over, so new posts are closed.' : 'New posts are paused.'}</p>
        </div>
        <a href={approve} target="_blank" rel="noopener noreferrer" className={primary}>{e.stats.pending ? `Check ${e.stats.pending} waiting` : 'Approve posts'}</a>
      </div>
      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <section className={`${panel} lg:col-span-3`}>
          <h2 className="text-2xl font-bold text-brand-navy mb-5">Your links</h2>
          <LinkRow title="Big screen" note="Open this on the laptop joined to your TV, projector or LED screen, then press Full screen." url={`${origin}/live-wall/screen/${e.code}`} />
          <LinkRow title="Guests" note="The QR code on the big screen opens this page." url={e.url}>
            <a href={`/live-wall/sign/${e.code}`} target="_blank" rel="noopener noreferrer" className={secondary}>Print QR sign</a>
          </LinkRow>
          <LinkRow title="Approve posts" note="Private. Give it only to people who may choose what goes on the screen." url={approve}>
            <a href={`https://wa.me/?text=${encodeURIComponent(`Approve posts for ${e.name}: ${approve}`)}`} target="_blank" rel="noopener noreferrer" className={secondary}>Send on WhatsApp</a>
            <button type="button" className={secondary} onClick={() => window.confirm('Make a new approval link? The old one will stop working.') && run(() => lw(`/events/${id}/new-approve-link`, { method: 'POST' }), 'New link made')}>Replace link</button>
          </LinkRow>
        </section>
        <section className={`${panel} lg:col-span-2 text-center`}>
          <img src={svgSrc(e.qr)} alt={`QR code for ${e.name}`} className="w-full max-w-60 mx-auto" />
          <p className="mt-4 text-lg font-bold text-brand-navy">{e.stats.approved} on the screen</p>
          <p>{e.stats.total} of {e.max} posts used</p>
          <button type="button" onClick={download} disabled={!!zip || !e.stats.approved} className={`${secondary} mt-5 w-full`}>{zip || 'Download photos'}</button>
          <p className="mt-3 text-sm">Posts are erased after {niceDate(e.keepUntil)}. Download them before then.</p>
        </section>
        <section className={`${panel} lg:col-span-3`}>
          <h2 className="text-2xl font-bold text-brand-navy mb-5">Event details</h2>
          <EventForm key={id} event={e} onSave={(body) => lw(`/events/${id}`, { method: 'PUT', body }).then(load).then(() => toast('Saved. The screen updates by itself.'))} />
        </section>
        <section className={`${panel} lg:col-span-2`}>
          <h2 className="text-2xl font-bold text-brand-navy mb-4">Logo</h2>
          {e.logo ? (
            <>
              <img src={`/api/live-wall/logo/${e.code}?v=${e.rev}`} alt="Your logo" className="max-h-28 max-w-full p-3 border border-gray-300 rounded-lg" />
              <button type="button" className={`${secondary} my-4`} onClick={() => run(() => lw(`/events/${id}/logo`, { method: 'POST' }), 'Logo removed')}>Remove logo</button>
            </>
          ) : <p className="mb-4">Add your family, school or company logo to the screen and the guest page.</p>}
          <label htmlFor="logo" className="block font-semibold text-brand-navy mb-2">{e.logo ? 'Change logo' : 'Choose a logo'}</label>
          <input ref={fileRef} id="logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={logo} className="w-full text-sm file:mr-3 file:min-h-11 file:px-4 file:rounded-lg file:border-0 file:bg-brand-bg-light file:text-brand-navy file:font-semibold" />
        </section>
      </div>
    </>
  );
};

export const LiveWallPortal = () => {
  const [params, setParams] = useSearchParams();
  const [me, setMe] = useState(undefined);
  const [error, setError] = useState('');
  const [reset, setReset] = useState(() => (window.location.hash.startsWith('#reset=') ? window.location.hash.slice(7) : ''));
  const id = params.get('event');
  const waiting = params.get('paid') === '1' && me && !me.unused;

  const load = useCallback(async () => {
    try { setMe(await lw('/me')); setError(''); } catch (e) { if (e.status === 401) setMe(null); else setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load, id]);
  useEffect(() => { if (!waiting) return undefined; const t = setInterval(load, 6000); return () => clearInterval(t); }, [waiting, load]);
  const signedIn = () => { if (reset) { window.history.replaceState(null, '', '/live-wall/portal'); setReset(''); } load(); };

  let page;
  if (reset || me === null) page = (
    <div className={`${panel} max-w-md mx-auto`}>
      <AccountForm resetToken={reset} onDone={signedIn} />
      {!reset && <p className="mt-6 border-t border-gray-300 pt-5">New here? <Link to="/live-wall/buy" className="font-semibold text-brand-navy underline underline-offset-4">Get a Live Social Wall</Link></p>}
    </div>
  );
  else if (!me) page = error ? <><Problem>{error}</Problem><button type="button" className={`${secondary} mt-4`} onClick={load}>Try again</button></> : <p>Opening your portal…</p>;
  else if (id) page = <Manage id={id} />;
  else page = (
    <>
      <h1 className="text-3xl md:text-5xl font-extrabold text-brand-navy mb-8 break-words">Hello, {me.account.name}</h1>
      {waiting && <div role="status" className={`${panel} mb-8`}><h2 className="text-2xl font-bold text-brand-navy mb-2">Confirming your payment</h2><p>This usually takes a few seconds. If it takes more than 10 minutes, please do not pay again. <a href={HELP_URL} className="font-semibold underline">Message us on WhatsApp</a>.</p></div>}
      {me.unused > 0 && (
        <section className={`${panel} mb-8 max-w-3xl`}>
          <h2 className="text-2xl font-bold text-brand-navy mb-1">Payment received. Create your event</h2>
          <p className="mb-6">You can change these details later, up to the event date.</p>
          <EventForm onSave={async (body) => { const r = await lw('/events', { method: 'POST', body }); setParams({ event: r.id }); }} />
        </section>
      )}
      {me.events.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {me.events.map((e) => (
            <li key={e.id}>
              <Link to={`/live-wall/portal?event=${e.id}`} className="block h-full rounded-2xl p-6 border border-gray-300 hover:border-brand-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange" style={{ background: looks[e.look].frame, color: looks[e.look].ink }}>
                <span className="block text-2xl font-extrabold break-words">{e.name}</span>
                <span className="block mt-1 font-semibold">{niceDate(e.date)}</span>
                <span className="block mt-5">{e.approved} on the screen, {e.pending} waiting</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!me.unused && !waiting && (
        <div className={me.events.length ? 'mt-8' : `${panel} max-w-2xl`}>
          {!me.events.length && <p className="text-lg mb-5">You do not have a wall yet. Pay {rupees(me.price)}{!!me.gst && ' + GST'} for one event and it opens here straight away.</p>}
          <Link to="/live-wall/buy" className={me.events.length ? secondary : primary}>{me.events.length ? `Buy another event, ${rupees(me.price)}${me.gst ? ' + GST' : ''}` : 'Get a Live Social Wall'}</Link>
        </div>
      )}
    </>
  );
  return (
    <PortalShell account={me} onLogout={async () => { await lw('/logout', { method: 'POST' }).catch(() => {}); setParams({}); setMe(null); }}>
      {!id && <PageTitle>My portal</PageTitle>}{page}
    </PortalShell>
  );
};
