import React, { useEffect, useMemo, useRef, useState } from 'react';

// A small working model of the Live Event Wall. Everything stays in the visitor's browser: nothing is uploaded.
const BIG_MS = 5000;
// BrandMark colours only. ink = text on the frame; notes = [background, text] of the two kinds of message card.
const NAVY = '#0B2C4D', ORANGE = '#F26A21', WHITE = '#FFFFFF';
const themes = [
  { id: 'wedding', label: 'Wedding', title: 'Your Wedding', tag: '#YourWedding', frame: ORANGE, ink: NAVY, bg: '#FFF3EC', notes: [[NAVY, WHITE], [ORANGE, NAVY]], words: ['Congratulations to the lovely couple!', 'Shaadi mubarak!'] },
  { id: 'school', label: 'School function', title: 'Your Annual Day', tag: '#YourAnnualDay', frame: WHITE, ink: NAVY, bg: NAVY, notes: [[WHITE, NAVY], ['#D6E4F2', NAVY]], words: ['So proud of all the students!', 'What a performance!'] },
  { id: 'brand', label: 'Brand event', title: 'Your Brand Launch', tag: '#YourBrand', frame: NAVY, ink: WHITE, bg: '#F4F6F8', notes: [[NAVY, WHITE], [ORANGE, NAVY]], words: ['Loved the launch!', 'Best stall at the expo!'] }
];
const pic = (name, w, h) => ({ src: `/images/live-wall/${name}.webp`, w, h });
const mandap = pic('mandap', 560, 420), bride = pic('bride', 420, 540), camera = pic('camera', 520, 390), banquet = pic('banquet', 420, 520), saree = pic('saree', 520, 420), store = pic('store', 420, 520), studio = pic('studio', 520, 400);
const photoSets = { wedding: [mandap, bride, saree, banquet, camera], school: [studio, banquet, camera, store, saree], brand: [store, studio, banquet, camera, saree] };
const samples = (theme, photos = photoSets[theme.id]) => [
  { id: 's0', photo: photos[0], name: 'Guest 1' },
  { id: 's1', text: theme.words[0], name: 'Guest 2' },
  { id: 's2', photo: photos[1], name: 'Guest 3' },
  { id: 's3', photo: photos[2], name: 'Guest 4' },
  { id: 's4', photo: photos[3], name: 'Guest 5' },
  { id: 's5', text: theme.words[1], name: 'Guest 6' },
  { id: 's6', photo: photos[4], name: 'Guest 7' }
];

const Card = ({ post, theme, big, tone }) => {
  const [background, color] = post.photo ? [WHITE, NAVY] : theme.notes[tone ? 1 : 0];
  return (
  <div
    className={`shadow-md ${big ? 'p-3 max-w-[86%]' : 'p-1.5 mb-3'}`}
    style={{ background, color }}
  >
    {post.photo && (
      <img src={post.photo.src} width={post.photo.w} height={post.photo.h} alt="" className={big ? 'block mx-auto w-auto max-w-full max-h-[150px] sm:max-h-[250px]' : 'block w-full h-auto'} />
    )}
    {(post.text || post.name) && (
      <div className={big ? 'pt-2 px-1 text-center' : 'px-1 py-1'}>
        {post.text && <p className={`font-bold leading-tight break-words ${big ? 'text-lg sm:text-2xl' : 'text-xs sm:text-sm'}`}>{post.text}</p>}
        {post.name && <p className={`${big ? 'text-base' : 'text-[10px] sm:text-xs'} opacity-90 break-words`}>{post.name}</p>}
      </div>
    )}
  </div>
  );
};

