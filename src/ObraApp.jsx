import { useState, useEffect, useMemo, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell,
  PieChart, Pie, Tooltip,
} from "recharts";

// ─────────────────────────────────────────────────────────
const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyjJM-e8Z_VegIOeb_1ipXJr8HhDXyGT_tlb6V6868qgy-KZo30tNc9ZmPQ7PeYUMk6gw/exec";

const C = {
  paper: "#F4F2EC", panel: "#FFFFFF", ink: "#16191F", inkSoft: "#5B5F66",
  line: "#D8D4C8", blueprint: "#1B4F8F", blueprintSoft: "#E3ECF6",
  orange: "#DC5A1E", orangeSoft: "#F7E3D6", concrete: "#9A968B",
  green: "#2F7D4F", greenSoft: "#DDEBE1",
};

const PHASE_ORDER = [
  "Fundação e Estrutural", "Alvenaria e Cobertura", "Acabamentos", "Externos e Lazer",
];
const PHASE_SHORT = {
  "Fundação e Estrutural": "Fundação", "Alvenaria e Cobertura": "Alvenaria",
  "Acabamentos": "Acabamentos", "Externos e Lazer": "Externos",
};
const CAT_COLORS = {
  "Material": C.blueprint, "Mão de obra": C.orange, "Outros": C.concrete,
  "Aluguel de equipamento": "#7BA0C4", "Transporte": C.green,
};

// ─── SNAPSHOT (objetos — retrato fiel da planilha) ───
const SNAP_DESPESAS = [
  { data: "2026-06-17", descricao: "Isopor", categoria: "Material", fase: "Fundação e Estrutural", valor: 340, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Gráfica", categoria: "Outros", fase: "Fundação e Estrutural", valor: 255, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Limpeza terreno + Terraplanagem", categoria: "Outros", fase: "Fundação e Estrutural", valor: 12000, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Sarrafo pinus", categoria: "Material", fase: "Fundação e Estrutural", valor: 600, tipo: "Pontual", fornecedor: "Romeu", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Sarrafo pinus", categoria: "Material", fase: "Fundação e Estrutural", valor: 330, tipo: "Pontual", fornecedor: "Madeireira", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Locação container + frete", categoria: "Aluguel de equipamento", fase: "Fundação e Estrutural", valor: 1000, tipo: "Recorrente", fornecedor: "", frete: "Sim", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Materiais diversos", categoria: "Material", fase: "Fundação e Estrutural", valor: 3723.4, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Topografia", categoria: "Mão de obra", fase: "Fundação e Estrutural", valor: 700, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Aço armado fundação", categoria: "Material", fase: "Fundação e Estrutural", valor: 8830, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Blocos de concreto", categoria: "Material", fase: "Fundação e Estrutural", valor: 2100, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Concreto usinado", categoria: "Material", fase: "Fundação e Estrutural", valor: 8500, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Perfuração", categoria: "Mão de obra", fase: "Fundação e Estrutural", valor: 1984, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Gráfica", categoria: "Outros", fase: "Fundação e Estrutural", valor: 45, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Armações complementares", categoria: "Material", fase: "Fundação e Estrutural", valor: 142.5, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Canos", categoria: "Material", fase: "Fundação e Estrutural", valor: 83.23, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Ajuste no projeto", categoria: "Mão de obra", fase: "Fundação e Estrutural", valor: 600, tipo: "Pontual", fornecedor: "Engenheiro Denis", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Betoneira", categoria: "Aluguel de equipamento", fase: "Fundação e Estrutural", valor: 280, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Placa da obra", categoria: "Outros", fase: "Fundação e Estrutural", valor: 130, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Arame e mangueira", categoria: "Material", fase: "Fundação e Estrutural", valor: 233.62, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Areia e brita", categoria: "Material", fase: "Fundação e Estrutural", valor: 1585, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Cimento", categoria: "Material", fase: "Fundação e Estrutural", valor: 1745, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Impermeabilizante", categoria: "Material", fase: "Fundação e Estrutural", valor: 480, tipo: "Pontual", fornecedor: "Leroy Merlin", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Areia", categoria: "Material", fase: "Fundação e Estrutural", valor: 550, tipo: "Pontual", fornecedor: "", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Engenheira Roberta", categoria: "Mão de obra", fase: "Fundação e Estrutural", valor: 1600, tipo: "Recorrente", fornecedor: "Roberta", frete: "Não", valorFrete: 0 },
  { data: "2026-06-17", descricao: "Locação container - 2ª parcela", categoria: "Aluguel de equipamento", fase: "Fundação e Estrutural", valor: 500, tipo: "Recorrente", fornecedor: "", frete: "Não", valorFrete: 0 },
];
const SNAP_MAOOBRA = [
  { data: "2026-05-15", fase: "Fundação e Estrutural", semana: "Semana 1", base: 65000, pago: 2000, obs: "Romeu - pagamento semanal" },
  { data: "2026-05-22", fase: "Fundação e Estrutural", semana: "Semana 2", base: 65000, pago: 2700, obs: "Romeu - pagamento semanal" },
  { data: "2026-05-28", fase: "Fundação e Estrutural", semana: "Semana 3", base: 65000, pago: 1600, obs: "Romeu - pagamento semanal" },
  { data: "2026-06-05", fase: "Fundação e Estrutural", semana: "Semana 4", base: 65000, pago: 4000, obs: "Romeu - pagamento semanal" },
  { data: "2026-06-12", fase: "Fundação e Estrutural", semana: "Semana 5", base: 65000, pago: 5000, obs: "Romeu - pagamento semanal" },
];
const SNAP_PROGRESSO = [];
const SNAP_ORCAMENTO = {
  "Fundação e Estrutural": 200550.66, "Alvenaria e Cobertura": 208240.12,
  "Acabamentos": 472355.44, "Externos e Lazer": 105186.0,
};

// ─── RESPONSIVE ───
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);
  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return isMobile;
}

