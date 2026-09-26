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
import { ref, listAll, deleteObject } from "firebase/storage";
import { db, storage } from "./firebase";

const ADMIN_EMAIL = "lautarodearteaga@hotmail.com";

// Borra el documento de Firestore y, si puede, las fotos en Storage.
// Si el borrado de fotos falla (por ejemplo por permisos), igual borra el aviso.
async function borrarPropiedad(id) {
  try {
    const carpeta = ref(storage, `propiedades/${id}`);
    const { items } = await listAll(carpeta);
    await Promise.all(items.map((item) => deleteObject(item)));
  } catch (err) {
    console.error("No se pudieron borrar todas las fotos:", err);
  }
  await deleteDoc(doc(db, "propiedades", id));
}

export default function AdminPanel({ usuario }) {
  const [pendientes, setPendientes] = useState([]);
  const [publicadas, setPublicadas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [borrandoId, setBorrandoId] = useState(null);

  const esAdmin = usuario?.email === ADMIN_EMAIL;

  const cargarTodo = async () => {
    setCargando(true);
    const [snapPendientes, snapPublicadas] = await Promise.all([
      getDocs(query(collection(db, "propiedades"), where("estado", "==", "pendiente"))),
      getDocs(query(collection(db, "propiedades"), where("estado", "==", "revisado"))),
    ]);
    setPendientes(snapPendientes.docs.map((d) => ({ id: d.id, ...d.data() })));
    setPublicadas(snapPublicadas.docs.map((d) => ({ id: d.id, ...d.data() })));
    setCargando(false);
  };

  useEffect(() => {
    if (esAdmin) cargarTodo();
  }, [esAdmin]);

  const aprobar = async (id) => {
    await updateDoc(doc(db, "propiedades", id), {
      estado: "revisado",
      revisado_nota: "Contacto verificado por WhatsApp",
    });
    setPendientes((prev) => {
      const item = prev.find((p) => p.id === id);
      if (item) setPublicadas((pub) => [{ ...item, estado: "revisado" }, ...pub]);
      return prev.filter((p) => p.id !== id);
    });
  };

  const rechazar = async (id) => {
    if (!confirm("¿Rechazar y borrar esta publicación? También se borran sus fotos.")) return;
    setBorrandoId(id);
    try {
      await borrarPropiedad(id);
      setPendientes((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setBorrandoId(null);
    }
  };

  const eliminarPublicada = async (id) => {
    if (!confirm("¿Eliminar esta publicación del sitio? También se borran sus fotos. No se puede deshacer.")) return;
    setBorrandoId(id);
    try {
      await borrarPropiedad(id);
      setPublicadas((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      alert("No se pudo eliminar. Probá de nuevo.");
    } finally {
      setBorrandoId(null);
    }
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
        <h1 className="font-display text-3xl mb-2">Publicaciones pendientes</h1>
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
                  <img src={p.fotos[0]} alt={p.titulo} className="w-full h-full object-cover" />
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
                <p className="text-sm text-atlantico/70 mb-2 line-clamp-2">{p.descripcion}</p>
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
                  disabled={borrandoId === p.id}
                  className="flex-1 sm:flex-none border border-ladrillo text-ladrillo text-sm font-medium px-4 py-2 rounded-lg hover:bg-ladrillo/10 disabled:opacity-50"
                >
                  {borrandoId === p.id ? "Borrando..." : "Rechazar"}
                </button>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-display text-2xl mt-14 mb-2">Publicaciones activas</h2>
        <p className="text-atlantico/70 mb-8">
          {publicadas.length} publicación(es) visible(s) en el sitio.
        </p>

        {!cargando && publicadas.length === 0 && (
          <p className="text-atlantico/60">Todavía no hay publicaciones activas.</p>
        )}

        <div className="flex flex-col gap-4">
          {publicadas.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row gap-4 border border-piedra/20 rounded-2xl p-4 bg-white"
            >
              <div className="w-full sm:w-40 aspect-[4/3] rounded-xl overflow-hidden bg-piedra/10 shrink-0">
                {p.fotos?.[0] ? (
                  <img src={p.fotos[0]} alt={p.titulo} className="w-full h-full object-cover" />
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
                <p className="text-sm">
                  <span className="font-medium">
                    {p.moneda} {p.precio?.toLocaleString("es-AR")}
                  </span>{" "}
                  · Contacto: {p.contacto_nombre} ({p.contacto_whatsapp})
                </p>
                <p className="text-xs text-piedra mt-1">
                  {p.vistas ?? 0} vistas · {p.clics_whatsapp ?? 0} clics a WhatsApp
                </p>
                <Link
                  to={`/propiedad/${p.id}`}
                  className="text-xs text-ladrillo underline mt-1 inline-block"
                >
                  Ver publicación
                </Link>
              </div>

              <div className="flex sm:flex-col gap-2 shrink-0">
                <button
                  onClick={() => eliminarPublicada(p.id)}
                  disabled={borrandoId === p.id}
                  className="flex-1 sm:flex-none border border-ladrillo text-ladrillo text-sm font-medium px-4 py-2 rounded-lg hover:bg-ladrillo hover:text-espuma disabled:opacity-50"
                >
                  {borrandoId === p.id ? "Eliminando..." : "Eliminar"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
