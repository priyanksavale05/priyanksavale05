import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES, FONT_SANS, FONT_MONO, escapeXml, svgDocument, gridPatternDef } from './svg-theme.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function writeSvg(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content + '\n', 'utf8');
}

/* -------------------------------------------------------------------------- */
/* 1. HERO BANNER (1200 x 340)                                                */
/* -------------------------------------------------------------------------- */
function renderHeroBanner(t) {
  const isDark = t.name === 'dark';
  const titleGrad = isDark
    ? `<stop offset="0%" stop-color="#E2E8F0"/>
       <stop offset="52%" stop-color="#35E1FF"/>
       <stop offset="100%" stop-color="#8D91FF"/>`
    : `<stop offset="0%" stop-color="#0F172A"/>
       <stop offset="55%" stop-color="#0284C7"/>
       <stop offset="100%" stop-color="#5B5FEF"/>`;

  const defs = `
    <linearGradient id="hero-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgPrimary}"/>
      <stop offset="55%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgPrimary}"/>
    </linearGradient>
    <radialGradient id="hero-glow-c" cx="0.5" cy="0.45" r="0.55">
      <stop offset="0%" stop-color="${t.accentPrimary}" stop-opacity="${isDark ? '0.16' : '0.10'}"/>
      <stop offset="60%" stop-color="${t.accentSecondary}" stop-opacity="${isDark ? '0.06' : '0.04'}"/>
      <stop offset="100%" stop-color="${t.bgPrimary}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="name-grad" x1="0" y1="0" x2="1" y2="0">
      ${titleGrad}
    </linearGradient>
    <linearGradient id="trace-grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accentPrimary}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accentPrimary}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="0"/>
    </linearGradient>
    <filter id="soft-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    ${gridPatternDef('hero-grid', t, 36)}
  `;

  const body = `
  <rect width="1200" height="340" rx="16" fill="url(#hero-bg)"/>
  <rect width="1200" height="340" rx="16" fill="url(#hero-grid)"/>
  <rect width="1200" height="340" rx="16" fill="url(#hero-glow-c)"/>
  <rect x="0.75" y="0.75" width="1198.5" height="338.5" rx="15.5" fill="none" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Subtle HUD corner brackets -->
  <g stroke="${t.accentPrimary}" stroke-opacity="0.55" stroke-width="1.5" fill="none">
    <path d="M 22 44 L 22 22 L 44 22"/>
    <path d="M 1156 22 L 1178 22 L 1178 44"/>
    <path d="M 22 296 L 22 318 L 44 318"/>
    <path d="M 1156 318 L 1178 318 L 1178 296"/>
  </g>

  <!-- Left circuit architecture -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 48 92 L 132 92 L 164 124 L 245 124" stroke="${t.borderAccent}" stroke-width="1.4" stroke-opacity="0.65"/>
    <path d="M 48 168 L 116 168 L 146 138 L 228 138" stroke="${t.borderAccent}" stroke-width="1.4" stroke-opacity="0.55"/>
    <path d="M 48 242 L 145 242 L 185 202 L 260 202" stroke="${t.borderAccent}" stroke-width="1.4" stroke-opacity="0.65"/>
    <path d="M 48 92 L 132 92 L 164 124 L 245 124" stroke="${t.accentPrimary}" stroke-width="2" stroke-dasharray="28 190" stroke-dashoffset="0" opacity="0.85">
      <animate attributeName="stroke-dashoffset" values="218;0" dur="5.2s" repeatCount="indefinite"/>
    </path>
    <path d="M 48 242 L 145 242 L 185 202 L 260 202" stroke="${t.accentSecondary}" stroke-width="2" stroke-dasharray="24 210" stroke-dashoffset="0" opacity="0.8">
      <animate attributeName="stroke-dashoffset" values="234;0" dur="6.4s" repeatCount="indefinite"/>
    </path>
    <circle cx="48" cy="92" r="3" fill="${t.accentPrimary}" opacity="0.7"/>
    <circle cx="245" cy="124" r="3.5" fill="${t.accentPrimary}" filter="url(#soft-glow)"/>
    <circle cx="48" cy="168" r="2.5" fill="${t.accentSecondary}" opacity="0.65"/>
    <circle cx="228" cy="138" r="3" fill="${t.accentSuccess}" opacity="0.8"/>
    <circle cx="48" cy="242" r="3" fill="${t.accentSecondary}" opacity="0.7"/>
    <circle cx="260" cy="202" r="3.5" fill="${t.accentSecondary}" filter="url(#soft-glow)"/>
  </g>

  <!-- Right circuit architecture -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 1152 92 L 1068 92 L 1036 124 L 955 124" stroke="${t.borderAccent}" stroke-width="1.4" stroke-opacity="0.65"/>
    <path d="M 1152 168 L 1084 168 L 1054 138 L 972 138" stroke="${t.borderAccent}" stroke-width="1.4" stroke-opacity="0.55"/>
    <path d="M 1152 242 L 1055 242 L 1015 202 L 940 202" stroke="${t.borderAccent}" stroke-width="1.4" stroke-opacity="0.65"/>
    <path d="M 1152 92 L 1068 92 L 1036 124 L 955 124" stroke="${t.accentSecondary}" stroke-width="2" stroke-dasharray="28 190" stroke-dashoffset="0" opacity="0.85">
      <animate attributeName="stroke-dashoffset" values="218;0" dur="5.6s" repeatCount="indefinite"/>
    </path>
    <path d="M 1152 242 L 1055 242 L 1015 202 L 940 202" stroke="${t.accentSuccess}" stroke-width="2" stroke-dasharray="24 210" stroke-dashoffset="0" opacity="0.85">
      <animate attributeName="stroke-dashoffset" values="234;0" dur="6.0s" repeatCount="indefinite"/>
    </path>
    <circle cx="1152" cy="92" r="3" fill="${t.accentSecondary}" opacity="0.7"/>
    <circle cx="955" cy="124" r="3.5" fill="${t.accentSecondary}" filter="url(#soft-glow)"/>
    <circle cx="1152" cy="168" r="2.5" fill="${t.accentPrimary}" opacity="0.65"/>
    <circle cx="972" cy="138" r="3" fill="${t.accentPrimary}" opacity="0.8"/>
    <circle cx="1152" cy="242" r="3" fill="${t.accentSuccess}" opacity="0.7"/>
    <circle cx="940" cy="202" r="3.5" fill="${t.accentSuccess}" filter="url(#soft-glow)"/>
  </g>

  <!-- Top telemetry bar -->
  <text x="56" y="42" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11" letter-spacing="1.6">NODE // GITHUB.COM/PRIYANKSAVALE05</text>
  <text x="1144" y="42" text-anchor="end" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11" letter-spacing="1.6">SEC-OPS // APPLIED AI // SYSTEMS</text>

  <!-- Eyebrow pill -->
  <rect x="462" y="58" width="276" height="26" rx="13" fill="${t.bgCard}" stroke="${t.borderAccent}" stroke-width="1"/>
  <text x="600" y="75" text-anchor="middle" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" letter-spacing="1.8">DEVELOPER / SECURITY / INNOVATOR</text>

  <!-- Primary Name -->
  <text x="600" y="142" text-anchor="middle" fill="url(#name-grad)" font-family="${FONT_SANS}" font-size="54" font-weight="800" letter-spacing="6">PRIYANK SAVALE</text>

  <!-- Brand & Tagline -->
  <text x="600" y="182" text-anchor="middle" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="21" font-weight="600" letter-spacing="1.2">Engineering Beyond Boundaries</text>

  <!-- Accent divider -->
  <rect x="420" y="201" width="360" height="1.5" fill="url(#trace-grad)"/>

  <!-- Tagline -->
  <text x="600" y="232" text-anchor="middle" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="15" font-weight="600" letter-spacing="3.5">BUILD. SECURE. INNOVATE.</text>

  <!-- Bottom availability badge -->
  <rect x="405" y="264" width="390" height="34" rx="17" fill="${t.bgCard}" stroke="${t.accentSuccess}" stroke-opacity="0.45" stroke-width="1.2"/>
  <circle cx="429" cy="281" r="4.5" fill="${t.accentSuccess}">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite"/>
  </circle>
  <text x="610" y="285" text-anchor="middle" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="13" font-weight="500" letter-spacing="0.4">Open to internships and opportunities</text>
  `;

  return svgDocument({
    width: 1200,
    height: 340,
    title: 'Priyank Savale — Engineering Beyond Boundaries',
    desc: 'Animated futuristic engineering banner for Priyank Savale: Build. Secure. Innovate.',
    defs,
    body
  });
}

