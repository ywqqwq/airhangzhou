const siteOrigin = 'https://water.aircans.top';

export default {
  async fetch(request, env) {
    const headers = {
      'Access-Control-Allow-Origin': siteOrigin,
      'Cache-Control': 'no-store'
    };
    const reply = (status, data) => Response.json(data, {status, headers});
    if (new URL(request.url).pathname !== '/verify') return reply(404, {});
    if (request.method !== 'POST') return reply(405, {});
    // Frontend sends the fragment's t value as a plain-text POST body.
    const token = await request.text();
    if (!/^[A-Za-z0-9_-]{32}$/.test(token)) return reply(400, {});
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
    const hash = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
    const spots = JSON.parse(env.STATION_CODES);
    if (!Object.hasOwn(spots, hash)) return reply(404, {});
    return reply(200, {spot: String(spots[hash])});
  }
};
