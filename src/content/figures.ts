function scale(value: number, min: number, max: number, start: number, size: number) {
  return start + ((value - min) / (max - min)) * size;
}

function spacedTicks(values: number[], pos: (value: number) => number, minGap: number) {
  const drawn: number[] = [];
  for (const value of values) {
    if (value === 0) continue;
    if (Math.abs(pos(value) - pos(0)) < minGap) continue;
    if (drawn.some((prev) => Math.abs(pos(value) - pos(prev)) < minGap)) continue;
    drawn.push(value);
  }
  return drawn;
}

function ticks(min: number, max: number) {
  const start = Math.ceil(min);
  const end = Math.floor(max);
  const values: number[] = [];
  for (let n = start; n <= end; n++) values.push(n);
  return values;
}

export function parabolaSvg(options: {
  title: string;
  a: number;
  b: number;
  c: number;
  xMin?: number;
  xMax?: number;
}) {
  const width = 360;
  const height = 320;
  const left = 58;
  const right = width - 18;
  const top = 40;
  const bottom = height - 36;
  const xMin = options.xMin ?? -1;
  const xMax = options.xMax ?? 6;
  const samples = 64;
  const ys: number[] = [];
  for (let i = 0; i <= samples; i++) {
    const x = xMin + ((xMax - xMin) * i) / samples;
    ys.push(options.a * x * x + options.b * x + options.c);
  }
  const yMin = Math.min(-2, ...ys, 0);
  const yMax = Math.max(2, ...ys, 0);
  const sx = (x: number) => scale(x, xMin, xMax, left, right - left);
  const sy = (y: number) => scale(yMax - y, 0, yMax - yMin, top, bottom - top);
  const path = ys
    .map((y, i) => {
      const x = xMin + ((xMax - xMin) * i) / samples;
      return `${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
    })
    .join(" ");
  const grid = [
    ...ticks(xMin, xMax).map((n) => `<line x1="${sx(n).toFixed(1)}" y1="${top}" x2="${sx(n).toFixed(1)}" y2="${bottom}" stroke="#e6e0d4"/>`),
    ...ticks(yMin, yMax).map((n) => `<line x1="${left}" y1="${sy(n).toFixed(1)}" x2="${right}" y2="${sy(n).toFixed(1)}" stroke="#e6e0d4"/>`),
  ].join("");
  const xTicks = ticks(xMin, xMax)
    .filter((n) => n !== 0 && Math.abs(sx(n) - sx(0)) > 16)
    .map(
      (n) =>
        `<text x="${sx(n).toFixed(1)}" y="${bottom + 16}" text-anchor="middle" fill="#1B2A4A" font-size="11" font-family="sans-serif">${n}</text>`,
    )
    .join("");
  const yTicks = spacedTicks(ticks(yMin, yMax), sy, 20)
    .map(
      (n) =>
        `<text x="${left - 8}" y="${sy(n) + 4}" text-anchor="end" fill="#1B2A4A" font-size="11" font-family="sans-serif">${n}</text>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${options.title}" width="100%" height="240">
    <rect width="${width}" height="${height}" fill="#fffdf8"/>
    <text x="12" y="20" fill="#1B2A4A" font-size="13" font-family="sans-serif">${options.title}</text>
    ${grid}
    <line x1="${sx(0).toFixed(1)}" y1="${top}" x2="${sx(0).toFixed(1)}" y2="${bottom}" stroke="#1B2A4A" stroke-width="2"/>
    <line x1="${left}" y1="${sy(0).toFixed(1)}" x2="${right}" y2="${sy(0).toFixed(1)}" stroke="#1B2A4A" stroke-width="2"/>
    ${xTicks}${yTicks}
    <path d="${path}" fill="none" stroke="#0F6E56" stroke-width="3"/>
  </svg>`;
}

export function curveSvg(options: {
  title: string;
  fn: (x: number) => number;
  xMin?: number;
  xMax?: number;
  skip?: (x: number) => boolean;
}) {
  const width = 360;
  const height = 320;
  const left = 58;
  const right = width - 18;
  const top = 40;
  const bottom = height - 36;
  const xMin = options.xMin ?? -1;
  const xMax = options.xMax ?? 6;
  const samples = 80;
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const x = xMin + ((xMax - xMin) * i) / samples;
    if (options.skip?.(x)) continue;
    const y = options.fn(x);
    if (Number.isFinite(y)) points.push({ x, y });
  }
  const ys = points.map((point) => point.y);
  const yMin = Math.min(-2, ...ys, 0);
  const yMax = Math.max(2, ...ys, 0);
  const sx = (x: number) => scale(x, xMin, xMax, left, right - left);
  const sy = (y: number) => scale(yMax - y, 0, yMax - yMin, top, bottom - top);
  const path = points
    .map((point, i) => `${i === 0 ? "M" : "L"}${sx(point.x).toFixed(1)},${sy(point.y).toFixed(1)}`)
    .join(" ");
  const grid = [
    ...ticks(xMin, xMax).map((n) => `<line x1="${sx(n).toFixed(1)}" y1="${top}" x2="${sx(n).toFixed(1)}" y2="${bottom}" stroke="#e6e0d4"/>`),
    ...ticks(yMin, yMax).map((n) => `<line x1="${left}" y1="${sy(n).toFixed(1)}" x2="${right}" y2="${sy(n).toFixed(1)}" stroke="#e6e0d4"/>`),
  ].join("");
  const xTicks = ticks(xMin, xMax)
    .filter((n) => n !== 0 && Math.abs(sx(n) - sx(0)) > 16)
    .map((n) => `<text x="${sx(n).toFixed(1)}" y="${bottom + 16}" text-anchor="middle" fill="#1B2A4A" font-size="11" font-family="sans-serif">${n}</text>`)
    .join("");
  const yTicks = spacedTicks(ticks(yMin, yMax), sy, 20)
    .map((n) => `<text x="${left - 8}" y="${sy(n) + 4}" text-anchor="end" fill="#1B2A4A" font-size="11" font-family="sans-serif">${n}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${options.title}" width="100%" height="240">
    <rect width="${width}" height="${height}" fill="#fffdf8"/>
    <text x="12" y="20" fill="#1B2A4A" font-size="13" font-family="sans-serif">${options.title}</text>
    ${grid}
    <line x1="${sx(0).toFixed(1)}" y1="${top}" x2="${sx(0).toFixed(1)}" y2="${bottom}" stroke="#1B2A4A" stroke-width="2"/>
    <line x1="${left}" y1="${sy(0).toFixed(1)}" x2="${right}" y2="${sy(0).toFixed(1)}" stroke="#1B2A4A" stroke-width="2"/>
    ${xTicks}${yTicks}
    <path d="${path}" fill="none" stroke="#0F6E56" stroke-width="3"/>
  </svg>`;
}

function axisTicks(min: number, max: number) {
  const span = max - min;
  if (span <= 12) return ticks(min, max);
  const step = Math.max(1, Math.round(span / 4));
  const values: number[] = [];
  const start = Math.ceil(min / step) * step;
  for (let n = start; n <= max + 1e-9; n += step) values.push(n);
  if (!values.includes(0) && min < 0 && max > 0) values.push(0);
  return values;
}

export function linesSvg(options: {
  title: string;
  lines: { m: number; b: number; color: string; label: string }[];
  xMin?: number;
  xMax?: number;
  independentAxes?: boolean;
}) {
  const width = 360;
  const height = 340;
  const left = 58;
  const right = width - 18;
  const top = 72;
  const bottom = height - 36;
  const xMin = options.xMin ?? -1;
  const xMax = options.xMax ?? 6;
  const ys = options.lines.flatMap((line) => [line.m * xMin + line.b, line.m * xMax + line.b]);
  const independent = Boolean(options.independentAxes);
  const yMin = independent && Math.min(...ys) >= 0 ? 0 : Math.min(-2, ...ys, 0);
  const yMax = Math.max(2, ...ys, 0);
  const plotW = right - left;
  const plotH = bottom - top;
  const unit = Math.min(plotW / (xMax - xMin), plotH / (yMax - yMin));
  const usedW = independent ? plotW : unit * (xMax - xMin);
  const usedH = independent ? plotH : unit * (yMax - yMin);
  const x0 = left + (plotW - usedW) / 2;
  const y0 = top + (plotH - usedH) / 2;
  const sx = (x: number) => x0 + ((x - xMin) / (xMax - xMin)) * usedW;
  const sy = (y: number) => y0 + ((yMax - y) / (yMax - yMin)) * usedH;
  const xTicks = independent ? axisTicks(xMin, xMax) : ticks(xMin, xMax);
  const yTicks = independent ? axisTicks(yMin, yMax) : ticks(yMin, yMax);
  const grid = [
    ...xTicks.map(
      (n) => `<line x1="${sx(n).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${sx(n).toFixed(1)}" y2="${(y0 + usedH).toFixed(1)}" stroke="#e6e0d4" stroke-width="1"/>`,
    ),
    ...yTicks.map(
      (n) => `<line x1="${x0.toFixed(1)}" y1="${sy(n).toFixed(1)}" x2="${(x0 + usedW).toFixed(1)}" y2="${sy(n).toFixed(1)}" stroke="#e6e0d4" stroke-width="1"/>`,
    ),
  ].join("");
  const labels = [
    ...xTicks
      .filter((n) => n !== 0 && Math.abs(sx(n) - sx(0)) > 16)
      .map((n) => `<text x="${sx(n).toFixed(1)}" y="${(y0 + usedH + 16).toFixed(1)}" text-anchor="middle" fill="#1B2A4A" font-size="11" font-family="sans-serif">${n}</text>`),
    ...spacedTicks(yTicks, sy, 20)
      .map((n) => `<text x="${(x0 - 8).toFixed(1)}" y="${sy(n) + 4}" text-anchor="end" fill="#1B2A4A" font-size="11" font-family="sans-serif">${n}</text>`),
  ].join("");
  const paths = options.lines
    .map((line) => {
      const y1 = line.m * xMin + line.b;
      const y2 = line.m * xMax + line.b;
      return `<line x1="${sx(xMin).toFixed(1)}" y1="${sy(y1).toFixed(1)}" x2="${sx(xMax).toFixed(1)}" y2="${sy(y2).toFixed(1)}" stroke="${line.color}" stroke-width="3"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${options.title}" width="100%" height="240">
    <rect width="${width}" height="${height}" fill="#fffdf8"/>
    <text x="12" y="20" fill="#1B2A4A" font-size="13" font-family="sans-serif">${options.title}</text>
    ${grid}
    <line x1="${sx(0).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${sx(0).toFixed(1)}" y2="${(y0 + usedH).toFixed(1)}" stroke="#1B2A4A" stroke-width="2"/>
    <line x1="${x0.toFixed(1)}" y1="${sy(0).toFixed(1)}" x2="${(x0 + usedW).toFixed(1)}" y2="${sy(0).toFixed(1)}" stroke="#1B2A4A" stroke-width="2"/>
    <text x="${(x0 + usedW - 10).toFixed(1)}" y="${(sy(0) - 6).toFixed(1)}" fill="#1B2A4A" font-size="12" font-family="sans-serif">x</text>
    <text x="${(sx(0) + 6).toFixed(1)}" y="${(y0 + 12).toFixed(1)}" fill="#1B2A4A" font-size="12" font-family="sans-serif">y</text>
    ${labels}
    ${paths}
    ${options.lines
      .map(
        (line, index) =>
          `<text x="${left}" y="${38 + index * 14}" fill="${line.color}" font-size="12" font-family="sans-serif">${line.label}</text>`,
      )
      .join("")}
  </svg>`;
}


export function numberLineSvg(options: {
  title: string;
  min: number;
  max: number;
  subdivisions: number;
  points: { value: number; label: string; color?: string }[];
}) {
  const width = 380;
  const height = 120;
  const left = 28;
  const right = width - 28;
  const y = 66;
  const sx = (v: number) => scale(v, options.min, options.max, left, right - left);
  const totalSteps = (options.max - options.min) * options.subdivisions;
  const subTicks: string[] = [];
  for (let i = 0; i <= totalSteps; i++) {
    const val = options.min + i / options.subdivisions;
    const isInt = i % options.subdivisions === 0;
    const x = sx(val).toFixed(1);
    const half = isInt ? 9 : 5;
    subTicks.push(`<line x1="${x}" y1="${y - half}" x2="${x}" y2="${y + half}" stroke="${isInt ? "#2c2824" : "#8a8275"}" stroke-width="${isInt ? 1.8 : 1}"/>`);
    if (isInt) {
      subTicks.push(`<text x="${x}" y="${y + 26}" text-anchor="middle" font-size="12" font-weight="600" fill="#2c2824">${Math.round(val)}</text>`);
    }
  }
  const dots = options.points
    .map((pt) => {
      const x = sx(pt.value).toFixed(1);
      const color = pt.color ?? "#1f5f5b";
      return `<circle cx="${x}" cy="${y}" r="4.5" fill="${color}"/><text x="${x}" y="${y - 14}" text-anchor="middle" font-size="12" font-weight="600" fill="${color}">${pt.label}</text>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${options.title}"><rect width="${width}" height="${height}" rx="12" fill="#fbfaf7" stroke="#ddd5c7"/><text x="${width / 2}" y="22" text-anchor="middle" font-size="13" font-weight="600" fill="#2c2824">${options.title}</text><line x1="${left - 8}" y1="${y}" x2="${right + 10}" y2="${y}" stroke="#2c2824" stroke-width="2"/><polygon points="${right + 14},${y} ${right + 6},${y - 4} ${right + 6},${y + 4}" fill="#2c2824"/>${subTicks.join("")}${dots}</svg>`;
}
