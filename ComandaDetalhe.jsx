// ATENÇÃO: tela NÃO reconstruída do original (comandas._comandaId-DWIn3Tbd.js não foi enviado).
// Versão funcional escrita do zero: lançar itens, ajustar quantidades e fechar a conta.
// Item da comanda: { id, menu_item_id, name, price, qty }
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "../api/base44Client.js";
import { sumItems, formatCurrency, formatTime } from "../lib/format.js";
import { uid, cn } from "../lib/utils.js";
import { Button, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../components/ui.jsx";

const PAYMENTS = ["Dinheiro", "Pix", "Cartão de crédito", "Cartão de débito"];

export default function ComandaDetalhe() {
  const { comandaId } = useParams();
  const navigate = useNavigate();
  const [comanda, setComanda] = useState(undefined); // undefined = carregando, null = não existe
  const [menu, setMenu] = useState([]);
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [payment, setPayment] = useState(PAYMENTS[1]);

  const load = useCallback(async () => {
    setComanda(await base44.entities.Comanda.get(comandaId));
    setMenu((await base44.entities.MenuItem.list({ sort: "name", limit: 500 })).items);
  }, [comandaId]);
  useEffect(() => { load(); }, [load]);

  if (comanda === undefined) return null;
  if (comanda === null)
    return (
      <div>
        <Link to="/" className="text-sm text-muted-foreground">← Voltar</Link>
        <p className="mt-6 font-display text-2xl">Comanda não encontrada</p>
      </div>
    );

  const isOpen = comanda.status === "open";
  const items = comanda.items ?? [];
  const total = sumItems(items);

  const save = async (next) => setComanda(await base44.entities.Comanda.update(comanda.id, { items: next }));

  const addItem = (m) => {
    const next = [...items];
    const i = next.findIndex((x) => x.menu_item_id === m.id);
    if (i >= 0) next[i] = { ...next[i], qty: next[i].qty + 1 };
    else next.push({ id: uid(), menu_item_id: m.id, name: m.name, price: m.price, qty: 1 });
    save(next);
  };

  const changeQty = (id, d) =>
    save(items.map((x) => (x.id === id ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0));

  const closeAccount = async () => {
    await base44.entities.Comanda.update(comanda.id, {
      status: "closed",
      closed_at: new Date().toISOString(),
      payment_method: payment,
    });
    toast.success("Conta fechada");
    navigate("/");
  };

  const available = menu.filter((m) => m.available !== false && m.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Comandas
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            {isOpen ? `Aberta às ${formatTime(comanda.opened_at)}` : `Fechada às ${formatTime(comanda.closed_at)} · ${comanda.payment_method}`}
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight">{comanda.label}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{comanda.guests} {comanda.guests === 1 ? "pessoa" : "pessoas"}</p>
        </div>
        {isOpen && <Button onClick={() => setAddOpen(true)}><Plus className="mr-1.5 h-4 w-4" />Lançar item</Button>}
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
        {items.length ? items.map((i, idx) => (
          <div key={i.id} className={cn("flex items-center gap-3 px-5 py-3.5", idx > 0 && "border-t border-border/70")}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{i.name}</p>
              <p className="text-xs text-muted-foreground">{formatCurrency(i.price)} cada</p>
            </div>
            {isOpen ? (
              <div className="flex items-center gap-2">
                <button className="rounded-full border border-border p-1.5" onClick={() => changeQty(i.id, -1)} aria-label="Menos"><Minus className="h-4 w-4" /></button>
                <span className="w-6 text-center tabular-nums">{i.qty}</span>
                <button className="rounded-full border border-border p-1.5" onClick={() => changeQty(i.id, 1)} aria-label="Mais"><Plus className="h-4 w-4" /></button>
              </div>
            ) : <span className="text-sm text-muted-foreground">×{i.qty}</span>}
            <span className="w-24 text-right font-display tabular-nums">{formatCurrency(i.price * i.qty)}</span>
          </div>
        )) : (
          <p className="px-6 py-12 text-center text-sm text-muted-foreground">Nenhum item lançado.</p>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Total</span>
        <span className="font-display text-3xl tabular-nums">{formatCurrency(total)}</span>
      </div>

      {isOpen && (
        <Button className="mt-6 w-full" disabled={!items.length} onClick={() => setCloseOpen(true)}>Fechar conta</Button>
      )}

      {/* Lançar item */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lançar item</DialogTitle>
            <DialogDescription>Toque para adicionar. Toque de novo para somar mais uma unidade.</DialogDescription>
          </DialogHeader>
          <Input placeholder="Buscar no cardápio" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="mt-3 overflow-hidden rounded-2xl border border-border">
            {available.length ? available.map((m, idx) => (
              <button key={m.id} onClick={() => addItem(m)} className={cn("flex w-full items-center justify-between px-4 py-3 text-left text-sm", idx > 0 && "border-t border-border/70")}>
                <span>{m.name}</span><span className="tabular-nums text-muted-foreground">{formatCurrency(m.price)}</span>
              </button>
            )) : <p className="px-4 py-6 text-center text-sm text-muted-foreground">Nada encontrado. Cadastre itens na aba Cardápio.</p>}
          </div>
          <DialogFooter><Button onClick={() => setAddOpen(false)}>Concluir</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fechar conta */}
      <Dialog open={closeOpen} onOpenChange={setCloseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Fechar conta</DialogTitle>
            <DialogDescription>Total: {formatCurrency(total)}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENTS.map((p) => (
              <button key={p} onClick={() => setPayment(p)} className={cn("rounded-xl border px-3 py-3 text-sm", payment === p ? "border-primary bg-primary/10 text-primary" : "border-border")}>{p}</button>
            ))}
          </div>
          <DialogFooter><Button onClick={closeAccount}>Confirmar pagamento</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
