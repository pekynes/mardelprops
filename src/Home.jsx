import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { collection, query, where, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import { ZONAS } from "./lib/zonas";

export default function Home({ usuario, onPublicarClick, onCerrarSesion }) {
  const [recientes, setRecientes] = useState([]);
  const navigate = useNavigate();
  const [zonaBusqueda, setZonaBusqueda] = useState("");
  const [modalidad, setModalidad] = useState("temporario");

  const buscar = () =>
    navigate(`/${modalidad}${zonaBusqueda ? `?zona=${encodeURIComponent(zonaBusqueda)}` : ""}`);

  useEffect(() => {
    const cargar = async () => {
      try {
        const q = query(
          collection(db, "propiedades"),
          where("estado", "==", "revisado"),
          orderBy("fecha_publicacion", "desc"),
          limit(6)
        );
        const snap = await getDocs(q);
        setRecientes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      }
    };
    cargar();
  }, []);

  return (
    <div className="min-h-screen bg-arena text-atlantico font-body">
      <header className="sticky top-0 z-50 bg-arena border-b border-linea">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 md:px-8 py-4">
          <Link to="/" className="font-display text-2xl">
            Mardel<span className="text-ladrillo">Props</span>
          </Link>
          <nav className="hidden md:flex gap-8 text-sm text-piedra">
            <Link to="/temporario" className="hover:text-atlantico">Temporario</Link>
            <Link to="/permanente" className="hover:text-atlantico">Permanente</Link>
            <a href="#como-funciona" className="hover:text-atlantico">Cómo funciona</a>
          </nav>
          <div className="flex items-center gap-3">
            {usuario && (
              <Link to="/mis-publicaciones" className="hidden sm:inline text-sm text-piedra hover:text-atlantico underline">
                Mis publicaciones
              </Link>
            )}
            {usuario && !usuario.isAnonymous && (
              <button
                onClick={onCerrarSesion}
                className="hidden sm:inline text-sm text-piedra hover:text-atlantico underline"
              >
                Cerrar sesión
              </button>
            )}
            <button
              onClick={onPublicarClick}
              className="bg-ladrillo text-espuma text-sm font-semibold px-5 py-2.5 rounded hover:bg-ladrillo-deep transition-colors"
            >
              Publicar mi propiedad
            </button>
          </div>
        </div>
      </header>

      <section className="relative bg-atlantico text-white pt-14 md:pt-20 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 md:px-8 pb-24">
          <h1 className="font-display italic font-medium text-4xl md:text-5xl leading-tight mb-5 max-w-xl">
            Alquilá en Mar del Plata, directo del dueño
          </h1>
          <p className="text-white/75 max-w-md mb-9 leading-relaxed">
            Sin comisión de inmobiliaria. Propiedades temporarias y permanentes,
            publicadas por sus propios dueños.
          </p>
          <div className="flex gap-8 flex-wrap text-sm text-white/70">
            <div>
              <strong className="block font-display text-2xl text-white font-medium">0%</strong>
              comisión para el inquilino
            </div>
            <div>
              <strong className="block font-display text-2xl text-white font-medium">100%</strong>
              contacto directo por WhatsApp
            </div>
            <div>
              <strong className="block font-display text-2xl text-white font-medium">2</strong>
              modalidades: temporario y permanente
            </div>
          </div>
        </div>
        <svg className="block w-full -mb-px" viewBox="0 0 1440 90" preserveAspectRatio="none">
          <path fill="#EFEAE0" d="M0,32 C240,80 480,0 720,24 C960,48 1200,88 1440,40 L1440,90 L0,90 Z" />
        </svg>
      </section>

      <div className="max-w-6xl mx-auto px-6 md:px-8">
        <div className="bg-white rounded-xl border border-linea p-5 -mt-14 md:-mt-16 relative z-10 grid sm:grid-cols-[1.3fr_1fr_auto] gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-piedra">Barrio o zona</label>
            <select
              value={zonaBusqueda}
              onChange={(e) => setZonaBusqueda(e.target.value)}
              className="border border-linea rounded px-3 py-2.5 text-sm bg-arena outline-none focus:border-atlantico"
            >
              <option value="">Todas las zonas</option>
              {ZONAS.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-piedra">Modalidad</label>
            <select
              value={modalidad}
              onChange={(e) => setModalidad(e.target.value)}
              className="border border-linea rounded px-3 py-2.5 text-sm bg-arena outline-none focus:border-atlantico"
            >
              <option value="temporario">Temporario</option>
              <option value="permanente">Permanente</option>
            </select>
          </div>
          <button
            type="button"
            onClick={buscar}
            className="bg-ladrillo text-espuma font-semibold text-sm px-6 py-2.5 rounded hover:bg-ladrillo-deep transition-colors flex items-center justify-center"
          >
            Buscar
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 my-12 md:my-16">
          <Link
            to="/temporario"
            className="group rounded-lg bg-white border border-linea p-8 flex flex-col justify-between min-h-[240px] hover:border-atlantico transition-colors"
          >
            <div>
              <h2 className="font-display text-2xl mb-3">Temporario</h2>
              <p className="text-piedra text-sm leading-relaxed">
                Departamentos y casas para tu estadía en Mar del Plata: un fin de
                semana, unas vacaciones o toda la temporada. Reservá directo con
                el dueño, sin intermediarios.
              </p>
            </div>
            <span className="text-ladrillo text-sm font-semibold mt-6 group-hover:underline">
              Ver propiedades de temporada
            </span>
          </Link>

          <Link
            to="/permanente"
            className="group rounded-lg bg-atlantico text-white p-8 flex flex-col justify-between min-h-[240px] hover:bg-atlantico-deep transition-colors"
          >
            <div>
              <h2 className="font-display text-2xl mb-3">Permanente</h2>
              <p className="text-white/75 text-sm leading-relaxed">
                Alquileres de largo plazo en toda la ciudad. Filtrá por
                ambientes, zona y condiciones del contrato.
              </p>
            </div>
            <span className="text-arena text-sm font-semibold mt-6 group-hover:underline">
              Ver alquileres permanentes
            </span>
          </Link>
        </div>

        {recientes.length > 0 && (
          <section className="py-8 md:py-12">
            <div className="flex items-end justify-between gap-4 flex-wrap mb-8">
              <div>
                <h2 className="font-display text-2xl md:text-3xl">Publicadas recientemente</h2>
                <p className="text-piedra text-sm mt-1.5">
                  Cargadas directamente por sus dueños, sin intermediarios.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recientes.map((p) => (
                <Link
                  key={p.id}
                  to={`/propiedad/${p.id}`}
                  className="group rounded-lg overflow-hidden border border-linea hover:border-atlantico transition-colors bg-white"
                >
                  <div className="aspect-[4/3] bg-piedra/10 relative overflow-hidden">
                    <span
                      className={`absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        p.tipo === "permanente"
                          ? "bg-ladrillo text-espuma"
                          : "bg-white/95 text-atlantico"
                      }`}
                    >
                      {p.tipo === "permanente" ? "Permanente" : "Temporario"}
                    </span>
                    {p.fotos?.[0] ? (
                      <img
                        src={p.fotos[0]}
                        alt={p.titulo}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-piedra/50 text-sm">
                        Sin foto
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-display text-xl font-semibold">
                      {p.moneda} {p.precio?.toLocaleString("es-AR")}
                      {p.tipo === "permanente" && (
                        <small className="font-body text-xs font-medium text-piedra"> / mes</small>
                      )}
                    </p>
                    <p className="text-sm text-piedra mt-1 truncate">{p.zona}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-lg bg-atlantico text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl mb-2">¿Sos dueño? Publicá gratis</h2>
            <p className="text-white/75 text-sm max-w-lg leading-relaxed">
              Sin comisión, sin crear cuenta y en 2 minutos. Los interesados te escriben directo a tu WhatsApp.
            </p>
          </div>
          <button
            onClick={onPublicarClick}
            className="bg-ladrillo text-espuma font-semibold text-sm px-6 py-3 rounded hover:bg-ladrillo-deep transition-colors shrink-0"
          >
            Publicar mi propiedad
          </button>
        </section>

        <section id="como-funciona" className="py-12 md:py-16 scroll-mt-20">
          <h2 className="font-display text-2xl md:text-3xl mb-8">Cómo funciona</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              ["Paso 1", "Buscá o publicá", "Filtrá por barrio y modalidad, o publicá tu propiedad en minutos si sos dueño."],
              ["Paso 2", "Contactá directo", "Escribí por WhatsApp al dueño o a la inmobiliaria, sin formularios de por medio."],
              ["Paso 3", "Cerrá el trato", "Coordinen visita y condiciones entre ustedes, sin comisión para el inquilino."],
            ].map(([n, titulo, texto]) => (
              <div key={n} className="pt-6 border-t-2 border-linea">
                <p className="font-display italic text-ladrillo text-sm mb-2.5">{n}</p>
                <h3 className="text-base font-semibold mb-2">{titulo}</h3>
                <p className="text-sm text-piedra leading-relaxed">{texto}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="bg-white border-y border-linea">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-14 grid md:grid-cols-3 gap-8">
          {[
            ["Revisión antes de publicar", "Cada publicación pasa por una revisión antes de salir online."],
            ["Publicado por el dueño", "Contacto directo por WhatsApp con quien publica, sin pasos intermedios."],
            ["Pensado para Mar del Plata", "Barrios, temporada y zona universitaria, todo en un mismo lugar."],
          ].map(([titulo, texto]) => (
            <div key={titulo}>
              <h4 className="font-display text-lg mb-2">{titulo}</h4>
              <p className="text-sm text-piedra leading-relaxed">{texto}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 md:px-8 py-10 flex justify-between flex-wrap gap-4 text-sm text-piedra">
        <div>MardelProps — Mar del Plata, Argentina</div>
        <div>mardelprops.com.ar</div>
      </footer>
    </div>
  );
}
