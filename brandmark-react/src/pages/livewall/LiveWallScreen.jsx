import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { lw, svgSrc } from '../../lib/liveWallApi';
import { lookOf } from '../../data/liveWallLooks';
import { WallCard, WallColumns } from '../../components/livewall/WallColumns';
import { PageTitle } from './ui';

const BIG_MS = 5000; // a newly approved post fills the screen for 5 seconds, then joins the moving wall
const IDLE_MS = 25000; // on a quiet evening one post from the wall is shown big every so often

export const LiveWallScreen = () => {
  const { code } = useParams();
  const [wall, setWall] = useState(null);
  const [big, setBig] = useState(null);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState('');
  const [mouse, setMouse] = useState(true);
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const queue = useRef([]);
  const known = useRef(null);
  const posts = useRef([]);

  useEffect(() => {
    let stop = false, rev = '', fails = 0, timer;
    const poll = async () => {
      try {
        const d = await lw(`/wall/${encodeURIComponent(code)}?rev=${rev}`, { timeout: 10000 });
        if (stop) return;
        fails = 0; setOffline(false); setError('');
        if (!d.same) {
          rev = d.rev;
          const ids = new Set(d.posts.map((p) => p.id));
          if (known.current) queue.current.push(...d.posts.filter((p) => !known.current.has(p.id)).reverse());
          queue.current = queue.current.filter((p) => ids.has(p.id)).slice(-30);
          known.current = ids; posts.current = d.posts;
          setBig((b) => (b && !ids.has(b.id) ? null : b)); // taken down: hide it at once
          setWall(d);
        }
      } catch (e) {
        if (stop) return;
        if (e.status === 404) setError(e.message);
        if (++fails >= 2) setOffline(true);
      }
      timer = setTimeout(poll, fails ? Math.min(15000, 4000 * fails) : 4000);
    };
    poll();
    return () => { stop = true; clearTimeout(timer); };
  }, [code]);

  // Shows waiting posts one after another, with a pause every few so the wall also gets its turn.
  useEffect(() => {
    let stop = false;
    const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
    (async () => {
      let quiet = Date.now(), row = 0;
      while (!stop) {
        await wait(400);
        const next = queue.current.shift() || (Date.now() - quiet > IDLE_MS && posts.current.length > 3 ? posts.current[Math.floor(Math.random() * posts.current.length)] : null);
        if (!next) continue;
        if (next.photo) { const img = new Image(); img.src = next.photo; await Promise.race([img.decode().catch(() => {}), wait(6000)]); }
        if (stop || !known.current?.has(next.id)) continue;
        setBig(next); await wait(BIG_MS); setBig(null);
        quiet = Date.now();
        await wait(++row % 4 ? 900 : 7000);
      }
    })();
    return () => { stop = true; };
  }, []);

  useEffect(() => {
    let still;
    const moved = () => { setMouse(true); clearTimeout(still); still = setTimeout(() => setMouse(false), 3000); };
    const resize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    const awake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
    moved(); awake();
    window.addEventListener('pointermove', moved); window.addEventListener('resize', resize); document.addEventListener('visibilitychange', awake);
    return () => { clearTimeout(still); window.removeEventListener('pointermove', moved); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', awake); };
  }, []);

  if (!wall) return <div className="h-screen grid place-items-center bg-brand-navy text-white text-2xl p-8 text-center"><PageTitle>Big screen</PageTitle>{error || (offline ? 'No internet. Trying again…' : 'Opening the wall…')}</div>;
  const e = wall.event, look = lookOf(e.look), upright = size.h > size.w;
  const count = Math.max(2, Math.min(6, Math.round((size.w * (upright ? 1 : 0.8)) / (size.h * (upright ? 0.27 : 0.42)))));
  const quietMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div className="fixed inset-0 z-[70] flex flex-col overflow-hidden" style={{ background: look.frame, color: look.ink, padding: '1.6vmin', gap: '1.4vmin' }}>
      <PageTitle>{e.name}</PageTitle>
      <style>{`@keyframes lw-pop{from{transform:scale(.8) rotate(-3deg);opacity:0}}@keyframes lw-tick{to{transform:translateX(-50%)}}${mouse ? '' : 'html,html *{cursor:none!important}[data-testid="brandmark-custom-cursor"]{display:none}'}`}</style>
      <header className="flex items-center" style={{ gap: '2vmin', padding: '0 1vmin' }}>
        {e.logo && <img src={e.logo} alt="" className="bg-white rounded-lg object-contain" style={{ height: '9vmin', maxWidth: '24vmin', padding: '.8vmin' }} />}
        <div className="min-w-0 flex-1 flex flex-wrap items-baseline justify-between" style={{ columnGap: '3vmin' }}>
          <h1 className="font-extrabold leading-none break-words" style={{ fontSize: e.name.length > 34 ? '4.4vmin' : '6vmin' }}>{e.name}</h1>
          {e.subtitle && <p className="font-semibold" style={{ fontSize: '3.2vmin' }}>{e.subtitle}</p>}
        </div>
      </header>
      <div className={`flex-1 min-h-0 flex ${upright ? 'flex-col' : ''}`} style={{ gap: '1.8vmin' }}>
        <section aria-label="Photo wall" className="relative flex-1 min-h-0 min-w-0 overflow-hidden rounded-xl" style={{ background: look.bg, fontSize: '2.2vmin' }}>
          {wall.posts.length ? <WallColumns posts={wall.posts} look={look} count={count} paused={!!big || quietMotion} speed={size.h * 0.035} />
            : <p className="absolute inset-0 grid place-items-center text-center font-extrabold" style={{ fontSize: '6vmin', color: look.bg === '#0B2C4D' ? '#fff' : '#0B2C4D', padding: '6vmin' }}>Be the first one on the wall!</p>}
          {big && <div className="absolute inset-0 grid place-items-center" style={{ background: `${look.bg}F2` }}><div key={big.id} className="grid place-items-center w-full" style={{ animation: quietMotion ? 'none' : 'lw-pop .5s ease-out' }}><WallCard post={big} look={look} big /></div></div>}
        </section>
        <aside className={`flex items-center justify-center text-center ${upright ? 'flex-row' : 'flex-col'}`} style={{ width: upright ? undefined : '17vw', gap: '2.4vmin' }}>
          {e.open ? (
            <>
              <p className="font-extrabold leading-tight break-words" style={{ fontSize: '3.8vmin', maxWidth: upright ? '55vw' : '100%' }}>{e.prompt || 'Scan and share your photo'}</p>
              <img src={svgSrc(wall.qr)} alt={`QR code for ${wall.url}`} className="bg-white rounded-lg" style={{ width: upright ? '26vmin' : '100%', maxWidth: '34vmin', padding: '1.6vmin' }} />
            </>
          ) : <p className="font-extrabold leading-tight" style={{ fontSize: '3.8vmin' }}>Thank you for sharing!</p>}
        </aside>
      </div>
      {e.ticker && (
        <div className="overflow-hidden whitespace-nowrap font-semibold" style={{ fontSize: '3vmin' }}>
          <div className="inline-block" style={{ animation: quietMotion ? 'none' : `lw-tick ${Math.max(24, e.ticker.length * 0.45)}s linear infinite` }}>
            {[0, 1].map((h) => <span key={h} aria-hidden={h === 1}>{Array.from({ length: Math.max(1, Math.ceil(110 / e.ticker.length)) }, (_, i) => <span key={i} style={{ paddingRight: '8vmin' }}>{e.ticker}</span>)}</span>)}
          </div>
        </div>
      )}
      {offline && <p role="status" className="absolute left-4 bottom-4 bg-black/80 text-white rounded-lg px-4 py-2">No internet. Trying again…</p>}
      {mouse && !document.fullscreenElement && <button type="button" onClick={() => document.documentElement.requestFullscreen?.()} className="absolute right-4 bottom-4 min-h-12 px-5 rounded-xl bg-white text-brand-navy font-bold shadow-lg border border-gray-400">Full screen</button>}
    </div>
  );
};
