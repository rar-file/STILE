// Homepage demo. Every line it shows comes back from this server.
const $ = id => document.getElementById(id);
const short = s => String(s || '').replace(/(token=)([^&\s"]{10})[^&\s"]*/g, '$1$2…');

fetch('/api/peek', { headers: { accept: 'application/json' } })
  .then(r => r.json())
  .then(j => { $('hidden').textContent = short(j.channels.comment) + '\n\n' + short(j.channels.aria_hidden_text); })
  .catch(() => { $('hidden').textContent = "Couldn't load it. Try refreshing."; });

function step(title, detail, kind = '') {
  const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
  li.className = kind; b.textContent = title; s.textContent = short(detail); li.append(b, s); $('log').append(li);
}
const wait = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));

$('go').onclick = async () => {
  $('go').disabled = true; $('log').replaceChildren();
  const ask = { accept: 'application/json' };
  try {
    const r1 = await fetch('/api/data', { headers: ask, credentials: 'omit' }), a = await r1.json();
    step(`It asks for the page and gets turned away (${r1.status})`, 'GET /api/data', 'bad'); await wait(900);
    const r2 = await fetch(a.verify_url, { headers: ask }), b = await r2.json();
    if (!r2.ok) throw new Error(b.error || r2.status);
    step(`It finds the hidden link and follows it (${r2.status})`, 'GET ' + a.verify_url); await wait(900);
    const r3 = await fetch('/api/data', { headers: ask }), c = await r3.json();
    if (!r3.ok) throw new Error(c.error || r3.status);
    step(`It asks again and gets in (${r3.status})`, c.message, 'in');
  } catch (e) { step("That didn't work", e.message, 'bad'); }
  $('go').disabled = false; $('go').textContent = 'Send another';
};

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('code').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('code')); $('copy').textContent = 'Press copy'; }
  setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
};
