import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { lw, svgSrc } from '../../lib/liveWallApi';
import { lookOf } from '../../data/liveWallLooks';
import { PageTitle, Problem, primary } from './ui';

export const LiveWallSign = () => {
  const { code } = useParams();
  const [wall, setWall] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { lw(`/wall/${encodeURIComponent(code)}`).then(setWall).catch((e) => setError(e.message)); }, [code]);
  if (!wall) return <div className="min-h-screen grid place-items-center text-lg"><PageTitle>QR sign</PageTitle>{error ? <Problem>{error}</Problem> : <p>Opening…</p>}</div>;
  const e = wall.event, look = lookOf(e.look);
  return (
    <div className="py-6 px-3 lw-sign-page">
      <PageTitle>QR sign</PageTitle>
      <style>{'@media print{@page{size:A4 portrait;margin:0}.lw-sign-page{padding:0!important}.lw-sign{width:210mm!important;height:296mm!important;border:0!important}main{min-height:0!important}}'}</style>
      <div className="text-center mb-5 no-print"><button type="button" onClick={() => window.print()} className={primary}>Print this sign</button><p className="mt-2">Paper size: A4. Switch on background graphics for full colour.</p></div>
      <div className="lw-sign mx-auto flex flex-col items-center justify-between text-center border border-gray-300" style={{ width: 'min(100%, 190mm)', aspectRatio: '210 / 296', background: look.frame, color: look.ink, padding: '7%', printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact', containerType: 'inline-size' }}>
        <div>
          {e.logo && <img src={e.logo} alt="" className="mx-auto bg-white rounded-lg" style={{ maxHeight: '16cqw', maxWidth: '40cqw', padding: '1.5cqw', marginBottom: '3cqw' }} />}
          <h1 className="font-extrabold leading-tight break-words" style={{ fontSize: '9cqw' }}>{e.name}</h1>
          {e.subtitle && <p className="font-semibold" style={{ fontSize: '4.4cqw' }}>{e.subtitle}</p>}
        </div>
        <img src={svgSrc(wall.qr)} alt={`QR code for ${wall.url}`} className="bg-white rounded-2xl" style={{ width: '58cqw', padding: '4cqw' }} />
        <div>
          <p className="font-extrabold leading-tight" style={{ fontSize: '7.4cqw' }}>{e.prompt || 'Scan and share your photo'}</p>
          <p className="font-semibold" style={{ fontSize: '4cqw', marginTop: '1.5cqw' }}>See it on the big screen. No app needed.</p>
        </div>
      </div>
    </div>
  );
};
