import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * BrandMark-themed animated chalkboard vector illustrations for the Services Hero.
 * Displays 12 pure vector channel icons with zero central typography or "DIGITAL MARKETING" copy.
 */

const TelevisionGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Antennas */}
    <path d="M44 26 L31 11" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M64 26 L77 11" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="30" cy="10" r="2.5" fill="#F26A21" />
    <circle cx="78" cy="10" r="2.5" fill="#38BDF8" />
    {/* Chassis */}
    <rect x="16" y="26" width="76" height="52" rx="9" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="23" y="33" width="46" height="38" rx="5" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="3 2" />
    {/* Play / Video Wave inside screen */}
    <motion.path
      d="M41 45 L55 52 L41 59 Z"
      stroke="#F26A21"
      strokeWidth="2.2"
      strokeLinejoin="round"
      fill="rgba(242,106,33,0.2)"
      animate={reduced ? undefined : { scale: [1, 1.08, 1] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '46px 52px' }}
    />
    {/* Dials & speaker grille */}
    <circle cx="80" cy="41" r="4" stroke="#FBBF24" strokeWidth="2" />
    <circle cx="80" cy="54" r="4" stroke="#38BDF8" strokeWidth="2" />
    <path d="M75 65 H85 M75 69 H85" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" />
    {/* Stand legs */}
    <path d="M32 78 L27 86 M76 78 L81 86" stroke="#F8FAFC" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const SmartphoneGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Hand-drawn phone body */}
    <rect x="33" y="10" width="44" height="76" rx="8" stroke="#F8FAFC" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M49 16 H61" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    <circle cx="55" cy="79" r="2.6" stroke="#F26A21" strokeWidth="1.8" />
    {/* Mobile UI blocks */}
    <rect x="39" y="23" width="32" height="15" rx="3" stroke="#38BDF8" strokeWidth="1.8" fill="rgba(56,189,248,0.12)" />
    <path d="M40 46 H70 M40 53 H62 M40 60 H67" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
    {/* Pulsing signal arcs */}
    <motion.path
      d="M84 26 C89 31 89 39 84 44"
      stroke="#F26A21"
      strokeWidth="2.2"
      strokeLinecap="round"
      animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.path
      d="M90 21 C98 29 98 41 90 49"
      stroke="#FBBF24"
      strokeWidth="2"
      strokeLinecap="round"
      animate={reduced ? undefined : { opacity: [0.2, 0.9, 0.2] }}
      transition={{ duration: 2.2, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
    />
  </svg>
);

const RadioGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Antenna */}
    <path d="M28 32 L78 13" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="80" cy="12" r="2.5" fill="#F26A21" />
    {/* Radio box */}
    <rect x="16" y="32" width="78" height="48" rx="7" stroke="#F8FAFC" strokeWidth="2.5" strokeLinejoin="round" />
    {/* Speaker grille */}
    <circle cx="38" cy="56" r="14" stroke="#38BDF8" strokeWidth="2" strokeDasharray="3 2.5" />
    <circle cx="38" cy="56" r="6" stroke="#F26A21" strokeWidth="2" />
    {/* Frequency bar & dials */}
    <rect x="59" y="41" width="26" height="10" rx="2" stroke="#FBBF24" strokeWidth="1.8" />
    <motion.path
      d="M65 46 H79"
      stroke="#F26A21"
      strokeWidth="2"
      strokeLinecap="round"
      animate={reduced ? undefined : { x: [-3, 3, -3] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />
    <circle cx="65" cy="65" r="4.5" stroke="#F8FAFC" strokeWidth="2" />
    <circle cx="79" cy="65" r="4.5" stroke="#F8FAFC" strokeWidth="2" />
  </svg>
);

const SearchBarGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Browser / Search Card */}
    <rect x="12" y="26" width="86" height="32" rx="16" stroke="#F8FAFC" strokeWidth="2.5" fill="rgba(11,44,77,0.55)" />
    {/* Search Glass Icon inside Bar */}
    <circle cx="29" cy="42" r="6.5" stroke="#F26A21" strokeWidth="2.2" />
    <path d="M34 47 L38 51" stroke="#F26A21" strokeWidth="2.2" strokeLinecap="round" />
    {/* Abstract Query Segments (No text) */}
    <path d="M46 42 H70" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M76 42 H84" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
    {/* Spark accent lines */}
    <path d="M22 16 L25 20 M86 15 L83 20" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
    {/* Animated Cursor Clicking Search Bar */}
    <motion.g
      animate={reduced ? undefined : { x: [0, 8, 2, 0], y: [0, -6, 0, 0], scale: [1, 0.92, 1, 1] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '78px 66px' }}
    >
      <path
        d="M72 52 L75 76 L81 69 L89 75 L92 71 L84 65 L91 61 Z"
        stroke="#F8FAFC"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="#F26A21"
      />
    </motion.g>
  </svg>
);