// ─── HELPERS ───
const brl = (n, dec = 0) => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const brlK = (n) => n >= 1000000 ? "R$ " + (n / 1000000).toFixed(2).replace(".", ",") + "M" : n >= 1000 ? "R$ " + (n / 1000).toFixed(0) + "k" : brl(n);
const monthLabel = (iso) => {
  const [y, mo] = String(iso).slice(0, 7).split("-");
  const names = ["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  return names[parseInt(mo)] ? `${names[parseInt(mo)]}/${String(y).slice(2)}` : String(iso).slice(0, 7);
};
const fmtData = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split("-"); return d ? `${d}/${m}` : iso; };

function buildModel(despesas, maoObra, progresso, orcamentoMap) {
  // _idx preserva a ordem de lançamento na planilha — usado como desempate
  // na ordenação por data (datas iguais são comuns, a automação usa data padrão)
  despesas = despesas.map((d, i) => ({ ...d, _idx: i }));
  const realizadoPorFase = {}; PHASE_ORDER.forEach((f) => (realizadoPorFase[f] = 0));
  despesas.forEach((d) => { if (realizadoPorFase[d.fase] !== undefined) realizadoPorFase[d.fase] += d.valor; });
  maoObra.forEach((m) => { if (realizadoPorFase[m.fase] !== undefined) realizadoPorFase[m.fase] += m.pago; });

  const catMap = {};
  despesas.forEach((d) => { catMap[d.categoria] = (catMap[d.categoria] || 0) + d.valor; });
  const maoObraTotal = maoObra.reduce((s, m) => s + m.pago, 0);
  if (maoObraTotal > 0) catMap["Mão de obra"] = (catMap["Mão de obra"] || 0) + maoObraTotal;

  const mesMap = {};
  despesas.forEach((d) => { const k = String(d.data).slice(0, 7); mesMap[k] = (mesMap[k] || 0) + d.valor; });
  maoObra.forEach((m) => { const k = String(m.data).slice(0, 7); mesMap[k] = (mesMap[k] || 0) + m.pago; });

  const fases = PHASE_ORDER.map((f) => {
    const orcado = orcamentoMap[f] || 0, real = realizadoPorFase[f] || 0;
    return { fase: f, curto: PHASE_SHORT[f], orcado, realizado: real, pct: orcado > 0 ? (real / orcado) * 100 : 0, estourou: real > orcado && orcado > 0 };
  });
  const totalOrcado = Object.values(orcamentoMap).reduce((s, v) => s + v, 0);
  const totalRealizado = Object.values(realizadoPorFase).reduce((s, v) => s + v, 0);
  const categorias = Object.entries(catMap).map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor);
  const meses = Object.entries(mesMap).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => ({ mes: monthLabel(k + "-01"), valor: v }));

  return { fases, totalOrcado, totalRealizado, categorias, meses, despesas, maoObra, progresso, orcamentoMap };
}

