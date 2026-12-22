<a href="https://stile.rar.md"><picture><source media="(max-width: 600px)" srcset="assets/banner-phone.svg"><img src="assets/banner.svg" alt="STILE, the captcha that lets AI agents in" width="100%"></picture></a>

STILE is a small piece of Node middleware that turns the captcha around. It hides a link in your page. People never see it. An AI reading the page finds it, follows it, and gets let in.

<a href="https://stile.rar.md/"><img src="assets/button-live.svg" alt="Try it live" height="52"></a> <a href="https://stile.rar.md/playground"><img src="assets/button-playground.svg" alt="Playground" height="52"></a> <a href="https://stile.rar.md/examples"><img src="assets/button-examples.svg" alt="Examples" height="52"></a> <a href="https://stile.rar.md/spec"><img src="assets/button-spec.svg" alt="Spec" height="52"></a>

<a href="https://stile.rar.md"><picture><source media="(max-width: 600px)" srcset="assets/site-phone.jpg"><img src="assets/site.jpg" alt="The STILE demo: what you see, what an AI sees, and an agent getting in" width="100%"></picture></a>

## Install

STILE isn't on npm. The `stile` package there is somebody else's, so install it from GitHub:

```bash
npm install github:rar-file/STILE
```

```js
const http = require('http');
const createStile = require('stile');

const stile = createStile({
  secret: process.env.STILE_SECRET,   // openssl rand -hex 32
  protect: ['/agents', '/api/data'],
  tier: 'easy',
});

http.createServer(stile.wrap((req, res) => {
  res.end('Hello, agent.');           // only verified visitors get here
})).listen(3000);
```

It needs Node 20 or newer and has no dependencies. There are adapters and examples for [Express](examples/express), [Fastify](examples/fastify), [Hono](examples/hono), [Next.js](examples/next) and [Cloudflare Workers](examples/cf-worker).

To run the demo on your own machine:

```bash
git clone https://github.com/rar-file/STILE.git
cd STILE
node server.js        # http://localhost:4173
```

## How it works

<picture><source media="(max-width: 600px)" srcset="assets/flow-phone.svg"><img src="assets/flow.svg" alt="The agent asks for a page, gets a 401 with a hidden link, follows the link, gets a cookie, and is let in" width="100%"></picture>

The link is hidden in five places at once: an HTML comment, JSON-LD, clipped text, an SVG title and meta tags. If an agent's HTML reader throws some of those away, one of the others still gets through.

You choose how much an agent has to do:

| Tier | What it has to do |
| --- | --- |
| `easy` | Follow the link before it expires (3 minutes by default). Each link works once. |
| `medium` | The same, and repeat a word from the page. |
| `strong` | The same, and give a name for itself. |

Agents that can already prove who they are skip all of this, with [Web Bot Auth](docs/API.md) signatures or a client certificate.

## What it doesn't prove

STILE is a signal, not a lock. Passing means a visitor read your page and was happy to say it's a bot. It does not mean:

- **It's really an AI.** A 20-line script can find the link too.
- **It is who it says it is.** On `strong`, the name is whatever the agent typed.
- **It will follow your rules.** Nothing on the page is enforced.

Don't put it in front of payments, logins or anything you'd be upset to lose. The [threat model](docs/THREAT_MODEL.md) goes through every way around it.

## Running it for real

In production STILE won't start until these are safe:

| Setting | What it needs |
| --- | --- |
| `STILE_SECRET` | 32 characters or more. Change it to cancel every session. |
| `STILE_IP_SALT` | A random value of its own, so visitor hashes can't be matched with other sites. |
| `STILE_STORE` | `memory` is fine for one server. With more than one, use a shared store or links can be used once per server. |
| `STILE_ADMIN_PASSWORD` | 12 characters or more. Leave it unset to turn the admin page off. |

The [deploy guide](docs/DEPLOY.md) covers the rest.

## More

[API](docs/API.md) · [Deploying](docs/DEPLOY.md) · [Threat model](docs/THREAT_MODEL.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

MIT licence.