const ContentLayoutGraphic = () => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Wireframe Browser */}
    <rect x="14" y="16" width="82" height="64" rx="7" stroke="#F8FAFC" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M14 29 H96" stroke="#94A3B8" strokeWidth="1.8" />
    <circle cx="23" cy="22.5" r="1.8" fill="#F26A21" />
    <circle cx="30" cy="22.5" r="1.8" fill="#FBBF24" />
    <circle cx="37" cy="22.5" r="1.8" fill="#38BDF8" />
    {/* Left Visual Card */}
    <rect x="22" y="37" width="30" height="22" rx="4" stroke="#38BDF8" strokeWidth="2" fill="rgba(56,189,248,0.14)" />
    <path d="M26 53 L34 45 L41 51 L48 44" stroke="#F26A21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Right Chalk Editorial Lines */}
    <path d="M59 40 H86 M59 48 H82 M59 56 H76" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
    {/* Bottom CTA Wireframe Bar */}
    <rect x="22" y="65" width="64" height="8" rx="3" stroke="#F26A21" strokeWidth="1.8" strokeDasharray="4 2" />
  </svg>
);

const EmailMarketingGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Envelope Body */}
    <rect x="16" y="25" width="76" height="50" rx="6" stroke="#F8FAFC" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M18 28 L54 55 L90 28" stroke="#CBD5E1" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 72 L42 50 M90 72 L66 50" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
    {/* Notification Ping Badge */}
    <motion.g
      animate={reduced ? undefined : { y: [0, -5, 0], scale: [1, 1.12, 1] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '86px 25px' }}
    >
      <circle cx="86" cy="25" r="10" fill="#F26A21" stroke="#F8FAFC" strokeWidth="2" />
      <path d="M86 20 V26" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="86" cy="30" r="1.4" fill="#FFFFFF" />
    </motion.g>
  </svg>
);

const MegaphoneGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <motion.g
      animate={reduced ? undefined : { rotate: [-3, 3, -3] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '45px 52px' }}
    >
      {/* Megaphone Cone & Handle */}
      <path
        d="M22 44 L66 25 V71 L22 52 Z"
        stroke="#F8FAFC"
        strokeWidth="2.5"
        strokeLinejoin="round"
        fill="rgba(242,106,33,0.16)"
      />
      <path d="M16 44 H22 V52 H16 C13.5 52 13.5 44 16 44 Z" stroke="#38BDF8" strokeWidth="2.2" />
      <path d="M30 55 L34 75 H43 L38 58" stroke="#F8FAFC" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Sound Waves */}
      <path d="M77 38 C83 43 83 53 77 58" stroke="#F26A21" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M86 31 C95 40 95 56 86 65" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
    </motion.g>
  </svg>
);

const SocialNetworkGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Animated Connecting Chalk Lines */}
    <motion.path
      d="M55 48 L24 26 M55 48 L86 24 M55 48 L24 72 M55 48 L84 72 M24 26 L86 24"
      stroke="#38BDF8"
      strokeWidth="2"
      strokeDasharray="4 4"
      strokeLinecap="round"
      animate={reduced ? undefined : { strokeDashoffset: [0, -16] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
    />
    {/* Outer Nodes */}
    <circle cx="24" cy="26" r="7.5" fill="#0B2C4D" stroke="#F8FAFC" strokeWidth="2.2" />
    <circle cx="86" cy="24" r="7.5" fill="#0B2C4D" stroke="#FBBF24" strokeWidth="2.2" />
    <circle cx="24" cy="72" r="7.5" fill="#0B2C4D" stroke="#38BDF8" strokeWidth="2.2" />
    <circle cx="84" cy="72" r="7.5" fill="#0B2C4D" stroke="#F8FAFC" strokeWidth="2.2" />
    {/* Center Pulsing Hub */}
    <motion.circle
      cx="55"
      cy="48"
      r="11.5"
      fill="#F26A21"
      stroke="#F8FAFC"
      strokeWidth="2.5"
      animate={reduced ? undefined : { scale: [1, 1.08, 1] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '55px 48px' }}
    />
    <circle cx="55" cy="48" r="4" fill="#FFFFFF" />
  </svg>
);

const ShoppingCartGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <motion.g
      animate={reduced ? undefined : { x: [-3, 4, -3], rotate: [0, -1.5, 0] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '55px 52px' }}
    >
      {/* Cart Handle & Basket */}
      <path d="M16 24 H27 L37 62 H82 L90 34 H31" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 42 H79 M47 52 H76" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
      {/* Box / Item Hint inside Basket */}
      <rect x="52" y="21" width="16" height="13" rx="2.5" stroke="#F26A21" strokeWidth="2.2" fill="rgba(242,106,33,0.22)" />
      {/* Wheels */}
      <circle cx="43" cy="74" r="5.5" stroke="#FBBF24" strokeWidth="2.4" />
      <circle cx="76" cy="74" r="5.5" stroke="#FBBF24" strokeWidth="2.4" />
    </motion.g>
  </svg>
);

const GameControllerGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Cable tail */}
    <path d="M55 24 C55 15 64 13 68 10" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 2" />
    {/* Controller Shell */}
    <path
      d="M32 30 H78 C88 30 95 40 94 54 C93 66 86 73 79 71 C73 69 70 61 65 60 H45 C40 61 37 69 31 71 C24 73 17 66 16 54 C15 40 22 30 32 30 Z"
      stroke="#F8FAFC"
      strokeWidth="2.5"
      strokeLinejoin="round"
      fill="rgba(11,44,77,0.4)"
    />
    {/* D-Pad */}
    <path d="M35 40 V52 M29 46 H41" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
    {/* Action Buttons */}
    <motion.g
      animate={reduced ? undefined : { opacity: [0.7, 1, 0.7] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <circle cx="75" cy="40" r="2.8" fill="#F26A21" />
      <circle cx="82" cy="46" r="2.8" fill="#FBBF24" />
      <circle cx="75" cy="52" r="2.8" fill="#38BDF8" />
      <circle cx="68" cy="46" r="2.8" fill="#F8FAFC" />
    </motion.g>
  </svg>
);

const SmsMessagingGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Secondary Back Bubble */}
    <path
      d="M38 20 H86 C91 20 94 23 94 28 V52 C94 57 91 60 86 60 H62"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeDasharray="3 2.5"
    />
    {/* Foreground Chalk Chat Bubble */}
    <path
      d="M16 34 C16 29 20 26 25 26 H73 C78 26 82 29 82 34 V62 C82 67 78 70 73 70 H36 L22 81 V70 H25 C20 70 16 67 16 62 Z"
      stroke="#F8FAFC"
      strokeWidth="2.5"
      strokeLinejoin="round"
      fill="rgba(11,44,77,0.5)"
    />
    {/* Animated Messaging Dots */}
    {[0, 1, 2].map((dot) => (
      <motion.circle
        key={dot}
        cx={38 + dot * 11}
        cy="48"
        r="3.2"
        fill={dot === 1 ? '#F26A21' : '#F8FAFC'}
        animate={reduced ? undefined : { y: [0, -3.5, 0] }}
        transition={{ duration: 1.4, delay: dot * 0.22, repeat: Infinity, ease: 'easeInOut' }}
      />
    ))}
  </svg>
);

const SeoMagnifierGraphic = ({ reduced }) => (
  <svg viewBox="0 0 110 96" className="w-full h-full" fill="none" aria-hidden="true">
    <motion.g
      animate={reduced ? undefined : { rotate: [-2.5, 2.5, -2.5] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '48px 44px' }}
    >
      {/* Magnifying Lens */}
      <circle cx="48" cy="44" r="24" stroke="#F8FAFC" strokeWidth="2.8" fill="rgba(56,189,248,0.1)" />
      <circle cx="48" cy="44" r="18" stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="4 3" />
      {/* Growth / Target Spark Inside Lens (No text) */}
      <path d="M36 50 L44 42 L50 47 L60 36" stroke="#F26A21" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M54 36 H60 V42" stroke="#F26A21" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Handle */}
      <path d="M66 62 L88 82" stroke="#FBBF24" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M66 62 L88 82" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
    </motion.g>
  </svg>
);