/* -------------------------------------------------------------------------- */
/* 2. TERMINAL HEADER BANNER (1200 x 238)                                     */
/* -------------------------------------------------------------------------- */
function renderTerminalBanner(t) {
  const isDark = t.name === 'dark';
  const defs = `
    <linearGradient id="term-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgPrimary}"/>
    </linearGradient>
    ${gridPatternDef('term-grid', t, 28)}
  `;

  const body = `
  <rect width="1200" height="238" rx="14" fill="url(#term-bg)" stroke="${t.border}" stroke-width="1.5"/>
  <rect width="1200" height="238" rx="14" fill="url(#term-grid)"/>
  <!-- Window chrome -->
  <path d="M 1 14 Q 1 1 14 1 L 1186 1 Q 1199 1 1199 14 L 1199 38 L 1 38 Z" fill="${t.bgCard}"/>
  <line x1="1" y1="38" x2="1199" y2="38" stroke="${t.border}" stroke-width="1"/>
  <circle cx="24" cy="19.5" r="5.5" fill="#FB7185" opacity="0.85"/>
  <circle cx="44" cy="19.5" r="5.5" fill="#F59E0B" opacity="0.85"/>
  <circle cx="64" cy="19.5" r="5.5" fill="#48DFC4" opacity="0.85"/>
  <text x="600" y="24" text-anchor="middle" fill="${t.textSecondary}" font-family="${FONT_MONO}" font-size="12">zsh — priyank@portfolio:~ — profile-telemetry</text>
  <text x="1176" y="24" text-anchor="end" fill="${t.accentSuccess}" font-family="${FONT_MONO}" font-size="11">TLS 1.3 // VERIFIED</text>

  <!-- Prompt line -->
  <text x="34" y="74" font-family="${FONT_MONO}" font-size="15" font-weight="600">
    <tspan fill="${t.accentSuccess}">priyank@portfolio</tspan><tspan fill="${t.textMuted}">:</tspan><tspan fill="${t.accentSecondary}">~</tspan><tspan fill="${t.textMuted}">$ </tspan><tspan fill="${t.accentPrimary}">whoami</tspan>
  </text>
  <rect x="270" y="60" width="9" height="17" rx="1.5" fill="${t.accentPrimary}">
    <animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/>
  </rect>

  <!-- Body text -->
  <text x="34" y="106" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="15.5" font-weight="500">
    Final-year Information Technology student building secure and intelligent software systems,
  </text>
  <text x="34" y="130" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="15.5" font-weight="500">
    exploring the intersection of software engineering, cybersecurity and artificial intelligence.
  </text>

  <text x="34" y="164" font-family="${FONT_MONO}" font-size="13.5">
    <tspan fill="${t.accentSecondary}" font-weight="600">Current mission:</tspan>
    <tspan fill="${t.textSecondary}"> Engineering secure, scalable and impactful technology.</tspan>
  </text>

  <!-- Bottom telemetry bar -->
  <rect x="34" y="184" width="1132" height="36" rx="8" fill="${t.bgCard}" stroke="${t.border}" stroke-width="1"/>
  <text x="52" y="206" font-family="${FONT_MONO}" font-size="12" fill="${t.textSecondary}">
    <tspan fill="${t.accentPrimary}" font-weight="600">EDUCATION:</tspan> B.Tech IT @ MGM University
  </text>
  <text x="415" y="206" font-family="${FONT_MONO}" font-size="12" fill="${t.textSecondary}">
    <tspan fill="${t.accentPrimary}" font-weight="600">GRADUATION:</tspan> 2027 (Final Year)
  </text>
  <text x="705" y="206" font-family="${FONT_MONO}" font-size="12" fill="${t.textSecondary}">
    <tspan fill="${t.accentPrimary}" font-weight="600">CGPA:</tspan> 8.35 / 10
  </text>
  <text x="1146" y="206" text-anchor="end" font-family="${FONT_MONO}" font-size="12" fill="${t.accentSuccess}" font-weight="600">
    ● OPEN TO OPPORTUNITIES
  </text>
  `;

  return svgDocument({
    width: 1200,
    height: 238,
    title: 'priyank@portfolio:~$ whoami',
    desc: 'Terminal-style professional summary for Priyank Savale.',
    defs,
    body
  });
}

