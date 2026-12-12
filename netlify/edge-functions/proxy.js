export default async (req) => {
  const u = new URL(req.url);
  let target = null;
  if (u.pathname.startsWith('/api/')) target = 'https://api-drive.mypikpak.com' + u.pathname.slice(4) + u.search;
  else if (u.pathname.startsWith('/user/')) target = 'https://user.mypikpak.com' + u.pathname.slice(5) + u.search;
  else if (u.pathname.startsWith('/dl/')) {
    const rest = u.pathname.slice(4);
    const i = rest.indexOf('/');
    const host = rest.slice(0, i);
    if (!/^dl-[a-z0-9-]+\.mypikpak\.(com|net)$/.test(host)) return new Response('bad host', { status: 400 });
    target = 'https://' + host + rest.slice(i) + u.search;
  } else return new Response('pikpak proxy ok', { status: 200 });
  const h = new Headers(req.headers);
  h.delete('host');
  const init = { method: req.method, headers: h, redirect: 'follow' };
  if (req.method !== 'GET' && req.method !== 'HEAD') init.body = await req.arrayBuffer();
  const r = await fetch(target, init);
  const rh = new Headers(r.headers);
  rh.set('access-control-allow-origin', '*');
  rh.delete('content-encoding');
  rh.delete('content-length');
  return new Response(r.body, { status: r.status, headers: rh });
};

export const config = { path: '/*' };
