import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { lw, newId, shrink } from '../../lib/liveWallApi';
import { lookOf } from '../../data/liveWallLooks';
import { Field, PageTitle, Problem, primary, secondary } from './ui';

const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

export const LiveWallGuest = () => {
  const { code } = useParams();
  const [event, setEvent] = useState(null);
  const [photo, setPhoto] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState('ready'); // ready, reading, sending, done
  const [error, setError] = useState('');
  const id = useRef(newId());
  const file = useRef(null);
  useEffect(() => { lw(`/guest/${encodeURIComponent(code)}`).then(setEvent).catch((e) => setError(e.message)); }, [code]);

  const pick = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setState('reading'); setError('');
    try { setPhoto(await shrink(f)); id.current = newId(); } catch (x) { setError(x.message); }
    setState('ready');
    if (file.current) file.current.value = '';
  };
  const send = async (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget), name = d.get('name').trim();
    if (!photo && !message.trim()) { setError('Add a photo or write a message first.'); return; }
    let device = store.get('lw_device');
    if (!device) store.set('lw_device', device = newId());
    setState('sending'); setError('');
    try {
      await lw(`/guest/${encodeURIComponent(code)}`, { method: 'POST', timeout: 60000, body: { id: id.current, device, name, message, photo: photo || undefined, consent: d.get('consent') === 'on' } });
      store.set('lw_name', name);
      setState('done'); window.scrollTo(0, 0);
    } catch (x) { setError(x.message); setState('ready'); }
  };
  const again = () => { id.current = newId(); setPhoto(''); setMessage(''); setState('ready'); };

  if (!event) return <div className="min-h-screen grid place-items-center p-6 text-center text-lg"><PageTitle>Share your photo</PageTitle>{error ? <Problem>{error}</Problem> : <p>Opening…</p>}</div>;
  const look = lookOf(event.look);
  return (
    <div className="min-h-screen" style={{ background: look.frame }}>
      <PageTitle>{event.name}</PageTitle>
      <header className="px-5 pt-8 pb-7 text-center" style={{ color: look.ink }}>
        {event.logo && <img src={event.logo} alt="" className="mx-auto mb-4 max-h-20 max-w-44 bg-white p-2 rounded-lg" />}
        <h1 className="text-3xl font-extrabold leading-tight break-words">{event.name}</h1>
        {event.subtitle && <p className="mt-1 text-lg font-semibold break-words">{event.subtitle}</p>}
      </header>
      <div className="max-w-lg mx-auto bg-white rounded-t-3xl p-5 sm:p-7 min-h-[70vh]">
        {!event.open ? <p className="text-lg text-center py-10">This wall is not taking new posts right now.</p> : state === 'done' ? (
          <div role="status" className="text-center py-8">
            <h2 className="text-3xl font-extrabold text-brand-navy mb-3">Got it. Thank you!</h2>
            <p className="text-lg mb-7">The organiser will check your post, then it goes up on the big screen.</p>
            <button type="button" onClick={again} className={primary}>Send another</button>
          </div>
        ) : (
          <form onSubmit={send} className="grid gap-5">
            <h2 className="text-2xl font-bold text-brand-navy">Put your photo on the big screen</h2>
            <div>
              {photo && <img src={photo} alt="Your chosen photo" className="w-full max-h-96 object-contain bg-brand-bg-light rounded-xl mb-3" />}
              <input ref={file} id="photo" type="file" accept="image/*" onChange={pick} className="peer sr-only" />
              <label htmlFor="photo" className={`${photo ? secondary : 'grid place-items-center min-h-40 rounded-2xl border-2 border-dashed border-brand-navy text-xl font-bold text-brand-navy text-center p-4'} w-full cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-brand-orange`}>
                {state === 'reading' ? 'Getting your photo ready…' : photo ? 'Change photo' : 'Take or choose a photo'}
              </label>
            </div>
            <Field id="message" as="textarea" rows={2} label="Message" maxLength={160} value={message} onChange={(e) => setMessage(e.target.value)} />
            <Field id="name" label="Your name" maxLength={40} defaultValue={store.get('lw_name') || ''} autoComplete="name" />
            <label className="flex gap-3 items-start text-brand-navy">
              <input type="checkbox" name="consent" required className="mt-1 h-6 w-6 shrink-0 accent-[#0B2C4D]" />
              <span>I may share this photo, and everyone in it is happy for it to be shown at the event.</span>
            </label>
            <Problem>{error}</Problem>
            <button className={`${primary} text-lg`} disabled={state !== 'ready'}>{state === 'sending' ? 'Sending…' : 'Send to the screen'}</button>
            <p className="text-sm">The organiser can see and download approved posts. Posts are erased 30 days after the event. <a href="/privacy-policy" target="_blank" className="underline">Privacy policy</a></p>
          </form>
        )}
      </div>
    </div>
  );
};
