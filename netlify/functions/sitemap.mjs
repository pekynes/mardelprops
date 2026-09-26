// /sitemap.xml → lista las páginas fijas + una fila por cada propiedad aprobada.
// Se genera al momento (no hace falta reconstruir el sitio para que se actualice).
// Requiere la misma variable FIREBASE_PROJECT_ID que usa la función og.mjs.
const SITE = "https://mardelprops.com.ar";

async function idsPropiedadesAprobadas() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) return [];
  try {
    const url =
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
    const body = {
      structuredQuery: {
        from: [{ collectionId: "propiedades" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "estado" },
            op: "EQUAL",
            value: { stringValue: "revisado" },
          },
        },
        select: { fields: [{ fieldPath: "estado" }] }, // solo necesitamos el id de cada doc
        limit: 500,
      },
    };
    const r = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) return [];
    const filas = await r.json();
    return filas
      .filter((f) => f.document)
      .map((f) => f.document.name.split("/").pop());
  } catch {
    return [];
  }
}

export default async () => {
  const ids = await idsPropiedadesAprobadas();
  const hoy = new Date().toISOString().slice(0, 10);

  const fijas = [
    { loc: `${SITE}/`, prioridad: "1.0" },
    { loc: `${SITE}/temporario`, prioridad: "0.9" },
    { loc: `${SITE}/permanente`, prioridad: "0.9" },
  ];
  const propiedades = ids.map((id) => ({ loc: `${SITE}/propiedad/${id}`, prioridad: "0.7" }));

  const urls = [...fijas, ...propiedades]
    .map(
      ({ loc, prioridad }) =>
        `  <url><loc>${loc}</loc><lastmod>${hoy}</lastmod><priority>${prioridad}</priority></url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

  return new Response(xml, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};