/* -------------------------------------------------------------------------- */
/* 3. FLAGSHIP PROJECT: CODEVAULT (1200 x 260)                                */
/* -------------------------------------------------------------------------- */
function renderCodeVaultCard(t) {
  const isDark = t.name === 'dark';
  const defs = `
    <linearGradient id="cv-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgCard}"/>
    </linearGradient>
    <linearGradient id="cv-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accentPrimary}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}"/>
    </linearGradient>
    ${gridPatternDef('cv-grid', t, 28)}
  `;

  const body = `
  <rect width="1200" height="260" rx="14" fill="url(#cv-bg)" stroke="${t.borderAccent}" stroke-width="1.5"/>
  <rect width="1200" height="260" rx="14" fill="url(#cv-grid)"/>
  <rect x="0" y="0" width="6" height="260" rx="3" fill="url(#cv-accent)"/>

  <!-- Left panel -->
  <rect x="34" y="26" width="315" height="24" rx="12" fill="${t.bgPrimary}" stroke="${t.accentPrimary}" stroke-opacity="0.55" stroke-width="1"/>
  <circle cx="48" cy="38" r="3.5" fill="${t.accentPrimary}">
    <animate attributeName="opacity" values="1;0.35;1" dur="2s" repeatCount="indefinite"/>
  </circle>
  <text x="60" y="42" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="11" font-weight="600" letter-spacing="1.2">FLAGSHIP RESEARCH // ACTIVE DEV</text>

  <text x="34" y="88" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="32" font-weight="800" letter-spacing="0.5">CodeVault</text>
  <text x="34" y="114" fill="${t.accentSecondary}" font-family="${FONT_SANS}" font-size="15.5" font-weight="600">Hardware-Backed Software Licensing &amp; Anti-Piracy Research System</text>

  <text x="34" y="146" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="14">
    Investigating hardware-bound cryptographic licensing primitives, TPM-backed key protection,
  </text>
  <text x="34" y="166" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="14">
    and cross-platform Windows &amp; Android interoperability in Rust.
  </text>

  <!-- Tech pills -->
  <g font-family="${FONT_MONO}" font-size="11.5" font-weight="600">
    <rect x="34" y="190" width="68" height="26" rx="6" fill="${t.bgPrimary}" stroke="${t.border}"/><text x="68" y="207" text-anchor="middle" fill="${t.accentPrimary}">Rust</text>
    <rect x="110" y="190" width="176" height="26" rx="6" fill="${t.bgPrimary}" stroke="${t.border}"/><text x="198" y="207" text-anchor="middle" fill="${t.textPrimary}">Cryptographic Protocols</text>
    <rect x="294" y="190" width="174" height="26" rx="6" fill="${t.bgPrimary}" stroke="${t.border}"/><text x="381" y="207" text-anchor="middle" fill="${t.accentSuccess}">TPM Key Protection</text>
    <rect x="476" y="190" width="142" height="26" rx="6" fill="${t.bgPrimary}" stroke="${t.border}"/><text x="547" y="207" text-anchor="middle" fill="${t.textPrimary}">Windows / Android</text>
  </g>
  <text x="34" y="239" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11">STATUS: Private Research Prototype — No public release or production DRM claim</text>

  <!-- Right hardware enclave diagram -->
  <rect x="742" y="24" width="424" height="212" rx="12" fill="${t.bgPrimary}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="760" y="46" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10.5" letter-spacing="1.2">ENCLAVE TOPOLOGY // RESEARCH MODEL</text>

  <!-- Bus traces -->
  <g fill="none" stroke-width="1.6">
    <path d="M 852 132 L 908 132" stroke="${t.accentPrimary}" stroke-opacity="0.5"/>
    <path d="M 1004 132 L 1060 95" stroke="${t.accentSuccess}" stroke-opacity="0.5"/>
    <path d="M 1004 132 L 1060 169" stroke="${t.accentSecondary}" stroke-opacity="0.5"/>
    <path d="M 852 132 L 908 132" stroke="${t.accentPrimary}" stroke-dasharray="10 46">
      <animate attributeName="stroke-dashoffset" values="56;0" dur="2.4s" repeatCount="indefinite"/>
    </path>
    <path d="M 1004 132 L 1060 95" stroke="${t.accentSuccess}" stroke-dasharray="10 60">
      <animate attributeName="stroke-dashoffset" values="70;0" dur="2.8s" repeatCount="indefinite"/>
    </path>
    <path d="M 1004 132 L 1060 169" stroke="${t.accentSecondary}" stroke-dasharray="10 60">
      <animate attributeName="stroke-dashoffset" values="70;0" dur="3.1s" repeatCount="indefinite"/>
    </path>
  </g>

  <!-- License Token Node -->
  <rect x="766" y="102" width="86" height="60" rx="8" fill="${t.bgCard}" stroke="${t.borderAccent}"/>
  <text x="809" y="128" text-anchor="middle" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="11" font-weight="700">LICENSE</text>
  <text x="809" y="145" text-anchor="middle" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9.5">PROTOCOL</text>

  <!-- Central TPM Enclave Chip -->
  <g transform="translate(908, 84)">
    <rect width="96" height="96" rx="12" fill="${t.bgCardElevated}" stroke="${t.accentPrimary}" stroke-width="1.6"/>
    <!-- Pins -->
    <g stroke="${t.accentPrimary}" stroke-opacity="0.5" stroke-width="2">
      <line x1="24" y1="-7" x2="24" y2="0"/><line x1="48" y1="-7" x2="48" y2="0"/><line x1="72" y1="-7" x2="72" y2="0"/>
      <line x1="24" y1="96" x2="24" y2="103"/><line x1="48" y1="96" x2="48" y2="103"/><line x1="72" y1="96" x2="72" y2="103"/>
    </g>
    <!-- Shield/Lock icon -->
    <path d="M 48 22 L 66 30 L 66 47 C 66 59 58 68 48 73 C 38 68 30 59 30 47 L 30 30 Z" fill="none" stroke="${t.accentSuccess}" stroke-width="2"/>
    <rect x="42" y="44" width="12" height="10" rx="2" fill="${t.accentPrimary}"/>
    <path d="M 44 44 L 44 40 A 4 4 0 0 1 52 40 L 52 44" fill="none" stroke="${t.accentPrimary}" stroke-width="2"/>
    <text x="48" y="86" text-anchor="middle" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="10" font-weight="700">TPM SEAL</text>
  </g>

  <!-- Target OS Nodes -->
  <rect x="1060" y="68" width="88" height="52" rx="8" fill="${t.bgCard}" stroke="${t.accentSuccess}" stroke-opacity="0.6"/>
  <text x="1104" y="91" text-anchor="middle" fill="${t.accentSuccess}" font-family="${FONT_MONO}" font-size="11" font-weight="700">WINDOWS</text>
  <text x="1104" y="107" text-anchor="middle" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9.5">RUST CLIENT</text>

  <rect x="1060" y="142" width="88" height="52" rx="8" fill="${t.bgCard}" stroke="${t.accentSecondary}" stroke-opacity="0.6"/>
  <text x="1104" y="165" text-anchor="middle" fill="${t.accentSecondary}" font-family="${FONT_MONO}" font-size="11" font-weight="700">ANDROID</text>
  <text x="1104" y="181" text-anchor="middle" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9.5">INTEROP</text>
  `;

  return svgDocument({
    width: 1200,
    height: 260,
    title: 'CodeVault — Flagship Hardware-Backed Software Licensing Research',
    desc: 'Architecture visualization for CodeVault featuring TPM key protection and cross-platform licensing research.',
    defs,
    body
  });
}

