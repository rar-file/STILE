// Homepage demo. Every line it shows comes back from this server.
const $ = id => document.getElementById(id);
const short = s => String(s || '').replace(/(token=)([^&\s"]{10})[^&\s"]*/g, '$1$2…');

fetch('/api/peek', { headers: { accept: 'application/json' } })
  .then(r => r.json())
  .then(j => { $('hidden').textContent = short(j.channels.comment) + '\n\n' + short(j.channels.aria_hidden_text); })
  .catch(() => { $('hidden').textContent = "Couldn't load it. Try refreshing."; });

const steps = [...$('log').children], rest = steps.map(li => li.lastElementChild.textContent);
const clear = () => steps.forEach((li, i) => { li.className = ''; li.children[1].textContent = ''; li.children[2].textContent = rest[i]; });
function fill(i, code, detail, kind) { const li = steps[i]; li.className = kind; li.children[1].textContent = code; li.children[2].textContent = short(detail); li.children[2].title = short(detail); }
const wait = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));

let busy = false;
$('go').onclick = async () => {
  if (busy) return;
  busy = true; clear(); $('go').textContent = 'Sending…';
  const ask = { accept: 'application/json' }; let at = 0;
  try {
    const r1 = await fetch('/api/data', { headers: ask, credentials: 'omit' }), a = await r1.json();
    fill(0, r1.status, 'turned away: ' + (a.error || 'no pass yet'), 'bad'); at = 1; await wait(800);
    const r2 = await fetch(a.verify_url, { headers: ask }), b = await r2.json();
    if (!r2.ok) throw new Error(b.error || r2.status);
    fill(1, r2.status, a.verify_url, 'ok'); at = 2; await wait(800);
    const r3 = await fetch('/api/data', { headers: ask }), c = await r3.json();
    if (!r3.ok) throw new Error(c.error || r3.status);
    fill(2, r3.status, c.message, 'in');
  } catch (e) { fill(at, '', "didn't work: " + e.message, 'bad'); }
  busy = false; $('go').textContent = 'Send another';
};

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('code').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('code')); $('copy').textContent = 'Press copy'; }
  setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
};
