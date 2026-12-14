// Browser-only: turn the on-page planisphere into a downloadable "card" (a 4:5 plate).
// Built with DOM APIs (textContent, setAttribute), so names from GitHub are always escaped.
// Fonts are embedded as data URIs so the file looks right anywhere, even offline.

export interface CardInfo {
  name: string;
  login: string;
  year: number;
  total: number;
  streak: number;
  archetype: string;
  url: string;
}

const NS = "http://www.w3.org/2000/svg";
const W = 1200;
const H = 1500;
const PAPER = "#efe8d8";
const INK = "#1b2340";
const INK_2 = "#3b4361";
const VERMILION = "#cf4527";

// Presentation properties copied from the page's computed styles onto the clone,
// so CSS variables and classes resolve to real values in the standalone file.
const STYLE_PROPS = ["fill", "stroke", "opacity", "stroke-width", "font-family", "font-size", "font-weight", "letter-spacing"];

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, text?: string) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Clone the planisphere with every style inlined. */
function inlineClone(source: SVGSVGElement): SVGSVGElement {
  const clone = source.cloneNode(true) as SVGSVGElement;
  const from = [source, ...source.querySelectorAll("*")];
  const to = [clone, ...clone.querySelectorAll("*")];
  from.forEach((node, i) => {
    const target = to[i] as SVGElement;
    const cs = getComputedStyle(node);
    const style = STYLE_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";");
    target.setAttribute("style", style);
    target.removeAttribute("class");
    // Attributes like fill="var(--ink)" mean nothing outside the page.
    for (const attr of ["fill", "stroke"]) {
      if (target.getAttribute(attr)?.includes("var(")) target.removeAttribute(attr);
    }
  });
  clone.querySelectorAll("title").forEach((t) => t.remove()); // per-star hover titles
  return clone;
}

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

/** Embed the Latin subsets of the site's fonts (same-origin files, already cached). */
async function embeddedFonts(): Promise<string> {
  const rules: CSSFontFaceRule[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let list: CSSRuleList;
    try {
      list = sheet.cssRules;
    } catch {
      continue; // cross-origin sheet
    }
    for (const rule of Array.from(list)) if (rule instanceof CSSFontFaceRule) rules.push(rule);
  }
  const wanted = rules.filter((r) => {
    const family = r.style.getPropertyValue("font-family");
    // Browsers normalise the range ("U+0000-00FF" may read back as "U+0-FF")
    const latin = /^U\+0+-0*FF\b/i.test(r.style.getPropertyValue("unicode-range").trim());
    return latin && /plex mono|fraunces/i.test(family);
  });

  const faces = await Promise.all(
    wanted.map(async (r) => {
      const src = r.style.getPropertyValue("src");
      const url = /url\(["']?([^"')]+\.woff2)["']?\)/.exec(src)?.[1];
      if (!url) return "";
      const res = await fetch(new URL(url, location.href));
      if (!res.ok) return "";
      const data = await readAsDataUrl(await res.blob());
      const s = r.style;
      return `@font-face{font-family:${s.getPropertyValue("font-family")};font-style:${s.getPropertyValue("font-style") || "normal"};font-weight:${s.getPropertyValue("font-weight") || "400"};src:url(${data}) format("woff2")}`;
    }),
  );
  return faces.join("\n");
}

/** Build the card as standalone SVG markup. */
export async function buildCardSvg(planisphere: SVGSVGElement, info: CardInfo): Promise<string> {
  const svg = el("svg", { xmlns: NS, width: W, height: H, viewBox: `0 0 ${W} ${H}` });
  const style = el("style");
  style.textContent = await embeddedFonts();
  svg.append(style);

  const serif = `font-family:'Fraunces Variable',Georgia,serif`;
  const mono = `font-family:'IBM Plex Mono',ui-monospace,monospace`;

  svg.append(
    el("rect", { width: W, height: H, fill: PAPER }),
    el("rect", { x: 36, y: 36, width: W - 72, height: H - 72, fill: "none", stroke: INK, "stroke-width": 2 }),
    el("rect", { x: 46, y: 46, width: W - 92, height: H - 92, fill: "none", stroke: INK, "stroke-width": 1 }),
    el("text", { x: 110, y: 140, style: `${mono};font-size:20px;font-weight:500;letter-spacing:4px`, fill: INK_2 },
      `GIT WRAPPED · A CELESTIAL ATLAS OF CODE · ${info.year}`),
    el("text", { x: 104, y: 250, style: `${serif};font-size:${info.name.length > 18 ? 64 : 96}px;font-weight:360;font-style:italic;letter-spacing:-2px`, fill: INK },
      info.name),
    el("text", { x: 110, y: 300, style: `${mono};font-size:22px;font-weight:500;letter-spacing:2px`, fill: VERMILION },
      `@${info.login}`),
  );

  const chart = inlineClone(planisphere);
  for (const [k, v] of Object.entries({ x: 140, y: 330, width: 920, height: 920 })) chart.setAttribute(k, String(v));
  svg.append(chart);

  svg.append(
    el("line", { x1: 110, y1: 1290, x2: W - 110, y2: 1290, stroke: INK, "stroke-width": 1, opacity: 0.35 }),
    el("text", { x: 110, y: 1345, style: `${mono};font-size:24px;font-weight:500;letter-spacing:3px`, fill: INK },
      `${info.total.toLocaleString("en")} CONTRIBUTIONS · ${info.streak}-DAY CHAIN`),
    el("text", { x: 110, y: 1395, style: `${serif};font-size:40px;font-weight:380;font-style:italic`, fill: VERMILION },
      info.archetype),
    el("text", { x: W - 110, y: 1395, "text-anchor": "end", style: `${mono};font-size:18px;letter-spacing:2px`, fill: INK_2 },
      info.url),
  );

  return new XMLSerializer().serializeToString(svg);
}

/** Rasterise the SVG card to a PNG blob (2× for crisp prints and retina screens). */
export async function svgToPng(svgMarkup: string, scale = 2): Promise<Blob> {
  const img = new Image();
  img.decoding = "async";
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"));
}

export function saveBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
