import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import ShareButton from "./ShareButton";
import { registrarVista, registrarClicWhatsApp } from "./lib/stats";
import { normalizarWhatsApp } from "./lib/whatsapp";
import { GARANTIAS } from "./lib/filtros";

export default function Ficha() {
  const { id } = useParams();
  const [propiedad, setPropiedad] = useState(null);
  const [fotoActiva, setFotoActiva] = useState(0);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      const snap = await getDoc(doc(db, "propiedades", id));
      if (snap.exists()) {
        const data = snap.data();
        setPropiedad({ id: snap.id, ...data });
        document.title = `${data.titulo} · MardelProps`;
        if (data.estado === "revisado") registrarVista(id);
      }
      setCargando(false);
    };
    cargar();
  }, [id]);

  if (cargando) {
    return (
      <div className="min-h-screen bg-arena flex items-center justify-center text-piedra">
        Cargando...
      </div>
    );
  }

  if (!propiedad) {
    return (
      <div className="min-h-screen bg-arena flex flex-col items-center justify-center gap-4 text-atlantico">
        <p>No encontramos esta propiedad.</p>
        <Link to="/" className="underline">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const fotos = propiedad.fotos || [];
  const whatsappLink = `https://wa.me/${normalizarWhatsApp(
    propiedad.contacto_whatsapp
  )}?text=${encodeURIComponent(
    `Hola! Te escribo por la publicación "${propiedad.titulo}" en MardelProps.`
  )}`;

  return (
    <div className="min-h-screen bg-arena font-body text-atlantico">
      <header className="sticky top-0 z-50 bg-arena border-b border-linea">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-4">
          <Link to="/" className="font-display text-2xl">
            Mardel<span className="text-ladrillo">Props</span>
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 md:px-8 py-8 md:py-10">
        <Link
          to={propiedad.tipo === "permanente" ? "/permanente" : "/temporario"}
          className="inline-flex items-center gap-1.5 text-sm text-piedra hover:text-atlantico mb-5"
        >
          ← Volver a la búsqueda
        </Link>

        <div className="grid md:grid-cols-[1.6fr_1fr] gap-2.5 md:h-[420px] rounded-lg overflow-hidden mb-4">
          <div className="aspect-video md:aspect-auto bg-piedra/10">
            {fotos[fotoActiva] ? (
              <img
                src={fotos[fotoActiva]}
                alt={propiedad.titulo}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-piedra/50">
                Sin foto
              </div>
            )}
          </div>
          {fotos.length > 1 && (
            <div className="hidden md:grid grid-rows-2 gap-2.5">
              {[fotos[1], fotos[2]].map((url, i) =>
                url ? (
                  <button
                    key={i}
                    onClick={() => setFotoActiva(i + 1)}
                    className="bg-piedra/10 overflow-hidden"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ) : (
                  <div key={i} className="bg-piedra/10" />
                )
              )}
            </div>
          )}
        </div>

        {fotos.length > 1 && (
          <div className="flex gap-2 mb-8 overflow-x-auto">
            {fotos.map((url, i) => (
              <button
                key={i}
                onClick={() => setFotoActiva(i)}
                className={`w-16 h-16 shrink-0 rounded overflow-hidden border-2 ${
                  fotoActiva === i ? "border-ladrillo" : "border-transparent"
                }`}
              >
                <img src={url} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-[1.7fr_1fr] gap-10 md:gap-12 items-start">
          <div>
            <h1 className="font-display text-3xl mb-1.5">{propiedad.titulo}</h1>
            <p className="text-piedra text-sm mb-6">
              {propiedad.zona}
              {propiedad.direccion && ` · ${propiedad.direccion}`} ·{" "}
              {propiedad.tipo === "permanente" ? "Permanente" : "Temporario"}
            </p>

            <div className="flex gap-6 flex-wrap py-5 border-y border-linea mb-6">
              {propiedad.tipo === "temporario" && propiedad.temporario && (
                <>
                  {propiedad.temporario.disponibilidad_flexible ? (
                    <div className="text-sm">
                      <strong className="block font-display text-lg">Flexible</strong>
                      disponibilidad
                    </div>
                  ) : (
                    <>
                      {propiedad.temporario.fecha_desde && (
                        <div className="text-sm">
                          <strong className="block font-display text-lg">
                            {propiedad.temporario.fecha_desde}
                          </strong>
                          desde
                        </div>
                      )}
                      {propiedad.temporario.fecha_hasta && (
                        <div className="text-sm">
                          <strong className="block font-display text-lg">
                            {propiedad.temporario.fecha_hasta}
                          </strong>
                          hasta
                        </div>
                      )}
                    </>
                  )}
                  {propiedad.temporario.capacidad_personas && (
                    <div className="text-sm">
                      <strong className="block font-display text-lg">
                        {propiedad.temporario.capacidad_personas}
                      </strong>
                      huéspedes
                    </div>
                  )}
                </>
              )}
              {propiedad.tipo === "permanente" && propiedad.permanente && (
                <>
                  {propiedad.permanente.ambientes && (
                    <div className="text-sm">
                      <strong className="block font-display text-lg">
                        {propiedad.permanente.ambientes}
                      </strong>
                      ambientes
                    </div>
                  )}
                  {propiedad.permanente.acepta_mascotas && (
                    <div className="text-sm">
                      <strong className="block font-display text-lg">Sí</strong>
                      acepta mascotas
                    </div>
                  )}
                  {propiedad.permanente.requiere_garantia && (
                    <div className="text-sm">
                      <strong className="block font-display text-lg">Sí</strong>
                      requiere garantía
                    </div>
                  )}
                </>
              )}
              {propiedad.tipo === "permanente" && propiedad.permanente?.expensas > 0 && (
                <div className="text-sm">
                  <strong className="block font-display text-lg">
                    $ {propiedad.permanente.expensas.toLocaleString("es-AR")}
                  </strong>
                  expensas
                </div>
              )}
              {propiedad.tipo === "permanente" && propiedad.permanente?.requiere_garantia && GARANTIAS[propiedad.permanente.garantia_tipo] && (
                <div className="text-sm">
                  <strong className="block font-display text-lg">
                    {GARANTIAS[propiedad.permanente.garantia_tipo]}
                  </strong>
                  tipo de garantía
                </div>
              )}
              {propiedad.tipo === "temporario" && propiedad.temporario?.acepta_mascotas && (
                <div className="text-sm">
                  <strong className="block font-display text-lg">Sí</strong>
                  acepta mascotas
                </div>
              )}
              {(propiedad.temporario ?? propiedad.permanente)?.cochera && (
                <div className="text-sm">
                  <strong className="block font-display text-lg">Sí</strong>
                  cochera
                </div>
              )}
            </div>

            <h3 className="text-base font-semibold mb-2.5">Descripción</h3>
            <p className="text-piedra leading-relaxed whitespace-pre-line">
              {propiedad.descripcion}
            </p>
          </div>

          <aside className="bg-white border border-linea rounded-lg p-6 md:sticky md:top-24">
            {propiedad.estado === "revisado" && (
              <span className="inline-block text-xs font-bold text-atlantico bg-atlantico/8 px-2.5 py-1 rounded-full mb-4">
                ✅ Publicación revisada
              </span>
            )}
            <p className="font-display text-3xl font-semibold mb-1">
              {propiedad.moneda} {propiedad.precio?.toLocaleString("es-AR")}
              {propiedad.tipo === "permanente" && (
                <small className="font-body text-sm font-medium text-piedra"> / mes</small>
              )}
            </p>
            <p className="text-sm text-piedra mb-4">
              Publicado por {propiedad.contacto_nombre || "el dueño"}
            </p>
            <a
              href={whatsappLink}
              onClick={() => propiedad.estado === "revisado" && registrarClicWhatsApp(propiedad.id)}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#2E8B57] text-white font-semibold text-sm px-6 py-3 rounded hover:bg-[#256E45] transition-colors mb-2.5"
            >
              Escribir por WhatsApp
            </a>
            <ShareButton id={propiedad.id} titulo={propiedad.titulo} zona={propiedad.zona} />
            <p className="text-xs text-piedra text-center mt-3 leading-relaxed">
              Coordiná la visita y las condiciones directo con el dueño.
              MardelProps no interviene en la reserva.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
