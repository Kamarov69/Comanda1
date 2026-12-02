// Camada de dados LOCAL (localStorage), com a mesma "forma" de API usada no app original:
//   base44.entities.Comanda.list / get / create / update / delete
// Assim o app funciona 100% offline dentro do APK.
// Para voltar a usar o Base44 real, troque este arquivo pelo client do @base44/sdk.
import { uid } from "../lib/utils.js";

const KEY = "comandas-app:v1";
const ENTITIES = ["Comanda", "MenuItem"];

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
};
const write = (db) => localStorage.setItem(KEY, JSON.stringify(db));

function entity(name) {
  return {
    async list({ sort = "-created_date", limit = 100 } = {}) {
      const rows = [...(read()[name] ?? [])];
      const desc = sort.startsWith("-");
      const f = sort.replace(/^-/, "");
      rows.sort((a, b) => ((a[f] ?? "") > (b[f] ?? "") ? 1 : (a[f] ?? "") < (b[f] ?? "") ? -1 : 0) * (desc ? -1 : 1));
      return { items: rows.slice(0, limit) };
    },
    async get(id) {
      return (read()[name] ?? []).find((r) => r.id === id) ?? null;
    },
    async create(data) {
      const db = read();
      const now = new Date().toISOString();
      const row = { ...data, id: uid(), created_date: now, updated_date: now };
      db[name] = [...(db[name] ?? []), row];
      write(db);
      return row;
    },
    async update(id, patch) {
      const db = read();
      let out = null;
      db[name] = (db[name] ?? []).map((r) =>
        r.id === id ? (out = { ...r, ...patch, updated_date: new Date().toISOString() }) : r
      );
      write(db);
      return out;
    },
    async delete(id) {
      const db = read();
      db[name] = (db[name] ?? []).filter((r) => r.id !== id);
      write(db);
    },
  };
}

export const base44 = {
  entities: Object.fromEntries(ENTITIES.map((n) => [n, entity(n)])),
  backup: {
    export: () => JSON.stringify(read()),
    import: (json) => {
      const data = JSON.parse(json);
      if (typeof data !== "object" || data === null) throw new Error("invalid");
      write(data);
    },
    clear: () => write({}),
  },
};
