import { tl } from "../i18n";
// Presets de cena do Mockup Multi-Cenas. Cada cena traz a foto de fundo (aqui geradas em SVG, para funcionar
// sem arquivos externos), a posição da capa e a iluminação. Para usar uma foto real, troque `backgroundUrl`.

const svgUri = (s) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;
const turb = (id, f, o = 3, extra = "") => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${o}" seed="7" ${extra}/><feColorMatrix type="saturate" values="0"/></filter>`;

const folha = (x, y, r, c, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${15 * s}" transform="rotate(${r} ${x} ${y})" fill="${c}"/>`;
const galho = (pts, cor, cor2) => pts.map(([x, y, r], i) => folha(x, y, r, i % 2 ? cor : cor2, 1 + (i % 3) * 0.15)).join("");

function fundoNoiva() {
  const ramo = galho([[150, 980, -60], [190, 930, 30], [215, 880, -50], [255, 840, 40], [290, 790, -45], [335, 750, 35], [385, 712, -40], [440, 680, 30]], "#9fb59c", "#b9ccb4");
  const ramo2 = galho([[1060, 160, 130], [1020, 215, 40], [990, 265, 120], [950, 305, 30], [905, 345, 125], [860, 375, 35]], "#8fa88d", "#adc2a8");
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200"><defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#faf3ec"/><stop offset=".55" stop-color="#efe3d6"/><stop offset="1" stop-color="#e2d2c3"/></linearGradient>
<radialGradient id="p" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#f6c9d3"/><stop offset=".6" stop-color="#e9a2b5"/><stop offset="1" stop-color="#d27a95"/></radialGradient>
<linearGradient id="fita" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c3cf"/><stop offset=".5" stop-color="#ecaabc"/><stop offset="1" stop-color="#d98aa3"/></linearGradient>
<radialGradient id="ouro" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff1bd"/><stop offset=".5" stop-color="#d9ae4a"/><stop offset="1" stop-color="#8a6417"/></radialGradient>
<filter id="b8"><feGaussianBlur stdDeviation="8"/></filter><filter id="b24"><feGaussianBlur stdDeviation="24"/></filter><filter id="b3"><feGaussianBlur stdDeviation="3"/></filter>
${turb("n", "0.9 0.03", 2)}${turb("n2", "0.03 0.9", 2)}</defs>
<rect width="1600" height="1200" fill="url(#g)"/>
<rect width="1600" height="1200" filter="url(#n)" opacity=".13"/><rect width="1600" height="1200" filter="url(#n2)" opacity=".13"/>
<polygon points="900,0 1600,0 1600,700 1000,0" fill="#fff" opacity=".35" filter="url(#b24)"/>
<g filter="url(#b3)" opacity=".95">${ramo}${ramo2}</g>
<g filter="url(#b8)" opacity=".7"><circle cx="140" cy="1040" r="170" fill="url(#p)"/><circle cx="1480" cy="150" r="140" fill="url(#p)"/></g>
<g><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(0 150 1040)" fill="url(#p)" opacity=".9"/><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(45 150 1040)" fill="url(#p)" opacity=".9"/><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(90 150 1040)" fill="url(#p)" opacity=".9"/><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(135 150 1040)" fill="url(#p)" opacity=".9"/><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(180 150 1040)" fill="url(#p)" opacity=".9"/><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(225 150 1040)" fill="url(#p)" opacity=".9"/><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(270 150 1040)" fill="url(#p)" opacity=".9"/><ellipse cx="150" cy="968.0" rx="51.0" ry="75.0" transform="rotate(315 150 1040)" fill="url(#p)" opacity=".9"/><circle cx="150" cy="1040" r="39.0" fill="#f9dbe2"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(0 1480 150)" fill="url(#p)" opacity=".9"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(45 1480 150)" fill="url(#p)" opacity=".9"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(90 1480 150)" fill="url(#p)" opacity=".9"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(135 1480 150)" fill="url(#p)" opacity=".9"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(180 1480 150)" fill="url(#p)" opacity=".9"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(225 1480 150)" fill="url(#p)" opacity=".9"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(270 1480 150)" fill="url(#p)" opacity=".9"/><ellipse cx="1480" cy="92.4" rx="40.8" ry="60.0" transform="rotate(315 1480 150)" fill="url(#p)" opacity=".9"/><circle cx="1480" cy="150" r="31.2" fill="#f9dbe2"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(0 300 1150)" fill="url(#p)" opacity=".9"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(45 300 1150)" fill="url(#p)" opacity=".9"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(90 300 1150)" fill="url(#p)" opacity=".9"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(135 300 1150)" fill="url(#p)" opacity=".9"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(180 300 1150)" fill="url(#p)" opacity=".9"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(225 300 1150)" fill="url(#p)" opacity=".9"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(270 300 1150)" fill="url(#p)" opacity=".9"/><ellipse cx="300" cy="1111.6" rx="27.200000000000003" ry="40.0" transform="rotate(315 300 1150)" fill="url(#p)" opacity=".9"/><circle cx="300" cy="1150" r="20.8" fill="#f9dbe2"/></g>
<g transform="rotate(-24 1380 1000)"><rect x="1000" y="975" width="760" height="64" fill="#000" opacity=".12" filter="url(#b8)"/><rect x="1000" y="965" width="760" height="64" fill="url(#fita)"/><rect x="1000" y="965" width="760" height="10" fill="#fff" opacity=".35"/></g>
<ellipse cx="1330" cy="930" rx="96" ry="26" fill="#000" opacity=".18" filter="url(#b8)"/><ellipse cx="1330" cy="905" rx="92" ry="60" fill="#f6efe6"/><ellipse cx="1330" cy="898" rx="70" ry="42" fill="#e9dfd2"/>
<circle cx="1304" cy="896" r="20" fill="none" stroke="url(#ouro)" stroke-width="8"/><circle cx="1352" cy="900" r="20" fill="none" stroke="url(#ouro)" stroke-width="8"/>
<g transform="rotate(-62 220 560)"><rect x="40" y="552" width="360" height="14" rx="7" fill="#000" opacity=".2" filter="url(#b3)" transform="translate(6 10)"/><rect x="40" y="552" width="360" height="14" rx="7" fill="url(#ouro)"/><rect x="40" y="553" width="360" height="3" fill="#fff" opacity=".6"/></g>
</svg>`);
}

// Props reutilizáveis (vista de cima). Luz natural vem do canto superior esquerdo → sombras para baixo/direita.
let _uid = 0;
function xicara(cx, cy, r, liquido = ["#9a6b44", "#5b3519", "#2e170a"]) {
  const u = `x${_uid++}`;
  return `<defs>
<radialGradient id="${u}a" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#ece7df"/><stop offset="1" stop-color="#cfc8bc"/></radialGradient>
<radialGradient id="${u}b" cx=".62" cy=".66" r=".85"><stop offset="0" stop-color="#fbf9f5"/><stop offset=".65" stop-color="#e4ded4"/><stop offset="1" stop-color="#b9b1a4"/></radialGradient>
<radialGradient id="${u}c" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${liquido[0]}"/><stop offset=".6" stop-color="${liquido[1]}"/><stop offset="1" stop-color="${liquido[2]}"/></radialGradient>
<linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cdc6ba"/></linearGradient>
<filter id="${u}s1"><feGaussianBlur stdDeviation="${r * 0.14}"/></filter><filter id="${u}s2"><feGaussianBlur stdDeviation="${r * 0.04}"/></filter><filter id="${u}s3"><feGaussianBlur stdDeviation="${r * 0.025}"/></filter>
<clipPath id="${u}l"><circle cx="${cx}" cy="${cy}" r="${r * 0.43}"/></clipPath></defs>
<g>
<ellipse cx="${cx + r * 0.38}" cy="${cy + r * 0.44}" rx="${r * 1.05}" ry="${r * 1.0}" fill="#2a1a0e" opacity=".22" filter="url(#${u}s1)"/>
<ellipse cx="${cx + r * 0.12}" cy="${cy + r * 0.15}" rx="${r * 1.0}" ry="${r * 0.98}" fill="#2a1a0e" opacity=".32" filter="url(#${u}s2)"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${u}a)"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.97}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="${r * 0.02}"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.8}" fill="none" stroke="#b9b1a4" stroke-opacity=".5" stroke-width="${r * 0.025}"/>
<ellipse cx="${cx + r * 0.9}" cy="${cy + r * 0.05}" rx="${r * 0.28}" ry="${r * 0.18}" fill="#2a1a0e" opacity=".3" filter="url(#${u}s2)" transform="translate(${r * 0.07} ${r * 0.09})"/>
<path d="M${cx + r * 0.58} ${cy - r * 0.16} h${r * 0.3} a${r * 0.2} ${r * 0.2} 0 0 1 0 ${r * 0.36} h${-r * 0.3}" fill="none" stroke="url(#${u}h)" stroke-width="${r * 0.15}" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="url(#${u}b)"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.58}" fill="none" stroke="#fff" stroke-width="${r * 0.025}" opacity=".9"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="url(#${u}a)"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.46}" fill="#000" opacity=".12"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.43}" fill="url(#${u}c)"/>
<g clip-path="url(#${u}l)"><circle cx="${cx}" cy="${cy}" r="${r * 0.43}" fill="none" stroke="#e9cfa8" stroke-opacity=".5" stroke-width="${r * 0.05}" filter="url(#${u}s3)"/>
<path d="M${cx - r * 0.32} ${cy - r * 0.2} q${r * 0.22} ${-r * 0.2} ${r * 0.45} ${-r * 0.1} q${-r * 0.12} ${r * 0.2} ${-r * 0.1} ${r * 0.34} q${-r * 0.22} ${-r * 0.02} ${-r * 0.35} ${-r * 0.24}z" fill="#fff" opacity=".42" filter="url(#${u}s3)"/>
<circle cx="${cx + r * 0.16}" cy="${cy + r * 0.12}" r="${r * 0.07}" fill="#f3dcb8" opacity=".35" filter="url(#${u}s3)"/></g>
<path d="M${cx - r * 0.78} ${cy - r * 0.35} A${r * 0.86} ${r * 0.86} 0 0 1 ${cx - r * 0.3} ${cy - r * 0.8}" fill="none" stroke="#fff" stroke-width="${r * 0.04}" stroke-linecap="round" opacity=".8" filter="url(#${u}s3)"/>
</g>`;
}
function caneta(x, y, len, rot) {
  const u = `c${_uid++}`; const w = len * 0.045;
  return `<defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d4f12"/><stop offset=".25" stop-color="#f3dc8e"/><stop offset=".5" stop-color="#c79a35"/><stop offset="1" stop-color="#6b4c10"/></linearGradient>
<linearGradient id="${u}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1b1e"/><stop offset=".3" stop-color="#5a5a60"/><stop offset=".6" stop-color="#2a2a2e"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient>
<filter id="${u}b1"><feGaussianBlur stdDeviation="${w * 0.9}"/></filter><filter id="${u}b2"><feGaussianBlur stdDeviation="${w * 0.25}"/></filter></defs>
<g transform="rotate(${rot} ${x} ${y})">
<rect x="${x + w * 1.6}" y="${y + w * 2.4}" width="${len}" height="${w}" rx="${w / 2}" fill="#2a1a0e" opacity=".22" filter="url(#${u}b1)"/>
<rect x="${x + w * 0.5}" y="${y + w * 0.8}" width="${len}" height="${w}" rx="${w / 2}" fill="#2a1a0e" opacity=".35" filter="url(#${u}b2)"/>
<rect x="${x}" y="${y}" width="${len * 0.78}" height="${w}" rx="${w / 2}" fill="url(#${u}k)"/>
<rect x="${x + len * 0.78}" y="${y}" width="${len * 0.14}" height="${w}" fill="url(#${u}g)"/>
<rect x="${x + len * 0.8}" y="${y - w * 0.12}" width="${len * 0.025}" height="${w * 1.24}" fill="url(#${u}g)"/>
<path d="M${x + len * 0.92} ${y} L${x + len} ${y + w * 0.42} L${x + len * 0.92} ${y + w}z" fill="url(#${u}g)"/>
<rect x="${x + w * 0.6}" y="${y - w * 0.28}" width="${len * 0.3}" height="${w * 0.22}" rx="${w * 0.1}" fill="url(#${u}g)"/>
<rect x="${x + w}" y="${y + w * 0.14}" width="${len * 0.7}" height="${w * 0.13}" rx="${w * 0.07}" fill="#fff" opacity=".35"/></g>`;
}
const ramoEuc = (x, y, rot, c1 = "#9db39a", c2 = "#b7c9b2") => {
  const u = `e${_uid++}`;
  let f = ""; for (let i = 0; i < 9; i++) { const t = i / 8; f += `<ellipse cx="${x + 40 + i * 42}" cy="${y + Math.sin(i) * 3 - 22}" rx="30" ry="18" transform="rotate(-25 ${x + 40 + i * 42} ${y - 22})" fill="${i % 2 ? c1 : c2}"/><ellipse cx="${x + 62 + i * 42}" cy="${y + 24}" rx="30" ry="18" transform="rotate(25 ${x + 62 + i * 42} ${y + 24})" fill="${i % 2 ? c2 : c1}"/>`; }
  return `<defs><filter id="${u}b"><feGaussianBlur stdDeviation="9"/></filter><filter id="${u}s"><feGaussianBlur stdDeviation="1"/></filter></defs><g transform="rotate(${rot} ${x} ${y})"><g transform="translate(22 30)" opacity=".28" filter="url(#${u}b)">${f}</g><path d="M${x} ${y} Q${x + 200} ${y - 12} ${x + 420} ${y + 4}" stroke="#7f6a4d" stroke-width="4" fill="none"/><g filter="url(#${u}s)">${f}</g></g>`;
};
const vinheta = `<radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2b1b10" stop-opacity=".38"/></radialGradient>`;

function fundoMadeira() {
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200"><defs>
<linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6cfae"/><stop offset=".5" stop-color="#d6b78f"/><stop offset="1" stop-color="#c5a173"/></linearGradient>
<filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0025 0.11" numOctaves="5" seed="3"/><feColorMatrix values="0 0 0 0 .52  0 0 0 0 .36  0 0 0 0 .2  0 0 0 1.5 -.55"/></filter>
<filter id="gr2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0008 0.35" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .16  0 0 0 1 -.4"/></filter>
<filter id="gr3" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/><feColorMatrix type="saturate" values="0"/></filter>
<filter id="b2"><feGaussianBlur stdDeviation="2"/></filter><filter id="b30"><feGaussianBlur stdDeviation="26"/></filter>
<radialGradient id="luz" cx=".05" cy=".02" r=".95"><stop offset="0" stop-color="#fff6e3" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>${vinheta}</defs>
<rect width="1600" height="1200" fill="url(#w)"/><rect width="1600" height="1200" filter="url(#gr)" opacity=".7"/><rect width="1600" height="1200" filter="url(#gr2)" opacity=".5"/><rect width="1600" height="1200" filter="url(#gr3)" opacity=".05"/>
<g><line x1="0" y1="300" x2="1600" y2="300" stroke="#8a6a45" stroke-opacity=".55" stroke-width="2.5"/><line x1="0" y1="303" x2="1600" y2="303" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
<line x1="0" y1="610" x2="1600" y2="610" stroke="#8a6a45" stroke-opacity=".55" stroke-width="2.5"/><line x1="0" y1="613" x2="1600" y2="613" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
<line x1="0" y1="905" x2="1600" y2="905" stroke="#8a6a45" stroke-opacity=".55" stroke-width="2.5"/><line x1="0" y1="908" x2="1600" y2="908" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
<line x1="520" y1="0" x2="520" y2="300" stroke="#8a6a45" stroke-opacity=".4" stroke-width="2"/><line x1="1180" y1="300" x2="1180" y2="610" stroke="#8a6a45" stroke-opacity=".4" stroke-width="2"/><line x1="300" y1="610" x2="300" y2="905" stroke="#8a6a45" stroke-opacity=".4" stroke-width="2"/></g>
<g opacity=".3" filter="url(#b30)"><polygon points="-100,-50 700,-50 1100,1300 300,1300" fill="#fffaf0"/></g>
<g opacity=".22" filter="url(#b2)"><ellipse cx="260" cy="150" rx="40" ry="14" fill="#6a4a2a" transform="rotate(20 260 150)"/></g>
${xicara(1340, 330, 190)}
${caneta(40, 1110, 290, -14)}
${ramoEuc(1010, 1040, -8)}
<rect width="1600" height="1200" fill="url(#luz)"/><rect width="1600" height="1200" fill="url(#vg)"/></svg>`);
}

function fundoMarmore() {
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200"><defs>
<linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfaf8"/><stop offset="1" stop-color="#e9e7e3"/></linearGradient>
<filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.004 0.009" numOctaves="5" seed="8"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .43  0 0 0 0 .46  -11 0 0 0 1.35"/></filter>
<filter id="v2" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.012 0.006" numOctaves="4" seed="21"/><feColorMatrix values="0 0 0 0 .6  0 0 0 0 .6  0 0 0 0 .62  -10 0 0 0 1.05"/></filter>
<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/></filter>
<radialGradient id="luz" cx=".05" cy=".02" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#202733" stop-opacity=".12"/></radialGradient>
<radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1c2230" stop-opacity=".25"/></radialGradient><filter id="b30"><feGaussianBlur stdDeviation="26"/></filter></defs>
<rect width="1600" height="1200" fill="url(#m)"/><rect width="1600" height="1200" filter="url(#v)" opacity=".55"/><rect width="1600" height="1200" filter="url(#v2)" opacity=".28"/><rect width="1600" height="1200" filter="url(#n)" opacity=".035"/>
<g opacity=".4" filter="url(#b30)"><polygon points="-100,-50 650,-50 1000,1300 250,1300" fill="#fff"/></g>
${xicara(1330, 320, 180, ["#d8b36e", "#a67a33", "#6e4a15"])}
${caneta(40, 1110, 290, -14)}
${ramoEuc(980, 1010, -10)}
<rect width="1600" height="1200" fill="url(#luz)"/><rect width="1600" height="1200" fill="url(#vg)"/></svg>`);
}

