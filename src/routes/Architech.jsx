import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../ui/api.js";
import { clearSession, getToken } from "../lib/auth.js";

const fmtDate = (s) => {
  if (!s) return "—";
  try { return new Date(s).toLocaleDateString(); } catch { return s; }
};

const RiskBadge = ({ level, score }) => {
  const label = level === "high" ? "Alto" : level === "low" ? "Baixo" : "Médio";
  const bg =
    level === "high" ? "rgba(200, 40, 40, 0.12)" :
    level === "low" ? "rgba(20, 140, 80, 0.12)" :
    "rgba(210, 150, 20, 0.14)";
  const color =
    level === "high" ? "rgb(200, 40, 40)" :
    level === "low" ? "rgb(20, 140, 80)" :
    "rgb(170, 110, 0)";
  return (
    <span style={{
      padding: "6px 10px",
      borderRadius: 999,
      background: bg,
      color,
      fontSize: 12,
      fontWeight: 600,
      display: "inline-flex",
      alignItems: "center",
      gap: 6
    }}>
      Risco {label} • {score}
    </span>
  );
};

const Card = ({ children, onClick }) => (
  <div
    onClick={onClick}
    style={{
      border: "1px solid rgba(0,0,0,0.06)",
      borderRadius: 14,
      padding: 16,
      background: "white",
      boxShadow: "0 10px 24px rgba(0,0,0,0.04)",
      cursor: onClick ? "pointer" : "default",
      transition: "transform 150ms ease, box-shadow 150ms ease"
    }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 14px 32px rgba(0,0,0,0.06)"; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0px)"; e.currentTarget.style.boxShadow = "0 10px 24px rgba(0,0,0,0.04)"; }}
  >
    {children}
  </div>
);

