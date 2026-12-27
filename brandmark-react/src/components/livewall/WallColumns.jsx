import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { NAVY, WHITE } from '../../data/liveWallLooks';

export const WallCard = ({ post, look, tone = 0, big = false }) => {
  const [background, color] = post.photo ? [WHITE, NAVY] : look.notes[tone % 2];
  return (
    <figure className="shadow-md" style={{ background, color, padding: big ? '1.6vmin' : '.45em', maxWidth: big ? '86%' : undefined }}>
      {post.photo && <img src={post.photo} width={post.w} height={post.h} alt="" className={big ? 'block mx-auto w-auto h-auto max-w-full' : 'block w-full h-auto'} style={big ? { maxHeight: '58vh', minHeight: '34vh', objectFit: 'contain' } : undefined} />}
      {(post.message || post.name) && (
        <figcaption className={big ? 'text-center' : ''} style={{ padding: big ? '1.4vmin 1vmin .4vmin' : post.photo ? '.4em .25em .15em' : '.6em .55em' }}>
          {post.message && <p className="font-bold leading-tight break-words" style={{ fontSize: big ? 'min(5vh,4vw)' : '1em' }}>{post.message}</p>}
          {post.name && <p className="break-words" style={{ fontSize: big ? 'min(3vh,2.6vw)' : '.8em' }}>{post.name}</p>}
        </figcaption>
      )}
    </figure>
  );
};

// One endlessly moving column. It repeats its cards often enough to fill the space, then slides by exactly one set.
const Column = ({ cards, look, index, paused, speed, height }) => {
  const setRef = useRef(null);
  const [set, setSet] = useState(0);
  useLayoutEffect(() => {
    const node = setRef.current;
    const measure = () => setSet(node.offsetHeight);
    measure();
    const seen = new ResizeObserver(measure); // fonts and photos can change the height after the first paint
    seen.observe(node);
    return () => seen.disconnect();
  }, [cards]);
  const copies = set ? Math.min(40, Math.ceil(height / set) + 1) : 1;
  const list = (ref) => (
    <div ref={ref}>{cards.map(({ post, tone }) => <div key={post.id} style={{ paddingBottom: '.75em' }}><WallCard post={post} look={look} tone={tone} /></div>)}</div>
  );
  return (
    <div className="flex-1 min-w-0" style={{ '--lw-set': `${set}px`, animation: set ? `lw-roll ${set / speed}s linear infinite ${index % 2 ? 'reverse' : 'normal'}` : 'none', animationPlayState: paused ? 'paused' : 'running', willChange: 'transform' }}>
      {Array.from({ length: copies }, (_, n) => <React.Fragment key={n}>{list(n === 0 ? setRef : undefined)}</React.Fragment>)}
    </div>
  );
};

export const WallColumns = ({ posts, look, count = 3, paused = false, speed = 28 }) => {
  const box = useRef(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const seen = new ResizeObserver(([e]) => setHeight(e.contentRect.height));
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);
  const columns = useMemo(() => {
    const cards = posts.map((post, tone) => ({ post, tone }));
    // With only a few posts every column shows all of them, each starting at a different one, so the wall is never bare.
    if (cards.length < count * 2) return Array.from({ length: count }, (_, c) => cards.map((_card, i) => cards[(i + c * Math.max(1, Math.floor(cards.length / count))) % cards.length]));
    const cols = Array.from({ length: count }, () => ({ h: 0, cards: [] }));
    cards.forEach((card) => {
      const c = cols.reduce((a, b) => (b.h < a.h ? b : a));
      c.cards.push(card);
      c.h += (card.post.photo ? card.post.h / card.post.w : 0) + 0.35;
    });
    return cols.map((c) => c.cards);
  }, [posts, count]);
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      <style>{'@keyframes lw-roll{to{transform:translateY(calc(var(--lw-set) * -1))}}'}</style>
      <div className="flex items-start" style={{ gap: '.75em', padding: '0 .75em' }}>
        {height > 0 && columns.map((cards, i) => <Column key={i} index={i} cards={cards} look={look} paused={paused} speed={speed * (1 - i * 0.08)} height={height} />)}
      </div>
    </div>
  );
};
