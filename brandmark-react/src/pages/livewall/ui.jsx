import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { HELP_URL } from '../../lib/liveWallApi';

export const primary = 'inline-flex items-center justify-center min-h-12 px-6 py-3 rounded-xl bg-brand-navy text-white font-bold hover:bg-brand-navy-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange transition-colors disabled:opacity-60 disabled:cursor-wait';
export const secondary = 'inline-flex items-center justify-center min-h-12 px-5 py-3 rounded-xl border border-gray-400 bg-white text-brand-navy font-bold hover:border-brand-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange transition-colors disabled:opacity-60';
export const inputClass = 'w-full min-h-12 px-4 py-3 rounded-xl border border-gray-400 bg-white text-brand-navy focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30 outline-none';

export const Field = ({ label, hint, as: Tag = 'input', id, ...props }) => (
  <div>
    <label htmlFor={id} className="block font-semibold text-brand-navy mb-1">{label}</label>
    {hint && <p id={`${id}-hint`} className="text-sm text-brand-text-body mb-1.5">{hint}</p>}
    <Tag id={id} name={id} aria-describedby={hint ? `${id}-hint` : undefined} className={inputClass} {...props} />
  </div>
);
export const Problem = ({ children }) => <p role="alert" className="font-semibold text-red-700 empty:hidden">{children}</p>;
// These pages belong to one customer or one event, so they stay out of search results.
export const PageTitle = ({ children }) => <Helmet><title>{`${children} | BrandMark Live Social Wall`}</title><meta name="robots" content="noindex, nofollow" /></Helmet>;

export const PortalShell = ({ account, onLogout, children }) => (
  <div className="min-h-screen flex flex-col">
    <header className="bg-brand-navy text-white">
      <div className="max-w-6xl mx-auto px-5 min-h-18 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Link to="/services/live-social-wall" className="flex items-center gap-3">
          <span className="bg-white rounded-lg p-1.5"><img src="/brandmark-logo-transparent.png" alt="BrandMark" className="h-8 w-auto" /></span>
          <span className="text-lg font-extrabold">Live Social Wall</span>
        </Link>
        <nav className="flex items-center gap-5 font-semibold">
          <a href={HELP_URL} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">Get help</a>
          {account && <button type="button" onClick={onLogout} className="hover:underline underline-offset-4 min-h-11">Log out</button>}
        </nav>
      </div>
    </header>
    <div className="flex-1 w-full max-w-6xl mx-auto px-5 py-8 md:py-12">{children}</div>
  </div>
);
