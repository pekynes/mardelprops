import { doc, updateDoc, increment } from "firebase/firestore";
import { db } from "../firebase";

// Una vista por sesión y propiedad (solo avisos aprobados; lo exigen las reglas).
export function registrarVista(id) {
  const k = "vista_" + id;
  try {
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
  } catch {
    /* sin storage: se cuenta igual */
  }
  updateDoc(doc(db, "propiedades", id), { vistas: increment(1) }).catch(() => {});
}

export function registrarClicWhatsApp(id) {
  updateDoc(doc(db, "propiedades", id), { clics_whatsapp: increment(1) }).catch(() => {});
}
