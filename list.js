// netlify/functions/list.js
// Lists available component names (without source) — key required

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };

  const { key } = event.queryStringParameters || {};
  const validKeys = (process.env.AHK_API_KEYS || '').split(',').map(k => k.trim()).filter(Boolean);

  if (!key || !validKeys.includes(key)) {
    return { statusCode: 403, headers, body: JSON.stringify({ error: 'Forbidden' }) };
  }

  let uiStore = {};
  try { uiStore = JSON.parse(process.env.AHK_UI_STORE || '{}'); } catch {}

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ components: Object.keys(uiStore) }),
  };
};
