export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { title, video_url, slug, pin } = body;

    // Cek PIN keamanan agar orang luar tidak bisa spam database
    const requiredPin = env.ADMIN_PIN || "123456";
    if (pin !== requiredPin) {
      return new Response(JSON.stringify({ error: "PIN salah!" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (!video_url || !video_url.startsWith("http")) {
      return new Response(JSON.stringify({ error: "URL video harus diawali http/https" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Buat slug otomatis jika dikosongkan
    const cleanSlug = (slug || Math.random().toString(36).substring(2, 8))
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const cleanTitle = (title || "Tonton Video Terbaru").trim();

    await env.DB.prepare(
      "INSERT INTO links (slug, title, video_url) VALUES (?, ?, ?)"
    )
      .bind(cleanSlug, cleanTitle, video_url.trim())
      .run();

    return new Response(
      JSON.stringify({ success: true, slug: cleanSlug }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    const msg = err.message && err.message.includes("UNIQUE")
      ? "Slug sudah dipakai, coba ganti yang lain."
      : "Gagal menyimpan link: " + err.message;
    return new Response(JSON.stringify({ error: msg }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
}
