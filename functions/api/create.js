export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { title, urls, slug, pin } = body;

    // Validasi PIN terhadap Environment Variable ADMIN_PIN di Cloudflare
    const requiredPin = env.ADMIN_PIN || "123456";
    if (!pin || pin !== requiredPin) {
      return new Response(
        JSON.stringify({ error: "PIN salah atau belum diisi!" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!Array.isArray(urls) || urls.length === 0) {
      return new Response(
        JSON.stringify({ error: "Daftar link tidak boleh kosong." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const cleanUrls = urls
      .map((u) => String(u).trim())
      .filter((u) => u.startsWith("http://") || u.startsWith("https://"));

    if (cleanUrls.length === 0) {
      return new Response(
        JSON.stringify({ error: "Tidak ada URL valid (harus diawali http/https)." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const cleanSlug = (slug || Math.random().toString(36).substring(2, 8))
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const cleanTitle = (title || `Koleksi ${cleanUrls.length} Video`).trim();

    await env.DB.prepare(
      "INSERT INTO links (slug, title, video_url) VALUES (?, ?, ?)"
    )
      .bind(cleanSlug, cleanTitle, JSON.stringify(cleanUrls))
      .run();

    return new Response(
      JSON.stringify({ success: true, slug: cleanSlug, count: cleanUrls.length }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    const msg =
      err.message && err.message.includes("UNIQUE")
        ? "Slug sudah dipakai, silakan coba lagi."
        : "Gagal menyimpan: " + err.message;

    return new Response(JSON.stringify({ error: msg }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
}
