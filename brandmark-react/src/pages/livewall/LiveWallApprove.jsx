import React, { useCallback, useEffect, useRef, useState } from 'react';
import { lw } from '../../lib/liveWallApi';
import { PageTitle, Problem, secondary } from './ui';

const tabs = [['pending', 'Waiting'], ['approved', 'On screen'], ['rejected', 'Rejected']];
const empty = { pending: 'Nothing is waiting. New posts appear here by themselves.', approved: 'No posts are on the screen yet.', rejected: 'No rejected posts.' };

export const LiveWallApprove = () => {
  const [token] = useState(() => window.location.hash.slice(1));
  const [tab, setTab] = useState('pending');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState([]);
  const [zoom, setZoom] = useState(null);
  const dialog = useRef(null);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const turn = ++latest.current;
    try { const d = await lw(`/mod?status=${tab}`, { token }); if (turn === latest.current) { setData({ ...d, tab }); setError(''); } }
    catch (e) { if (turn === latest.current) setError(e.message); }
  }, [tab, token]);
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);
  useEffect(() => { if (zoom) dialog.current?.showModal(); }, [zoom]);

  const act = async (action, id) => {
    if (action === 'delete' && !window.confirm('Delete this post for good?')) return;
    setBusy((b) => [...b, id]);
    try { await lw('/mod/posts', { method: 'POST', token, body: { action, ids: [id] } }); await load(); } catch (e) { setError(e.message); }
    setBusy((b) => b.filter((x) => x !== id));
  };
  const open = async (on) => { try { await lw('/mod/open', { method: 'POST', token, body: { open: on } }); await load(); } catch (e) { setError(e.message); } };

  if (!data) return <div className="min-h-screen grid place-items-center p-6 text-center text-lg"><PageTitle>Approve posts</PageTitle>{error ? <Problem>{error}</Problem> : <p>Opening…</p>}</div>;
  const yes = 'min-h-13 rounded-xl bg-green-700 text-white text-lg font-bold hover:bg-green-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange disabled:opacity-60';
  return (
    <div className="min-h-screen">
      <PageTitle>Approve posts</PageTitle>
      <header className="bg-brand-navy text-white">
        <div className="max-w-6xl mx-auto px-4 pt-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-extrabold break-words min-w-0">{data.event.name}</h1>
          <button type="button" className={secondary} onClick={() => open(!data.event.open)}>{data.event.open ? 'Pause new posts' : 'Allow new posts'}</button>
        </div>
        <div className="max-w-6xl mx-auto px-4 mt-3 flex" role="group" aria-label="Show posts">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`min-h-12 px-3 sm:px-5 font-bold border-b-4 ${tab === id ? 'border-brand-orange' : 'border-transparent hover:border-white/50'}`}>{label} {data.counts[id]}</button>
          ))}
        </div>
      </header>
      <div className="max-w-6xl mx-auto p-4">
        <Problem>{error}</Problem>
        {!data.event.live && <p className="mb-4 font-semibold text-brand-navy">{data.event.open ? 'The event is over, so new posts are closed.' : 'New posts are paused.'}</p>}
        {data.tab !== tab ? <p className="py-10 text-center">Loading…</p> : !data.posts.length ? <p className="py-16 text-center text-lg">{empty[tab]}</p> : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
            {data.posts.map((p) => {
              const off = busy.includes(p.id);
              return (
                <li key={p.id} className="bg-white rounded-2xl border border-gray-300 overflow-hidden">
                  {p.thumb && <button type="button" onClick={() => setZoom(p)} className="block w-full bg-brand-bg-light" aria-label={`See the full photo${p.name ? ` from ${p.name}` : ''}`}><img src={p.thumb} alt="" className="w-full h-64 object-contain" /></button>}
                  <div className="p-4 grid gap-3">
                    {p.flagged && p.status === 'pending' && <p className="font-bold text-red-700">Check the words or link</p>}
                    {p.message && <p className="text-lg text-brand-navy break-words">{p.message}</p>}
                    <p className="break-words">{p.name || 'No name'}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {tab === 'pending' && <><button type="button" disabled={off} className={yes} onClick={() => act('approve', p.id)}>Approve</button><button type="button" disabled={off} className={secondary} onClick={() => act('reject', p.id)}>Reject</button></>}
                      {tab === 'approved' && <button type="button" disabled={off} className={`${secondary} col-span-2`} onClick={() => act('reject', p.id)}>Take off the screen</button>}
                      {tab === 'rejected' && <><button type="button" disabled={off} className={yes} onClick={() => act('approve', p.id)}>Put on screen</button><button type="button" disabled={off} className={secondary} onClick={() => act('delete', p.id)}>Delete</button></>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <dialog ref={dialog} onClose={() => setZoom(null)} className="m-auto p-3 rounded-2xl max-w-[94vw] max-h-[94vh] backdrop:bg-black/80">
        {zoom && <img src={zoom.photo} alt={zoom.message || 'Guest photo'} className="max-h-[78vh] max-w-full mx-auto" />}
        <form method="dialog" className="mt-3"><button className={`${secondary} w-full`}>Close</button></form>
      </dialog>
    </div>
  );
};
