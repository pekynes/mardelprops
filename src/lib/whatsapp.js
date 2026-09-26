// Normaliza números argentinos para wa.me: 549 + área + número (sin 0 ni 15).
// Sirve también para los avisos ya cargados, que guardaron el número como lo tipeó el dueño.
export function normalizarWhatsApp(raw = "") {
  let d = String(raw).replace(/\D/g, "").replace(/^00/, "").replace(/^0+/, "");
  if (d.startsWith("54")) d = d.slice(2).replace(/^9/, "");
  if (d.length === 12) {
    for (const i of [3, 2, 4]) {
      if (d.slice(i, i + 2) === "15") {
        d = d.slice(0, i) + d.slice(i + 2);
        break;
      }
    }
  }
  return "549" + d;
}

export function whatsappValido(raw) {
  return normalizarWhatsApp(raw).length === 13; // 549 + 10 dígitos
}