/* -------------------------------------------------------------------------- */
/* 4. MAJOR AI PROJECT: ACCIDENT DETECTION SYSTEM (1200 x 290)                */
/* -------------------------------------------------------------------------- */
function renderAccidentDetectionCard(t) {
  const isDark = t.name === 'dark';
  const roadBg = isDark ? '#09111C' : '#E2E8F0';
  const roadSurface = isDark ? '#0F1A2A' : '#CBD5E1';
  const laneMark = isDark ? '#334155' : '#94A3B8';

  const defs = `
    <linearGradient id="ad-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgCard}"/>
    </linearGradient>
    ${gridPatternDef('ad-grid', t, 28)}
  `;

  const body = `
  <rect width="1200" height="290" rx="14" fill="url(#ad-bg)" stroke="${t.borderAccent}" stroke-width="1.5"/>
  <rect width="1200" height="290" rx="14" fill="url(#ad-grid)"/>
  <rect x="0" y="0" width="6" height="290" rx="3" fill="${t.accentSuccess}"/>

  <!-- Left narrative & pipeline -->
  <rect x="34" y="24" width="334" height="24" rx="12" fill="${t.bgPrimary}" stroke="${t.accentSuccess}" stroke-opacity="0.55" stroke-width="1"/>
  <circle cx="48" cy="36" r="3.5" fill="${t.accentSuccess}"/>
  <text x="60" y="40" fill="${t.accentSuccess}" font-family="${FONT_MONO}" font-size="11" font-weight="600" letter-spacing="1.1">APPLIED AI &amp; COMPUTER VISION // CAPSTONE</text>

  <text x="34" y="84" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="27" font-weight="800">AI-Powered Accident Detection System</text>
  <text x="34" y="109" fill="${t.accentPrimary}" font-family="${FONT_SANS}" font-size="14.5" font-weight="600">Intelligent Road Safety, Multi-Object Tracking &amp; Geolocation Monitoring</text>

  <text x="34" y="138" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="13.5">
    Upstream core (Ved Dhanokar &amp; contributors): YOLOv8, ByteTrack, LSTM/MLP, Leaflet &amp; React WS.
  </text>
  <text x="34" y="157" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="13.5">
    Maintained fork (priyanksavale05): documentation curation &amp; attribution preservation.
  </text>
  <text x="34" y="182" fill="${t.accentSecondary}" font-family="${FONT_MONO}" font-size="12">
    Research Objectives: MDP modeling &amp; predictive accident risk assessment
  </text>

  <!-- Pipeline flow pills -->
  <g font-family="${FONT_MONO}" font-size="11" font-weight="600">
    <rect x="34" y="204" width="96" height="28" rx="6" fill="${t.bgPrimary}" stroke="${t.accentPrimary}" stroke-opacity="0.6"/>
    <text x="82" y="222" text-anchor="middle" fill="${t.accentPrimary}">YOLOv8</text>
    <text x="140" y="222" text-anchor="middle" fill="${t.textMuted}">→</text>

    <rect x="150" y="204" width="108" height="28" rx="6" fill="${t.bgPrimary}" stroke="${t.accentSuccess}" stroke-opacity="0.6"/>
    <text x="204" y="222" text-anchor="middle" fill="${t.accentSuccess}">ByteTrack</text>
    <text x="268" y="222" text-anchor="middle" fill="${t.textMuted}">→</text>

    <rect x="278" y="204" width="128" height="28" rx="6" fill="${t.bgPrimary}" stroke="${t.accentSecondary}" stroke-opacity="0.6"/>
    <text x="342" y="222" text-anchor="middle" fill="${t.accentSecondary}">LSTM / MLP</text>
    <text x="416" y="222" text-anchor="middle" fill="${t.textMuted}">→</text>

    <rect x="426" y="204" width="136" height="28" rx="6" fill="${t.bgPrimary}" stroke="${t.borderAccent}"/>
    <text x="494" y="222" text-anchor="middle" fill="${t.textPrimary}">Geo + MDP R&amp;D</text>
  </g>
  <text x="34" y="262" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="11">REPO: github.com/priyanksavale05/accident_detection_System (Fork, maintained)</text>

  <!-- Right Road-Monitoring & Vehicle Tracking HUD -->
  <rect x="646" y="22" width="520" height="246" rx="12" fill="${roadBg}" stroke="${t.borderAccent}" stroke-width="1.3"/>
  <!-- Top HUD strip -->
  <rect x="646" y="22" width="520" height="30" rx="12" fill="${t.bgCard}"/>
  <line x1="646" y1="52" x2="1166" y2="52" stroke="${t.border}" stroke-width="1"/>
  <circle cx="664" cy="37" r="4" fill="${t.accentSuccess}">
    <animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite"/>
  </circle>
  <text x="676" y="41" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="11" font-weight="600">CAM-04 // TRAFFIC STREAM MONITOR</text>
  <text x="1150" y="41" text-anchor="end" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="10.5">BYTETRACK + GEO</text>

  <!-- Stylized roadway corridor -->
  <polygon points="730,248 820,76 1020,76 1110,248" fill="${roadSurface}"/>
  <!-- Road borders -->
  <line x1="730" y1="248" x2="820" y2="76" stroke="${t.accentPrimary}" stroke-opacity="0.35" stroke-width="1.5"/>
  <line x1="1110" y1="248" x2="1020" y2="76" stroke="${t.accentPrimary}" stroke-opacity="0.35" stroke-width="1.5"/>
  <!-- Center dashed lane divider -->
  <line x1="920" y1="246" x2="920" y2="78" stroke="${laneMark}" stroke-width="2" stroke-dasharray="12 10"/>

  <!-- Trajectory vectors (ByteTrack) -->
  <path d="M 796 226 Q 824 185 846 154" fill="none" stroke="${t.accentSuccess}" stroke-width="2" stroke-dasharray="4 4"/>
  <path d="M 1032 214 Q 988 182 956 154" fill="none" stroke="${t.accentWarn}" stroke-width="2" stroke-dasharray="4 4"/>

  <!-- Vehicle 1 + Bounding Box -->
  <g transform="translate(808, 134)">
    <!-- Vehicle silhouette -->
    <rect x="14" y="14" width="54" height="28" rx="6" fill="${t.bgCardElevated}" stroke="${t.textSecondary}" stroke-width="1.2"/>
    <rect x="24" y="18" width="28" height="10" rx="2" fill="${t.accentPrimary}" fill-opacity="0.25"/>
    <!-- Detection Bounding Box -->
    <rect x="0" y="0" width="82" height="54" rx="4" fill="none" stroke="${t.accentSuccess}" stroke-width="1.8"/>
    <!-- Corner ticks -->
    <path d="M 0 10 L 0 0 L 10 0 M 72 0 L 82 0 L 82 10 M 0 44 L 0 54 L 10 54 M 72 54 L 82 54 L 82 44" fill="none" stroke="${t.accentSuccess}" stroke-width="2.5"/>
    <rect x="0" y="-17" width="76" height="16" rx="3" fill="${t.accentSuccess}"/>
    <text x="6" y="-5" fill="#080D16" font-family="${FONT_MONO}" font-size="9.5" font-weight="700">ID:04 VEH</text>
  </g>

  <!-- Vehicle 2 + Collision Proximity Bounding Box -->
  <g transform="translate(932, 126)">
    <rect x="12" y="14" width="58" height="30" rx="6" fill="${t.bgCardElevated}" stroke="${t.textSecondary}" stroke-width="1.2"/>
    <rect x="22" y="18" width="30" height="11" rx="2" fill="${t.accentAlert}" fill-opacity="0.25"/>
    <rect x="0" y="0" width="82" height="56" rx="4" fill="none" stroke="${t.accentAlert}" stroke-width="1.8">
      <animate attributeName="stroke-opacity" values="1;0.35;1" dur="1.5s" repeatCount="indefinite"/>
    </rect>
    <rect x="0" y="-17" width="82" height="16" rx="3" fill="${t.accentAlert}"/>
    <text x="5" y="-5" fill="#FFFFFF" font-family="${FONT_MONO}" font-size="9.5" font-weight="700">ID:09 RISK</text>
  </g>

  <!-- Proximity warning arc between vehicles -->
  <circle cx="916" cy="154" r="22" fill="none" stroke="${t.accentWarn}" stroke-width="1.5" stroke-dasharray="5 4">
    <animate attributeName="r" values="16;28;16" dur="2.2s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.2s" repeatCount="indefinite"/>
  </circle>

  <!-- Mini HUD telemetry overlay bottom -->
  <rect x="660" y="218" width="175" height="38" rx="6" fill="${t.bgCard}" fill-opacity="0.92" stroke="${t.border}"/>
  <text x="670" y="233" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9">TRACKING PIPELINE</text>
  <text x="670" y="248" fill="${t.accentPrimary}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700">YOLO + BYTETRACK</text>

  <rect x="1008" y="218" width="144" height="38" rx="6" fill="${t.bgCard}" fill-opacity="0.92" stroke="${t.border}"/>
  <text x="1018" y="233" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="9">GEO MONITOR</text>
  <text x="1018" y="248" fill="${t.accentSuccess}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700">LEAFLET BEACON</text>
  `;

  return svgDocument({
    width: 1200,
    height: 290,
    title: 'AI-Powered Accident Detection System',
    desc: 'Road-monitoring computer vision HUD with detection bounding boxes and ByteTrack trajectories.',
    defs,
    body
  });
}

