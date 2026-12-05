// Exporta um <svg> para PNG direto no canvas (bem mais rápido que clonar o DOM inteiro):
// as imagens do svg viram data-URL (com cache) e o svg é desenhado de uma vez.
const cache = new Map();
async function paraDataUrl(href) {
  if (!href || href.startsWith("data:")) return href;
  if (!cache.has(href)) {
    cache.set(href, fetch(href).then((r) => r.blob()).then((b) => new Promise((ok, no) => {
      const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(b);
    })));
  }
  return cache.get(href);
}

export async function svgParaCanvas(svg, px = 2000) {
  const clone = svg.cloneNode(true);
  clone.setAttribute("width", px); clone.setAttribute("height", px);
  clone.style.cssText = "";
  const imgs = [...clone.querySelectorAll("image")];
  await Promise.all(imgs.map(async (el) => {
    const h = el.getAttribute("href") || el.getAttributeNS("http://www.w3.org/1999/xlink", "href");
    el.removeAttribute("xlink:href");
    el.setAttribute("href", await paraDataUrl(h));
  }));
  const xml = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const cv = document.createElement("canvas"); cv.width = px; cv.height = px;
    cv.getContext("2d").drawImage(img, 0, 0, px, px);
    return cv;
  } finally { URL.revokeObjectURL(url); }
}