export const LiveWallDemo = () => {
  const [themeId, setThemeId] = useState('wedding');
  const theme = themes.find((t) => t.id === themeId);
  const [mine, setMine] = useState([]);
  const [waiting, setWaiting] = useState(null);
  const [big, setBig] = useState(null);
  const [moving, setMoving] = useState(true);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null);
  const [note, setNote] = useState('');
  const urls = useRef([]);
  const fileRef = useRef(null);
  const count = useRef(0);
  const wallRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setMoving(false);
    const made = urls.current;
    return () => made.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  useEffect(() => {
    if (!big) return undefined;
    const t = setTimeout(() => setBig(null), BIG_MS);
    return () => clearTimeout(t);
  }, [big]);

  const columns = useMemo(() => {
    const cols = [[], [], []];
    [...mine, ...samples(theme)].forEach((p, i) => cols[i % 3].push(p));
    return cols;
  }, [mine, theme]);

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const src = URL.createObjectURL(f);
    urls.current.push(src);
    const img = new Image();
    img.onload = () => { setPhoto({ src, w: img.naturalWidth, h: img.naturalHeight }); setNote(''); };
    img.onerror = () => { setPhoto(null); if (fileRef.current) fileRef.current.value = ''; setNote('That photo could not be opened. Please choose a JPG or PNG photo.'); };
    img.src = src;
  };

  const send = (e) => {
    e.preventDefault();
    if (!photo && !text.trim()) { setNote('Write a message or choose a photo first.'); return; }
    count.current += 1;
    setWaiting({ id: `m${count.current}`, photo, text: text.trim(), name: name.trim() || 'You' });
    setText(''); setPhoto(null); setNote('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const approve = () => {
    setMine((m) => [waiting, ...m].slice(0, 6));
    setBig(waiting);
    setWaiting(null);
    setNote('Approved. Look at the big screen!');
    // On a phone the wall sits above this button, so bring it back into view.
    const box = wallRef.current?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > window.innerHeight)) wallRef.current.scrollIntoView({ block: 'center' });
  };

  const field = 'w-full px-4 py-3 rounded-xl border border-gray-400 bg-white text-brand-navy focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30 outline-none';

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <style>{`@keyframes lw-up{to{transform:translateY(-50%)}}@keyframes lw-pop{from{transform:scale(.8) rotate(-4deg);opacity:0}}`}</style>

      <div className="lg:col-span-8">
        <div ref={wallRef} className="rounded-2xl p-2 sm:p-3 shadow-2xl" style={{ background: theme.frame, color: theme.ink }}>
          <div className="flex items-baseline justify-between gap-3 px-2 pb-2">
            <p className="font-extrabold text-lg sm:text-2xl leading-tight">{theme.title}</p>
            <p className="text-xs sm:text-base font-semibold">{theme.tag}</p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <div className="relative flex-1 h-[300px] sm:h-[430px] overflow-hidden rounded-lg" style={{ background: theme.bg }}>
              <div className="flex items-start gap-2 sm:gap-3 px-2 sm:px-3" aria-hidden="true">
                {columns.map((col, c) => (
                  <div key={c} className={`flex-1 min-w-0 ${c === 2 ? 'hidden sm:block' : ''}`} style={{ animation: `lw-up ${39 + c * 10}s linear infinite ${c === 1 ? 'reverse' : 'normal'}`, animationPlayState: moving && !big ? 'running' : 'paused' }}>
                    {[0, 1, 2, 3, 4, 5].map((n) => col.map((p, i) => <Card key={`${n}-${p.id}`} post={p} theme={theme} tone={(i + c) % 2 === 1} />))}
                  </div>
                ))}
              </div>
              {big && (
                <div className="absolute inset-0 grid place-items-center" style={{ background: `${theme.bg}F2` }}>
                  <div className="grid place-items-center w-full" style={{ animation: 'lw-pop .5s ease-out' }}><Card post={big} theme={theme} big /></div>
                </div>
              )}
            </div>
            <div className="hidden sm:flex w-32 flex-col items-center justify-center text-center gap-3">
              <p className="font-bold leading-tight">Scan to share your photo</p>
              <img src="/images/live-wall/qr.svg" width="116" height="116" alt="Sample QR code that opens this page" className="bg-white p-2 rounded-lg w-full h-auto" />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-4">
          {themes.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === themeId} onClick={() => setThemeId(t.id)}
              className={`px-4 py-2 min-h-11 rounded-full border font-semibold text-sm transition-colors ${t.id === themeId ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-brand-navy border-gray-400 hover:border-brand-orange'}`}>
              {t.label}
            </button>
          ))}
          <button type="button" onClick={() => setMoving((m) => !m)} className="ml-auto px-4 py-2 min-h-11 font-semibold text-sm text-brand-navy underline underline-offset-4">
            {moving ? 'Pause movement' : 'Start movement'}
          </button>
        </div>
      </div>

      <div className="lg:col-span-4 grid gap-4">
        <form onSubmit={send} className="bg-white rounded-2xl border border-brand-border-light p-5 grid gap-3">
          <p className="font-bold text-brand-navy text-lg">1. Guest’s phone</p>
          <div>
            <label htmlFor="lw-name" className="block text-sm font-semibold text-brand-navy mb-1">Your name</label>
            <input id="lw-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="given-name" className={field} />
          </div>
          <div>
            <label htmlFor="lw-text" className="block text-sm font-semibold text-brand-navy mb-1">Message</label>
            <input id="lw-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={80} className={field} />
          </div>
          <div>
            <label htmlFor="lw-photo" className="block text-sm font-semibold text-brand-navy mb-1">Photo (optional)</label>
            <input id="lw-photo" ref={fileRef} type="file" accept="image/*" onChange={pick} className="w-full text-sm text-brand-text-body file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-brand-bg-light file:text-brand-navy file:font-semibold" />
          </div>
          <button type="submit" disabled={!!waiting} className="py-3 rounded-xl bg-brand-navy text-white font-bold hover:bg-brand-orange-dark transition-colors disabled:opacity-60">
            {waiting ? 'Waiting for approval' : 'Send to the screen'}
          </button>
          <p className="text-xs text-brand-text-body">This is a demo. Your photo and message stay on your device.</p>
        </form>

        <div className="bg-white rounded-2xl border border-brand-border-light p-5">
          <p className="font-bold text-brand-navy text-lg mb-3">2. Organiser’s phone</p>
          {waiting ? (
            <>
              <div className="flex gap-3 items-center mb-4 min-w-0">
                {waiting.photo && <img src={waiting.photo.src} alt="Your chosen photo" className="w-16 h-16 object-cover rounded-lg shrink-0" />}
                <div className="min-w-0"><p className="text-brand-navy break-words">{waiting.text}</p><p className="text-sm text-brand-text-body break-words">{waiting.name}</p></div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={approve} className="flex-1 py-3 rounded-xl bg-green-700 text-white font-bold hover:bg-green-800">Approve</button>
                <button type="button" onClick={() => { setWaiting(null); setNote('Rejected. It never reached the screen.'); }} className="flex-1 py-3 rounded-xl border border-gray-400 text-brand-navy font-bold hover:border-brand-navy">Reject</button>
              </div>
            </>
          ) : <p className="text-brand-text-body">Send a post and it will wait here. Nothing shows until you approve it.</p>}
          <p role="status" className="text-sm font-semibold text-brand-navy mt-3 empty:hidden">{note}</p>
        </div>
      </div>
    </div>
  );
};
