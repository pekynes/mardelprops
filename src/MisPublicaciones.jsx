import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { onAuthStateChanged, EmailAuthProvider, linkWithCredential } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "./firebase";
import ShareButton from "./ShareButton";

const ESTADOS = {
  pendiente: ["En revisión", "text-piedra"],
  revisado: ["Publicada", "text-atlantico"],
};

export default function MisPublicaciones() {
  const [user, setUser] = useState(undefined);
  const [items, setItems] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!user) return;
    getDocs(query(collection(db, "propiedades"), where("publicado_por_uid", "==", user.uid)))
      .then((s) => {
        const lista = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        lista.sort((a, b) => (b.fecha_publicacion?.seconds ?? 0) - (a.fecha_publicacion?.seconds ?? 0));
        setItems(lista);
      })
      .catch(() => setItems([]));
  }, [user]);

  const lista = user === null ? [] : items; // sin sesión: no hay nada que mostrar

  const guardarCuenta = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await linkWithCredential(auth.currentUser, EmailAuthProvider.credential(email, password));
      setMsg("Listo: ya podés entrar con ese email desde cualquier dispositivo.");
      setUser({ ...auth.currentUser });
    } catch (err) {
      setMsg(
        err.code === "auth/email-already-in-use"
          ? "Ese email ya tiene una cuenta. Ingresá con ella desde “Ingresar”."
          : err.code === "auth/weak-password"
          ? "La contraseña necesita al menos 6 caracteres."
          : "No pudimos guardar la cuenta. Probá de nuevo."
      );
    }
  };

  return (
    <div className="min-h-screen bg-arena font-body text-atlantico">
      <header className="sticky top-0 z-50 bg-arena border-b border-linea">
        <div className="max-w-3xl mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-2xl">
            Mardel<span className="text-ladrillo">Props</span>
          </Link>
          <Link to="/publicar" className="bg-ladrillo text-espuma text-sm font-semibold px-5 py-2.5 rounded hover:bg-ladrillo-deep transition-colors">
            Publicar otra
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="font-display text-3xl mb-6">Mis publicaciones</h1>

        {user?.isAnonymous && (
          <form onSubmit={guardarCuenta} className="bg-white border border-linea rounded-lg p-5 mb-8">
            <p className="text-sm mb-3">
              Publicaste sin cuenta. Si cambiás de celular o borrás los datos del navegador, perdés
              el acceso. Guardá tus publicaciones con un email y contraseña:
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 px-3 py-2.5 rounded border border-linea outline-none focus:border-atlantico text-sm" />
              <input type="password" required minLength={6} placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="flex-1 px-3 py-2.5 rounded border border-linea outline-none focus:border-atlantico text-sm" />
              <button className="bg-atlantico text-espuma text-sm font-medium px-5 py-2.5 rounded hover:bg-atlantico-deep">Guardar</button>
            </div>
          </form>
        )}
        {msg && <p className="text-sm text-piedra mb-6">{msg}</p>}

        {lista === null && <p className="text-piedra">Cargando…</p>}
        {lista?.length === 0 && (
          <p className="text-piedra">
            No encontramos publicaciones en este dispositivo.{" "}
            <Link to="/publicar" className="text-ladrillo underline">Publicá la primera</Link> o{" "}
            <Link to="/ingresar" className="text-ladrillo underline">ingresá con tu cuenta</Link>.
          </p>
        )}

        <div className="flex flex-col gap-4">
          {lista?.map((p) => {
            const [estadoTxt, estadoColor] = ESTADOS[p.estado] ?? [p.estado, "text-piedra"];
            return (
              <div key={p.id} className="flex gap-4 bg-white border border-linea rounded-lg p-4">
                <div className="w-24 h-24 shrink-0 rounded overflow-hidden bg-piedra/10">
                  {p.fotos?.[0] && <img src={p.fotos[0]} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg truncate">{p.titulo}</h3>
                  <p className="text-xs text-piedra">{p.zona} · {p.tipo}</p>
                  <p className={`text-sm font-medium mt-1 ${estadoColor}`}>{estadoTxt}</p>
                  <p className="text-sm text-piedra mt-1">
                    {p.vistas ?? 0} vistas · {p.clics_whatsapp ?? 0} clics a WhatsApp
                  </p>
                  {p.estado === "revisado" && (
                    <div className="mt-3 flex flex-col sm:flex-row gap-2 sm:items-center">
                      <Link to={`/propiedad/${p.id}`} className="text-sm text-ladrillo underline">Ver aviso</Link>
                      <div className="sm:w-56"><ShareButton id={p.id} titulo={p.titulo} zona={p.zona} /></div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
