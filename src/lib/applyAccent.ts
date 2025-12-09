function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  const bigint = parseInt(h, 16);
  if (h.length === 6) {
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255,
    };
  }
  if (h.length === 3) {
    return {
      r: parseInt(h[0] + h[0], 16),
      g: parseInt(h[1] + h[1], 16),
      b: parseInt(h[2] + h[2], 16),
    };
  }
  return null;
}

function clamp(v: number) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function rgbToHex(r: number, g: number, b: number) {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const s = x.toString(16);
        return s.length === 1 ? '0' + s : s;
      })
      .join('')
  );
}

function darken(hex: string, percent: number) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return rgbToHex(clamp(rgb.r * (1 - percent)), clamp(rgb.g * (1 - percent)), clamp(rgb.b * (1 - percent)));
}

function alpha(hex: string, a: number) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})`;
}

export function applyAccent(accent: string) {
  const root = document.documentElement;
  const primary = accent || '#3B82F6';
  const primaryWarm = darken(primary, 0.12); // slightly darker
  const primarySoft = alpha(primary, 0.12);
  root.style.setProperty('--primary', primary);
  root.style.setProperty('--primary-warm', primaryWarm);
  root.style.setProperty('--primary-soft', primarySoft);
}

export default applyAccent;

export function getAccentVariants(accent: string) {
  const primary = accent || '#3B82F6';
  const primaryWarm = darken(primary, 0.12);
  const primarySoft = alpha(primary, 0.12);
  return { primary, primaryWarm, primarySoft };
}