/* -------------------------------------------------------------------------- */
/* 5. SECONDARY PROJECT HEADER CARDS (580 x 136)                              */
/* -------------------------------------------------------------------------- */
function renderProjectCard(t, { id, tag, title, subtitle, accent, iconSvg }) {
  const defs = `
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgSecondary}"/>
      <stop offset="100%" stop-color="${t.bgCard}"/>
    </linearGradient>
    ${gridPatternDef(`${id}-grid`, t, 24)}
  `;
  const accentColor = t[accent] || t.accentPrimary;

  const body = `
  <rect width="580" height="136" rx="12" fill="url(#${id}-bg)" stroke="${t.border}" stroke-width="1.4"/>
  <rect width="580" height="136" rx="12" fill="url(#${id}-grid)"/>
  <rect x="0" y="0" width="580" height="3" rx="1.5" fill="${accentColor}"/>

  <!-- Icon housing -->
  <rect x="22" y="26" width="64" height="64" rx="12" fill="${t.bgPrimary}" stroke="${accentColor}" stroke-opacity="0.55" stroke-width="1.3"/>
  <g transform="translate(22, 26)">
    ${iconSvg(t, accentColor)}
  </g>

  <!-- Text -->
  <text x="104" y="42" fill="${accentColor}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" letter-spacing="1.2">${escapeXml(tag)}</text>
  <text x="104" y="72" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="22" font-weight="800">${escapeXml(title)}</text>
  <text x="104" y="96" fill="${t.textSecondary}" font-family="${FONT_SANS}" font-size="13">${escapeXml(subtitle)}</text>
  <line x1="22" y1="114" x2="558" y2="114" stroke="${t.border}" stroke-width="1"/>
  <text x="22" y="128" fill="${t.textMuted}" font-family="${FONT_MONO}" font-size="10">ENGINEERING MODULE // VERIFIED STACK</text>
  `;

  return svgDocument({
    width: 580,
    height: 136,
    title: `${title} — ${subtitle}`,
    desc: `${title} project card header`,
    defs,
    body
  });
}

