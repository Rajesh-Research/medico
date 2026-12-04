"use client";

function triggerDownloadUrl(url: string, filename: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadSvgString(svgMarkup: string, filename: string): void {
  const blob = new Blob([svgMarkup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  try {
    triggerDownloadUrl(url, filename);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}

export async function downloadRetinaPngFromSvg(params: {
  svgMarkup: string;
  width: number;
  height: number;
  filename: string;
  scale?: number;
  background?: string | null;
}): Promise<{ widthPx: number; heightPx: number }> {
  const scale = params.scale ?? 2;
  const widthPx = Math.round(params.width * scale);
  const heightPx = Math.round(params.height * scale);

  const svgBlob = new Blob([params.svgMarkup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error("Failed to rasterize SVG crest to PNG."));
      image.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D canvas context unavailable for PNG export.");
    }

    if (params.background) {
      ctx.fillStyle = params.background;
      ctx.fillRect(0, 0, widthPx, heightPx);
    }

    ctx.drawImage(img, 0, 0, widthPx, heightPx);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), "image/png", 1)
    );

    if (pngBlob) {
      const pngUrl = URL.createObjectURL(pngBlob);
      try {
        triggerDownloadUrl(pngUrl, params.filename);
      } finally {
        setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);
      }
    } else {
      triggerDownloadUrl(canvas.toDataURL("image/png"), params.filename);
    }

    return { widthPx, heightPx };
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
