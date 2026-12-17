export async function onRequestGet(context) {
  const { params, env } = context;
  const slug = params.slug;

  const row = await env.DB.prepare(
    "SELECT title, video_url FROM links WHERE slug = ?"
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

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const safeTitle = escapeHtml(row.title);

  const buttonsHtml = urlList
    .map(
      (_, idx) => `
      <a href="/go/${encodeURIComponent(slug)}/${idx}" class="btn" rel="nofollow noopener noreferrer">
        ▶ Tonton Video ${idx + 1}
      </a>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="Pilih video di bawah untuk mulai menonton.">
  <title>${safeTitle}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #0d0f12;
      color: #f3f4f6;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      padding: 16px;
    }
    .card {
      background: #17191e;
      border: 1px solid #262a33;
      padding: 28px 24px;
      border-radius: 14px;
      max-width: 420px;
      width: 100%;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.45);
    }
    h1 { font-size: 20px; margin: 0 0 8px; }
    p { font-size: 13px; color: #9ca3af; margin: 0 0 22px; }
    .btn-list { display: flex; flex-direction: column; gap: 10px; }
    .btn {
      display: block;
      background: #0ea5ff;
      color: #fff;
      text-decoration: none;
      padding: 13px 18px;
      border-radius: 9px;
      font-weight: 600;
      font-size: 14px;
      transition: background 0.2s;
    }
    .btn:hover { background: #0284c7; }
    .note { font-size: 11px; color: #6b7280; margin-top: 18px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${safeTitle}</h1>
    <p>Klik salah satu tombol di bawah untuk menuju halaman pemutar video.</p>
    <div class="btn-list">
      ${buttonsHtml}
    </div>
    <div class="note">Halaman tujuan mungkin menampilkan iklan dari sponsor.</div>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=UTF-8" }
  });
}