const PROJECT_CARDS = [
  {
    file: 'trids',
    id: 'trids',
    tag: 'INTRUSION DETECTION & FORENSICS',
    title: 'TRIDS',
    subtitle: 'Tamper-Resistant Intrusion Detection System',
    accent: 'accentPrimary',
    iconSvg: (t, acc) => `
      <path d="M 32 13 L 48 20 L 48 33 C 48 43 41 50 32 54 C 23 50 16 43 16 33 L 16 20 Z" fill="none" stroke="${acc}" stroke-width="2"/>
      <path d="M 24 33 L 29 38 L 40 27" fill="none" stroke="${t.accentSuccess}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="32" cy="13" r="2.2" fill="${acc}"/>`
  },
  {
    file: 'ekdr',
    id: 'ekdr',
    tag: 'ENDPOINT SECURITY & TELEMETRY',
    title: 'EKDR',
    subtitle: 'Endpoint Keylogging Detection & Response',
    accent: 'accentSecondary',
    iconSvg: (t, acc) => `
      <circle cx="32" cy="32" r="17" fill="none" stroke="${acc}" stroke-width="1.8" stroke-dasharray="4 3"/>
      <circle cx="32" cy="32" r="8" fill="none" stroke="${t.accentPrimary}" stroke-width="1.8"/>
      <path d="M 15 32 L 22 32 L 26 23 L 31 41 L 36 27 L 40 32 L 49 32" fill="none" stroke="${t.accentSuccess}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    file: 'wavs',
    id: 'wavs',
    tag: 'APPSEC & AUTHORIZED VAPT',
    title: 'WAVS',
    subtitle: 'Web Application Vulnerability Scanner',
    accent: 'accentSuccess',
    iconSvg: (t, acc) => `
      <rect x="14" y="16" width="36" height="28" rx="4" fill="none" stroke="${acc}" stroke-width="1.8"/>
      <line x1="14" y1="24" x2="50" y2="24" stroke="${acc}" stroke-width="1.4"/>
      <path d="M 25 32 L 21 36 L 25 40 M 39 32 L 43 36 L 39 40 M 34 30 L 30 42" fill="none" stroke="${t.accentPrimary}" stroke-width="1.8" stroke-linecap="round"/>`
  },
  {
    file: 'zero-ui',
    id: 'zero-ui',
    tag: 'MOBILE ENGINEERING & SAFETY',
    title: 'Zero UI',
    subtitle: 'Emergency Assistance & Fall Detection System',
    accent: 'accentAlert',
    iconSvg: (t, acc) => `
      <rect x="21" y="12" width="22" height="40" rx="4" fill="none" stroke="${t.accentPrimary}" stroke-width="1.8"/>
      <path d="M 14 32 L 22 32 L 27 22 L 32 42 L 37 28 L 41 32 L 50 32" fill="none" stroke="${acc}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    file: 'secure-auth',
    id: 'secure-auth',
    tag: 'IDENTITY SECURITY & TELEMETRY',
    title: 'Secure Auth Dashboard',
    subtitle: 'Authentication & Device Session Monitoring',
    accent: 'accentPrimary',
    iconSvg: (t, acc) => `
      <rect x="20" y="28" width="24" height="19" rx="3.5" fill="none" stroke="${acc}" stroke-width="2"/>
      <path d="M 25 28 L 25 22 A 7 7 0 0 1 39 22 L 39 28" fill="none" stroke="${t.accentSecondary}" stroke-width="2"/>
      <circle cx="32" cy="37" r="2.5" fill="${t.accentSuccess}"/>`
  }
];

