const BASE = '/api/live-wall';

export async function lw(path, { method = 'GET', body, token, timeout = 25000 } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method, credentials: 'same-origin', signal: AbortSignal.timeout(timeout),
      headers: { ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }), ...(token ? { 'x-mod-token': token } : {}) },
      body: method === 'GET' ? undefined : JSON.stringify(body || {})
    });
  } catch { throw Object.assign(new Error('No connection. Check your internet and try again.'), { offline: true }); }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw Object.assign(new Error(data?.message || 'Something went wrong. Please try again.'), { status: res.status });
  return data;
}

const toDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
// Shrinks a photo on the phone first, so it uploads fast on busy venue internet.
export async function shrink(file, max = 1600, type = 'image/jpeg') {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => { c.toBlob(r, type, 0.84); });
    if (!blob) throw new Error('empty');
    return await toDataUrl(blob);
  } catch { throw new Error('That photo could not be opened. Please choose a JPG or PNG photo.'); }
  finally { URL.revokeObjectURL(url); }
}
export const newId = () => (crypto.randomUUID ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16)));
export const svgSrc = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const niceDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
export const HELP_URL = 'https://wa.me/917091863003?text=' + encodeURIComponent('Hi BrandMark, I need help with my Live Social Wall.');
