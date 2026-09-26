// /p/:id  →  HTML con etiquetas Open Graph (para que Facebook/WhatsApp muestren foto y precio)
// y redirección inmediata a la ficha real (/propiedad/:id).
// Requiere la variable de entorno FIREBASE_PROJECT_ID = mardelprops
const SITE = "https://mardelprops.com.ar";
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default async (req) => {
  const u = new URL(req.url);
  // Llega por dos caminos posibles: como /p/<id> (ruta propia de la función)
  // o como /.netlify/functions/og?id=<id> (si algo la invoca por _redirects).
  const id = u.searchParams.get("id") || u.pathname.split("/").filter(Boolean).pop() || "";
  let titulo = "MardelProps · Alquileres directos en Mar del Plata";
  let desc = "Alquileres temporarios y anuales directo con el dueño, sin comisión.";
  let img = "";

  if (/^[A-Za-z0-9]{10,40}$/.test(id)) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${process.env.FIREBASE_PROJECT_ID}/databases/(default)/documents/propiedades/${id}`;
      const r = await fetch(url);
      if (r.ok) {
        const f = (await r.json()).fields || {};
        if (f.estado?.stringValue === "revisado") {
          const t = f.titulo?.stringValue;
          const zona = f.zona?.stringValue;
          const moneda = f.moneda?.stringValue || "";
          const precioRaw = f.precio?.integerValue ?? f.precio?.doubleValue;
          const precio = precioRaw != null ? Number(precioRaw).toLocaleString("es-AR") : "";
          const mes = f.tipo?.stringValue === "permanente" ? " / mes" : "";
          if (t) titulo = t;
          desc = `${moneda} ${precio}${mes} · ${zona || "Mar del Plata"}. Directo con el dueño, sin comisión.`.trim();
          img = f.fotos?.arrayValue?.values?.[0]?.stringValue || "";
        }
      }
    } catch {
      /* si falla, se sirven las etiquetas genéricas */
    }
  }

  const destino = `${SITE}/propiedad/${encodeURIComponent(id)}`;
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>${esc(titulo)}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="MardelProps">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/p/${esc(id)}">
${img ? `<meta property="og:image" content="${esc(img)}">\n<meta name="twitter:card" content="summary_large_image">` : ""}
<meta http-equiv="refresh" content="0;url=${esc(destino)}">
</head><body><a href="${esc(destino)}">Ver publicación</a></body></html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
  });
};