/* -------------------------------------------------------------------------- */
/* 6. TECH PILL ICONS (Consistent futuristic treatment)                       */
/* -------------------------------------------------------------------------- */
const TECH_PILLS = [
  // Programming
  { slug: 'python', label: 'Python', color: '#35E1FF', glyph: 'code' },
  { slug: 'c', label: 'C', color: '#8D91FF', glyph: 'chip' },
  { slug: 'cpp', label: 'C++', color: '#8D91FF', glyph: 'chip' },
  { slug: 'javascript', label: 'JavaScript', color: '#F59E0B', glyph: 'brackets' },
  { slug: 'sql', label: 'SQL', color: '#48DFC4', glyph: 'db' },
  // Software Dev
  { slug: 'react', label: 'React', color: '#35E1FF', glyph: 'orbit' },
  { slug: 'flask', label: 'Flask', color: '#E2E8F0', glyph: 'flask' },
  { slug: 'fastapi', label: 'FastAPI', color: '#48DFC4', glyph: 'bolt' },
  { slug: 'firebase', label: 'Firebase', color: '#F59E0B', glyph: 'flame' },
  { slug: 'rest-apis', label: 'REST APIs', color: '#35E1FF', glyph: 'nodes' },
  { slug: 'git', label: 'Git', color: '#FB7185', glyph: 'branch' },
  { slug: 'github', label: 'GitHub', color: '#E2E8F0', glyph: 'repo' },
  // Cybersecurity
  { slug: 'burp-suite', label: 'Burp Suite', color: '#F59E0B', glyph: 'shield' },
  { slug: 'nmap', label: 'Nmap', color: '#35E1FF', glyph: 'radar' },
  { slug: 'wireshark', label: 'Wireshark', color: '#35E1FF', glyph: 'wave' },
  { slug: 'metasploit', label: 'Metasploit', color: '#8D91FF', glyph: 'shield' },
  { slug: 'owasp', label: 'OWASP Top 10', color: '#FB7185', glyph: 'lock' },
  { slug: 'vapt', label: 'VAPT', color: '#48DFC4', glyph: 'target' },
  { slug: 'endpoint-sec', label: 'Endpoint Security', color: '#8D91FF', glyph: 'radar' },
  { slug: 'threat-det', label: 'Threat Detection', color: '#35E1FF', glyph: 'wave' },
  // AI & CV
  { slug: 'yolov8', label: 'YOLOv8', color: '#48DFC4', glyph: 'target' },
  { slug: 'bytetrack', label: 'ByteTrack', color: '#35E1FF', glyph: 'nodes' },
  { slug: 'object-detection', label: 'Object Detection', color: '#8D91FF', glyph: 'target' },
  { slug: 'object-tracking', label: 'Object Tracking', color: '#48DFC4', glyph: 'radar' },
  { slug: 'ml', label: 'ML Fundamentals', color: '#35E1FF', glyph: 'orbit' },
  // Platforms
  { slug: 'windows', label: 'Windows', color: '#35E1FF', glyph: 'grid4' },
  { slug: 'linux', label: 'Linux', color: '#48DFC4', glyph: 'terminal' },
  // Exploring
  { slug: 'rust', label: 'Rust', color: '#F59E0B', glyph: 'gear' },
  { slug: 'tpm', label: 'TPM Cryptography', color: '#8D91FF', glyph: 'chip' },
  { slug: 'android-sec', label: 'Android Security', color: '#48DFC4', glyph: 'shield' },
  { slug: 'siem', label: 'SIEM', color: '#35E1FF', glyph: 'radar' },
  { slug: 'splunk', label: 'Splunk', color: '#48DFC4', glyph: 'wave' },
  { slug: 'wazuh', label: 'Wazuh', color: '#35E1FF', glyph: 'shield' },
  { slug: 'sentinel', label: 'Microsoft Sentinel', color: '#8D91FF', glyph: 'shield' }
];

function glyphPath(type, color) {
  switch (type) {
    case 'code':
      return `<path d="M 13 10 L 9 14 L 13 18 M 19 10 L 23 14 L 19 18 M 17 9 L 15 19" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`;
    case 'chip':
      return `<rect x="10" y="9" width="12" height="10" rx="2" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M 13 6 V 9 M 19 6 V 9 M 13 19 V 22 M 19 19 V 22" stroke="${color}" stroke-width="1.4"/>`;
    case 'brackets':
      return `<path d="M 12 9 C 10 9 10 12 9 14 C 10 16 10 19 12 19 M 20 9 C 22 9 22 12 23 14 C 22 16 22 19 20 19" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`;
    case 'db':
      return `<ellipse cx="16" cy="9.5" rx="6" ry="2.5" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M 10 9.5 V 18.5 C 10 20 22 20 22 18.5 V 9.5" fill="none" stroke="${color}" stroke-width="1.6"/>`;
    case 'orbit':
      return `<circle cx="16" cy="14" r="2" fill="${color}"/><ellipse cx="16" cy="14" rx="7" ry="3" transform="rotate(30 16 14)" fill="none" stroke="${color}" stroke-width="1.4"/><ellipse cx="16" cy="14" rx="7" ry="3" transform="rotate(-30 16 14)" fill="none" stroke="${color}" stroke-width="1.4"/>`;
    case 'flask':
      return `<path d="M 13 8 H 19 M 14.5 8 V 12 L 10.5 19.5 H 21.5 L 17.5 12 V 8" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case 'bolt':
      return `<path d="M 17 7 L 11 15 H 16 L 15 21 L 21 13 H 16 Z" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case 'flame':
      return `<path d="M 16 7 C 19 11 21 13 21 16 A 5 5 0 0 1 11 16 C 11 13.5 13 11.5 14.5 10 C 14.5 12 16 12.5 16 7 Z" fill="none" stroke="${color}" stroke-width="1.6"/>`;
    case 'nodes':
      return `<circle cx="11" cy="14" r="2.2" fill="none" stroke="${color}" stroke-width="1.5"/><circle cx="21" cy="10" r="2.2" fill="none" stroke="${color}" stroke-width="1.5"/><circle cx="21" cy="18" r="2.2" fill="none" stroke="${color}" stroke-width="1.5"/><path d="M 13 13 L 19 10.8 M 13 15 L 19 17.2" stroke="${color}" stroke-width="1.4"/>`;
    case 'branch':
      return `<circle cx="12" cy="9" r="2" fill="none" stroke="${color}" stroke-width="1.5"/><circle cx="12" cy="19" r="2" fill="none" stroke="${color}" stroke-width="1.5"/><circle cx="20" cy="12" r="2" fill="none" stroke="${color}" stroke-width="1.5"/><path d="M 12 11 V 17 M 12 15 C 12 13 20 14 20 14" fill="none" stroke="${color}" stroke-width="1.5"/>`;
    case 'repo':
      return `<rect x="10" y="8" width="12" height="12" rx="2.5" fill="none" stroke="${color}" stroke-width="1.6"/><circle cx="16" cy="14" r="2.5" fill="${color}"/>`;
    case 'shield':
      return `<path d="M 16 7 L 22 9.8 V 14.5 C 22 18.2 19.3 20.8 16 22 C 12.7 20.8 10 18.2 10 14.5 V 9.8 Z" fill="none" stroke="${color}" stroke-width="1.6"/>`;
    case 'radar':
      return `<circle cx="16" cy="14" r="6.5" fill="none" stroke="${color}" stroke-width="1.4"/><circle cx="16" cy="14" r="2" fill="${color}"/><path d="M 16 14 L 20.5 9.5" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`;
    case 'wave':
      return `<path d="M 9 14 H 12 L 14 9 L 17 19 L 19 14 H 23" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'lock':
      return `<rect x="11" y="13" width="10" height="7.5" rx="1.5" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M 13 13 V 10.5 A 3 3 0 0 1 19 10.5 V 13" fill="none" stroke="${color}" stroke-width="1.6"/>`;
    case 'target':
      return `<path d="M 10 11 V 8 H 13 M 19 8 H 22 V 11 M 10 17 V 20 H 13 M 19 20 H 22 V 17" fill="none" stroke="${color}" stroke-width="1.6"/><circle cx="16" cy="14" r="2" fill="${color}"/>`;
    case 'grid4':
      return `<rect x="10" y="8.5" width="5" height="4.5" fill="none" stroke="${color}" stroke-width="1.4"/><rect x="17" y="8.5" width="5" height="4.5" fill="none" stroke="${color}" stroke-width="1.4"/><rect x="10" y="15" width="5" height="4.5" fill="none" stroke="${color}" stroke-width="1.4"/><rect x="17" y="15" width="5" height="4.5" fill="none" stroke="${color}" stroke-width="1.4"/>`;
    case 'terminal':
      return `<rect x="9" y="8.5" width="14" height="11" rx="2" fill="none" stroke="${color}" stroke-width="1.5"/><path d="M 12 12 L 14.5 14 L 12 16 M 16 16 H 20" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`;
    case 'gear':
      return `<circle cx="16" cy="14" r="4.5" fill="none" stroke="${color}" stroke-width="1.7"/><circle cx="16" cy="14" r="1.8" fill="${color}"/><path d="M 16 7 V 9.5 M 16 18.5 V 21 M 9 14 H 11.5 M 20.5 14 H 23" stroke="${color}" stroke-width="1.6"/>`;
    default:
      return `<circle cx="16" cy="14" r="4" fill="${color}"/>`;
  }
}

