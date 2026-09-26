import { SITE_URL } from "./lib/config";

export default function ShareButton({ id, titulo, zona }) {
  const url = `${SITE_URL}/p/${id}`;
  const texto = `${titulo || "Alquiler en Mar del Plata"}${zona ? " · " + zona : ""}. Directo con el dueño, sin comisión.`;

  async function compartir() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "MardelProps", text: texto, url });
        return;
      } catch {
        /* canceló */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(texto + " " + url)}`, "_blank");
  }

  return (
    <button
      type="button"
      onClick={compartir}
      className="w-full border border-atlantico text-atlantico text-sm font-semibold px-6 py-2.5 rounded hover:bg-atlantico hover:text-espuma transition-colors"
    >
      Compartir por WhatsApp
    </button>
  );
}
