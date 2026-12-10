export const THEMES = {
  dark: {
    name: 'dark',
    bgPrimary: '#080D16',
    bgSecondary: '#0D1624',
    bgCard: '#101C2B',
    bgCardElevated: '#152438',
    border: '#1E324B',
    borderAccent: '#2B4C73',
    accentPrimary: '#35E1FF',
    accentSecondary: '#8D91FF',
    accentSuccess: '#48DFC4',
    accentWarn: '#F59E0B',
    accentAlert: '#FB7185',
    textPrimary: '#E2E8F0',
    textSecondary: '#9BAEC4',
    textMuted: '#64748B',
    gridStroke: '#35E1FF',
    gridOpacity: '0.06',
    snakeEmpty: '#101C2B',
    snakeEmptyBorder: '#1A2B42',
    snakeL1: '#164E63',
    snakeL2: '#0E7490',
    snakeL3: '#35E1FF',
    snakeL4: '#48DFC4',
    shadowColor: '#000000'
  },
  light: {
    name: 'light',
    bgPrimary: '#F8FAFC',
    bgSecondary: '#F1F5F9',
    bgCard: '#FFFFFF',
    bgCardElevated: '#F8FAFC',
    border: '#CBD5E1',
    borderAccent: '#94A3B8',
    accentPrimary: '#0284C7',
    accentSecondary: '#5B5FEF',
    accentSuccess: '#0D9488',
    accentWarn: '#D97706',
    accentAlert: '#E11D48',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    gridStroke: '#0284C7',
    gridOpacity: '0.06',
    snakeEmpty: '#E2E8F0',
    snakeEmptyBorder: '#CBD5E1',
    snakeL1: '#BAE6FD',
    snakeL2: '#38BDF8',
    snakeL3: '#0284C7',
    snakeL4: '#0D9488',
    shadowColor: '#0F172A'
  }
};

export const FONT_SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
export const FONT_MONO = "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function svgDocument({ width, height, title, desc, defs = '', body = '', viewBox }) {
  const vb = viewBox || `0 0 ${width} ${height}`;
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${vb}" role="img" aria-label="${escapeXml(title)}">`,
    `  <title>${escapeXml(title)}</title>`,
    `  <desc>${escapeXml(desc)}</desc>`,
    defs ? `  <defs>\n${defs}\n  </defs>` : '',
    body,
    `</svg>`
  ]
    .filter(Boolean)
    .join('\n');
}

export function gridPatternDef(id, theme, size = 32) {
  return `    <pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
      <path d="M ${size} 0 L 0 0 0 ${size}" fill="none" stroke="${theme.gridStroke}" stroke-opacity="${theme.gridOpacity}" stroke-width="1"/>
    </pattern>`;
}
