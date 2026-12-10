import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { THEMES, FONT_SANS, FONT_MONO, escapeXml, svgDocument, gridPatternDef } from './svg-theme.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'generated');

const USERNAME = process.env.GITHUB_USERNAME || 'priyanksavale05';
const TOKEN = process.env.GITHUB_TOKEN || '';

const LANG_COLORS = {
  Python: '#35E1FF',
  JavaScript: '#F59E0B',
  TypeScript: '#38BDF8',
  Rust: '#FB7185',
  C: '#8D91FF',
  'C++': '#A78BFA',
  Cython: '#48DFC4',
  Kotlin: '#A855F7',
  Java: '#F97316',
  HTML: '#FB7185',
  CSS: '#60A5FA',
  Shell: '#48DFC4',
  PowerShell: '#38BDF8',
  Dockerfile: '#0EA5E9',
  XSLT: '#94A3B8',
  Batchfile: '#64748B'
};

function writeSvg(filename, content) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, filename), content + '\n', 'utf8');
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function githubHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': `${USERNAME}-profile-generator`
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function fetchUserAndRepos() {
  const userRes = await fetchWithTimeout(`https://api.github.com/users/${USERNAME}`, {
    headers: githubHeaders()
  });
  const user = await userRes.json();

  const reposRes = await fetchWithTimeout(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`,
    { headers: githubHeaders() }
  );
  const repos = await reposRes.json();

  const sourceRepos = repos.filter((r) => !r.fork);
  const forkRepos = repos.filter((r) => r.fork);
  const totalStars = repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);

  const langBytes = {};
  const langRepoCount = {};

  for (const repo of sourceRepos) {
    try {
      const lRes = await fetchWithTimeout(repo.languages_url, { headers: githubHeaders() }, 8000);
      const langs = await lRes.json();
      for (const [lang, bytes] of Object.entries(langs)) {
        if (typeof bytes === 'number' && bytes > 0) {
          langBytes[lang] = (langBytes[lang] || 0) + bytes;
          langRepoCount[lang] = (langRepoCount[lang] || 0) + 1;
        }
      }
    } catch {
      if (repo.language) {
        langBytes[repo.language] = (langBytes[repo.language] || 0) + 1;
        langRepoCount[repo.language] = (langRepoCount[repo.language] || 0) + 1;
      }
    }
  }

  const totalLangBytes = Object.values(langBytes).reduce((a, b) => a + b, 0);
  const languages = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      repos: langRepoCount[name] || 1,
      percent: totalLangBytes > 0 ? (bytes / totalLangBytes) * 100 : 0
    }));

  return {
    login: user.login || USERNAME,
    publicRepos: user.public_repos ?? repos.length,
    sourceRepoCount: sourceRepos.length,
    forkRepoCount: forkRepos.length,
    followers: user.followers ?? 0,
    totalStars,
    languages
  };
}

async function fetchContributionsViaGraphQL() {
  if (!TOKEN) return null;
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;
  const res = await fetchWithTimeout('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      ...githubHeaders(),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query, variables: { login: USERNAME } })
  });
  const payload = await res.json();
  const cal = payload?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal?.weeks) return null;

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4
  };

  const days = [];
  for (let w = 0; w < cal.weeks.length; w++) {
    const week = cal.weeks[w];
    for (let d = 0; d < week.contributionDays.length; d++) {
      const day = week.contributionDays[d];
      days.push({
        date: day.date,
        count: day.contributionCount,
        level: levelMap[day.contributionLevel] ?? 0,
        col: w,
        row: d
      });
    }
  }
  return { totalContributions: cal.totalContributions, days };
}

async function fetchContributionsFromHtml() {
  const res = await fetchWithTimeout(`https://github.com/users/${USERNAME}/contributions`, {
    headers: { 'User-Agent': `${USERNAME}-profile-generator` }
  });
  const html = await res.text();

  const headerMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const headerTotal = headerMatch ? Number(headerMatch[1].replace(/,/g, '')) : null;

  const tooltipCounts = new Map();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tipMatch;
  while ((tipMatch = tipRegex.exec(html)) !== null) {
    const forId = tipMatch[1];
    const text = tipMatch[2].trim();
    const numMatch = text.match(/^(\d+)\s+contribution/i);
    tooltipCounts.set(forId, numMatch ? Number(numMatch[1]) : 0);
  }

  const dayRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="([^"]+)"[^>]*data-level="(\d+)"[^>]*>/g;
  const daysRaw = [];
  let match;
  while ((match = dayRegex.exec(html)) !== null) {
    const date = match[1];
    const id = match[2];
    const level = Number(match[3]);
    const idCoords = id.match(/contribution-day-component-(\d+)-(\d+)/);
    const row = idCoords ? Number(idCoords[1]) : 0;
    const col = idCoords ? Number(idCoords[2]) : 0;
    const count = tooltipCounts.has(id) ? tooltipCounts.get(id) : level;
    daysRaw.push({ date, count, level, row, col });
  }

  if (daysRaw.length === 0) {
    throw new Error('Could not parse contribution days from GitHub HTML.');
  }

  daysRaw.sort((a, b) => a.date.localeCompare(b.date));
  const sumCounts = daysRaw.reduce((acc, d) => acc + d.count, 0);

  return {
    totalContributions: headerTotal ?? sumCounts,
    days: daysRaw
  };
}