function parseLive(json) {
  const keys = Object.keys(json);
  const find = (frag) => keys.find((k) => k.toLowerCase().includes(frag));
  const despKey = find("despesa");
  const moKey = keys.find((k) => k.toLowerCase().includes("mão") || k.toLowerCase().includes("mao"));
  const orcKey = find("orçamento") || find("orcamento");
  const progKey = find("progresso");
  const strip = (a) => (a && a.length > 1 ? a.slice(1) : []);

  const despesas = strip(json[despKey]).filter((r) => r[1]).map((r) => ({
    data: r[0], descricao: r[1], categoria: r[2], fase: r[3], valor: Number(r[4]) || 0,
    tipo: r[5] || "", fornecedor: r[7] || "", frete: r[8] || "Não", valorFrete: Number(r[9]) || 0,
  }));
  const maoObra = strip(json[moKey]).filter((r) => r[0]).map((r) => ({
    data: r[0], fase: r[1], semana: r[2], base: Number(r[3]) || 0, pago: Number(r[4]) || 0, obs: r[9] || "",
  }));
  const progresso = strip(json[progKey]).filter((r) => r[1]).map((r) => ({
    etapa: r[0], item: r[1], status: r[2], inicio: r[3], conclusao: r[4], responsavel: r[5], pct: r[6], obs: r[7],
  }));
  const orcamentoMap = {};
  strip(json[orcKey]).forEach((r) => {
    const fase = r[2], valor = Number(r[3]) || 0;
    if (fase && PHASE_ORDER.includes(fase)) orcamentoMap[fase] = (orcamentoMap[fase] || 0) + valor;
  });
  return buildModel(despesas, maoObra, progresso, orcamentoMap);
}

