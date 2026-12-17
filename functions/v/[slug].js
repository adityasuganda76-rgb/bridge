export async function onRequestGet(context) {
  const { params, env, request } = context;
  const slug = params.slug;

  const row = await env.DB.prepare(
    "SELECT title, video_url FROM links WHERE slug = ?"
  )
    .bind(slug)
    .first();

  if (!row) {
    return new Response("Link video tidak ditemukan.", { status: 404 });
  }

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const safeTitle = escapeHtml(row.title);
  const url = new URL(request.url);
  // Arahkan tombol ke halaman watch.html dengan parameter ?v=
  const watchUrl = `${url.origin}/watch.html?v=${encodeURIComponent(row.video_url)}`;

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="Klik tombol untuk membuka halaman pemutar video.">
  <title>${safeTitle}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      padding: 16px;
    }
    .card {
      background: #1e293b;
      padding: 28px;
      border-radius: 16px;
      max-width: 400px;
      width: 100%;
      text-align: center;
      box-shadow: 0 10px 25px rgba(0,0,0,0.4);
    }
    h1 { font-size: 20px; margin-bottom: 10px; line-height: 1.4; }
    p { font-size: 14px; color: #94a3b8; margin-bottom: 24px; line-height: 1.5; }
    .btn {
      display: inline-block;
      background: #2563eb;
      color: #fff;
      text-decoration: none;
      padding: 13px 26px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 15px;
    }
    .btn:hover { background: #1d4ed8; }
    .note { font-size: 11px; color: #64748b; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${safeTitle}</h1>
    <p>Klik tombol di bawah untuk menuju ke halaman pemutar video. Halaman berikutnya mungkin menampilkan iklan sponsor.</p>
    <a href="${escapeHtml(watchUrl)}" class="btn" rel="noopener noreferrer">Buka Video</a>
    <div class="note">Pastikan koneksi internet stabil sebelum memutar.</div>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=UTF-8" }
  });
}
