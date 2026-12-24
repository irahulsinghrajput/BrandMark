import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Light-canvas pen-sketch vector illustrations framing the left and right flanks
 * of the Services Hero while keeping the center completely clear for "Our Services".
 * Uses BrandMark Navy (#0B2C4D), Orange (#F26A21), and Slate strokes — no black fills.
 */

const TelevisionSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Sketch rabbit-ear antennas */}
    <path d="M44 26 L30 11 M46 25 L33 12" stroke="#0B2C4D" strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
    <path d="M64 26 L78 11 M62 25 L75 12" stroke="#0B2C4D" strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
    <circle cx="29" cy="10" r="2.6" stroke="#F26A21" strokeWidth="1.8" fill="rgba(242,106,33,0.18)" />
    <circle cx="79" cy="10" r="2.6" stroke="#0B2C4D" strokeWidth="1.6" />
    {/* Double-stroke sketch TV body */}
    <rect x="16" y="26" width="76" height="52" rx="9" stroke="#0B2C4D" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="18" y="28" width="72" height="48" rx="8" stroke="#0B2C4D" strokeWidth="0.9" strokeOpacity="0.3" strokeDasharray="6 3" />
    <rect x="23" y="33" width="45" height="38" rx="5" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2.5" />
    {/* Sketch hatching in corner */}
    <path d="M26 39 L31 35 M26 44 L36 35" stroke="#94A3B8" strokeWidth="1.1" strokeLinecap="round" />
    {/* Animated play arrow */}
    <motion.path
      d="M41 45 L55 52 L41 59 Z"
      stroke="#F26A21"
      strokeWidth="2"
      strokeLinejoin="round"
      fill="rgba(242,106,33,0.18)"
      animate={reduced ? undefined : { scale: [1, 1.09, 1] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '46px 52px' }}
    />
    {/* Dials & legs */}
    <circle cx="79" cy="41" r="3.8" stroke="#0B2C4D" strokeWidth="1.6" />
    <circle cx="79" cy="54" r="3.8" stroke="#F26A21" strokeWidth="1.6" />
    <path d="M74 64 H84 M74 68 H84" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M32 78 L27 86 M76 78 L81 86" stroke="#0B2C4D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const SmartphoneSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <rect x="33" y="10" width="44" height="76" rx="8" stroke="#0B2C4D" strokeWidth="2.1" strokeLinejoin="round" />
    <rect x="35" y="12" width="40" height="72" rx="6.5" stroke="#0B2C4D" strokeWidth="0.9" strokeOpacity="0.28" />
    <path d="M49 16 H61" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="55" cy="79" r="2.5" stroke="#F26A21" strokeWidth="1.7" />
    <rect x="39" y="23" width="32" height="15" rx="3" stroke="#0B2C4D" strokeWidth="1.5" fill="rgba(242,106,33,0.12)" />
    <path d="M40 46 H70 M40 53 H62 M40 60 H67" stroke="#64748B" strokeWidth="1.7" strokeLinecap="round" />
    <motion.path
      d="M84 26 C89 31 89 39 84 44"
      stroke="#F26A21"
      strokeWidth="2"
      strokeLinecap="round"
      animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.path
      d="M90 21 C98 29 98 41 90 49"
      stroke="#0B2C4D"
      strokeWidth="1.6"
      strokeOpacity="0.55"
      strokeDasharray="3 2"
      strokeLinecap="round"
      animate={reduced ? undefined : { opacity: [0.25, 0.9, 0.25] }}
      transition={{ duration: 2.2, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
    />
  </svg>
);

const RadioSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <path d="M28 32 L78 13" stroke="#0B2C4D" strokeWidth="1.9" strokeLinecap="round" />
    <circle cx="80" cy="12" r="2.5" fill="#F26A21" />
    <rect x="16" y="32" width="78" height="48" rx="7" stroke="#0B2C4D" strokeWidth="2.1" strokeLinejoin="round" />
    <rect x="18.5" y="34.5" width="73" height="43" rx="5.5" stroke="#0B2C4D" strokeWidth="0.9" strokeOpacity="0.25" />
    <circle cx="38" cy="56" r="14" stroke="#0B2C4D" strokeWidth="1.7" strokeDasharray="3 2.5" />
    <circle cx="38" cy="56" r="6" stroke="#F26A21" strokeWidth="1.8" fill="rgba(242,106,33,0.12)" />
    <rect x="59" y="41" width="26" height="10" rx="2" stroke="#64748B" strokeWidth="1.6" />
    <motion.path
      d="M65 46 H79"
      stroke="#F26A21"
      strokeWidth="2"
      strokeLinecap="round"
      animate={reduced ? undefined : { x: [-3, 3, -3] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />
    <circle cx="65" cy="65" r="4.5" stroke="#0B2C4D" strokeWidth="1.7" />
    <circle cx="79" cy="65" r="4.5" stroke="#0B2C4D" strokeWidth="1.7" />
  </svg>
);

const SearchBarSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <rect x="12" y="26" width="86" height="32" rx="16" stroke="#0B2C4D" strokeWidth="2.1" fill="rgba(255,255,255,0.72)" />
    <rect x="14.5" y="28.5" width="81" height="27" rx="13.5" stroke="#0B2C4D" strokeWidth="0.8" strokeOpacity="0.25" />
    <circle cx="29" cy="42" r="6.2" stroke="#F26A21" strokeWidth="2" />
    <path d="M34 47 L38 51" stroke="#F26A21" strokeWidth="2" strokeLinecap="round" />
    <path d="M46 42 H70" stroke="#0B2C4D" strokeWidth="2.1" strokeOpacity="0.7" strokeLinecap="round" />
    <path d="M76 42 H84" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    <path d="M22 16 L25 20 M86 15 L83 20" stroke="#F26A21" strokeWidth="1.7" strokeLinecap="round" />
    <motion.g
      animate={reduced ? undefined : { x: [0, 7, 1, 0], y: [0, -5, 0, 0], scale: [1, 0.93, 1, 1] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '78px 66px' }}
    >
      <path
        d="M72 52 L75 76 L81 69 L89 75 L92 71 L84 65 L91 61 Z"
        stroke="#0B2C4D"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#F26A21"
      />
    </motion.g>
  </svg>
);

const ContentLayoutSketch = () => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <rect x="14" y="16" width="82" height="64" rx="7" stroke="#0B2C4D" strokeWidth="2.1" strokeLinejoin="round" fill="rgba(255,255,255,0.6)" />
    <path d="M14 29 H96" stroke="#64748B" strokeWidth="1.5" />
    <circle cx="23" cy="22.5" r="1.8" fill="#F26A21" />
    <circle cx="30" cy="22.5" r="1.8" fill="#0B2C4D" fillOpacity="0.45" />
    <circle cx="37" cy="22.5" r="1.8" fill="#0B2C4D" fillOpacity="0.25" />
    <rect x="22" y="37" width="30" height="22" rx="4" stroke="#0B2C4D" strokeWidth="1.6" fill="rgba(11,44,77,0.06)" />
    <path d="M26 53 L34 45 L41 51 L48 44" stroke="#F26A21" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M59 40 H86 M59 48 H82 M59 56 H76" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="22" y="65" width="64" height="8" rx="3" stroke="#F26A21" strokeWidth="1.6" strokeDasharray="4 2" />
  </svg>
);

const EmailMarketingSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <rect x="16" y="25" width="76" height="50" rx="6" stroke="#0B2C4D" strokeWidth="2.1" strokeLinejoin="round" fill="rgba(255,255,255,0.65)" />
    <path d="M18 28 L54 55 L90 28" stroke="#0B2C4D" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 72 L42 50 M90 72 L66 50" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
    <motion.g
      animate={reduced ? undefined : { y: [0, -5, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '86px 25px' }}
    >
      <circle cx="86" cy="25" r="9.5" fill="#F26A21" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M86 20 V26" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="86" cy="30" r="1.3" fill="#FFFFFF" />
    </motion.g>
  </svg>
);

const MegaphoneSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <motion.g
      animate={reduced ? undefined : { rotate: [-3, 3, -3] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '45px 52px' }}
    >
      <path
        d="M22 44 L66 25 V71 L22 52 Z"
        stroke="#0B2C4D"
        strokeWidth="2.1"
        strokeLinejoin="round"
        fill="rgba(242,106,33,0.14)"
      />
      <path d="M26 45 L62 29" stroke="#0B2C4D" strokeWidth="0.9" strokeOpacity="0.3" />
      <path d="M16 44 H22 V52 H16 C13.5 52 13.5 44 16 44 Z" stroke="#0B2C4D" strokeWidth="1.9" />
      <path d="M30 55 L34 75 H43 L38 58" stroke="#0B2C4D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M77 38 C83 43 83 53 77 58" stroke="#F26A21" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M86 31 C95 40 95 56 86 65" stroke="#0B2C4D" strokeWidth="1.7" strokeOpacity="0.55" strokeDasharray="3 2.5" strokeLinecap="round" />
    </motion.g>
  </svg>
);

const SocialNetworkSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <motion.path
      d="M55 48 L24 26 M55 48 L86 24 M55 48 L24 72 M55 48 L84 72 M24 26 L86 24"
      stroke="#0B2C4D"
      strokeWidth="1.7"
      strokeOpacity="0.65"
      strokeDasharray="4 4"
      strokeLinecap="round"
      animate={reduced ? undefined : { strokeDashoffset: [0, -16] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
    />
    <circle cx="24" cy="26" r="7" fill="#FFFFFF" stroke="#0B2C4D" strokeWidth="1.9" />
    <circle cx="86" cy="24" r="7" fill="#FFFFFF" stroke="#F26A21" strokeWidth="1.9" />
    <circle cx="24" cy="72" r="7" fill="#FFFFFF" stroke="#0B2C4D" strokeWidth="1.9" />
    <circle cx="84" cy="72" r="7" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.9" />
    <motion.circle
      cx="55"
      cy="48"
      r="11"
      fill="#F26A21"
      stroke="#0B2C4D"
      strokeWidth="2"
      animate={reduced ? undefined : { scale: [1, 1.08, 1] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '55px 48px' }}
    />
    <circle cx="55" cy="48" r="3.6" fill="#FFFFFF" />
  </svg>
);

const ShoppingCartSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <motion.g
      animate={reduced ? undefined : { x: [-3, 4, -3], rotate: [0, -1.5, 0] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '55px 52px' }}
    >
      <path d="M16 24 H27 L37 62 H82 L90 34 H31" stroke="#0B2C4D" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 42 H79 M47 52 H76" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="52" y="21" width="16" height="13" rx="2.5" stroke="#F26A21" strokeWidth="2" fill="rgba(242,106,33,0.18)" />
      <circle cx="43" cy="74" r="5.2" stroke="#0B2C4D" strokeWidth="2" />
      <circle cx="76" cy="74" r="5.2" stroke="#0B2C4D" strokeWidth="2" />
    </motion.g>
  </svg>
);

const GameControllerSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <path d="M55 24 C55 15 64 13 68 10" stroke="#64748B" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="3 2" />
    <path
      d="M32 30 H78 C88 30 95 40 94 54 C93 66 86 73 79 71 C73 69 70 61 65 60 H45 C40 61 37 69 31 71 C24 73 17 66 16 54 C15 40 22 30 32 30 Z"
      stroke="#0B2C4D"
      strokeWidth="2.1"
      strokeLinejoin="round"
      fill="rgba(255,255,255,0.65)"
    />
    <path d="M35 40 V52 M29 46 H41" stroke="#0B2C4D" strokeWidth="2.4" strokeLinecap="round" />
    <motion.g
      animate={reduced ? undefined : { opacity: [0.65, 1, 0.65] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <circle cx="75" cy="40" r="2.7" fill="#F26A21" />
      <circle cx="82" cy="46" r="2.7" fill="#0B2C4D" />
      <circle cx="75" cy="52" r="2.7" fill="#F26A21" />
      <circle cx="68" cy="46" r="2.7" fill="#64748B" />
    </motion.g>
  </svg>
);

const SmsMessagingSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <path
      d="M38 20 H86 C91 20 94 23 94 28 V52 C94 57 91 60 86 60 H62"
      stroke="#64748B"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeDasharray="3 2.5"
    />
    <path
      d="M16 34 C16 29 20 26 25 26 H73 C78 26 82 29 82 34 V62 C82 67 78 70 73 70 H36 L22 81 V70 H25 C20 70 16 67 16 62 Z"
      stroke="#0B2C4D"
      strokeWidth="2.1"
      strokeLinejoin="round"
      fill="rgba(255,255,255,0.72)"
    />
    {[0, 1, 2].map((dot) => (
      <motion.circle
        key={dot}
        cx={38 + dot * 11}
        cy="48"
        r="3"
        fill={dot === 1 ? '#F26A21' : '#0B2C4D'}
        animate={reduced ? undefined : { y: [0, -3.5, 0] }}
        transition={{ duration: 1.4, delay: dot * 0.22, repeat: Infinity, ease: 'easeInOut' }}
      />
    ))}
  </svg>
);

const SeoMagnifierSketch = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <motion.g
      animate={reduced ? undefined : { rotate: [-2.5, 2.5, -2.5] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '48px 44px' }}
    >
      <circle cx="48" cy="44" r="24" stroke="#0B2C4D" strokeWidth="2.2" fill="rgba(255,255,255,0.65)" />
      <circle cx="48" cy="44" r="18" stroke="#64748B" strokeWidth="1.4" strokeDasharray="4 3" />
      <path d="M36 50 L44 42 L50 47 L60 36" stroke="#F26A21" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M54 36 H60 V42" stroke="#F26A21" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M66 62 L88 82" stroke="#0B2C4D" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M66 62 L88 82" stroke="#F26A21" strokeWidth="1.6" strokeLinecap="round" />
    </motion.g>
  </svg>
);

const LEFT_SKETCHES = [
  { id: 'tv', Component: TelevisionSketch, pos: 'top-4 left-3 md:left-6 lg:left-10 -rotate-6', floatY: 5, dur: 4.4 },
  { id: 'search', Component: SearchBarSketch, pos: 'top-6 left-28 md:left-32 lg:left-44 rotate-3', floatY: 5, dur: 5.0 },
  { id: 'megaphone', Component: MegaphoneSketch, pos: 'top-[40%] left-2 md:left-5 lg:left-8 rotate-3', floatY: 6, dur: 4.6 },
  { id: 'smartphone', Component: SmartphoneSketch, pos: 'top-[38%] left-24 md:left-28 lg:left-40 -rotate-6', floatY: 5, dur: 4.8 },
  { id: 'email', Component: EmailMarketingSketch, pos: 'bottom-4 left-4 md:left-8 lg:left-12 -rotate-3', floatY: 5, dur: 4.3 },
  { id: 'radio', Component: RadioSketch, pos: 'bottom-5 left-28 md:left-32 lg:left-44 rotate-6', floatY: 4, dur: 4.2 },
];

const RIGHT_SKETCHES = [
  { id: 'social', Component: SocialNetworkSketch, pos: 'top-4 right-3 md:right-6 lg:right-10 rotate-6', floatY: 4, dur: 5.1 },
  { id: 'content', Component: ContentLayoutSketch, pos: 'top-6 right-28 md:right-32 lg:right-44 -rotate-3', floatY: 6, dur: 4.7 },
  { id: 'seo', Component: SeoMagnifierSketch, pos: 'top-[38%] right-3 md:right-6 lg:right-10 -rotate-6', floatY: 5, dur: 4.9 },
  { id: 'ecommerce', Component: ShoppingCartSketch, pos: 'top-[40%] right-24 md:right-28 lg:right-40 rotate-3', floatY: 5, dur: 4.5 },
  { id: 'sms', Component: SmsMessagingSketch, pos: 'bottom-4 right-4 md:right-8 lg:right-12 rotate-3', floatY: 4, dur: 4.1 },
  { id: 'interactive', Component: GameControllerSketch, pos: 'bottom-5 right-28 md:right-32 lg:right-44 -rotate-6', floatY: 6, dur: 4.6 },
];