function computeStreaks(days, todayUtc) {
  const sorted = [...days]
    .filter((d) => !todayUtc || d.date <= todayUtc)
    .sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let running = 0;
  let activeDays = 0;
  let peakDay = { date: 'N/A', count: 0 };

  for (const d of sorted) {
    const active = d.count > 0 || d.level > 0;
    if (active) {
      activeDays++;
      running++;
      if (running > longest) longest = running;
      if (d.count >= peakDay.count) peakDay = { date: d.date, count: d.count };
    } else {
      running = 0;
    }
  }

  // Current streak: evaluate backwards up to todayUtc (allowing today to have 0 if no activity yet today)
  let current = 0;
  if (sorted.length > 0) {
    let idx = sorted.length - 1;
    if (sorted[idx].count === 0 && sorted[idx].level === 0 && idx > 0) {
      idx--;
    }
    while (idx >= 0 && (sorted[idx].count > 0 || sorted[idx].level > 0)) {
      current++;
      idx--;
    }
  }

  // Group all calendar weeks by col for the 53-week activity chart
  const weekMap = new Map();
  for (const d of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
    const w = weekMap.get(d.col) || { col: d.col, total: 0, startDate: d.date };
    w.total += d.count;
    if (d.date < w.startDate) w.startDate = d.date;
    weekMap.set(d.col, w);
  }
  const weeks = [...weekMap.values()].sort((a, b) => a.col - b.col);

  return { longest, current, activeDays, peakDay, weeks };
}

/* -------------------------------------------------------------------------- */
/* SVG RENDERERS (REAL DATA)                                                  */
/* -------------------------------------------------------------------------- */

