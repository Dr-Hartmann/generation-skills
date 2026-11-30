window.AppScene = {
  draw(ctx, frame) {
    const { width, height, palette, step, stepIndex, elapsedMs } = frame;
    if (!width || !height || !step || !palette) return;

    const s = Math.max(0.64, Math.min(1.2, Math.min(width / 390, height / 430)));
    const accent = palette.accent;
    const text = palette.text;
    const muted = palette.muted_text;
    const panel = palette.panel;
    const border = palette.border;
    const left = width * 0.065;
    const panelX = width * 0.055;
    const panelY = height * 0.285;
    const panelW = width * 0.89;
    const panelH = height * 0.49;

    const rounded = (x, y, w, h, r, fill, stroke) => {
      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(0, w), Math.max(0, h), r);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = Math.max(1, s);
        ctx.stroke();
      }
    };

    const linesFor = (value, maxWidth, font, maxLines = 2) => {
      ctx.font = font;
      const words = String(value || "").trim().split(/\s+/).filter(Boolean);
      const lines = [];
      let line = "";
      for (const word of words) {
        const candidate = line ? line + " " + word : word;
        if (line && ctx.measureText(candidate).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) lines.push(line);
      if (lines.length > maxLines) {
        const visible = lines.slice(0, maxLines);
        let last = visible[maxLines - 1];
        while (last.length > 2 && ctx.measureText(last + "…").width > maxWidth) {
          last = last.slice(0, -1);
        }
        visible[maxLines - 1] = last + "…";
        return visible;
      }
      return lines;
    };

    const drawText = (value, x, y, maxWidth, size, color, weight = 600, maxLines = 2, align = "left") => {
      const font = weight + " " + size + "px system-ui, sans-serif";
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      const lines = linesFor(value, maxWidth, font, maxLines);
      const lineHeight = size * 1.22;
      lines.forEach((line, index) => {
        ctx.fillText(line, x, y + (index - (lines.length - 1) / 2) * lineHeight);
      });
      return lines.length;
    };

    const dot = (x, y, radius, color, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    };

    const arrow = (x1, y1, x2, y2, alpha = 0.75) => {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = 5.5 * s;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle - 0.55), y2 - head * Math.sin(angle - 0.55));
      ctx.lineTo(x2 - head * Math.cos(angle + 0.55), y2 - head * Math.sin(angle + 0.55));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const card = (item, x, y, w, h, index, emphasis = false) => {
      const r = 10 * s;
      rounded(x, y, w, h, r, panel, border);
      rounded(x + 1.5 * s, y + 8 * s, 3 * s, Math.max(12 * s, h - 16 * s), 2 * s,
        emphasis ? accent : palette.accent_dark, null);
      const pad = 12 * s;
      const labelSize = Math.max(8.5, Math.min(12.5, 11.5 * s));
      const detailSize = Math.max(7.3, Math.min(10, 8.8 * s));
      const labelY = h > 75 * s ? y + h * 0.38 : y + h * 0.35;
      const detailY = h > 75 * s ? y + h * 0.69 : y + h * 0.72;
      drawText(item.label || "", x + pad, labelY, w - pad * 2, labelSize, text, 750, 2);
      drawText(item.detail || "", x + pad, detailY, w - pad * 2, detailSize, muted, 500, 2);
      if (Number.isInteger(index)) {
        drawText(String(index + 1).padStart(2, "0"), x + w - 9 * s, y + 10 * s,
          20 * s, Math.max(7, 7.6 * s), muted, 700, 1, "right");
      }
    };

    const grid = (items, cols = 2) => {
      const rows = Math.ceil(items.length / cols);
      const gap = 8 * s;
      const pad = 10 * s;
      const innerW = panelW - pad * 2;
      const innerH = panelH - pad * 2;
      const cellW = (innerW - gap * (cols - 1)) / cols;
      const cellH = (innerH - gap * (rows - 1)) / rows;
      items.forEach((item, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        card(item, panelX + pad + col * (cellW + gap),
          panelY + pad + row * (cellH + gap), cellW, cellH, i, i === 0);
      });
    };

    const flow = (items) => {
      const pad = 10 * s;
      const gap = 7 * s;
      const vertical = panelW < 470 || panelH > panelW * 0.7;
      if (vertical) {
        const cellH = (panelH - pad * 2 - gap * (items.length - 1)) / items.length;
        const cellW = panelW - pad * 2;
        items.forEach((item, i) => {
          const y = panelY + pad + i * (cellH + gap);
          card(item, panelX + pad, y, cellW, cellH, i, i === items.length - 1);
          if (i < items.length - 1) {
            arrow(panelX + panelW / 2, y + cellH - 1 * s,
              panelX + panelW / 2, y + cellH + gap + 1 * s, 0.55);
          }
        });
      } else {
        const cellW = (panelW - pad * 2 - gap * (items.length - 1)) / items.length;
        const cellH = panelH - pad * 2;
        items.forEach((item, i) => {
          const x = panelX + pad + i * (cellW + gap);
          card(item, x, panelY + pad, cellW, cellH, i, i === items.length - 1);
          if (i < items.length - 1) {
            arrow(x + cellW - 1 * s, panelY + panelH / 2,
              x + cellW + gap + 1 * s, panelY + panelH / 2, 0.55);
          }
        });
      }
    };

    const compare = (items) => {
      const pad = 11 * s;
      const gap = 9 * s;
      const cellW = (panelW - pad * 2 - gap) / 2;
      const cellH = panelH - pad * 2;
      items.slice(0, 2).forEach((item, i) => {
        const x = panelX + pad + i * (cellW + gap);
        rounded(x, panelY + pad, cellW, cellH, 12 * s,
          i === 0 ? palette.accent_soft : panel, border);
        dot(x + cellW / 2, panelY + pad + 19 * s, 5 * s, i === 0 ? accent : muted, 0.9);
        drawText(item.label || "", x + cellW / 2, panelY + pad + cellH * 0.43,
          cellW - 16 * s, Math.max(9, 12 * s), text, 800, 3, "center");
        drawText(item.detail || "", x + cellW / 2, panelY + pad + cellH * 0.72,
          cellW - 17 * s, Math.max(7.5, 9 * s), muted, 500, 3, "center");
      });
      drawText("A", panelX + pad + cellW / 2, panelY + panelH - 5 * s,
        18 * s, 7 * s, accent, 800, 1, "center");
      drawText("B", panelX + pad + cellW + gap + cellW / 2, panelY + panelH - 5 * s,
        18 * s, 7 * s, muted, 800, 1, "center");
    };

    const cycle = (items) => {
      const pad = 11 * s;
      const gap = 8 * s;
      const cellW = (panelW - pad * 2 - gap) / 2;
      const cellH = (panelH - pad * 2 - gap) / 2;
      const positions = [
        [panelX + pad, panelY + pad],
        [panelX + pad + cellW + gap, panelY + pad],
        [panelX + pad + cellW + gap, panelY + pad + cellH + gap],
        [panelX + pad, panelY + pad + cellH + gap]
      ];
      const centers = positions.map(([x, y]) => [x + cellW / 2, y + cellH / 2]);
      const links = [[0, 1], [1, 2], [2, 3], [3, 0]];
      links.forEach(([a, b]) => {
        const p1 = centers[a], p2 = centers[b];
        const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
        const len = Math.max(1, Math.hypot(dx, dy));
        const inset = Math.min(cellW * 0.36, len * 0.22);
        arrow(p1[0] + dx / len * inset, p1[1] + dy / len * inset,
          p2[0] - dx / len * inset, p2[1] - dy / len * inset, 0.45);
      });
      items.slice(0, 4).forEach((item, i) => {
        const [x, y] = positions[i];
        card(item, x, y, cellW, cellH, i, i === 0);
      });
    };

    const stack = (items) => {
      const pad = 10 * s;
      const gap = 7 * s;
      const cellH = (panelH - pad * 2 - gap * (items.length - 1)) / items.length;
      const cellW = panelW - pad * 2;
      items.forEach((item, i) => {
        const y = panelY + pad + i * (cellH + gap);
        card(item, panelX + pad, y, cellW, cellH, i, i === 0);
        const barW = Math.max(10 * s, (cellW - 24 * s) * (i + 1) / items.length);
        rounded(panelX + pad + 12 * s, y + cellH - 5 * s, barW, 2 * s, 1 * s, accent, null);
      });
    };

    const hub = (items) => {
      const pad = 10 * s;
      const gap = 8 * s;
      const cellW = (panelW - pad * 2 - gap) / 2;
      const cellH = (panelH - pad * 2 - gap) / 2;
      const positions = items.length <= 3
        ? [[panelX + pad, panelY + pad], [panelX + pad + cellW + gap, panelY + pad],
          [panelX + pad + (cellW + gap) / 2, panelY + pad + cellH + gap]]
        : [[panelX + pad, panelY + pad], [panelX + pad + cellW + gap, panelY + pad],
          [panelX + pad, panelY + pad + cellH + gap],
          [panelX + pad + cellW + gap, panelY + pad + cellH + gap]];
      const cx = panelX + panelW / 2;
      const cy = panelY + panelH / 2;
      positions.forEach(([x, y]) => {
        const tx = x + cellW / 2;
        const ty = y + cellH / 2;
        ctx.save();
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = 1.4 * s;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      });
      items.forEach((item, i) => {
        const [x, y] = positions[i];
        card(item, x, y, cellW, cellH, i, i === 0);
      });
      dot(cx, cy, 5.5 * s, accent, 0.96);
    };

    const timeline = (items) => {
      const pad = 10 * s;
      const gap = 7 * s;
      const vertical = panelW < 470 || panelH > panelW * 0.7;
      if (vertical) {
        const cellH = (panelH - pad * 2 - gap * (items.length - 1)) / items.length;
        items.forEach((item, i) => {
          const y = panelY + pad + i * (cellH + gap);
          card(item, panelX + pad + 10 * s, y, panelW - pad * 2 - 10 * s, cellH, i, i === items.length - 1);
          dot(panelX + pad + 3 * s, y + cellH / 2, 3.4 * s, accent);
          if (i < items.length - 1) {
            ctx.save();
            ctx.strokeStyle = accent;
            ctx.globalAlpha = 0.48;
            ctx.beginPath();
            ctx.moveTo(panelX + pad + 3 * s, y + cellH / 2 + 4 * s);
            ctx.lineTo(panelX + pad + 3 * s, y + cellH + gap + cellH / 2 - 4 * s);
            ctx.stroke();
            ctx.restore();
          }
        });
      } else {
        flow(items);
      }
    };

    ctx.clearRect(0, 0, width, height);

    // Тихая сетка задаёт визуальный ритм, не конкурируя с содержанием.
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    const gridSize = 32 * s;
    for (let x = gridSize; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = gridSize; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    drawText(String(step.eyebrow || "ТЕМА").toUpperCase(), left, height * 0.085,
      width * 0.86, Math.max(7.8, 9 * s), accent, 850, 1);
    drawText(step.heading || "", left, height * 0.17,
      width * 0.87, Math.max(13, 21 * s), text, 850, 2);

    rounded(panelX, panelY, panelW, panelH, 15 * s, "rgba(26,26,32,0.92)", border);
    const pulse = 0.72 + 0.2 * Math.sin((elapsedMs || 0) / 590);
    dot(panelX + panelW - 14 * s, panelY + 14 * s, 3.5 * s, accent, pulse);

    const items = Array.isArray(step.items) ? step.items.slice(0, 6) : [];
    const kind = step.kind || "matrix";
    if (kind === "compare" && items.length >= 2) compare(items);
    else if (kind === "flow" && items.length >= 2) flow(items);
    else if (kind === "cycle" && items.length >= 3) cycle(items.slice(0, 4));
    else if (kind === "stack" && items.length >= 2) stack(items);
    else if (kind === "hub" && items.length >= 2) hub(items);
    else if (kind === "timeline" && items.length >= 2) timeline(items);
    else grid(items.length ? items : [{ label: "Идея", detail: "Связь элементов темы" }], 2);

    if (step.visual_note) {
      drawText(step.visual_note, width / 2, height * 0.815, width * 0.84,
        Math.max(7.3, 8.5 * s), muted, 600, 2, "center");
    }

    const count = 7;
    const progressGap = Math.min(15 * s, width * 0.68 / Math.max(1, count - 1));
    const startX = (width - progressGap * (count - 1)) / 2;
    const progressY = height * 0.91;
    for (let i = 0; i < count; i += 1) {
      const active = i <= stepIndex;
      dot(startX + i * progressGap, progressY, active ? 3.2 * s : 2.2 * s,
        active ? accent : muted, active ? 0.95 : 0.4);
    }
  }
};
