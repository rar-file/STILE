'use strict';

const crypto = require('crypto');
const createHandler = require('../lib/handler');
const config = require('../lib/config');

// The public demo (this is what Vercel runs). STILE refuses to start in
// production without STILE_SECRET and STILE_IP_SALT, which is right for a real
// site but took the demo down whenever either one was missing. Fill in only
// what's missing:
//   - no secret: a random one, so sessions end when the instance does
//   - no salt:   derived from the secret, so it's private to this deployment
// Anything set but unsafe (a short secret, a known password) still stops it.
const env = { ...process.env };
if (!env.STILE_SECRET) env.STILE_SECRET = crypto.randomBytes(32).toString('hex');
if (!env.STILE_IP_SALT) {
  env.STILE_IP_SALT = crypto.createHmac('sha256', env.STILE_SECRET).update('stile-demo-ip-salt').digest('hex');
}

const handler = createHandler({ config: config.load({ env }) });
module.exports = (req, res) => handler(req, res);