function renderStatsCard(t, stats, streaks, updatedAt) {
  const defs = `
    <linearGradient id="gs-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgCard}"/>
    </linearGradient>
    ${gridPatternDef('gs-grid', t, 24)}
  `;

  const cards = [
    {
      x: 22, y: 58, w: 260, h: 62,
      label: 'CONTRIBUTIONS (12M)',
      value: String(stats.totalContributions),
      sub: `${streaks.activeDays} active days`,
      color: t.accentPrimary
    },
    {
      x: 298, y: 58, w: 260, h: 62,
      label: 'CONTRIBUTION STREAK',
      value: `${streaks.longest}d best`,
      sub: `Current: ${streaks.current}d`,
      color: t.accentSuccess
    },
    {
      x: 22, y: 130, w: 260, h: 62,
      label: 'PUBLIC REPOSITORIES',
      value: String(stats.publicRepos),
      sub: `${stats.sourceRepoCount} source · ${stats.forkRepoCount} fork`,
      color: t.accentSecondary
    },
    {
      x: 298, y: 130, w: 260, h: 62,
      label: 'PEAK DAY / STARS',
      value: `${streaks.peakDay.count} contrib.`,
      sub: `${streaks.peakDay.date} · ${stats.totalStars} ★`,
      color: t.accentWarn
    }
  ];

  const tiles = cards
    .map(
      (c) => `
    <rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="9" fill="${t.bgPrimary}" stroke="${t.border}" stroke-width="1.1"/>
    <rect x="${c.x}" y="${c.y + 10}" width="3" height="${c.h - 20}" rx="1.5" fill="${c.color}"/>
    <text x="${c.x + 14}" y="${c.y + 20}" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10" font-weight="600" letter-spacing="0.8">${escapeXml(c.label)}</text>
    <text x="${c.x + 14}" y="${c.y + 42}" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="19" font-weight="800">${escapeXml(c.value)}</text>
    <text x="${c.x + c.w - 12}" y="${c.y + 42}" text-anchor="end" fill="${c.color}" font-family="${FONT_MONO}" font-size="10.5">${escapeXml(c.sub)}</text>
  `
    )
    .join('\n');

  const body = `
  <rect width="580" height="222" rx="14" fill="url(#gs-bg)" stroke="${t.border}" stroke-width="1.4"/>
  <rect width="580" height="222" rx="14" fill="url(#gs-grid)"/>
  <text x="24" y="32" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" letter-spacing="1.2">GITHUB TELEMETRY // @${escapeXml(stats.login.toUpperCase())}</text>
  <text x="556" y="32" text-anchor="end" fill="${t.accentSuccess}" font-family="${FONT_MONO}" font-size="10.5">● LIVE API</text>
  <line x1="22" y1="44" x2="558" y2="44" stroke="${t.border}" stroke-width="1"/>
  ${tiles}
  <text x="24" y="209" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9.5">SOURCE: GITHUB REST &amp; CONTRIBUTIONS // SYNCED ${escapeXml(updatedAt)}</text>
  `;

  return svgDocument({
    width: 580,
    height: 222,
    title: 'GitHub Contribution Statistics',
    desc: `Real GitHub statistics for ${stats.login}`,
    defs,
    body
  });
}

