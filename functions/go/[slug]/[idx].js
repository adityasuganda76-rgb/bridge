export async function onRequestGet(context) {
  const { params, env } = context;
  const slug = params.slug;
  const idx = parseInt(params.idx, 10);

  if (Number.isNaN(idx) || idx < 0) {
    return new Response("Link tidak valid.", { status: 400 });
  }

  const row = await env.DB.prepare(
    "SELECT video_url FROM links WHERE slug = ?"
  )
    .bind(slug)
    .first();

  if (!row) {
    return new Response("Link video tidak ditemukan.", { status: 404 });
  }

  let urlList = [];
  try {
    const parsed = JSON.parse(row.video_url);
    urlList = Array.isArray(parsed) ? parsed : [row.video_url];
  } catch {
    urlList = [row.video_url];
  }

  const target = urlList[idx];
  if (!target || (!target.startsWith("http://") && !target.startsWith("https://"))) {
    return new Response("Tujuan video tidak ditemukan.", { status: 404 });
  }

  return Response.redirect(target, 302);
}