function fundoOffice() {
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600"><defs>
<linearGradient id="d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eceae6"/><stop offset="1" stop-color="#d9d6d0"/></linearGradient>
${turb("n", "0.7", 3)}<filter id="b12"><feGaussianBlur stdDeviation="12"/></filter><filter id="b3"><feGaussianBlur stdDeviation="3"/></filter>
<linearGradient id="tela" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3f48"/><stop offset="1" stop-color="#1e2127"/></linearGradient>
<radialGradient id="luz" cx=".15" cy=".05" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient></defs>
<rect width="1200" height="1600" fill="url(#d)"/><rect width="1200" height="1600" filter="url(#n)" opacity=".08"/>
<g transform="translate(40 30)"><rect x="0" y="0" width="560" height="340" rx="18" fill="#000" opacity=".25" filter="url(#b12)" transform="translate(16 22)"/><rect width="560" height="340" rx="18" fill="#c9ccd2"/><rect x="18" y="18" width="524" height="304" rx="8" fill="url(#tela)"/><rect x="40" y="46" width="200" height="14" fill="#4aa3df" opacity=".7"/><rect x="40" y="74" width="320" height="10" fill="#fff" opacity=".18"/><rect x="40" y="96" width="260" height="10" fill="#fff" opacity=".18"/></g>
<g transform="translate(860 1180)"><ellipse cx="90" cy="250" rx="130" ry="30" fill="#000" opacity=".25" filter="url(#b12)"/><path d="M20 90 h140 l-18 160 h-104z" fill="#d8d2c8"/><path d="M20 90 h140 l-4 28 h-132z" fill="#bdb6aa"/>
<g fill="#5d8a5b"><ellipse cx="90" cy="30" rx="26" ry="70" transform="rotate(-8 90 90)"/><ellipse cx="45" cy="50" rx="22" ry="60" transform="rotate(-38 90 90)"/><ellipse cx="135" cy="50" rx="22" ry="60" transform="rotate(38 90 90)"/><ellipse cx="90" cy="30" rx="10" ry="60" fill="#79a876"/></g></g>
<g transform="translate(70 1340)"><ellipse cx="120" cy="140" rx="130" ry="26" fill="#000" opacity=".22" filter="url(#b12)"/><rect x="0" y="0" width="200" height="140" rx="14" fill="#fff"/><rect x="0" y="0" width="200" height="30" rx="14" fill="#e9e7e2"/><path d="M200 30 h40 a30 30 0 0 1 0 70 h-40" fill="none" stroke="#fff" stroke-width="18"/></g>
<g transform="rotate(-70 1050 700)"><rect x="840" y="690" width="340" height="16" rx="8" fill="#000" opacity=".25" filter="url(#b3)" transform="translate(6 10)"/><rect x="840" y="690" width="340" height="16" rx="8" fill="#e8c97a"/><rect x="840" y="692" width="340" height="4" fill="#fff" opacity=".5"/></g>
<rect width="1200" height="1600" fill="url(#luz)"/></svg>`);
}

function fundoCatalogo() {
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200"><defs>
<radialGradient id="r" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1f0ee"/><stop offset="1" stop-color="#d4d2ce"/></radialGradient>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e8e5" stop-opacity="0"/><stop offset="1" stop-color="#c9c6c0" stop-opacity=".6"/></linearGradient>
${turb("n", "0.8", 2)}</defs><rect width="1600" height="1200" fill="url(#r)"/><rect y="700" width="1600" height="500" fill="url(#h)"/><rect width="1600" height="1200" filter="url(#n)" opacity=".05"/></svg>`);
}

