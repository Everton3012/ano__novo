import { LETTER_CONFIG } from "@/config/letter";

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface DrawBlock {
  draw: (ctx: CanvasRenderingContext2D, y: number) => void;
  height: number;
}

async function renderLetterToBlob(): Promise<Blob> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Continua mesmo se a checagem de fontes falhar
    }
  }

  const W = 1080;
  const PAD_X = 112;
  const CONTENT_W = W - PAD_X * 2;

  // Canvas auxiliar para medição precisa
  const measureCanvas = document.createElement("canvas");
  measureCanvas.width = W;
  measureCanvas.height = 100;
  const mCtx = measureCanvas.getContext("2d")!;

  const blocks: DrawBlock[] = [];

  const pushSpace = (h: number) => {
    blocks.push({ height: h, draw: () => {} });
  };

  const pushCenteredText = (
    text: string,
    font: string,
    color: string,
    lineHeight: number,
    maxWidth = CONTENT_W
  ) => {
    mCtx.font = font;
    const lines = wrapText(mCtx, text, maxWidth);
    const height = lines.length * lineHeight;
    blocks.push({
      height,
      draw: (ctx, y) => {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        lines.forEach((line, idx) => {
          ctx.fillText(line, W / 2, y + idx * lineHeight);
        });
      },
    });
  };

  const pushParagraph = (
    text: string,
    font = '400 28px "Lora", Georgia, serif',
    color = "#27201a",
    lineHeight = 50
  ) => {
    mCtx.font = font;
    const lines = wrapText(mCtx, text, CONTENT_W);
    const height = lines.length * lineHeight;
    blocks.push({
      height,
      draw: (ctx, y) => {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        lines.forEach((line, idx) => {
          ctx.fillText(line, PAD_X, y + idx * lineHeight);
        });
      },
    });
  };

  const pushSectionTitle = (numeral: string, title: string) => {
    const label = `${numeral}  ·  ${title.toUpperCase()}`;
    blocks.push({
      height: 44,
      draw: (ctx, y) => {
        ctx.font = '500 18px "Inter", sans-serif';
        ctx.fillStyle = "#947135";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(label, PAD_X, y + 6);

        const textW = ctx.measureText(label).width;
        const lineStart = PAD_X + textW + 20;
        if (lineStart < W - PAD_X) {
          const grad = ctx.createLinearGradient(lineStart, 0, W - PAD_X, 0);
          grad.addColorStop(0, "rgba(148, 113, 53, 0.42)");
          grad.addColorStop(1, "rgba(148, 113, 53, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(lineStart, y + 16);
          ctx.lineTo(W - PAD_X, y + 16);
          ctx.stroke();
        }
      },
    });
  };

  // Cabeçalho
  pushSpace(96);
  pushCenteredText(
    LETTER_CONFIG.dataCarta.toUpperCase(),
    '500 18px "Inter", sans-serif',
    "#947135",
    28
  );
  pushSpace(22);

  const salutation = LETTER_CONFIG.destinataria.trim()
    ? `Para ${LETTER_CONFIG.destinataria.trim()},`
    : "Para você,";

  pushCenteredText(
    salutation,
    '400 84px "Great Vibes", Georgia, cursive',
    "#862f3e",
    96
  );
  pushSpace(6);
  pushCenteredText(
    LETTER_CONFIG.subtituloCarta,
    'italic 400 31px "Cormorant Garamond", Georgia, serif',
    "#635346",
    42
  );
  pushSpace(26);

  // Ornamento central
  blocks.push({
    height: 30,
    draw: (ctx, y) => {
      const cy = y + 14;
      ctx.strokeStyle = "rgba(148, 113, 53, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 140, cy);
      ctx.lineTo(W / 2 - 22, cy);
      ctx.moveTo(W / 2 + 22, cy);
      ctx.lineTo(W / 2 + 140, cy);
      ctx.stroke();

      ctx.font = '400 20px "Inter", sans-serif';
      ctx.fillStyle = "#947135";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦", W / 2, cy);
    },
  });
  pushSpace(34);

  // Faixa dos 3 marcos
  blocks.push({
    height: 112,
    draw: (ctx, y) => {
      const gap = 18;
      const boxW = (CONTENT_W - gap * 2) / 3;
      LETTER_CONFIG.marcos.forEach((m, i) => {
        const bx = PAD_X + i * (boxW + gap);
        ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
        ctx.strokeStyle = "rgba(148, 113, 53, 0.3)";
        ctx.lineWidth = 1.5;
        drawRoundRect(ctx, bx, y, boxW, 96, 12);
        ctx.fill();
        ctx.stroke();

        ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
        ctx.fillStyle = "#862f3e";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(m.value, bx + boxW / 2, y + 18);

        ctx.font = '400 15px "Inter", sans-serif';
        ctx.fillStyle = "#635346";
        ctx.fillText(m.label.toUpperCase(), bx + boxW / 2, y + 62);
      });
    },
  });
  pushSpace(34);

  // Abertura
  pushParagraph(
    LETTER_CONFIG.abertura,
    '400 29px "Lora", Georgia, serif',
    "#231c16",
    52
  );
  pushSpace(36);

  // Seções I, II, III
  for (const secao of LETTER_CONFIG.secoes) {
    pushSectionTitle(secao.numeral, secao.title);
    pushSpace(14);
    secao.paragraphs.forEach((p, idx) => {
      pushParagraph(p);
      pushSpace(idx === secao.paragraphs.length - 1 ? 34 : 24);
    });
  }

  // Seção IV
  pushSectionTitle(
    LETTER_CONFIG.secaoFinal.numeral,
    LETTER_CONFIG.secaoFinal.title
  );
  pushSpace(14);
  for (const p of LETTER_CONFIG.secaoFinal.paragraphs) {
    pushParagraph(p);
    pushSpace(28);
  }

  // Cartão 1 Coríntios 13:4–7
  const scFont = 'italic 400 33px "Cormorant Garamond", Georgia, serif';
  mCtx.font = scFont;
  const scLines = wrapText(
    mCtx,
    LETTER_CONFIG.passagemBiblica.texto,
    CONTENT_W - 88
  );
  const scBoxH = 88 + scLines.length * 48 + 38;
  blocks.push({
    height: scBoxH,
    draw: (ctx, y) => {
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.strokeStyle = "rgba(148, 113, 53, 0.42)";
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, PAD_X, y, CONTENT_W, scBoxH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(214, 177, 109, 0.35)";
      ctx.lineWidth = 1;
      drawRoundRect(ctx, PAD_X + 10, y + 10, CONTENT_W - 20, scBoxH - 20, 10);
      ctx.stroke();

      ctx.font = '500 17px "Inter", sans-serif';
      ctx.fillStyle = "#947135";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(
        LETTER_CONFIG.passagemBiblica.referencia.toUpperCase(),
        W / 2,
        y + 34
      );

      ctx.font = scFont;
      ctx.fillStyle = "#571b26";
      scLines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, y + 76 + idx * 48);
      });
    },
  });
  pushSpace(34);

  // Citação destaque
  const qFont = 'italic 400 34px "Cormorant Garamond", Georgia, serif';
  mCtx.font = qFont;
  const qLines = wrapText(mCtx, LETTER_CONFIG.destaque, CONTENT_W - 40);
  const qH = qLines.length * 48 + 54;
  blocks.push({
    height: qH,
    draw: (ctx, y) => {
      ctx.strokeStyle = "rgba(148, 113, 53, 0.32)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(PAD_X + 30, y);
      ctx.lineTo(W - PAD_X - 30, y);
      ctx.moveTo(PAD_X + 30, y + qH);
      ctx.lineTo(W - PAD_X - 30, y + qH);
      ctx.stroke();

      ctx.font = qFont;
      ctx.fillStyle = "#862f3e";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      qLines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, y + 26 + idx * 48);
      });
    },
  });
  pushSpace(34);

  // Encerramento
  pushParagraph(LETTER_CONFIG.encerramento);
  pushSpace(44);

  // Assinatura
  blocks.push({
    height: 112,
    draw: (ctx, y) => {
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.font = 'italic 400 30px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = "#635346";
      ctx.fillText("Com todo o meu carinho e admiração,", W - PAD_X, y);

      ctx.font = '400 66px "Great Vibes", Georgia, cursive';
      ctx.fillStyle = "#862f3e";
      ctx.fillText(LETTER_CONFIG.assinatura, W - PAD_X, y + 36);
    },
  });
  pushSpace(26);

  // P.S.
  blocks.push({
    height: 16,
    draw: (ctx, y) => {
      ctx.save();
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = "rgba(148, 113, 53, 0.38)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(PAD_X, y + 8);
      ctx.lineTo(W - PAD_X, y + 8);
      ctx.stroke();
      ctx.restore();
    },
  });
  pushSpace(18);
  pushCenteredText(
    LETTER_CONFIG.ps,
    'italic 400 28px "Cormorant Garamond", Georgia, serif',
    "#635346",
    42,
    CONTENT_W - 24
  );
  pushSpace(100);

  const totalH = blocks.reduce((acc, b) => acc + b.height, 0);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d")!;

  // Fundo papel marfim quente
  const bg = ctx.createLinearGradient(0, 0, 0, totalH);
  bg.addColorStop(0, "#fffdf9");
  bg.addColorStop(0.55, "#fbf6ec");
  bg.addColorStop(1, "#f3e8d6");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, totalH);

  // Moldura dupla dourada elegante
  ctx.strokeStyle = "rgba(148, 113, 53, 0.38)";
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, W - 56, totalH - 56);

  ctx.strokeStyle = "rgba(214, 177, 109, 0.32)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, W - 84, totalH - 84);

  // Desenha todos os blocos
  let cursorY = 0;
  for (const b of blocks) {
    b.draw(ctx, cursorY);
    cursorY += b.height;
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Não foi possível gerar a imagem da carta."));
      },
      "image/png",
      1
    );
  });
}

export async function saveLetterImage(): Promise<"shared" | "downloaded"> {
  const blob = await renderLetterToBlob();
  const fileName = "carta-para-minha-princesa-2027.png";
  const file = new File([blob], fileName, { type: "image/png" });

  // Em celulares (iPhone/Android), abre a folha nativa de compartilhar/salvar na galeria
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };
  const isTouchDevice =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(pointer: coarse)").matches;

  if (
    isTouchDevice &&
    typeof nav.share === "function" &&
    typeof nav.canShare === "function" &&
    nav.canShare({ files: [file] })
  ) {
    try {
      await nav.share({
        title: "Carta para minha princesa — 2026 → 2027",
        text: "Uma lembrança da nossa virada.",
        files: [file],
      });
      return "shared";
    } catch (err) {
      // Se o usuário cancelou o share nativo, não força download duplicado
      if (err instanceof Error && err.name === "AbortError") {
        return "shared";
      }
    }
  }

  // Fallback / Desktop: download direto do PNG
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}