function renderTechPill(pill, t) {
  const isDark = t.name === 'dark';
  const charWidth = 7.3;
  const width = Math.max(76, Math.round(36 + pill.label.length * charWidth + 14));
  const height = 28;
  const strokeColor = isDark ? t.border : t.border;
  const accentColor = isDark ? pill.color : (pill.color === '#E2E8F0' ? '#0F172A' : pill.color === '#35E1FF' ? '#0284C7' : pill.color === '#48DFC4' ? '#0D9488' : pill.color === '#8D91FF' ? '#5B5FEF' : '#D97706');

  const body = `
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="7" fill="${t.bgCard}" stroke="${strokeColor}" stroke-width="1"/>
  ${glyphPath(pill.glyph, accentColor)}
  <text x="30" y="18" fill="${t.textPrimary}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600">${escapeXml(pill.label)}</text>
  `;

  return svgDocument({
    width,
    height,
    title: pill.label,
    desc: `${pill.label} skill badge`,
    body
  });
}

/* -------------------------------------------------------------------------- */
/* 7. CONTACT BUTTONS (196 x 42)                                              */
/* -------------------------------------------------------------------------- */
function renderContactButton(t, { id, label, accent, icon }) {
  const isDark = t.name === 'dark';
  const acc = t[accent] || t.accentPrimary;
  const width = 196;
  const height = 42;
  const body = `
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="${height - 1.5}" rx="10" fill="${t.bgCard}" stroke="${acc}" stroke-opacity="0.6" stroke-width="1.5"/>
  <rect x="10" y="9" width="24" height="24" rx="6" fill="${t.bgPrimary}" stroke="${t.border}"/>
  ${icon(acc)}
  <text x="46" y="25.5" fill="${t.textPrimary}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600">${escapeXml(label)}</text>
  <text x="178" y="25.5" text-anchor="end" fill="${acc}" font-family="${FONT_MONO}" font-size="12">→</text>
  `;

  return svgDocument({
    width,
    height,
    title: label,
    desc: `Contact button for ${label}`,
    body
  });
}

const CONTACT_BUTTONS = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    accent: 'accentPrimary',
    icon: (c) => `<rect x="15" y="14" width="14" height="14" rx="2.5" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M 18.5 19.5 V 24 M 18.5 17.2 V 17.4 M 22 24 V 20.8 C 22 19.3 25 19.3 25 20.8 V 24" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`
  },
  {
    id: 'github',
    label: 'GitHub',
    accent: 'accentSecondary',
    icon: (c) => `<circle cx="22" cy="21" r="6.5" fill="none" stroke="${c}" stroke-width="1.6"/><circle cx="22" cy="21" r="2.2" fill="${c}"/>`
  },
  {
    id: 'email',
    label: 'Email Me',
    accent: 'accentSuccess',
    icon: (c) => `<rect x="14.5" y="15.5" width="15" height="11" rx="2" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M 15 16.5 L 22 21.5 L 29 16.5" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`
  }
];

/* -------------------------------------------------------------------------- */
/* BUILD ALL STATIC ASSETS                                                    */
/* -------------------------------------------------------------------------- */
function main() {
  for (const themeName of ['dark', 'light']) {
    const t = THEMES[themeName];
    writeSvg(`assets/banners/hero-${themeName}.svg`, renderHeroBanner(t));
    writeSvg(`assets/banners/terminal-${themeName}.svg`, renderTerminalBanner(t));
    writeSvg(`assets/projects/codevault-${themeName}.svg`, renderCodeVaultCard(t));
    writeSvg(`assets/projects/accident-detection-${themeName}.svg`, renderAccidentDetectionCard(t));

    for (const card of PROJECT_CARDS) {
      writeSvg(`assets/projects/${card.file}-${themeName}.svg`, renderProjectCard(t, card));
    }
    for (const pill of TECH_PILLS) {
      writeSvg(`assets/icons/tech-${pill.slug}-${themeName}.svg`, renderTechPill(pill, t));
    }
    for (const btn of CONTACT_BUTTONS) {
      writeSvg(`assets/icons/btn-${btn.id}-${themeName}.svg`, renderContactButton(t, btn));
    }
  }
  console.log('Generated all static dark/light SVG assets.');
}

main();
