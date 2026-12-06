globalThis.AppScene = {
  draw(context, frame) {
    const { width, height, stepIndex, palette } = frame;
    const heading = frame.step.heading;
    const count = 6;
    const centerX = width / 2;
    const centerY = height * 0.56;
    const radius = Math.min(width, height) * 0.25;

    context.lineWidth = Math.max(2, Math.min(width, height) * 0.006);
    context.strokeStyle = palette.muted_text;
    context.globalAlpha = 0.55;
    context.beginPath();

    for (let index = 0; index < count; index += 1) {
      const angle = -Math.PI / 2 + (Math.PI * 2 * index) / count;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }

    context.closePath();
    context.stroke();
    context.globalAlpha = 1;

    for (let index = 0; index < count; index += 1) {
      const angle = -Math.PI / 2 + (Math.PI * 2 * index) / count;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      const isActive = index <= stepIndex;

      context.beginPath();
      context.arc(
        x,
        y,
        Math.max(10, Math.min(width, height) * 0.025),
        0,
        Math.PI * 2,
      );
      context.fillStyle = isActive ? palette.accent : palette.panel;
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle = palette.text;
      context.stroke();
    }

    context.fillStyle = palette.text;
    context.font =
      "800 " + Math.max(16, Math.min(width, height) * 0.05) + "px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(heading, centerX, height * 0.12, width * 0.82);

    context.font =
      "700 " + Math.max(18, Math.min(width, height) * 0.055) + "px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("ШАГ " + (stepIndex + 1), centerX, centerY);
  },
};