export const PRESETS_CENA = [
  { id: "noiva", name: "Estúdio Noiva / Minimalista", backgroundUrl: fundoNoiva(), aspectRatio: "4 / 3",
    coverTransform: { top: 13, left: 33, width: 36, height: 70, rotate: -4, borderRadius: 1.2 },
    lighting: { lightAngle: 125, highlightOpacity: 0.32, shadowOpacity: 0.34, paperTexture: "linen", ambientTint: "#f5d9d0" } },
  { id: "madeira", name: "Carvalho Claro & Café", backgroundUrl: fundoMadeira(), aspectRatio: "4 / 3",
    coverTransform: { top: 12, left: 25, width: 38, height: 72, rotate: 3, borderRadius: 1.2 },
    lighting: { lightAngle: 135, highlightOpacity: 0.26, shadowOpacity: 0.42, paperTexture: "linen", ambientTint: "#f3dcb8" } },
  { id: "marmore", name: "Mármore & Chá", backgroundUrl: fundoMarmore(), aspectRatio: "4 / 3",
    coverTransform: { top: 12, left: 26, width: 38, height: 72, rotate: -3, borderRadius: 1.2 },
    lighting: { lightAngle: 130, highlightOpacity: 0.3, shadowOpacity: 0.3, paperTexture: "linen", ambientTint: "#eef0f4" } },
  { id: "office", name: "Home Office Clean", backgroundUrl: fundoOffice(), aspectRatio: "3 / 4",
    coverTransform: { top: 20, left: 22, width: 50, height: 56, rotate: -2, borderRadius: 1.2 },
    lighting: { lightAngle: 120, highlightOpacity: 0.28, shadowOpacity: 0.36, paperTexture: "smooth", ambientTint: "#dfe8f2" } },
  { id: "catalogo", name: "Estúdio Catálogo Puro", backgroundUrl: fundoCatalogo(), aspectRatio: "4 / 3",
    coverTransform: { top: 9, left: 30, width: 40, height: 80, rotate: 0, borderRadius: 1 },
    lighting: { lightAngle: 135, highlightOpacity: 0.22, shadowOpacity: 0.3, paperTexture: "smooth", ambientTint: "#ffffff" } },
].map((p) => ({ ...p, thumbnailUrl: p.backgroundUrl }));

