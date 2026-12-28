import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { lw, rupees, HELP_URL } from '../../lib/liveWallApi';
import { loadRazorpayScript } from '../../lib/razorpay';
import { AccountForm } from './AccountForm';
import { Field, PageTitle, Problem, primary } from './ui';

const included = ['One event, with its own QR code and big screen', 'Up to 500 photos and messages', 'Private approval page for your team', 'Your event name, logo and one of three looks', 'Printable A4 QR sign', 'Download of all approved photos'];

export const LiveWallBuy = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [me, setMe] = useState(undefined); // undefined: checking, null: not logged in
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tax, setTax] = useState({ state: '10', forBusiness: false, gstin: '', business: '' }); // 10 is Bihar

  const load = useCallback(async () => {
    try { setMe(await lw('/me')); } catch (e) { if (e.status !== 401) setError(e.message); setMe(null); }
  }, []);
  useEffect(() => {
    lw('/status').then(setStatus).catch((e) => setError(e.message));
    load();
  }, [load]);

  const pay = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const order = await lw('/orders', { method: 'POST', body: status.gst ? { state: tax.state, ...(tax.forBusiness && { gstin: tax.gstin, business: tax.business }) } : {} });
      if (order.alreadyPaid) { navigate('/live-wall/portal'); return; }
      if (!await loadRazorpayScript()) throw new Error('The payment window could not open. Check your internet and try again.');
      const box = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: 'BrandMark Media Solutions', description: 'Live Social Wall, one event',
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
    } catch (err) { setError(err.message); setBusy(false); }
  };

  const price = rupees(status?.price ?? 30000), total = rupees(status?.total ?? status?.price ?? 30000);
  const line = 'flex justify-between gap-4';
  // A GST number starts with its state, so the tax lines follow it.
  const buyerState = tax.forBusiness && /^\d\d/.test(tax.gstin) ? tax.gstin.slice(0, 2) : tax.state;
  const taxLines = !status?.gst ? [] : buyerState === status.ourState
    ? [[`CGST ${status.gstRate / 2}%`, status.gst / 2], [`SGST ${status.gstRate / 2}%`, status.gst / 2]]
    : [[`IGST ${status.gstRate}%`, status.gst]];
  return (
    <div className="pt-28 pb-20 px-5">
      <PageTitle>Buy</PageTitle>
      <div className="max-w-5xl mx-auto">
        <Link to="/services/live-social-wall" className="font-medium text-brand-navy hover:text-brand-orange-dark">&larr; About the Live Social Wall</Link>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 rounded-3xl overflow-hidden bg-white shadow-xl">
          <section className="bg-brand-navy text-white p-7 md:p-10">
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">Live Social Wall</h1>
            <p className="mt-4 text-5xl font-extrabold">{price}</p>
            <p className="mt-1 text-lg">{status?.gst ? `+ ${status.gstRate}% GST, for one event` : 'for one event'}</p>
            <ul className="mt-8 grid gap-3">
              {included.map((t) => <li key={t} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 bg-brand-orange" />{t}</li>)}
            </ul>
            <p className="mt-8 border-t border-white/30 pt-5">The wall takes posts from the day you create it until 2 days after your event. Guests’ posts are erased 30 days after the event.</p>
          </section>
          <section className="p-7 md:p-10 grid grid-cols-1 content-start gap-5">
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
              <form onSubmit={pay} className="grid grid-cols-1 gap-5">
                <h2 className="text-2xl font-bold text-brand-navy">Pay and open your portal</h2>
                {!!status?.gst && (
                  <>
                    <Field as="select" id="state" label="Your state" value={tax.state} onChange={(e) => setTax({ ...tax, state: e.target.value })} disabled={tax.forBusiness}>
                      {Object.entries(status.states).sort((a, b) => a[1].localeCompare(b[1])).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </Field>
                    <label className="flex items-center gap-3 min-h-11 font-semibold text-brand-navy"><input type="checkbox" name="forBusiness" className="h-5 w-5 accent-brand-orange" checked={tax.forBusiness} onChange={(e) => setTax({ ...tax, forBusiness: e.target.checked })} />I have a GST number</label>
                    {tax.forBusiness && (
                      <>
                        <Field id="gstin" label="GST number" hint="15 letters and numbers" value={tax.gstin} onChange={(e) => setTax({ ...tax, gstin: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} maxLength={15} minLength={15} autoComplete="off" required />
                        <Field id="business" label="Business name" value={tax.business} onChange={(e) => setTax({ ...tax, business: e.target.value })} maxLength={100} autoComplete="organization" required />
                      </>
                    )}
                  </>
                )}
                <dl className="grid grid-cols-1 gap-2">
                  <div className="flex justify-between gap-4"><dt>Name</dt><dd className="font-semibold text-right break-words min-w-0">{me.account.name}</dd></div>
                  <div className="flex justify-between gap-4"><dt>Email</dt><dd className="font-semibold text-right break-words min-w-0">{me.account.email}</dd></div>
                  {taxLines.length > 0 && <div className={`${line} border-t border-gray-300 pt-3 mt-1`}><dt>Live Social Wall</dt><dd className="font-semibold">{price}</dd></div>}
                  {taxLines.map(([name, amount]) => <div key={name} className={line}><dt>{name}</dt><dd className="font-semibold">{rupees(amount)}</dd></div>)}
                  <div className={`${line} border-t border-gray-300 pt-3 mt-1 text-xl text-brand-navy`}><dt className="font-bold">Total</dt><dd className="font-extrabold">{total}</dd></div>
                </dl>
                {status && !status.ready
                  ? <p className="font-semibold">Online booking is paused right now. <a className="underline" href={HELP_URL}>Message us on WhatsApp</a> and we will set it up for you.</p>
                  : <button type="submit" className={primary} disabled={busy || !status}>{busy ? 'Opening payment' : `Pay ${total}`}</button>}
                <p className="text-sm">Paid safely through Razorpay by UPI, card or net banking. By paying you agree to our <Link to="/terms-of-service" className="underline">terms of service</Link>.</p>
                <button type="button" className="justify-self-start font-semibold underline underline-offset-4 text-brand-navy min-h-11" onClick={async () => { await lw('/logout', { method: 'POST' }).catch(() => {}); setMe(null); }}>Use another account</button>
              </form>
            )}
            <Problem>{error}</Problem>
          </section>
        </div>
      </div>
    </div>
  );
};
