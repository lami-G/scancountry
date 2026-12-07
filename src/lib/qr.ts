import QRCode from "qrcode";

export interface QrRenderOptions {
  url: string;
  size?: number;
  includeFlagBadge?: boolean;
  flagUrl?: string;
  darkColor?: string;
}

export async function renderQrPngDataUrl({
  url,
  size = 1024,
  includeFlagBadge = false,
  flagUrl,
  darkColor = "#0b1120",
}: QrRenderOptions): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  await QRCode.toCanvas(canvas, url, {
    width: size,
    margin: 4,
    errorCorrectionLevel: includeFlagBadge ? "H" : "M",
    color: {
      dark: darkColor,
      light: "#ffffff",
    },
  });

  if (includeFlagBadge && flagUrl) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      try {
        const img = await loadImage(flagUrl);
        // Keep emblem strictly <= 17% width so ECC-H decodes effortlessly
        const badgeW = Math.round(size * 0.16);
        const badgeH = Math.round(badgeW * 0.75);
        const pad = Math.round(size * 0.018);
        const boxW = badgeW + pad * 2;
        const boxH = badgeH + pad * 2;
        const boxX = Math.round((size - boxW) / 2);
        const boxY = Math.round((size - boxH) / 2);
        const radius = Math.round(size * 0.025);

        ctx.save();
        drawRoundedRect(ctx, boxX, boxY, boxW, boxH, radius);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = Math.max(2, Math.round(size * 0.004));
        ctx.strokeStyle = "#e2e8f0";
        ctx.stroke();

        const imgX = boxX + pad;
        const imgY = boxY + pad;
        drawRoundedRect(ctx, imgX, imgY, badgeW, badgeH, Math.round(radius * 0.55));
        ctx.clip();
        ctx.drawImage(img, imgX, imgY, badgeW, badgeH);
        ctx.restore();
      } catch {
        // Fallback cleanly to pure QR without badge if image loading fails
      }
    }
  }

  return canvas.toDataURL("image/png");
}

export async function renderQrSvgString({
  url,
  includeFlagBadge = false,
  flagUrl,
  darkColor = "#0b1120",
}: QrRenderOptions): Promise<string> {
  let svg = await QRCode.toString(url, {
    type: "svg",
    margin: 4,
    errorCorrectionLevel: includeFlagBadge ? "H" : "M",
    color: {
      dark: darkColor,
      light: "#ffffff",
    },
  });

  if (includeFlagBadge && flagUrl) {
    try {
      const flagRes = await fetch(flagUrl);
      if (flagRes.ok) {
        const flagSvgText = await flagRes.text();
        const encodedFlag = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(flagSvgText)}`;
        const viewBoxMatch = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
        const vbSize = viewBoxMatch ? Number(viewBoxMatch[1]) : 45;
        const badgeW = vbSize * 0.16;
        const badgeH = badgeW * 0.75;
        const pad = vbSize * 0.018;
        const boxW = badgeW + pad * 2;
        const boxH = badgeH + pad * 2;
        const boxX = (vbSize - boxW) / 2;
        const boxY = (vbSize - boxH) / 2;
        const rx = vbSize * 0.025;

        const overlay = `
  <g>
    <rect x="${boxX.toFixed(2)}" y="${boxY.toFixed(2)}" width="${boxW.toFixed(2)}" height="${boxH.toFixed(2)}" rx="${rx.toFixed(2)}" fill="#ffffff" stroke="#e2e8f0" stroke-width="${(vbSize * 0.005).toFixed(3)}" />
    <image href="${encodedFlag}" x="${(boxX + pad).toFixed(2)}" y="${(boxY + pad).toFixed(2)}" width="${badgeW.toFixed(2)}" height="${badgeH.toFixed(2)}" preserveAspectRatio="xMidYMid slice" />
  </g>
</svg>`;
        svg = svg.replace("</svg>", overlay);
      }
    } catch {
      // Keep pure vector QR if flag fetch fails
    }
  }

  return svg;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function triggerDownload(filename: string, href: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