const MOBILE_SKETCHES = [
  { id: 'm-search', Component: SearchBarSketch },
  { id: 'm-megaphone', Component: MegaphoneSketch },
  { id: 'm-social', Component: SocialNetworkSketch },
  { id: 'm-seo', Component: SeoMagnifierSketch },
  { id: 'm-email', Component: EmailMarketingSketch },
  { id: 'm-ecommerce', Component: ShoppingCartSketch },
];

export const ServicesHeroGraphics = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const renderFloatingSketch = ({ id, Component, pos, floatY, dur }, index) => (
    <div key={id} className={`absolute w-20 h-20 lg:w-24 lg:h-24 xl:w-28 xl:h-28 ${pos}`}>
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0.9 } : { opacity: 0, scale: 0.9 }}
        animate={prefersReducedMotion ? { opacity: 0.9 } : { opacity: 0.9, scale: 1 }}
        transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : index * 0.06, ease: 'easeOut' }}
        className="w-full h-full"
      >
        <motion.div
          className="w-full h-full"
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [-floatY * 0.5, floatY * 0.5, -floatY * 0.5] }
          }
          transition={{ duration: dur, delay: index * 0.15, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Component reduced={prefersReducedMotion} />
        </motion.div>
      </motion.div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Side Sketch Flanks (Framing Clear Center) */}
      <div
        className="hidden md:block absolute inset-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Soft Sketch Grid Texture */}
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(rgba(11, 44, 77, 0.22) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />

        {/* Delicate Hand-Drawn Sketch Lines Connecting Flanks */}
        <svg viewBox="0 0 1440 460" className="absolute inset-0 w-full h-full opacity-25" fill="none">
          <path d="M40 90 Q 170 150 285 110 T 340 280" stroke="#0B2C4D" strokeWidth="1.4" strokeDasharray="5 6" />
          <path d="M1400 95 Q 1270 145 1155 115 T 1100 290" stroke="#F26A21" strokeWidth="1.4" strokeDasharray="5 6" />
        </svg>

        {/* Left Side Graphics Zone */}
        <div className="absolute inset-y-0 left-0 w-[30%] xl:w-[32%]">
          {LEFT_SKETCHES.map((item, i) => renderFloatingSketch(item, i))}
        </div>

        {/* Right Side Graphics Zone */}
        <div className="absolute inset-y-0 right-0 w-[30%] xl:w-[32%]">
          {RIGHT_SKETCHES.map((item, i) => renderFloatingSketch(item, i + 6))}
        </div>

        {/* Airy Center Wash Ensuring Maximum Legibility Behind Centered "Our Services" */}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-bg-light/10 via-brand-bg-light/90 to-brand-bg-light/10" />
      </div>

      {/* Mobile Compact Sketch Strip Below Hero Copy */}
      <div className="md:hidden relative z-10 mt-8 max-w-sm mx-auto grid grid-cols-6 gap-2 pointer-events-none" aria-hidden="true">
        {MOBILE_SKETCHES.map(({ id, Component }, index) => (
          <motion.div
            key={id}
            initial={prefersReducedMotion ? { opacity: 0.9 } : { opacity: 0, y: 10 }}
            animate={prefersReducedMotion ? { opacity: 0.9 } : { opacity: 0.9, y: 0 }}
            transition={{ duration: 0.45, delay: index * 0.05 }}
            className="aspect-square"
          >
            <Component reduced={prefersReducedMotion} />
          </motion.div>
        ))}
      </div>
    </>
  );
};
