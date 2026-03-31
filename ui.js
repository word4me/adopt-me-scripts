// netlify/functions/ui.js
// ──────────────────────────────────────────────────────────────
// Secure AHK UI Hub Backend
// Validates API key, returns requested AHK UI source code
//
// Env vars needed in Netlify dashboard:
//   AHK_API_KEYS   → comma-separated valid keys
//                    e.g. "ahkui_abc123,ahkui_xyz456"
//   AHK_UI_STORE   → JSON string of name → AHK source
//                    e.g. {"NoTitleBar_Rounded":"Gui, +LastFound..."}
//
// Endpoint: GET /.netlify/functions/ui?name=X&key=Y
// ──────────────────────────────────────────────────────────────

exports.handler = async (event) => {
  // ── CORS headers (lock this down to your domain in production) ──
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  const { name, key } = event.queryStringParameters || {};

  // ── 1. Validate key ──
  if (!key) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: 'Missing API key' }),
    };
  }

  const validKeys = (process.env.AHK_API_KEYS || '').split(',').map(k => k.trim()).filter(Boolean);

  if (!validKeys.includes(key)) {
    // Generic error — don't hint whether key exists or not
    return {
      statusCode: 403,
      headers,
      body: JSON.stringify({ error: 'Forbidden' }),
    };
  }

  // ── 2. Validate component name ──
  if (!name) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Missing component name' }),
    };
  }

  // Sanitize name: only allow alphanumeric, underscores, hyphens
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(name)) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Invalid component name' }),
    };
  }

  // ── 3. Load UI store ──
  let uiStore;
  try {
    uiStore = JSON.parse(process.env.AHK_UI_STORE || '{}');
  } catch {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Server configuration error' }),
    };
  }

  const source = uiStore[name];

  if (!source) {
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Component not found' }),
    };
  }

  // ── 4. Return source ──
  return {
    statusCode: 200,
    headers: {
      ...headers,
      'Content-Type': 'text/plain; charset=utf-8',
      // Prevent caching — ensure always-fresh keys are checked
      'Cache-Control': 'no-store',
    },
    body: source,
  };
};
