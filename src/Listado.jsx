import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import { ZONAS as ZONAS_MDP } from "./lib/zonas";
import FiltrosAR from "./FiltrosAR";
import { FILTROS_INICIALES, aplicarFiltrosAR } from "./lib/filtros";

const ZONAS = ["Todas las zonas", ...ZONAS_MDP];

export default function Listado({ tipo }) {
  const [propiedades, setPropiedades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [params] = useSearchParams();
  const zonaInicial = params.get("zona");
  const [zonaFiltro, setZonaFiltro] = useState(
    ZONAS_MDP.includes(zonaInicial) ? zonaInicial : "Todas las zonas"
  );
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);

  const esTemporario = tipo === "temporario";

  useEffect(() => {
    document.title = esTemporario
      ? "Alquiler temporario en Mar del Plata · MardelProps"
      : "Alquiler permanente en Mar del Plata · MardelProps";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        esTemporario
          ? "Departamentos y casas de alquiler temporario en Mar del Plata, directo con el dueño y sin comisión."
          : "Alquileres permanentes en Mar del Plata, directo con el dueño y sin comisión de inmobiliaria."
      );
    }
  }, [esTemporario]);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const q = query(
          collection(db, "propiedades"),
          where("tipo", "==", tipo),
          where("estado", "==", "revisado")
        );
        const snap = await getDocs(q);
        setPropiedades(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [tipo]);

  const porZona =
    zonaFiltro === "Todas las zonas"
      ? propiedades
      : propiedades.filter((p) => p.zona === zonaFiltro);
  const filtradas = aplicarFiltrosAR(porZona, filtros);

  return (
    <div className="min-h-screen bg-arena font-body text-atlantico">
      <header className="sticky top-0 z-50 bg-arena border-b border-linea">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 md:px-8 py-4">
          <Link to="/" className="font-display text-2xl">
            Mardel<span className="text-ladrillo">Props</span>
          </Link>
          <Link
            to="/publicar"
            className="bg-ladrillo text-espuma text-sm font-semibold px-5 py-2.5 rounded hover:bg-ladrillo-deep transition-colors"
          >
            Publicar mi propiedad
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 md:px-8 py-10 md:py-14">
        <h1 className="font-display text-3xl md:text-4xl mb-2">
          {esTemporario ? "Alquileres temporarios" : "Alquileres permanentes"}
        </h1>
        <p className="text-piedra mb-8">
          {esTemporario
            ? "Para tu próxima estadía en Mar del Plata, en cualquier época del año."
            : "Para vivir todo el año en Mar del Plata."}
        </p>

        <div className="mb-8 flex flex-wrap items-center gap-3">
          <select
            value={zonaFiltro}
            onChange={(e) => setZonaFiltro(e.target.value)}
            className="px-4 py-2.5 rounded border border-linea outline-none focus:border-atlantico bg-white text-sm"
          >
            {ZONAS.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
          <FiltrosAR value={filtros} onChange={setFiltros} tipo={tipo} />
        </div>

        {cargando && <p className="text-piedra">Cargando propiedades...</p>}

        {!cargando && filtradas.length === 0 && (
          <p className="text-piedra">
            Todavía no hay propiedades publicadas en esta zona. Volvé a mirar
            pronto.
          </p>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtradas.map((p) => (
            <Link
              key={p.id}
              to={`/propiedad/${p.id}`}
              className="group rounded-lg overflow-hidden border border-linea hover:border-atlantico transition-colors bg-white"
            >
              <div className="aspect-[4/3] bg-piedra/10 relative overflow-hidden">
                <span
                  className={`absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    esTemporario ? "bg-white/95 text-atlantico" : "bg-ladrillo text-espuma"
                  }`}
                >
                  {esTemporario ? "Temporario" : "Permanente"}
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
                  {!esTemporario && (
                    <small className="font-body text-xs font-medium text-piedra"> / mes</small>
                  )}
                </p>
                <p className="text-sm text-piedra mt-1 truncate">{p.zona}</p>
                <h3 className="font-display text-base mt-1 truncate">{p.titulo}</h3>
                <div className="flex gap-3 text-xs text-piedra border-t border-linea pt-2.5 mt-3">
                  {p.tipo === "temporario" && p.temporario?.capacidad_personas && (
                    <span>{p.temporario.capacidad_personas} huéspedes</span>
                  )}
                  {p.tipo === "permanente" && p.permanente?.ambientes && (
                    <span>{p.permanente.ambientes} amb.</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