// ═══════════════════════════════════════════════════════════
export default function ObraApp() {
  const [model, setModel] = useState(null);
  const [status, setStatus] = useState("loading");
  const [page, setPage] = useState("home");
  const isMobile = useIsMobile();

  useEffect(() => {
    let alive = true;
    const snap = buildModel(SNAP_DESPESAS, SNAP_MAOOBRA, SNAP_PROGRESSO, SNAP_ORCAMENTO);
    const timeout = setTimeout(() => { if (alive && !model) { setModel(snap); setStatus("snapshot"); } }, 6000);
    fetch(`${APPS_SCRIPT_URL}?action=getAll`)
      .then((r) => r.json())
      .then((json) => {
        if (!alive) return; clearTimeout(timeout);
        try { const m = parseLive(json); if (m.totalOrcado > 0) { setModel(m); setStatus("live"); } else { setModel(snap); setStatus("snapshot"); } }
        catch { setModel(snap); setStatus("snapshot"); }
      })
      .catch(() => { if (!alive) return; clearTimeout(timeout); setModel(snap); setStatus("snapshot"); });
    return () => { alive = false; clearTimeout(timeout); };
  }, []);

  if (!model) {
    return <div style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <div style={{ fontFamily: "'Space Grotesk', sans-serif", color: C.inkSoft, fontSize: 14 }}>Carregando obra…</div>
    </div>;
  }

  return (
    <div style={wrap}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: ${C.line}; border-radius: 4px; }
        input, select { font-family: inherit; outline: none; }
      `}</style>

      <Nav page={page} setPage={setPage} status={status} isMobile={isMobile} />

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: isMobile ? "20px 16px 80px" : "26px 20px 80px" }}>
        {page === "home" && <HomePage model={model} setPage={setPage} isMobile={isMobile} />}
        {page === "despesas" && <DespesasPage model={model} isMobile={isMobile} />}
        {page === "maoobra" && <MaoObraPage model={model} />}
        {page === "progresso" && <ProgressoPage model={model} />}
      </div>

      <footer style={{ textAlign: "center", paddingBottom: 30 }}>
        <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: C.concrete }}>
          {status === "live" ? "Sincronizado ao vivo com a planilha" : "Retrato dos dados atuais · tempo real na versão publicada"}
        </span>
      </footer>
    </div>
  );
}

// ─── NAV ───
function Nav({ page, setPage, status, isMobile }) {
  const items = [
    { id: "home", label: "Visão Geral" },
    { id: "despesas", label: "Despesas" },
    { id: "maoobra", label: "Mão de Obra" },
    { id: "progresso", label: "Progresso" },
  ];
  const logo = (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <div style={{ width: 22, height: 22, background: C.blueprint, borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "#fff", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 13 }}>O</span>
      </div>
      <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15, color: C.ink, letterSpacing: -0.3 }}>Obra</span>
    </div>
  );
  const navItems = (
    <nav style={{ display: "flex", gap: 0, overflowX: "auto", WebkitOverflowScrolling: "touch", scrollbarWidth: "none" }}>
      {items.map((it) => (
        <button key={it.id} onClick={() => setPage(it.id)} style={{
          fontFamily: "Inter", fontSize: isMobile ? 13 : 13.5, fontWeight: page === it.id ? 600 : 500,
          color: page === it.id ? C.blueprint : C.inkSoft, background: "none", border: "none",
          cursor: "pointer", padding: isMobile ? "12px 10px" : "16px 12px", whiteSpace: "nowrap",
          borderBottom: page === it.id ? `2px solid ${C.blueprint}` : "2px solid transparent", marginBottom: -1, flexShrink: 0,
        }}>{it.label}</button>
      ))}
    </nav>
  );

  if (isMobile) {
    return (
      <div style={{ background: C.panel, borderBottom: `1px solid ${C.line}`, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {logo}
          <StatusPill status={status} />
        </div>
        <div style={{ borderTop: `1px solid ${C.line}`, paddingLeft: 4 }}>
          {navItems}
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: C.panel, borderBottom: `1px solid ${C.line}`, position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ padding: "14px 0" }}>{logo}</div>
          {navItems}
        </div>
        <StatusPill status={status} />
      </div>
    </div>
  );
}

// ─── PÁGINA: HOME ───
function HomePage({ model, setPage, isMobile }) {
  const pctGeral = model.totalOrcado > 0 ? (model.totalRealizado / model.totalOrcado) * 100 : 0;
  const saldo = model.totalOrcado - model.totalRealizado;
  const ultimas = useMemo(() =>
    [...model.despesas]
      .sort((a, b) => String(b.data).slice(0, 10).localeCompare(String(a.data).slice(0, 10)) || (b._idx - a._idx))
      .slice(0, 5),
    [model]);
  return (
    <>
      <header style={{ marginBottom: isMobile ? 20 : 26 }}>
        <div style={eyebrow}>Gestão de Obra · Residência</div>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: isMobile ? 24 : 28, fontWeight: 700, color: C.ink, letterSpacing: -0.8, marginTop: 6 }}>Visão Geral</h1>
      </header>

      {/* Card hero: orçado + gasto + saldo */}
      <section style={{ ...panel, padding: 0, overflow: "hidden", marginBottom: 18 }}>
        {isMobile ? (
          <div>
            <div style={{ padding: "20px 20px 16px" }}>
              <div style={miniLabel}>Total da obra · orçado</div>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: -1.2, marginTop: 4, marginBottom: 16 }}>{brl(model.totalOrcado, 2)}</div>
              <div style={{ position: "relative", height: 14, background: C.paper, borderRadius: 3, overflow: "hidden", border: `1px solid ${C.line}` }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(pctGeral, 100)}%`, background: C.blueprint, transition: "width 0.8s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.blueprint, fontWeight: 700 }}>{pctGeral.toFixed(1)}% executado</span>
                <span style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.inkSoft }}>{brl(model.totalRealizado, 0)}</span>
              </div>
            </div>
            <div style={{ borderTop: `1px solid ${C.line}`, display: "grid", gridTemplateColumns: "1fr 1fr" }}>
              <div style={{ padding: "14px 20px", borderRight: `1px solid ${C.line}` }}>
                <div style={miniLabel}>Gasto</div>
                <div style={{ fontFamily: "JetBrains Mono", fontSize: 17, fontWeight: 700, color: C.orange, marginTop: 4 }}>{brl(model.totalRealizado, 2)}</div>
              </div>
              <div style={{ padding: "14px 20px" }}>
                <div style={miniLabel}>Saldo</div>
                <div style={{ fontFamily: "JetBrains Mono", fontSize: 17, fontWeight: 700, color: C.green, marginTop: 4 }}>{brl(saldo, 2)}</div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr" }}>
            <div style={{ padding: "26px 28px", borderRight: `1px solid ${C.line}` }}>
              <div style={miniLabel}>Total da obra · orçado</div>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 34, fontWeight: 700, color: C.ink, letterSpacing: -1.5, marginTop: 4, marginBottom: 20 }}>{brl(model.totalOrcado, 2)}</div>
              <div style={{ position: "relative", height: 14, background: C.paper, borderRadius: 3, overflow: "hidden", border: `1px solid ${C.line}` }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(pctGeral, 100)}%`, background: C.blueprint, transition: "width 0.8s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.blueprint, fontWeight: 700 }}>{pctGeral.toFixed(1)}% executado</span>
                <span style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.inkSoft }}>{brl(model.totalRealizado, 0)}</span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateRows: "1fr 1fr" }}>
              <div style={{ padding: "18px 24px", borderBottom: `1px solid ${C.line}` }}>
                <div style={miniLabel}>Gasto até agora</div>
                <div style={{ fontFamily: "JetBrains Mono", fontSize: 22, fontWeight: 700, color: C.orange, marginTop: 4 }}>{brl(model.totalRealizado, 2)}</div>
              </div>
              <div style={{ padding: "18px 24px" }}>
                <div style={miniLabel}>Saldo disponível</div>
                <div style={{ fontFamily: "JetBrains Mono", fontSize: 22, fontWeight: 700, color: C.green, marginTop: 4 }}>{brl(saldo, 2)}</div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Últimos lançamentos */}
      <section style={{ ...panel, padding: 0, overflow: "hidden", marginBottom: 18 }}>
        <div style={{ padding: isMobile ? "16px 18px 0" : "20px 24px 0" }}>
          <SectionTitle n="01" title="Últimos lançamentos" action={<LinkBtn onClick={() => setPage("despesas")}>ver todas →</LinkBtn>} isMobile={isMobile} />
        </div>
        {ultimas.length === 0 && <EmptyState texto="Nenhuma despesa lançada ainda." />}
        {ultimas.map((d, i) => <DespesaRow key={i} d={d} last={i === ultimas.length - 1} />)}
      </section>

      <section style={{ ...panel, marginBottom: 18 }}>
        <SectionTitle n="02" title="Orçado vs. Realizado por fase" action={<LinkBtn onClick={() => setPage("despesas")}>ver despesas →</LinkBtn>} isMobile={isMobile} />
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 16 }}>
          {model.fases.map((f) => <PhaseBar key={f.fase} f={f} isMobile={isMobile} />)}
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 18 }}>
        <section style={panel}>
          <SectionTitle n="03" title="Evolução mensal" isMobile={isMobile} />
          <div style={{ height: 190, marginTop: 14 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={model.meses} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <XAxis dataKey="mes" tick={{ fontSize: 11, fontFamily: "JetBrains Mono", fill: C.inkSoft }} axisLine={{ stroke: C.line }} tickLine={false} />
                <YAxis tickFormatter={brlK} tick={{ fontSize: 10, fontFamily: "JetBrains Mono", fill: C.concrete }} axisLine={false} tickLine={false} width={48} />
                <Tooltip formatter={(v) => [brl(v, 2), "Gasto"]} contentStyle={tooltipStyle} cursor={{ fill: C.paper }} />
                <Bar dataKey="valor" fill={C.blueprint} radius={[3, 3, 0, 0]} maxBarSize={46} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section style={panel}>
          <SectionTitle n="04" title="Composição por categoria" isMobile={isMobile} />
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
            <div style={{ width: 124, height: 124, flexShrink: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={model.categorias} dataKey="valor" nameKey="nome" cx="50%" cy="50%" innerRadius={36} outerRadius={60} paddingAngle={2}>
                    {model.categorias.map((c, i) => <Cell key={i} fill={CAT_COLORS[c.nome] || C.concrete} />)}
                  </Pie>
                  <Tooltip formatter={(v) => brl(v, 2)} contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
              {model.categorias.map((c) => {
                const tot = model.categorias.reduce((s, x) => s + x.valor, 0);
                return (
                  <div key={c.nome} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, background: CAT_COLORS[c.nome] || C.concrete, flexShrink: 0 }} />
                    <span style={{ fontFamily: "Inter", fontSize: 11.5, color: C.ink, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.nome}</span>
                    <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: C.inkSoft, fontWeight: 500 }}>{((c.valor / tot) * 100).toFixed(0)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

// ─── PÁGINA: DESPESAS (lista filtrada) ───
function DespesasPage({ model, isMobile }) {
  const [busca, setBusca] = useState("");
  const [fase, setFase] = useState("Todas");
  const [cat, setCat] = useState("Todas");
  const [ordem, setOrdem] = useState("valor");

  const cats = useMemo(() => ["Todas", ...Array.from(new Set(model.despesas.map((d) => d.categoria)))], [model]);
  const fases = useMemo(() => ["Todas", ...PHASE_ORDER.filter((f) => model.despesas.some((d) => d.fase === f))], [model]);

  const filtradas = useMemo(() => {
    let arr = model.despesas.filter((d) => {
      const okBusca = !busca || d.descricao.toLowerCase().includes(busca.toLowerCase()) || (d.fornecedor || "").toLowerCase().includes(busca.toLowerCase());
      const okFase = fase === "Todas" || d.fase === fase;
      const okCat = cat === "Todas" || d.categoria === cat;
      return okBusca && okFase && okCat;
    });
    if (ordem === "valor") arr = [...arr].sort((a, b) => (b.valor - a.valor) || (b._idx - a._idx));
    else arr = [...arr].sort((a, b) => String(b.data).slice(0, 10).localeCompare(String(a.data).slice(0, 10)) || (b._idx - a._idx));
    return arr;
  }, [model, busca, fase, cat, ordem]);

  const totalFiltrado = filtradas.reduce((s, d) => s + d.valor, 0);

  return (
    <>
      <header style={{ marginBottom: 20 }}>
        <div style={eyebrow}>Detalhamento</div>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: isMobile ? 24 : 28, fontWeight: 700, color: C.ink, letterSpacing: -0.8, marginTop: 6 }}>Despesas</h1>
      </header>

      {/* Filtros */}
      <div style={{ ...panel, marginBottom: 14, padding: "16px 18px" }}>
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por descrição ou fornecedor…"
          style={{ width: "100%", padding: "10px 13px", border: `1px solid ${C.line}`, borderRadius: 7, fontSize: 13.5, color: C.ink, background: C.paper, marginBottom: 12 }} />
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <FilterGroup label="Fase" options={fases} value={fase} onChange={setFase} />
          <FilterGroup label="Categoria" options={cats} value={cat} onChange={setCat} />
          <div>
            <div style={miniLabel}>Ordenar</div>
            <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
              <Chip active={ordem === "valor"} onClick={() => setOrdem("valor")}>Maior valor</Chip>
              <Chip active={ordem === "data"} onClick={() => setOrdem("data")}>Mais recente</Chip>
            </div>
          </div>
        </div>
      </div>

      {/* Total da seleção */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px", marginBottom: 12 }}>
        <span style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.inkSoft }}>{filtradas.length} lançamento{filtradas.length !== 1 ? "s" : ""}</span>
        <span style={{ fontFamily: "JetBrains Mono", fontSize: 16, fontWeight: 700, color: C.ink }}>{brl(totalFiltrado, 2)}</span>
      </div>

      {/* Lista */}
      <div style={{ ...panel, padding: 0, overflow: "hidden" }}>
        {filtradas.length === 0 && <EmptyState texto="Nenhuma despesa encontrada com esses filtros." />}
        {filtradas.map((d, i) => <DespesaRow key={i} d={d} last={i === filtradas.length - 1} />)}
      </div>
    </>
  );
}

// ─── PÁGINA: MÃO DE OBRA ───
function MaoObraPage({ model }) {
  const totalPago = model.maoObra.reduce((s, m) => s + m.pago, 0);
  const base = model.maoObra[0]?.base || 0;
  const pct = base > 0 ? (totalPago / base) * 100 : 0;
  return (
    <>
      <header style={{ marginBottom: 20 }}>
        <div style={eyebrow}>Pagamentos semanais</div>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: -0.8, marginTop: 6 }}>Mão de Obra</h1>
      </header>

      <section style={{ ...panel, marginBottom: 18 }}>
        <div style={miniLabel}>Empreitada · Fundação e Estrutural</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 6, marginBottom: 16 }}>
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 26, fontWeight: 700, color: C.ink }}>{brl(totalPago, 2)}</span>
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 13, color: C.concrete }}>de {brl(base, 0)} fechados</span>
        </div>
        <div style={{ position: "relative", height: 16, background: C.paper, borderRadius: 4, overflow: "hidden", border: `1px solid ${C.line}` }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(pct, 100)}%`, background: C.orange, transition: "width 0.8s ease", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8 }}>
            {pct >= 12 && <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, fontWeight: 700, color: "#fff" }}>{pct.toFixed(0)}%</span>}
          </div>
        </div>
        <div style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.green, marginTop: 8 }}>Restam {brl(base - totalPago, 0)} a pagar nesta etapa</div>
      </section>

      <div style={{ ...panel, padding: 0, overflow: "hidden" }}>
        {model.maoObra.map((m, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 18px", borderBottom: i < model.maoObra.length - 1 ? `1px solid ${C.line}` : "none" }}>
            <div style={{ width: 30, height: 30, borderRadius: 6, background: C.orangeSoft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, fontWeight: 700, color: C.orange }}>{i + 1}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "Inter", fontSize: 14, fontWeight: 600, color: C.ink }}>{m.semana}</div>
              <div style={{ fontFamily: "JetBrains Mono", fontSize: 10.5, color: C.concrete, marginTop: 2 }}>{m.obs || "Pagamento"}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "JetBrains Mono", fontSize: 14, fontWeight: 700, color: C.ink }}>{brl(m.pago, 2)}</div>
              <div style={{ fontFamily: "JetBrains Mono", fontSize: 10, color: C.concrete, marginTop: 2 }}>{fmtData(m.data)}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── PÁGINA: PROGRESSO ───