function renderLanguagesCard(t, stats, updatedAt) {
  const defs = `
    <linearGradient id="gl-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgCard}"/>
    </linearGradient>
    ${gridPatternDef('gl-grid', t, 24)}
  `;

  const top = stats.languages.slice(0, 5);
  const otherPct = Math.max(0, 100 - top.reduce((a, l) => a + l.percent, 0));
  const items = otherPct > 0.05 ? [...top, { name: 'Other', percent: otherPct, repos: stats.sourceRepoCount }] : top;

  const barWidth = 532;
  let barCursor = 24;
  const barSegments = items
    .map((lang) => {
      const w = Math.max(3, (lang.percent / 100) * barWidth);
      const color = LANG_COLORS[lang.name] || t.textMuted;
      const seg = `<rect x="${barCursor.toFixed(1)}" y="60" width="${w.toFixed(1)}" height="10" fill="${color}"/>`;
      barCursor += w;
      return seg;
    })
    .join('');

  const rows = items
    .map((lang, idx) => {
      const y = 90 + idx * 18;
      const color = LANG_COLORS[lang.name] || t.textMuted;
      const pctStr = lang.percent >= 0.1 ? `${lang.percent.toFixed(1)}%` : `<0.1%`;
      const trackW = 190;
      const fillW = Math.max(4, (lang.percent / 100) * trackW);
      const repoLabel = lang.name === 'Other' ? 'misc' : `${lang.repos} ${lang.repos === 1 ? 'repo' : 'repos'}`;
      return `
      <circle cx="30" cy="${y - 4}" r="4.5" fill="${color}"/>
      <text x="44" y="${y}" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="12.5" font-weight="600">${escapeXml(lang.name)}</text>
      <text x="168" y="${y}" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5">${escapeXml(repoLabel)}</text>
      <rect x="260" y="${y - 8}" width="${trackW}" height="6" rx="3" fill="${t.bgPrimary}" stroke="${t.border}" stroke-width="0.6"/>
      <rect x="260" y="${y - 8}" width="${fillW.toFixed(1)}" height="6" rx="3" fill="${color}"/>
      <text x="554" y="${y}" text-anchor="end" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600">${escapeXml(pctStr)}</text>
      `;
    })
    .join('\n');

  const body = `
  <rect width="580" height="222" rx="14" fill="url(#gl-bg)" stroke="${t.border}" stroke-width="1.4"/>
  <rect width="580" height="222" rx="14" fill="url(#gl-grid)"/>
  <text x="24" y="32" fill="${t.accentSecondary}" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" letter-spacing="1.2">LANGUAGE DISTRIBUTION // PUBLIC SOURCE REPOS</text>
  <line x1="22" y1="44" x2="558" y2="44" stroke="${t.border}" stroke-width="1"/>
  <clipPath id="bar-clip"><rect x="24" y="60" width="${barWidth}" height="10" rx="5"/></clipPath>
  <g clip-path="url(#bar-clip)">
    <rect x="24" y="60" width="${barWidth}" height="10" fill="${t.bgPrimary}"/>
    ${barSegments}
  </g>
  ${rows}
  <text x="24" y="210" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9.5">GITHUB LANGUAGES API (BYTES, NON-FORK REPOS) // ${escapeXml(updatedAt)}</text>
  `;

  return svgDocument({
    width: 580,
    height: 222,
    title: 'Most-Used Programming Languages',
    desc: `Programming language distribution across public non-fork repositories for ${stats.login}`,
    defs,
    body
  });
}

