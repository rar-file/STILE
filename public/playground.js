// The playground. Every answer it shows comes back from this server.
const $ = id => document.getElementById(id);
const short = s => String(s || '').replace(/(token=)([^&\s"]{10})[^&\s"]*/g, '$1$2…');
const tiers = [...document.querySelectorAll('.tier-card')];
let now = null;

function pick(tier) { tiers.forEach(t => t.setAttribute('aria-checked', String(t.dataset.tier === tier))); }
const picked = () => tiers.find(t => t.getAttribute('aria-checked') === 'true').dataset.tier;

async function issue(tier) {
  const r = await fetch('/api/peek?tier=' + tier), j = await r.json();
  if (!r.ok) throw new Error(j.error || r.status);
  const token = new URL(j.verify_url, location).searchParams.get('token');
  now = { token, word: j.challenge_word, trap: (j.what_ais_see.match(/\/__stile-decoy\?token=[^"&\s<]+/) || [])[0] };
  pick(tier);
  $('lab-c-tier').textContent = j.tier;
  $('lab-c-word').textContent = j.challenge_word;
  $('lab-c-exp').textContent = new Date(j.expires_at * 1000).toLocaleTimeString();
  $('lab-c-token').textContent = token;
  $('lab-peek').textContent = j.what_ais_see;
  $('lab-v-token').value = token;
  $('lab-v-word').value = j.challenge_word;
  $('lab-issue-status').textContent = 'The word is ' + j.challenge_word;
  return now;
}

function log(name, status, url, body) {
  const li = document.createElement('li'), add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; li.append(e); };
  const ok = status >= 200 && status < 300;
  if (ok) li.className = 'in';
  add('i', status || '–');
  add('b', name + (ok ? ': got in' : status ? ': turned away' : ": didn't work"));
  add('code', 'GET ' + short(url));
  add('code', JSON.stringify(body));
  const none = $('lab-log').querySelector('.none'); if (none) none.remove();
  $('lab-log').prepend(li); $('lab-log').scrollTop = 0;
}
function clearLog() { $('lab-log').innerHTML = '<li class="none">Nothing sent yet.</li>'; }

async function get(name, url) {
  try { const r = await fetch(url, { credentials: 'omit' }); log(name, r.status, url, await r.json().catch(() => ({}))); }
  catch (e) { log(name, 0, url, { error: e.message }); }
}
const send = (name, parts) => get(name, '/__stile-verify?' + new URLSearchParams(Object.entries(parts).filter(([, v]) => v)));
const agent = () => $('lab-v-agent').value.trim() || 'claude-haiku-4-5';
const forge = t => t.slice(0, -1) + (t.endsWith('A') ? 'Q' : 'A');

// Each test: how strict the challenge is, then what gets sent back.
const tests = {
  link:   ['easy',   c => send('Just the link', { token: c.token })],
  word:   ['medium', c => send('Link and word', { token: c.token, word: c.word })],
  all:    ['strong', c => send('Everything', { token: c.token, word: c.word, agent: agent() })],
  wrong:  ['medium', c => send('Wrong word', { token: c.token, word: 'not-the-word' })],
  noname: ['strong', c => send('No name', { token: c.token, word: c.word })],
  forged: ['easy',   c => send('Fake signature', { token: forge(c.token) })],
  twice:  ['easy',   async c => { await send('First time', { token: c.token }); await send('Same link again', { token: c.token }); }],
  trap:   ['easy',   c => { if (!c.trap) throw new Error('this page has no trap link'); return get('Trap link', c.trap); }],
};

let busy = false;
async function run(job) {
  if (busy) return;
  busy = true;
  try { await job(); } catch (e) { $('lab-issue-status').textContent = "Didn't work: " + e.message; }
  busy = false;
}
tiers.forEach(t => { t.onclick = () => run(() => issue(t.dataset.tier)); });
$('lab-issue').onclick = () => run(() => issue(picked()));
$('lab-verify').onclick = () => run(() => send('Your own', { token: $('lab-v-token').value.trim(), word: $('lab-v-word').value.trim(), agent: $('lab-v-agent').value.trim() }));
document.querySelectorAll('[data-test]').forEach(b => { b.onclick = () => run(async () => { const [tier, go] = tests[b.dataset.test]; await go(await issue(tier)); }); });
$('lab-clear-log').onclick = clearLog;

const PROVIDER_MODELS = {
  mock: [
    { value: '', label: 'No model' },
  ],
  anthropic: [
    { value: 'claude-haiku-4-5-20251001', label: 'claude-haiku-4-5' },
    { value: 'claude-sonnet-4-6', label: 'claude-sonnet-4-6' },
    { value: 'claude-opus-4-7', label: 'claude-opus-4-7' },
  ],
  openai: [
    { value: 'gpt-4o-mini', label: 'gpt-4o-mini' },
    { value: 'gpt-4o', label: 'gpt-4o' },
    { value: 'gpt-4.1-mini', label: 'gpt-4.1-mini' },
    { value: 'gpt-4.1', label: 'gpt-4.1' },
  ],
  openrouter: [
    { value: 'meta-llama/llama-3.1-8b-instruct', label: 'llama-3.1-8b-instruct' },
    { value: 'meta-llama/llama-3.3-70b-instruct', label: 'llama-3.3-70b-instruct' },
    { value: 'mistralai/mistral-7b-instruct', label: 'mistral-7b-instruct' },
    { value: 'google/gemini-2.0-flash-001', label: 'gemini-2.0-flash' },
  ],
  cerebras: [
    { value: 'llama3.1-8b', label: 'llama3.1-8b' },
    { value: 'llama-3.3-70b', label: 'llama-3.3-70b' },
    { value: 'llama-4-scout-17b-16e-instruct', label: 'llama-4-scout-17b' },
    { value: 'qwen-3-32b', label: 'qwen-3-32b' },
  ],
  groq: [
    { value: 'llama-3.1-8b-instant', label: 'llama-3.1-8b-instant' },
    { value: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile' },
    { value: 'mixtral-8x7b-32768', label: 'mixtral-8x7b' },
    { value: 'gemma2-9b-it', label: 'gemma2-9b' },
    { value: 'qwen-2.5-32b', label: 'qwen-2.5-32b' },
  ],
  nvidia: [
    { value: 'meta/llama-3.1-8b-instruct', label: 'llama-3.1-8b-instruct' },
    { value: 'meta/llama-3.3-70b-instruct', label: 'llama-3.3-70b-instruct' },
    { value: 'nvidia/llama-3.1-nemotron-70b-instruct', label: 'nemotron-70b' },
    { value: 'mistralai/mistral-7b-instruct-v0.3', label: 'mistral-7b-v0.3' },
    { value: 'microsoft/phi-3-mini-4k-instruct', label: 'phi-3-mini-4k' },
  ],
};
function showModels() {
  const none = $('pl-provider').value === 'mock';
  $('pl-model').replaceChildren(...PROVIDER_MODELS[$('pl-provider').value].map(m => new Option(m.label, m.value)));
  $('pl-model').disabled = $('pl-key').disabled = none;
  $('pl-key').placeholder = none ? 'Not needed' : '';
}
$('pl-provider').onchange = showModels;

showModels(); clearLog(); run(() => issue('easy'));