// Cores do fio (as mesmas do mockup de agenda anterior).
export const FIOS = [
  { nome: tl("Branco"), cor: "#f4f4f2" }, { nome: tl("Prata"), cor: "#c4c8ce" }, { nome: tl("Dourado"), cor: "#d4a63c" }, { nome: tl("Rosé gold"), cor: "#d9a08f" },
  { nome: tl("Cobre"), cor: "#b8693a" }, { nome: tl("Preto"), cor: "#26272b" }, { nome: tl("Azul"), cor: "#2f6fd0" }, { nome: tl("Rosa"), cor: "#e86a9a" },
  { nome: tl("Vermelho"), cor: "#c9243a" }, { nome: tl("Verde"), cor: "#3f9a6a" }, { nome: tl("Roxo"), cor: "#7b5cc4" }, { nome: tl("Laranja"), cor: "#ef8a2f" },
];
const NOMES_METAL = { silver: "#c4c8ce", gold: "#d4a63c", "rose-gold": "#d9a08f", black: "#26272b", bronze: "#b8693a" };
// Aceita nome (silver/gold/rose-gold/black/bronze) ou cor #hex.
export const corMetal = (m) => NOMES_METAL[m] || (/^#[0-9a-f]{3,6}$/i.test(m) ? m : "#d4a63c");

export const razao = (s) => { const [a, b] = String(s).split("/").map(Number); return a / b; };

// Texturas sutis de papel (SVG como imagem de fundo, misturadas com multiply).
export const TEXTURAS = {
  matte: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .4 0 0 0 .9 -.25"/></filter><rect width="400" height="400" filter="url(#f)"/></svg>`),
  linen: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><filter id="a"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .3 0 0 0 1.4 -.5"/></filter><filter id="b"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .3 0 0 0 1.4 -.5"/></filter><rect width="400" height="400" filter="url(#a)"/><rect width="400" height="400" filter="url(#b)"/></svg>`),
  smooth: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .35 -.08"/></filter><rect width="400" height="400" filter="url(#f)"/></svg>`),
};