function renderContributionSnake(t, contributions, updatedAt) {
  const cols = Math.max(...contributions.days.map((d) => d.col), 52) + 1;
  const rows = 7;
  const cell = 15;
  const gap = 5;
  const step = cell + gap;
  const gridWidth = cols * step - gap;
  const startX = Math.round((1200 - gridWidth) / 2);
  const startY = 58;

  const levelColor = (lvl) => {
    switch (lvl) {
      case 1: return t.snakeL1;
      case 2: return t.snakeL2;
      case 3: return t.snakeL3;
      case 4: return t.snakeL4;
      default: return t.snakeEmpty;
    }
  };

  // Build serpentine path across the grid for the cyber-snake
  const waypoints = [];
  for (let c = 0; c < cols; c++) {
    const rOrder = c % 2 === 0 ? [0, 1, 2, 3, 4, 5, 6] : [6, 5, 4, 3, 2, 1, 0];
    for (const r of rOrder) {
      const cx = startX + c * step + cell / 2;
      const cy = startY + r * step + cell / 2;
      waypoints.push(`${cx},${cy}`);
    }
  }
  const snakePathD = `M ${waypoints[0]} L ` + waypoints.slice(1).join(' L ');
  const durSec = 26;

  const cellsSvg = contributions.days
    .map((d) => {
      const x = startX + d.col * step;
      const y = startY + d.row * step;
      const fill = levelColor(d.level);
      const isActive = d.level > 0 || d.count > 0;
      const stroke = isActive ? t.accentPrimary : t.snakeEmptyBorder;
      const strokeOpacity = isActive ? '0.6' : '0.8';
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${fill}" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="1"/>`;
    })
    .join('\n  ');

  // Multi-segment snake using staggered negative begin offsets along snakePathD
  const segments = [
    { r: 6.2, fill: t.accentPrimary, opacity: 1, begin: '0s' },
    { r: 5.4, fill: t.accentSuccess, opacity: 0.92, begin: '-0.18s' },
    { r: 4.8, fill: t.accentSuccess, opacity: 0.78, begin: '-0.36s' },
    { r: 4.2, fill: t.accentSecondary, opacity: 0.65, begin: '-0.54s' },
    { r: 3.6, fill: t.accentSecondary, opacity: 0.5, begin: '-0.72s' },
    { r: 2.9, fill: t.accentPrimary, opacity: 0.35, begin: '-0.9s' }
  ];

  const snakeSvg = segments
    .map(
      (s) => `
    <circle r="${s.r}" fill="${s.fill}" opacity="${s.opacity}">
      <animateMotion dur="${durSec}s" begin="${s.begin}" repeatCount="indefinite" path="${snakePathD}"/>
    </circle>`
    )
    .join('');

  const defs = `
    <linearGradient id="snk-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgPrimary}"/>
      <stop offset="100%" stop-color="${t.bgSecondary}"/>
    </linearGradient>
    ${gridPatternDef('snk-grid', t, 28)}
  `;

  const body = `
  <rect width="1200" height="236" rx="14" fill="url(#snk-bg)" stroke="${t.border}" stroke-width="1.5"/>
  <rect width="1200" height="236" rx="14" fill="url(#snk-grid)"/>
  <text x="28" y="34" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="12" font-weight="700" letter-spacing="1.2">CONTRIBUTION SNAKE // REAL 53-WEEK GRID (@${escapeXml(USERNAME.toUpperCase())})</text>
  <text x="1172" y="34" text-anchor="end" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="11.5">${escapeXml(String(contributions.totalContributions))} contributions in the last 12 months</text>
  <line x1="28" y1="45" x2="1172" y2="45" stroke="${t.border}" stroke-width="1"/>
  ${cellsSvg}
  ${snakeSvg}
  <text x="28" y="218" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">UPDATED ${escapeXml(updatedAt)} // GENERATED LOCALLY FROM REAL GITHUB CONTRIBUTIONS</text>
  <!-- Legend -->
  <g transform="translate(1030, 206)">
    <text x="-10" y="11" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">Less</text>
    <rect x="0" y="1" width="12" height="12" rx="2.5" fill="${t.snakeEmpty}" stroke="${t.snakeEmptyBorder}"/>
    <rect x="17" y="1" width="12" height="12" rx="2.5" fill="${t.snakeL1}"/>
    <rect x="34" y="1" width="12" height="12" rx="2.5" fill="${t.snakeL2}"/>
    <rect x="51" y="1" width="12" height="12" rx="2.5" fill="${t.snakeL3}"/>
    <rect x="68" y="1" width="12" height="12" rx="2.5" fill="${t.snakeL4}"/>
    <text x="90" y="11" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">More</text>
  </g>
  `;

  return svgDocument({
    width: 1200,
    height: 236,
    title: 'Animated GitHub Contribution Snake',
    desc: 'Contribution calendar snake animation built from real GitHub contribution data.',
    defs,
    body
  });
}