function ProgressoPage({ model }) {
  return (
    <>
      <header style={{ marginBottom: 20 }}>
        <div style={eyebrow}>Execução física</div>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: -0.8, marginTop: 6 }}>Progresso</h1>
      </header>
      {model.progresso.length === 0 ? (
        <div style={{ ...panel, textAlign: "center", padding: "48px 24px" }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: C.blueprintSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <span style={{ fontSize: 20 }}>🏗️</span>
          </div>
          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 600, color: C.ink, marginBottom: 6 }}>Nenhum item de progresso ainda</div>
          <div style={{ fontFamily: "Inter", fontSize: 13.5, color: C.inkSoft, maxWidth: 380, margin: "0 auto", lineHeight: 1.5 }}>
            Quando o pedreiro avisar que algo ficou pronto (ex: "sapatas concluídas"), o item aparece aqui com status e responsável, cruzando execução física com o gasto da fase.
          </div>
        </div>
      ) : (
        <div style={{ ...panel, padding: 0, overflow: "hidden" }}>
          {model.progresso.map((p, i) => (
            <div key={i} style={{ padding: "14px 18px", borderBottom: i < model.progresso.length - 1 ? `1px solid ${C.line}` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "Inter", fontSize: 14, fontWeight: 600, color: C.ink }}>{p.item}</span>
                <StatusTag status={p.status} />
              </div>
              <div style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: C.concrete, marginTop: 3 }}>{p.etapa} · {p.responsavel}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ─── SUBCOMPONENTES ───
function DespesaRow({ d, last }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 18px", borderBottom: last ? "none" : `1px solid ${C.line}` }}>
      <span style={{ width: 8, height: 8, borderRadius: 2, background: CAT_COLORS[d.categoria] || C.concrete, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "Inter", fontSize: 14, fontWeight: 600, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.descricao}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 3, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 10.5, color: C.concrete }}>{d.categoria}</span>
          {d.fornecedor && <span style={meta}>· {d.fornecedor}</span>}
          {d.tipo === "Recorrente" && <span style={{ fontFamily: "Inter", fontSize: 9.5, fontWeight: 600, color: C.blueprint, background: C.blueprintSoft, padding: "1px 6px", borderRadius: 4 }}>RECORRENTE</span>}
          {d.frete === "Sim" && <span style={{ fontFamily: "Inter", fontSize: 9.5, fontWeight: 600, color: C.orange, background: C.orangeSoft, padding: "1px 6px", borderRadius: 4 }}>+ FRETE</span>}
        </div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontFamily: "JetBrains Mono", fontSize: 14, fontWeight: 700, color: C.ink }}>{brl(d.valor, 2)}</div>
        <div style={{ fontFamily: "JetBrains Mono", fontSize: 10, color: C.concrete, marginTop: 2 }}>{fmtData(d.data)}</div>
      </div>
    </div>
  );
}
function PhaseBar({ f, isMobile }) {
  const pctFill = Math.min(f.pct, 100);
  const barColor = f.estourou || f.pct > 85 ? C.orange : C.blueprint;
  return (
    <div>
      {isMobile ? (
        <div style={{ marginBottom: 7 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 14, fontWeight: 600, color: C.ink }}>{f.curto}</span>
            {f.estourou && <span style={{ fontFamily: "Inter", fontSize: 9.5, fontWeight: 600, color: C.orange, background: C.orangeSoft, padding: "1px 6px", borderRadius: 4 }}>ESTOUROU</span>}
            {!f.estourou && f.realizado === 0 && <span style={{ fontFamily: "Inter", fontSize: 9.5, fontWeight: 500, color: C.concrete, background: C.paper, padding: "1px 6px", borderRadius: 4 }}>não iniciada</span>}
          </div>
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: C.inkSoft }}>{brl(f.realizado, 0)} <span style={{ color: C.concrete }}>/ {brl(f.orcado, 0)}</span></span>
        </div>
      ) : (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 7 }}>
          <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 14, fontWeight: 600, color: C.ink }}>
            {f.curto}
            {f.estourou && <span style={{ marginLeft: 8, fontFamily: "Inter", fontSize: 10, fontWeight: 600, color: C.orange, background: C.orangeSoft, padding: "2px 7px", borderRadius: 4 }}>ESTOUROU</span>}
            {!f.estourou && f.realizado === 0 && <span style={{ marginLeft: 8, fontFamily: "Inter", fontSize: 10, fontWeight: 500, color: C.concrete, background: C.paper, padding: "2px 7px", borderRadius: 4 }}>não iniciada</span>}
          </span>
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.inkSoft }}>{brl(f.realizado, 0)} <span style={{ color: C.concrete }}>/ {brl(f.orcado, 0)}</span></span>
        </div>
      )}
      <div style={{ position: "relative", height: 22, background: C.paper, borderRadius: 4, overflow: "hidden", border: `1px solid ${C.line}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pctFill}%`, background: barColor, transition: "width 0.8s ease", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8 }}>
          {f.pct >= 12 && <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, fontWeight: 700, color: "#fff" }}>{f.pct.toFixed(0)}%</span>}
        </div>
        {f.pct < 12 && <span style={{ position: "absolute", left: `${pctFill}%`, top: "50%", transform: "translateY(-50%)", marginLeft: 8, fontFamily: "JetBrains Mono", fontSize: 11, fontWeight: 700, color: C.inkSoft }}>{f.pct.toFixed(0)}%</span>}
      </div>
    </div>
  );
}
function SectionTitle({ n, title, action, isMobile }) {
  return (
    <div style={{ display: "flex", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", borderBottom: `1px solid ${C.line}`, paddingBottom: 12, flexWrap: "wrap", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: C.blueprint, fontWeight: 700, letterSpacing: 1 }}>{n}</span>
        <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: isMobile ? 14 : 15, fontWeight: 600, color: C.ink }}>{title}</h2>
      </div>
      {action}
    </div>
  );
}
function FilterGroup({ label, options, value, onChange }) {
  return (
    <div>
      <div style={miniLabel}>{label}</div>
      <div style={{ display: "flex", gap: 5, marginTop: 6, flexWrap: "wrap" }}>
        {options.map((o) => <Chip key={o} active={value === o} onClick={() => onChange(o)}>{PHASE_SHORT[o] || o}</Chip>)}
      </div>
    </div>
  );
}
function Chip({ active, onClick, children }) {
  return <button onClick={onClick} style={{
    fontFamily: "Inter", fontSize: 12, fontWeight: active ? 600 : 500,
    color: active ? "#fff" : C.inkSoft, background: active ? C.blueprint : C.paper,
    border: `1px solid ${active ? C.blueprint : C.line}`, borderRadius: 20, padding: "5px 12px", cursor: "pointer", whiteSpace: "nowrap",
  }}>{children}</button>;
}
function LinkBtn({ onClick, children }) {
  return <button onClick={onClick} style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: C.blueprint, background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>{children}</button>;
}
function EmptyState({ texto }) {
  return <div style={{ padding: "40px 20px", textAlign: "center", fontFamily: "Inter", fontSize: 13.5, color: C.concrete }}>{texto}</div>;
}
function StatusTag({ status }) {
  const map = { "Concluído": [C.green, C.greenSoft], "Em andamento": [C.orange, C.orangeSoft], "Não iniciado": [C.concrete, C.paper] };
  const [c, bg] = map[status] || [C.concrete, C.paper];
  return <span style={{ fontFamily: "Inter", fontSize: 10, fontWeight: 600, color: c, background: bg, padding: "2px 8px", borderRadius: 4 }}>{status}</span>;
}
function StatusPill({ status }) {
  const map = {
    loading: { c: C.concrete, bg: C.paper, t: "conectando…", dot: C.concrete },
    live: { c: C.green, bg: C.greenSoft, t: "ao vivo", dot: C.green },
    snapshot: { c: C.blueprint, bg: C.blueprintSoft, t: "dados atuais", dot: C.blueprint },
  };
  const s = map[status] || map.loading;
  return <div style={{ display: "flex", alignItems: "center", gap: 7, background: s.bg, padding: "6px 12px", borderRadius: 20, border: `1px solid ${C.line}` }}>
    <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.dot }} />
    <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, fontWeight: 600, color: s.c }}>{s.t}</span>
  </div>;
}

// ─── ESTILOS ───
const wrap = { background: C.paper, minHeight: "100vh", fontFamily: "Inter, sans-serif" };
const panel = { background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: "22px 24px" };
const eyebrow = { fontFamily: "JetBrains Mono", fontSize: 11, color: C.orange, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 500 };
const miniLabel = { fontFamily: "JetBrains Mono", fontSize: 10.5, color: C.concrete, letterSpacing: 1, textTransform: "uppercase", fontWeight: 500 };
const meta = { fontFamily: "JetBrains Mono", fontSize: 10.5, color: C.concrete };
const tooltipStyle = { fontFamily: "JetBrains Mono", fontSize: 12, border: `1px solid ${C.line}`, borderRadius: 6 };
