export const FILTROS_INICIALES = { mascotas: false, cochera: false, garantia: "", expensasMax: "" };

export const GARANTIAS = {
  propietaria: "Garantía propietaria",
  seguro_caucion: "Seguro de caución",
  recibo: "Solo recibo de sueldo",
};

// Aplica sobre la lista ya traída de Firestore (campos reales de tu modelo)
export function aplicarFiltrosAR(lista, f) {
  return lista.filter((p) => {
    const d = p.temporario ?? p.permanente ?? {};
    if (f.mascotas && !d.acepta_mascotas) return false;
    if (f.cochera && !d.cochera) return false;
    if (f.garantia && d.garantia_tipo !== f.garantia) return false;
    if (f.expensasMax && Number(d.expensas ?? 0) > Number(f.expensasMax)) return false;
    return true;
  });
}
