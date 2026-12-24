import React, { useEffect, useRef, useState } from 'react';

const TIP_OFFSET_X = '-98.5%';
const TIP_OFFSET_Y = '-0.5%';
const LERP_FACTOR = 0.45;
const SETTLE_THRESHOLD = 0.15;

const getHoverState = (target) => {
  if (!target || typeof target.closest !== 'function') return 'default';
  if (target.closest('[data-cursor="service-card"], a[href^="/services/"]')) return 'service-card';
  if (target.closest('button, [role="button"], input[type="submit"], input[type="button"], summary')) return 'button';
  if (target.closest('a[href]')) return 'link';
  return 'default';
};

export const CustomCursor = () => {
  const trackerRef = useRef(null);
  const posRef = useRef({ curX: -100, curY: -100, targetX: -100, targetY: -100, initialized: false });
  const rafRef = useRef(null);
  const hoverStateRef = useRef('default');

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverState, setHoverState] = useState('default');
  const [isPressed, setIsPressed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Detect desktop pointer capability and prefers-reduced-motion safely (SSR & Vitest safe)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      setEnabled(pointerQuery.matches);
      setReducedMotion(motionQuery.matches);
    };

    syncCapabilities();

    const handleTouchDisable = () => setEnabled(false);
    pointerQuery.addEventListener?.('change', syncCapabilities);
    motionQuery.addEventListener?.('change', syncCapabilities);
    window.addEventListener('touchstart', handleTouchDisable, { passive: true });

    return () => {
      pointerQuery.removeEventListener?.('change', syncCapabilities);
      motionQuery.removeEventListener?.('change', syncCapabilities);
      window.removeEventListener('touchstart', handleTouchDisable);
    };
  }, []);

  // Toggle root class so native cursor hides only when active on desktop
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    if (enabled) {
      root.classList.add('has-custom-cursor');
    } else {
      root.classList.remove('has-custom-cursor');
      setVisible(false);
    }
    return () => root.classList.remove('has-custom-cursor');
  }, [enabled]);

  // Smooth rAF tracking + interactive delegation
  useEffect(() => {
    if (!enabled) return undefined;

    const applyTransform = (x, y) => {
      if (!trackerRef.current) return;
      trackerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(${TIP_OFFSET_X}, ${TIP_OFFSET_Y})`;
    };

    const tick = () => {
      const state = posRef.current;
      if (reducedMotion) {
        state.curX = state.targetX;
        state.curY = state.targetY;
        applyTransform(state.curX, state.curY);
        rafRef.current = null;
        return;
      }

      const dx = state.targetX - state.curX;
      const dy = state.targetY - state.curY;

      if (Math.abs(dx) < SETTLE_THRESHOLD && Math.abs(dy) < SETTLE_THRESHOLD) {
        state.curX = state.targetX;
        state.curY = state.targetY;
        applyTransform(state.curX, state.curY);
        rafRef.current = null;
        return;
      }

      state.curX += dx * LERP_FACTOR;
      state.curY += dy * LERP_FACTOR;
      applyTransform(state.curX, state.curY);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafRef.current == null) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (e) => {
      const state = posRef.current;
      state.targetX = e.clientX;
      state.targetY = e.clientY;

      if (!state.initialized) {
        state.curX = e.clientX;
        state.curY = e.clientY;
        state.initialized = true;
        applyTransform(state.curX, state.curY);
      }

      setVisible(true);

      const nextHover = getHoverState(e.target);
      if (nextHover !== hoverStateRef.current) {
        hoverStateRef.current = nextHover;
        setHoverState(nextHover);
      }

      startLoop();
    };

    const handleMouseDown = (e) => {
      if (e.button === 0) setIsPressed(true);
    };

    const handleMouseUp = () => setIsPressed(false);

    const handleMouseLeave = () => {
      setVisible(false);
      setIsPressed(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    window.addEventListener('blur', handleMouseLeave);
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', handleMouseLeave);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled, reducedMotion]);

  if (!enabled) return null;

  let scale = 1;
  let filter = 'drop-shadow(0 2px 4px rgba(11, 44, 77, 0.22))';

  if (hoverState === 'service-card') {
    scale = 1.22;
    filter = 'drop-shadow(0 0 8px rgba(242, 106, 33, 0.45)) drop-shadow(0 3px 6px rgba(11, 44, 77, 0.22))';
  } else if (hoverState === 'button') {
    scale = 1.18;
    filter = 'drop-shadow(0 4px 8px rgba(242, 106, 33, 0.35))';
  } else if (hoverState === 'link') {
    scale = 1.1;
    filter = 'drop-shadow(0 0 10px rgba(242, 106, 33, 0.72)) drop-shadow(0 2px 5px rgba(242, 106, 33, 0.38))';
  }

  if (isPressed) {
    scale *= 0.84;
  }

  return (
    <div
      ref={trackerRef}
      aria-hidden="true"
      data-testid="brandmark-custom-cursor"
      data-hover-state={hoverState}
      data-pressed={isPressed ? 'true' : 'false'}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 99999,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        willChange: 'transform',
        transition: reducedMotion ? 'none' : 'opacity 140ms ease',
      }}
    >
      <img
        src="/brandmark_orange_arrow_transparent.png"
        alt=""
        draggable={false}
        style={{
          width: '28px',
          height: 'auto',
          display: 'block',
          userSelect: 'none',
          transformOrigin: '98.5% 0.5%',
          transform: `scale(${scale})`,
          filter,
          transition: reducedMotion
            ? 'none'
            : 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1), filter 180ms ease',
        }}
      />
    </div>
  );
};
