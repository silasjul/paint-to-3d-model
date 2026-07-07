export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get('url');
  if (!url) {
    return Response.json({ error: 'Missing url param' }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return Response.json({ error: 'Invalid url' }, { status: 400 });
  }
  const allowedHost =
    target.hostname === 'meshy.ai' || target.hostname.endsWith('.meshy.ai');
  if (target.protocol !== 'https:' || !allowedHost) {
    return Response.json({ error: 'Only Meshy asset URLs are allowed' }, { status: 400 });
  }

  const res = await fetch(target);
  if (!res.ok || !res.body) {
    return Response.json({ error: `Model fetch failed (${res.status})` }, { status: 502 });
  }
  return new Response(res.body, {
    headers: {
      'Content-Type': 'model/gltf-binary',
      'Cache-Control': 'private, max-age=3600',
    },
  });
}
