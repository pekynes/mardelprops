import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { collection, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import { asegurarUsuario } from "./lib/sesion";
import { comprimirImagen } from "./lib/imagenes";
import { normalizarWhatsApp, whatsappValido } from "./lib/whatsapp";
import { ZONAS } from "./lib/zonas";
import { MAX_FOTOS, PUBLICACION_GRATIS } from "./lib/config";
import { GARANTIAS } from "./lib/filtros";

const input =
  "px-4 py-3 rounded-xl border border-piedra/30 outline-none focus:border-atlantico";
const label = "text-sm text-atlantico/60";

export default function PublicarPropiedad({ onPublicado }) {
  const [tipo, setTipo] = useState("permanente");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [moneda, setMoneda] = useState("ARS");
  const [zona, setZona] = useState(ZONAS[0]);
  const [direccion, setDireccion] = useState("");
  const [contactoWhatsapp, setContactoWhatsapp] = useState("");
  const [contactoNombre, setContactoNombre] = useState("");
  const [fotos, setFotos] = useState([]);

  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [disponibilidadFlexible, setDisponibilidadFlexible] = useState(false);
  const [capacidadPersonas, setCapacidadPersonas] = useState("");
  const [ambientes, setAmbientes] = useState("");
  const [expensas, setExpensas] = useState("");
  const [requiereGarantia, setRequiereGarantia] = useState(false);
  const [garantiaTipo, setGarantiaTipo] = useState("propietaria");
  const [aceptaMascotas, setAceptaMascotas] = useState(false);
  const [cochera, setCochera] = useState(false);
  const [trampa, setTrampa] = useState(""); // honeypot anti-bots

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);

  const previews = useMemo(() => fotos.map((f) => URL.createObjectURL(f)), [fotos]);

  const handleFotos = (e) => {
    const nuevas = Array.from(e.target.files);
    setFotos((prev) => [...prev, ...nuevas].slice(0, MAX_FOTOS));
    e.target.value = "";
  };

  const subirFotos = (propiedadId) =>
    Promise.all(
      fotos.map(async (archivo, i) => {
        const blob = await comprimirImagen(archivo);
        const storageRef = ref(storage, `propiedades/${propiedadId}/${Date.now()}-${i}.jpg`);
        await uploadBytes(storageRef, blob, { contentType: blob.type || "image/jpeg" });
        return getDownloadURL(storageRef);
      })
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (trampa) return;

    if (!Number(precio)) return setError("Ingresá el precio.");
    if (!whatsappValido(contactoWhatsapp))
      return setError("Ingresá tu WhatsApp con código de área, sin 0 ni 15 (ej: 2235551234).");
    if (fotos.length === 0) return setError("Subí al menos una foto de la propiedad.");

    setEnviando(true);
    try {
      const usuario = await asegurarUsuario();
      const tituloFinal =
        titulo.trim() ||
        `${tipo === "temporario" ? "Alquiler temporario" : "Alquiler"} en ${zona}`;

      const docRef = await addDoc(collection(db, "propiedades"), {
        tipo,
        titulo: tituloFinal,
        descripcion: descripcion.trim(),
        precio: Number(precio),
        moneda,
        zona,
        direccion,
        contacto_whatsapp: normalizarWhatsApp(contactoWhatsapp),
        contacto_nombre: contactoNombre,
        publicado_por: "particular",
        publicado_por_uid: usuario.uid,
        estado: "pendiente",
        destacado: false,
        fecha_publicacion: serverTimestamp(),
        vistas: 0,
        clics_whatsapp: 0,
        fotos: [],
        ...(tipo === "temporario"
          ? {
              temporario: {
                disponibilidad_flexible: disponibilidadFlexible,
                fecha_desde: disponibilidadFlexible ? "" : fechaDesde,
                fecha_hasta: disponibilidadFlexible ? "" : fechaHasta,
                capacidad_personas: Number(capacidadPersonas) || null,
                acepta_mascotas: aceptaMascotas,
                cochera,
              },
            }
          : {
              permanente: {
                ambientes: Number(ambientes) || null,
                expensas: Number(expensas) || 0,
                acepta_mascotas: aceptaMascotas,
                cochera,
                requiere_garantia: requiereGarantia,
                garantia_tipo: requiereGarantia ? garantiaTipo : "recibo",
              },
            }),
      });

      const urls = await subirFotos(docRef.id);
      await updateDoc(doc(db, "propiedades", docRef.id), { fotos: urls });
      setExito(true);
    } catch (err) {
      console.error(err);
      setError("Hubo un problema al publicar. Revisá tu conexión y probá de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  if (exito) {
    return (
      <div className="min-h-screen bg-espuma flex items-center justify-center px-6 font-body text-center">
        <div className="max-w-md">
          <h1 className="font-display text-3xl text-atlantico mb-4">
            ¡Tu publicación fue enviada!
          </h1>
          <p className="text-atlantico/70 mb-8">
            La revisamos y te escribimos por WhatsApp para confirmarla. Cuando la aprobemos,
            aparece en el sitio, y desde "Mis publicaciones" ves cuánta gente la mira.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/mis-publicaciones"
              className="bg-ladrillo text-espuma font-medium px-6 py-3 rounded-xl hover:bg-ladrillo-deep transition-colors"
            >
              Ver mis publicaciones
            </Link>
            <button
              onClick={onPublicado}
              className="border border-atlantico text-atlantico font-medium px-6 py-3 rounded-xl hover:bg-atlantico hover:text-espuma transition-colors"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-espuma font-body text-atlantico">
      <div className="max-w-2xl mx-auto px-6 py-12 md:py-16">
        <Link to="/" className="font-display text-xl">
          Mardel<span className="text-ladrillo">Props</span>
        </Link>
        <h1 className="font-display text-3xl md:text-4xl mt-6 mb-2">Publicá tu propiedad</h1>
        <p className="text-atlantico/70 mb-8">
          Sin cuenta, sin comisión y en 2 minutos.
          {PUBLICACION_GRATIS && " Publicar es gratis por lanzamiento."} Revisamos cada aviso
          antes de publicarlo.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex gap-3">
            {[
              ["permanente", "Permanente", "bg-atlantico border-atlantico"],
              ["temporario", "Temporario", "bg-ladrillo border-ladrillo"],
            ].map(([t, nombre, activo]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTipo(t)}
                className={`flex-1 py-3 rounded-xl border font-medium transition-colors ${
                  tipo === t ? `${activo} text-espuma` : "border-piedra/30 text-atlantico/70"
                }`}
              >
                {nombre}
              </button>
            ))}
          </div>

          {/* Lo esencial primero: fotos, precio, zona, WhatsApp */}
          <div>
            <label className={`${label} block mb-2`}>Fotos (hasta {MAX_FOTOS})</label>
            <label
              htmlFor="input-fotos"
              className="flex items-center justify-center gap-2 border-2 border-dashed border-piedra/40 rounded-xl py-6 cursor-pointer hover:border-ladrillo hover:bg-ladrillo/5 transition-colors text-atlantico/70"
            >
              <span className="text-2xl">＋</span>
              <span>{fotos.length > 0 ? "Agregar más fotos" : "Tocá para elegir fotos"}</span>
              <input
                id="input-fotos"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFotos}
                className="hidden"
              />
            </label>
            {fotos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
                {previews.map((src, i) => (
                  <div
                    key={src}
                    className="relative aspect-square rounded-lg overflow-hidden border border-piedra/20"
                  >
                    <img src={src} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setFotos(fotos.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 bg-atlantico/80 text-espuma rounded-full w-5 h-5 flex items-center justify-center text-xs leading-none hover:bg-ladrillo"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <input
              type="number"
              inputMode="numeric"
              placeholder={tipo === "temporario" ? "Precio por noche" : "Alquiler por mes"}
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              className={`flex-1 ${input}`}
            />
            <select value={moneda} onChange={(e) => setMoneda(e.target.value)} className={input}>
              <option value="ARS">ARS</option>
              <option value="USD">USD</option>
            </select>
          </div>

          <select value={zona} onChange={(e) => setZona(e.target.value)} className={input}>
            {ZONAS.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>

          <div>
            <input
              type="text"
              placeholder="Referencia de ubicación (ej: Av. Colón y Alberti)"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              className={`w-full ${input}`}
            />
            <p className="text-xs text-atlantico/50 mt-1">
              No hace falta la dirección exacta, solo una referencia para ubicarse.
            </p>
          </div>

          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Tu nombre"
              value={contactoNombre}
              onChange={(e) => setContactoNombre(e.target.value)}
              className={`flex-1 ${input}`}
            />
            <input
              type="tel"
              inputMode="tel"
              placeholder="WhatsApp: 2235551234"
              value={contactoWhatsapp}
              onChange={(e) => setContactoWhatsapp(e.target.value)}
              className={`flex-1 ${input}`}
            />
          </div>

          {/* Datos específicos según el tipo */}
          {tipo === "temporario" ? (
            <div>
              <label className="flex items-center gap-2 text-sm mb-3">
                <input
                  type="checkbox"
                  checked={disponibilidadFlexible}
                  onChange={(e) => setDisponibilidadFlexible(e.target.checked)}
                />
                Toda la temporada / a confirmar (sin fechas fijas)
              </label>
              <div className="flex gap-3">
                {!disponibilidadFlexible && (
                  <>
                    <div className="flex-1">
                      <label className={label}>Desde</label>
                      <input type="date" value={fechaDesde} onChange={(e) => setFechaDesde(e.target.value)} className={`w-full mt-1 ${input}`} />
                    </div>
                    <div className="flex-1">
                      <label className={label}>Hasta</label>
                      <input type="date" value={fechaHasta} onChange={(e) => setFechaHasta(e.target.value)} className={`w-full mt-1 ${input}`} />
                    </div>
                  </>
                )}
                <div className="w-32">
                  <label className={label}>Personas</label>
                  <input type="number" inputMode="numeric" value={capacidadPersonas} onChange={(e) => setCapacidadPersonas(e.target.value)} className={`w-full mt-1 ${input}`} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className={label}>Ambientes</label>
                  <input type="number" inputMode="numeric" value={ambientes} onChange={(e) => setAmbientes(e.target.value)} className={`w-full mt-1 ${input}`} />
                </div>
                <div className="flex-1">
                  <label className={label}>Expensas ($, opcional)</label>
                  <input type="number" inputMode="numeric" value={expensas} onChange={(e) => setExpensas(e.target.value)} className={`w-full mt-1 ${input}`} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={requiereGarantia} onChange={(e) => setRequiereGarantia(e.target.checked)} />
                Requiere garantía
              </label>
              {requiereGarantia && (
                <select value={garantiaTipo} onChange={(e) => setGarantiaTipo(e.target.value)} className={input}>
                  {Object.entries(GARANTIAS).filter(([k]) => k !== "recibo").map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={aceptaMascotas} onChange={(e) => setAceptaMascotas(e.target.checked)} />
              Acepta mascotas
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={cochera} onChange={(e) => setCochera(e.target.checked)} />
              Cochera
            </label>
          </div>

          <input
            type="text"
            placeholder="Título (opcional, ej: Depto 2 amb. a 2 cuadras del mar)"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className={input}
          />
          <textarea
            placeholder="Descripción (opcional)"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={3}
            className={`${input} resize-none`}
          />

          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={trampa}
            onChange={(e) => setTrampa(e.target.value)}
            className="hidden"
          />

          {error && <p role="alert" className="text-ladrillo text-sm">{error}</p>}

          <button
            type="submit"
            disabled={enviando}
            className="bg-ladrillo text-espuma font-medium px-6 py-3 rounded-xl hover:bg-ladrillo-deep transition-colors disabled:opacity-50"
          >
            {enviando ? "Subiendo fotos…" : PUBLICACION_GRATIS ? "Publicar gratis" : "Enviar a revisión"}
          </button>
        </form>
      </div>
    </div>
  );
}
