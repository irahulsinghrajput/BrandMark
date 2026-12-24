import React from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomCursor } from './components/CustomCursor';

// Register GSAP Plugins globally
gsap.registerPlugin(ScrollTrigger);

export const Layout = ({ children }) => {
  // Lenis instance for syncing with GSAP
  useLenis(() => {
    ScrollTrigger.update();
  });

  return (
    <ReactLenis root options={{ lerp: 0.05, smoothWheel: true }}>
      <CustomCursor />

      {/* Main Wrapper */}
      <main className="bg-brand-bg-light min-h-screen text-brand-text-body font-sans selection:bg-brand-orange selection:text-white relative overflow-x-hidden flex flex-col">
        <div className="flex-grow">
          {children}
        </div>
      </main>
    </ReactLenis>
  );
};