const GRAPHIC_TILES = [
  { id: 'tv', label: 'Television & Digital Media', Component: TelevisionGraphic, floatY: 5, dur: 4.4, offsetClass: 'translate-y-1 -rotate-2' },
  { id: 'smartphone', label: 'Smartphone & Mobile Marketing', Component: SmartphoneGraphic, floatY: 6, dur: 4.9, offsetClass: '-translate-y-1 rotate-1' },
  { id: 'radio', label: 'Radio & Audio Communication', Component: RadioGraphic, floatY: 4, dur: 4.2, offsetClass: 'translate-y-1.5 -rotate-1' },
  { id: 'search', label: 'Search Engine Marketing', Component: SearchBarGraphic, floatY: 5, dur: 5.1, offsetClass: '-translate-y-1.5 rotate-2' },
  { id: 'content', label: 'Content Marketing & Web Layout', Component: ContentLayoutGraphic, floatY: 6, dur: 4.7, offsetClass: '-translate-y-1 rotate-1' },
  { id: 'email', label: 'Email Marketing', Component: EmailMarketingGraphic, floatY: 5, dur: 4.3, offsetClass: 'translate-y-1.5 -rotate-2' },
  { id: 'megaphone', label: 'Campaign Marketing', Component: MegaphoneGraphic, floatY: 6, dur: 4.6, offsetClass: '-translate-y-1.5 rotate-2' },
  { id: 'social', label: 'Social Media Network', Component: SocialNetworkGraphic, floatY: 4, dur: 5.2, offsetClass: 'translate-y-1 -rotate-1' },
  { id: 'ecommerce', label: 'E-Commerce Solutions', Component: ShoppingCartGraphic, floatY: 5, dur: 4.8, offsetClass: 'translate-y-1.5 -rotate-2' },
  { id: 'interactive', label: 'Interactive Marketing', Component: GameControllerGraphic, floatY: 6, dur: 4.5, offsetClass: '-translate-y-1 rotate-2' },
  { id: 'sms', label: 'SMS & Messaging Marketing', Component: SmsMessagingGraphic, floatY: 4, dur: 4.1, offsetClass: 'translate-y-1 -rotate-1' },
  { id: 'seo', label: 'Search Engine Optimization', Component: SeoMagnifierGraphic, floatY: 5, dur: 5.0, offsetClass: '-translate-y-1.5 rotate-1' },
];

export const ServicesHeroGraphics = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      className="relative w-full rounded-3xl bg-[#0D1622] border border-[#1E3A5F]/70 shadow-2xl p-5 sm:p-7 overflow-hidden"
      role="img"
      aria-label="Collection of digital marketing, social media, SEO, e-commerce, and creative media vector illustrations"
    >
      {/* Subtle Chalkboard Texture & Dot Grid Backdrop */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(248, 250, 252, 0.45) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      {/* BrandMark Ambient Glows (Navy + Orange) */}
      <div className="absolute -top-14 -right-14 w-56 h-56 rounded-full bg-brand-orange/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-60 h-60 rounded-full bg-[#38BDF8]/15 blur-3xl pointer-events-none" />

      {/* Chalkboard Doodle Connecting Accents */}
      <svg
        viewBox="0 0 600 420"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M75 75 Q 190 40 280 95 T 515 70"
          stroke="#CBD5E1"
          strokeWidth="1.4"
          strokeDasharray="5 6"
        />
        <path
          d="M80 215 Q 230 250 340 190 T 520 225"
          stroke="#F26A21"
          strokeWidth="1.4"
          strokeDasharray="4 6"
        />
        <path
          d="M95 345 Q 260 315 380 355 T 510 330"
          stroke="#38BDF8"
          strokeWidth="1.4"
          strokeDasharray="5 6"
        />
      </svg>

      {/* Responsive Organic 4x3 / 3x4 Vector Composition — Zero Central Title, Zero Overlap */}
      <div className="relative z-10 grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4 items-center">
        {GRAPHIC_TILES.map(({ id, label, Component, floatY, dur, offsetClass }, index) => (
          <div key={id} className={offsetClass} title={label}>
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.94 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.55,
                delay: prefersReducedMotion ? 0 : index * 0.06,
                ease: 'easeOut',
              }}
              className="group flex items-center justify-center rounded-2xl bg-[#0B2C4D]/55 border border-white/10 hover:border-brand-orange/60 transition-colors duration-300 p-2.5 sm:p-3 aspect-square shadow-inner"
            >
              <motion.div
                className="w-full h-full"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [-floatY * 0.5, floatY * 0.5, -floatY * 0.5] }
                }
                transition={{
                  duration: dur,
                  delay: index * 0.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Component reduced={prefersReducedMotion} />
              </motion.div>
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  );
};
