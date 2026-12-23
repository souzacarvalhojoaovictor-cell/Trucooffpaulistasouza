// Pedido 170: acesso ao Realtime Database com credencial de serviço (sem dependências).
// A credencial vem do ambiente (FIREBASE_SERVICE_ACCOUNT = JSON da chave); nunca fica no repositório.
import { createSign } from 'node:crypto';

const b64url = (b) => Buffer.from(b).toString('base64url');

/** Token OAuth de curta duração a partir da chave de serviço (JWT RS256). */
export async function accessToken(saJson, extraScopes = '') {
  const sa = JSON.parse(saJson);
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: `https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email${extraScopes ? ` ${extraScopes}` : ''}`,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }));
  const sig = createSign('RSA-SHA256').update(`${head}.${claim}`).sign(sa.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${sig}` }),
  });
  if (!r.ok) throw new Error(`token: ${r.status} ${await r.text()}`);
  return (await r.json()).access_token;
}

/** Cliente REST mínimo. `base` = URL do banco (https://xxx.firebaseio.com ou um emulador/cópia: http://127.0.0.1:9000/?ns=copia).
 *  token = null para cópia local. */
export function client(base, token) {
  const url = (p) => {
    const u = new URL(base);
    u.pathname = `${u.pathname.replace(/\/$/, '')}/${p.replace(/^\//, '')}.json`.replace(/\/\.json$/, '/.json');
    if (token) u.searchParams.set('access_token', token);
    return u.toString();
  };
  const call = async (method, p, body) => {
    const r = await fetch(url(p), { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    if (!r.ok) throw new Error(`${method} /${p}: ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.json();
  };
  return {
    get: (p = '') => call('GET', p),
    put: (p, v) => call('PUT', p, v),
    patch: (p, v) => call('PATCH', p, v),
    del: (p) => call('DELETE', p),
  };
}