function renderActivityGraph(t, streaks, totalContributions, updatedAt) {
  const weeks = streaks.weeks;
  const maxWeek = Math.max(...weeks.map((w) => w.total), 1);
  const chartX = 68;
  const chartY = 58;
  const chartW = 1094;
  const chartH = 114;

  const pts = weeks.map((w, i) => {
    const x = chartX + (i / Math.max(weeks.length - 1, 1)) * chartW;
    const y = chartY + chartH - (w.total / maxWeek) * (chartH - 12);
    return { x, y, total: w.total, date: w.startDate };
  });

  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(chartY + chartH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(chartY + chartH).toFixed(1)} Z`;

  // Month labels
  const seenMonths = new Set();
  const monthLabels = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (const p of pts) {
    const ym = p.date.slice(0, 7);
    if (!seenMonths.has(ym)) {
      seenMonths.add(ym);
      const mIdx = Number(p.date.slice(5, 7)) - 1;
      monthLabels.push(`<text x="${p.x.toFixed(1)}" y="${chartY + chartH + 18}" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">${monthNames[mIdx] || ym}</text>`);
    }
  }

  const activeDots = pts
    .filter((p) => p.total > 0)
    .map(
      (p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${t.accentSuccess}" stroke="${t.bgPrimary}" stroke-width="1.5"/>`
    )
    .join('\n  ');

  const defs = `
    <linearGradient id="ag-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgCard}"/>
    </linearGradient>
    <linearGradient id="ag-area" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.accentPrimary}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${t.accentPrimary}" stop-opacity="0.02"/>
    </linearGradient>
    ${gridPatternDef('ag-grid', t, 28)}
  `;

  const body = `
  <rect width="1200" height="226" rx="14" fill="url(#ag-bg)" stroke="${t.border}" stroke-width="1.4"/>
  <rect width="1200" height="226" rx="14" fill="url(#ag-grid)"/>
  <text x="28" y="34" fill="${t.accentSuccess}" font-family="${FONT_MONO}" font-size="12" font-weight="700" letter-spacing="1.2">WEEKLY CONTRIBUTION ACTIVITY GRAPH</text>
  <text x="1172" y="34" text-anchor="end" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="11">PEAK WEEK: ${maxWeek} | TOTAL: ${totalContributions}</text>
  <line x1="28" y1="44" x2="1172" y2="44" stroke="${t.border}" stroke-width="1"/>

  <!-- Horizontal reference lines -->
  <line x1="${chartX}" y1="${chartY}" x2="${chartX + chartW}" y2="${chartY}" stroke="${t.border}" stroke-dasharray="4 4"/>
  <line x1="${chartX}" y1="${chartY + chartH / 2}" x2="${chartX + chartW}" y2="${chartY + chartH / 2}" stroke="${t.border}" stroke-dasharray="4 4"/>
  <line x1="${chartX}" y1="${chartY + chartH}" x2="${chartX + chartW}" y2="${chartY + chartH}" stroke="${t.borderAccent}"/>
  <text x="${chartX - 10}" y="${chartY + 4}" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">${maxWeek}</text>
  <text x="${chartX - 10}" y="${chartY + chartH / 2 + 4}" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">${Math.round(maxWeek / 2)}</text>
  <text x="${chartX - 10}" y="${chartY + chartH + 4}" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">0</text>

  <path d="${areaD}" fill="url(#ag-area)"/>
  <path d="${lineD}" fill="none" stroke="${t.accentPrimary}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
  ${activeDots}
  ${monthLabels.join('\n  ')}
  <text x="28" y="214" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9.5">WEEKLY AGGREGATION OF REAL GITHUB CONTRIBUTION DATA // SYNCED ${escapeXml(updatedAt)}</text>
  `;

  return svgDocument({
    width: 1200,
    height: 226,
    title: 'Weekly GitHub Contribution Activity Graph',
    desc: `Weekly GitHub contribution activity chart for ${USERNAME}`,
    defs,
    body
  });
}

function renderFallbackCard(t, width, height, title, reason) {
  const body = `
  <rect width="${width}" height="${height}" rx="14" fill="${t.bgCard}" stroke="${t.border}" stroke-width="1.4"/>
  <text x="${width / 2}" y="${height / 2 - 10}" text-anchor="middle" fill="${t.accentWarn}" font-family="${FONT_MONO}" font-size="13" font-weight="700">${escapeXml(title)}</text>
  <text x="${width / 2}" y="${height / 2 + 16}" text-anchor="middle" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="12.5">${escapeXml(reason)}</text>
  `;
  return svgDocument({ width, height, title, desc: reason, body });
}

