import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { lw, rupees, HELP_URL } from '../../lib/liveWallApi';
import { loadRazorpayScript } from '../../components/CheckoutButton';
import { AccountForm } from './AccountForm';
import { PageTitle, Problem, primary } from './ui';

const included = ['One event, with its own QR code and big screen', 'Up to 500 photos and messages', 'Private approval page for your team', 'Your event name, logo and one of three looks', 'Printable A4 QR sign', 'Download of all approved photos'];

export const LiveWallBuy = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [me, setMe] = useState(undefined); // undefined: checking, null: not logged in
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setMe(await lw('/me')); } catch (e) { if (e.status !== 401) setError(e.message); setMe(null); }
  }, []);
  useEffect(() => {
    lw('/status').then(setStatus).catch((e) => setError(e.message));
    load();
  }, [load]);

  const pay = async () => {
    setBusy(true); setError('');
    try {
      const order = await lw('/orders', { method: 'POST' });
      if (order.alreadyPaid) { navigate('/live-wall/portal'); return; }
      if (!await loadRazorpayScript()) throw new Error('The payment window could not open. Check your internet and try again.');
      const box = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: 'BrandMark Media Solutions', description: 'Live Event Wall, one event',
        prefill: { name: order.name, email: order.email, contact: order.phone }, theme: { color: '#0B2C4D' },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (paid) => {
          // The portal confirms the payment with Razorpay again, so a lost signal here loses nothing.
          await lw('/verify', { method: 'POST', body: paid }).catch(() => {});
          navigate('/live-wall/portal?paid=1');
        }
      });
      box.on('payment.failed', (r) => setError(`The payment did not go through. ${r.error?.description || 'Please try again.'}`));
      box.open();
    } catch (e) { setError(e.message); setBusy(false); }
  };

  const price = rupees(status?.price ?? 30000);
  return (
    <div className="pt-28 pb-20 px-5">
      <PageTitle>Buy</PageTitle>
      <div className="max-w-5xl mx-auto">
        <Link to="/services/live-event-wall" className="font-medium text-brand-navy hover:text-brand-orange-dark">&larr; About the Live Event Wall</Link>
        <div className="mt-6 grid md:grid-cols-2 rounded-3xl overflow-hidden bg-white shadow-xl">
          <section className="bg-brand-navy text-white p-7 md:p-10">
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">Live Event Wall</h1>
            <p className="mt-4 text-5xl font-extrabold">{price}</p>
            <p className="mt-1 text-lg">for one event</p>
            <ul className="mt-8 grid gap-3">
              {included.map((t) => <li key={t} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 bg-brand-orange" />{t}</li>)}
            </ul>
            <p className="mt-8 border-t border-white/30 pt-5">The wall takes posts from the day you create it until 2 days after your event. Guests’ posts are erased 30 days after the event.</p>
          </section>
          <section className="p-7 md:p-10 grid content-start gap-5">
            {me === undefined && <p>Checking your account…</p>}
            {me === null && <AccountForm start="signup" onDone={load} />}
            {me && me.unused > 0 && (
              <>
                <h2 className="text-2xl font-bold text-brand-navy">You have already paid</h2>
                <p>Your payment is waiting to be used. Create your event in the portal.</p>
                <Link to="/live-wall/portal" className={primary}>Create my event</Link>
              </>
            )}
            {me && !me.unused && (
              <>
                <h2 className="text-2xl font-bold text-brand-navy">Pay and open your portal</h2>
                <dl className="grid gap-2">
                  <div className="flex justify-between gap-4"><dt>Name</dt><dd className="font-semibold text-right break-words min-w-0">{me.account.name}</dd></div>
                  <div className="flex justify-between gap-4"><dt>Email</dt><dd className="font-semibold text-right break-words min-w-0">{me.account.email}</dd></div>
                  <div className="flex justify-between gap-4 border-t border-gray-300 pt-3 mt-1 text-xl text-brand-navy"><dt className="font-bold">Total</dt><dd className="font-extrabold">{price}</dd></div>
                </dl>
                {status && !status.ready
                  ? <p className="font-semibold">Online booking is paused right now. <a className="underline" href={HELP_URL}>Message us on WhatsApp</a> and we will set it up for you.</p>
                  : <button type="button" className={primary} onClick={pay} disabled={busy || !status}>{busy ? 'Opening payment' : `Pay ${price}`}</button>}
                <p className="text-sm">Paid safely through Razorpay by UPI, card or net banking. By paying you agree to our <Link to="/terms-of-service" className="underline">terms of service</Link>.</p>
                <button type="button" className="justify-self-start font-semibold underline underline-offset-4 text-brand-navy min-h-11" onClick={async () => { await lw('/logout', { method: 'POST' }).catch(() => {}); setMe(null); }}>Use another account</button>
              </>
            )}
            <Problem>{error}</Problem>
          </section>
        </div>
      </div>
    </div>
  );
};