export default function Architech() {
  const nav = useNavigate();
  const token = getToken();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    name: "",
    brand_name: "",
    shopping_name: "",
    city: "",
    segment: "moda",
    area_m2: "",
    work_type: "nova",
    contract_signed: false,
    opening_date: ""
  });

  const canSubmit = useMemo(() => {
    return form.name.trim().length >= 2 && form.brand_name.trim() && form.shopping_name.trim() && form.city.trim();
  }, [form]);

  useEffect(() => {
    if (!token) nav("/auth");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const load = async () => {
    setLoading(true);
    try {
      const r = await apiFetch("/api/v1/architech/projects", { method: "GET" });
      setItems(r.items || []);
    } catch (e) {
      if ((e && e.status) === 401) {
        clearSession();
        nav("/auth");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createProject = async () => {
    if (!canSubmit) return;
    setCreating(true);
    try {
      const payload = {
        ...form,
        area_m2: form.area_m2 ? Number(form.area_m2) : null,
        opening_date: form.opening_date || null
      };
      const r = await apiFetch("/api/v1/architech/projects", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      await load();
      // redirect to Orkio thread chat for now (Arquitech UI will evolve)
      nav("/app");
      return r;
    } catch (e) {
      alert("Falha ao criar projeto. Verifique campos e tente novamente.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "rgba(245,246,248,1)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.6, color: "#1e1e1e" }}>Arquitech</div>
            <div style={{ marginTop: 6, color: "rgba(0,0,0,0.6)" }}>Implantação de Lojas em Shopping Centers • <span style={{ fontWeight: 600 }}>Powered by Orkio</span></div>
          </div>
          <button
            onClick={() => document.getElementById("architech-create").showModal()}
            style={{
              border: "1px solid rgba(0,0,0,0.08)",
              background: "white",
              padding: "10px 14px",
              borderRadius: 12,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            + Novo Projeto
          </button>
        </div>

        <div style={{ marginTop: 18 }}>
          {loading ? (
            <div style={{ padding: 18, color: "rgba(0,0,0,0.6)" }}>Carregando…</div>
          ) : items.length === 0 ? (
            <Card>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#1e1e1e" }}>Nenhum projeto ainda</div>
              <div style={{ marginTop: 8, color: "rgba(0,0,0,0.62)", lineHeight: 1.5 }}>
                Crie seu primeiro projeto de implantação em shopping. Depois você poderá anexar o manual técnico e gerar o checklist automaticamente.
              </div>
              <div style={{ marginTop: 14 }}>
                <button
                  onClick={() => document.getElementById("architech-create").showModal()}
                  style={{ border: "0", background: "#1C3F95", color: "white", padding: "10px 14px", borderRadius: 12, fontWeight: 800, cursor: "pointer" }}
                >
                  Criar Projeto
                </button>
              </div>
            </Card>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
              {items.map((p) => (
                <Card key={p.id} onClick={() => nav("/app")}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 16, fontWeight: 900, color: "#1e1e1e", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {p.name}
                      </div>
                      <div style={{ marginTop: 6, color: "rgba(0,0,0,0.62)", fontSize: 13 }}>
                        {p.shopping_name} • {p.city}
                      </div>
                    </div>
                    <RiskBadge level={p.risk_level} score={p.risk_score} />
                  </div>

                  <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", color: "rgba(0,0,0,0.72)", fontSize: 13 }}>
                    <div>Área: <b>{p.area_m2 ?? "—"}</b> m²</div>
                    <div>Inaug.: <b>{fmtDate(p.opening_date)}</b></div>
                  </div>

                  <div style={{ marginTop: 10, color: "rgba(0,0,0,0.62)", fontSize: 13 }}>
                    Status: <b style={{ color: "#1e1e1e" }}>{p.status}</b>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: 18, color: "rgba(0,0,0,0.45)", fontSize: 12 }}>
          Dica: neste MVP, ao abrir um projeto você ainda navega para o Console do Orkio (/app). A UI completa de Projeto/Checklist/Timeline entra no próximo patch.
        </div>
      </div>

      <dialog id="architech-create" style={{ border: "0", borderRadius: 16, padding: 0, width: "min(680px, 92vw)" }}>
        <div style={{ padding: 18, background: "white" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900 }}>Novo Projeto (Shopping)</div>
            <button onClick={() => document.getElementById("architech-create").close()} style={{ border: "0", background: "transparent", fontSize: 20, cursor: "pointer" }}>×</button>
          </div>

          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Nome do Projeto</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Loja X — Shopping Y"
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }} />
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Marca</span>
              <input value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
                placeholder="Ex: Minha Marca"
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Shopping</span>
              <input value={form.shopping_name} onChange={(e) => setForm({ ...form, shopping_name: e.target.value })}
                placeholder="Ex: Iguatemi"
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Cidade</span>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Ex: Porto Alegre"
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Segmento</span>
              <select value={form.segment} onChange={(e) => setForm({ ...form, segment: e.target.value })}
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }}>
                <option value="moda">Moda</option>
                <option value="alimentacao">Alimentação</option>
                <option value="servico">Serviço</option>
                <option value="outros">Outros</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Área (m²)</span>
              <input value={form.area_m2} onChange={(e) => setForm({ ...form, area_m2: e.target.value })}
                placeholder="Ex: 120"
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Tipo</span>
              <select value={form.work_type} onChange={(e) => setForm({ ...form, work_type: e.target.value })}
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }}>
                <option value="nova">Nova</option>
                <option value="retrofit">Retrofit</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.62)" }}>Inauguração (opcional)</span>
              <input type="date" value={form.opening_date} onChange={(e) => setForm({ ...form, opening_date: e.target.value })}
                style={{ padding: 10, borderRadius: 12, border: "1px solid rgba(0,0,0,0.10)" }} />
            </label>

            <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 22 }}>
              <input type="checkbox" checked={form.contract_signed} onChange={(e) => setForm({ ...form, contract_signed: e.target.checked })} />
              <span style={{ fontSize: 13, color: "rgba(0,0,0,0.72)" }}>Contrato já assinado</span>
            </label>
          </div>

          <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button onClick={() => document.getElementById("architech-create").close()}
              style={{ border: "1px solid rgba(0,0,0,0.10)", background: "white", padding: "10px 14px", borderRadius: 12, fontWeight: 700, cursor: "pointer" }}>
              Cancelar
            </button>
            <button disabled={!canSubmit || creating} onClick={createProject}
              style={{
                border: "0",
                background: !canSubmit || creating ? "rgba(0,0,0,0.20)" : "#1C3F95",
                color: "white",
                padding: "10px 14px",
                borderRadius: 12,
                fontWeight: 800,
                cursor: !canSubmit || creating ? "not-allowed" : "pointer"
              }}>
              {creating ? "Criando…" : "Criar"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
