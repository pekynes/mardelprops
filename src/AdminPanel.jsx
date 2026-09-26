import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebase";

const ADMIN_EMAIL = "lautarodearteaga@hotmail.com";

export default function AdminPanel({ usuario }) {
  const [pendientes, setPendientes] = useState([]);
  const [cargando, setCargando] = useState(true);

  const esAdmin = usuario?.email === ADMIN_EMAIL;

  const cargarPendientes = async () => {
    setCargando(true);
    const q = query(
      collection(db, "propiedades"),
      where("estado", "==", "pendiente")
    );
    const snap = await getDocs(q);
    setPendientes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setCargando(false);
  };

  useEffect(() => {
    if (esAdmin) cargarPendientes();
  }, [esAdmin]);

  const aprobar = async (id) => {
    await updateDoc(doc(db, "propiedades", id), {
      estado: "revisado",
      revisado_nota: "Contacto verificado por WhatsApp",
    });
    setPendientes((prev) => prev.filter((p) => p.id !== id));
  };

  const rechazar = async (id) => {
    if (!confirm("¿Rechazar y borrar esta publicación?")) return;
    await deleteDoc(doc(db, "propiedades", id));
    setPendientes((prev) => prev.filter((p) => p.id !== id));
  };

  if (usuario === undefined) {
    return (
      <div className="min-h-screen bg-espuma flex items-center justify-center text-atlantico">
        Cargando sesión...
      </div>
    );
  }

  if (usuario === null) {
    return (
      <div className="min-h-screen bg-espuma flex flex-col items-center justify-center gap-4 text-atlantico">
        <p>Necesitás iniciar sesión para ver esta sección.</p>
        <Link to="/ingresar" className="underline">
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

  if (!esAdmin) {
    return (
      <div className="min-h-screen bg-espuma flex flex-col items-center justify-center gap-4 text-atlantico">
        <p>No tenés acceso a esta sección.</p>
        <Link to="/" className="underline">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-espuma font-body text-atlantico">
      <header className="flex items-center justify-between px-6 md:px-12 py-6 border-b border-piedra/15">
        <Link to="/" className="font-display text-2xl tracking-tight">
          MardelProps
        </Link>
        <span className="text-sm text-atlantico/60">Panel de administración</span>
      </header>

      <div className="px-6 md:px-12 py-10 md:py-14">
        <h1 className="font-display text-3xl mb-2">
          Publicaciones pendientes
        </h1>
        <p className="text-atlantico/70 mb-8">
          {pendientes.length} publicación(es) esperando revisión.
        </p>

        {cargando && <p className="text-atlantico/60">Cargando...</p>}

        {!cargando && pendientes.length === 0 && (
          <p className="text-atlantico/60">No hay nada pendiente por ahora.</p>
        )}

        <div className="flex flex-col gap-4">
          {pendientes.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row gap-4 border border-piedra/20 rounded-2xl p-4 bg-white"
            >
              <div className="w-full sm:w-40 aspect-[4/3] rounded-xl overflow-hidden bg-piedra/10 shrink-0">
                {p.fotos?.[0] ? (
                  <img
                    src={p.fotos[0]}
                    alt={p.titulo}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-piedra/50 text-xs">
                    Sin foto
                  </div>
                )}
              </div>

              <div className="flex-1">
                <p className="text-xs text-piedra uppercase tracking-wide">
                  {p.tipo} · {p.zona}
                </p>
                <h3 className="font-display text-xl mb-1">{p.titulo}</h3>
                <p className="text-sm text-atlantico/70 mb-2 line-clamp-2">
                  {p.descripcion}
                </p>
                <p className="text-sm">
                  <span className="font-medium">
                    {p.moneda} {p.precio?.toLocaleString("es-AR")}
                  </span>{" "}
                  · Contacto: {p.contacto_nombre} ({p.contacto_whatsapp})
                </p>
              </div>

              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  onClick={() => aprobar(p.id)}
                  className="flex-1 sm:flex-none bg-atlantico text-espuma text-sm font-medium px-4 py-2 rounded-lg hover:bg-atlantico/90"
                >
                  Aprobar
                </button>
                <button
                  onClick={() => rechazar(p.id)}
                  className="flex-1 sm:flex-none border border-ladrillo text-ladrillo text-sm font-medium px-4 py-2 rounded-lg hover:bg-ladrillo/10"
                >
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
