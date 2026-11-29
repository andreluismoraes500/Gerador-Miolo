// Campo numérico que não "corrige" o valor enquanto a pessoa digita:
// guarda o texto digitado, aplica na hora só se já estiver dentro de min/max e ajusta ao sair do campo.
import { useState } from "react";

export default function NumInput({ value, onChange, onBlur, onFocus, min, max, ...resto }) {
  const [rascunho, setRascunho] = useState(null);
  if (value === undefined) return <input type="number" min={min} max={max} onChange={onChange} onBlur={onBlur} onFocus={onFocus} {...resto} />;
  const lo = min === undefined ? -Infinity : Number(min);
  const hi = max === undefined ? Infinity : Number(max);
  const envia = (v) => onChange?.({ target: { value: String(v) }, currentTarget: { value: String(v) } });
  return (
    <input
      type="number" min={min} max={max} {...resto}
      value={rascunho ?? (Number.isFinite(Number(value)) ? value : "")}
      onFocus={(e) => { setRascunho(String(value ?? "")); onFocus?.(e); }}
      onChange={(e) => {
        const t = e.target.value;
        setRascunho(t);
        const n = Number(t);
        if (t !== "" && Number.isFinite(n) && n >= lo && n <= hi) envia(t);
      }}
      onBlur={(e) => {
        const t = e.target.value;
        const n = Number(t);
        if (t !== "" && Number.isFinite(n)) { const c = Math.min(hi, Math.max(lo, n)); if (c !== Number(value)) envia(c); }
        setRascunho(null);
        onBlur?.(e);
      }}
    />
  );
}