function allOutputsExist() {
  const expected = [
    'github-stats-dark.svg',
    'github-stats-light.svg',
    'github-languages-dark.svg',
    'github-languages-light.svg',
    'contribution-snake-dark.svg',
    'contribution-snake-light.svg',
    'activity-graph-dark.svg',
    'activity-graph-light.svg'
  ];
  return expected.every((f) => fs.existsSync(path.join(OUT_DIR, f)));
}

async function main() {
  const updatedAt = new Date().toISOString().slice(0, 10);
  const statePath = path.join(OUT_DIR, 'telemetry-state.json');
  try {
    const [repoStats, gqlContribs] = await Promise.all([
      fetchUserAndRepos(),
      fetchContributionsViaGraphQL().catch(() => null)
    ]);

    const contributions = gqlContribs || (await fetchContributionsFromHtml());
    const streaks = computeStreaks(contributions.days, updatedAt);
    const fullStats = {
      ...repoStats,
      totalContributions: contributions.totalContributions
    };

    const canonicalPayload = {
      stats: fullStats,
      streaks: {
        longest: streaks.longest,
        current: streaks.current,
        activeDays: streaks.activeDays,
        peakDay: streaks.peakDay
      },
      days: contributions.days
    };
    const digest = crypto
      .createHash('sha256')
      .update(JSON.stringify(canonicalPayload))
      .digest('hex');

    if (allOutputsExist() && fs.existsSync(statePath)) {
      try {
        const prev = JSON.parse(fs.readFileSync(statePath, 'utf8'));
        if (prev.digest === digest) {
          console.log(
            `No meaningful telemetry changes detected (digest ${digest.slice(0, 12)}); preserving existing SVGs.`
          );
          return;
        }
      } catch {
        // Ignore corrupt state file and regenerate cleanly
      }
    }

    for (const themeName of ['dark', 'light']) {
      const t = THEMES[themeName];
      writeSvg(`github-stats-${themeName}.svg`, renderStatsCard(t, fullStats, streaks, updatedAt));
      writeSvg(`github-languages-${themeName}.svg`, renderLanguagesCard(t, fullStats, updatedAt));
      writeSvg(`contribution-snake-${themeName}.svg`, renderContributionSnake(t, contributions, updatedAt));
      writeSvg(`activity-graph-${themeName}.svg`, renderActivityGraph(t, streaks, contributions.totalContributions, updatedAt));
    }
    fs.writeFileSync(
      statePath,
      JSON.stringify({ digest, updatedAt, totalContributions: contributions.totalContributions, publicRepos: repoStats.publicRepos }, null, 2) + '\n',
      'utf8'
    );

    console.log(
      `Generated GitHub telemetry SVGs for @${USERNAME}: ${contributions.totalContributions} contributions, ${repoStats.publicRepos} repos, ${streaks.activeDays} active days.`
    );
  } catch (err) {
    console.warn(`GitHub telemetry fetch failed: ${err.message}`);
    if (allOutputsExist()) {
      console.warn('Preserving previously generated valid SVGs as graceful fallback.');
      return;
    }
    console.warn('No cached SVGs found; generating honest fallback SVG placeholders.');
    for (const themeName of ['dark', 'light']) {
      const t = THEMES[themeName];
      const msg = 'Live GitHub telemetry temporarily unavailable — awaiting next scheduled sync.';
      writeSvg(`github-stats-${themeName}.svg`, renderFallbackCard(t, 580, 222, 'GITHUB TELEMETRY // FALLBACK', msg));
      writeSvg(`github-languages-${themeName}.svg`, renderFallbackCard(t, 580, 222, 'LANGUAGE DISTRIBUTION // FALLBACK', msg));
      writeSvg(`contribution-snake-${themeName}.svg`, renderFallbackCard(t, 1200, 236, 'CONTRIBUTION SNAKE // FALLBACK', msg));
      writeSvg(`activity-graph-${themeName}.svg`, renderFallbackCard(t, 1200, 214, 'ACTIVITY GRAPH // FALLBACK', msg));
    }
  }
}

main();
