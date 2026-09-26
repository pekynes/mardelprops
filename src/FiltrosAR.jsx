import { GARANTIAS } from "./lib/filtros";

const chip = (on) =>
  `px-3.5 py-2 rounded-full border text-sm transition-colors ${
    on ? "bg-atlantico text-espuma border-atlantico" : "bg-white text-atlantico border-linea hover:border-atlantico"
  }`;

export default function FiltrosAR({ value, onChange, tipo }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={chip(value.mascotas)} onClick={() => set("mascotas", !value.mascotas)}>
        Acepta mascotas
      </button>
      <button type="button" className={chip(value.cochera)} onClick={() => set("cochera", !value.cochera)}>
        Cochera
      </button>
      {tipo === "permanente" && (
        <>
          <select
            value={value.garantia}
            onChange={(e) => set("garantia", e.target.value)}
            className="px-3.5 py-2 rounded-full border border-linea bg-white text-sm outline-none focus:border-atlantico"
          >
            <option value="">Cualquier garantía</option>
            {Object.entries(GARANTIAS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <input
            type="number"
            inputMode="numeric"
            placeholder="Expensas máx. ($)"
            value={value.expensasMax}
            onChange={(e) => set("expensasMax", e.target.value)}
            className="w-44 px-3.5 py-2 rounded-full border border-linea bg-white text-sm outline-none focus:border-atlantico"
          />
        </>
      )}
    </div>
  );
}
