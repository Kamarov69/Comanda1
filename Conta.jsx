// ATENÇÃO: tela NÃO reconstruída do original (conta-DjG1A-eU.js não foi enviado).
// Pelas dependências do chunk original, "Conta" parece ser a tela de perfil/sessão, não de fechamento.
// Como este app roda offline sem login, aqui ficou o backup/restauração dos dados.
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "../api/base44Client.js";
import { Button } from "../components/ui.jsx";

export default function Conta() {
  const [text, setText] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(base44.backup.export());
      toast.success("Backup copiado. Cole em um local seguro (e-mail, notas).");
    } catch {
      setText(base44.backup.export());
      toast.message("Copie o texto abaixo manualmente.");
    }
  };

  const restore = () => {
    try {
      base44.backup.import(text);
      toast.success("Dados restaurados");
      setText("");
    } catch {
      toast.error("Backup inválido.");
    }
  };

  const wipe = () => {
    if (window.confirm("Apagar TODAS as comandas e o cardápio deste aparelho?")) {
      base44.backup.clear();
      toast.success("Dados apagados");
    }
  };

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Aparelho</p>
      <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Conta</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Os dados ficam salvos somente neste aparelho. Faça backup antes de desinstalar o app ou trocar de celular.
      </p>

      <div className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-5">
        <Button className="w-full" onClick={copy}>Copiar backup</Button>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Cole aqui um backup para restaurar"
          rows={5}
          className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none"
        />
        <Button variant="outline" className="w-full" disabled={!text.trim()} onClick={restore}>Restaurar backup</Button>
        <Button variant="danger" className="w-full" onClick={wipe}>Apagar todos os dados</Button>
      </div>
    </div>
  );
}
