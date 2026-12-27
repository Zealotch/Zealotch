import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const USERNAME = 'Zealotch';
const ROOT = process.cwd();
const ASSETS_DIR = join(ROOT, 'assets');
const README_PATH = join(ROOT, 'README.md');
const TIMEOUT_MS = 10000;

const FLAGSHIP = [
  {
    repo: 'ImmerseTL',
    slug: 'immersetl',
    accent: '#38bdf8',
    fallbackVersion: 'v2.8.0',
    fallbackLang: 'JavaScript',
    fallbackDesc:
      'Real-time YouTube subtitle translator with Dual Mode, Japanese Romaji, and Custom Glossary.',
  },
  {
    repo: 'TransChat',
    slug: 'transchat',
    accent: '#818cf8',
    fallbackVersion: 'v2.0.0',
    fallbackLang: 'JavaScript',
    fallbackDesc:
      'Real-time YouTube translator for Live Chat, Comments, and Shorts with Gemini AI and Smart Glossary.',
  },
  {
    repo: 'MediaForge',
    slug: 'mediaforge',
    accent: '#f59e0b',
    fallbackVersion: 'v2.0.0',
    fallbackLang: 'Python',
    fallbackDesc:
      'Desktop media downloader and local library manager powered by PySide6, yt-dlp, and FFmpeg.',
  },
  {
    repo: 'AetherSleep',
    slug: 'aethersleep',
    accent: '#34d399',
    fallbackVersion: 'v2.0.0',
    fallbackLang: 'JavaScript',
    fallbackDesc:
      'Smart Windows power automation utility with activity triggers for unattended sleep and hibernate.',
  },
];

const LANG_COLORS = {
  JavaScript: '#facc15',
  TypeScript: '#38bdf8',
  Python: '#60a5fa',
  Astro: '#f97316',
  HTML: '#fb923c',
  CSS: '#a78bfa',
  PowerShell: '#38bdf8',
  Shell: '#4ade80',
};

const FONT_SANS = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const FONT_MONO =
  "ui-monospace, 'Cascadia Code', 'SFMono-Regular', Menlo, Monaco, Consolas, monospace";

const escapeXml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatWibDate = (date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

const formatShortDate = (iso) => {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
  }).format(parsed);
};

const wrapLines = (text, maxChars = 54, maxLines = 2) => {
  const words = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  const lines = [];
  let current = '';
  let truncated = false;

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else if (lines.length < maxLines - 1) {
      if (current) lines.push(current);
      current = word;
    } else {
      truncated = true;
      break;
    }
  }
  if (current) {
    lines.push(current);
  }

  if (truncated && lines.length > 0) {
    const idx = lines.length - 1;
    const last = lines[idx].replace(/[,.;:\s]+$/, '');
    lines[idx] =
      last.length > maxChars - 1 ? `${last.slice(0, maxChars - 1).trimEnd()}…` : `${last}…`;
  }

  return lines;
};

const getHeaders = () => {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'zealotch-profile-sync',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
};

const fetchJson = async (url) => {
  try {
    const res = await fetch(url, {
      headers: getHeaders(),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};

const renderBannerSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="190" viewBox="0 0 880 190" fill="none" role="img" aria-label="Zealotch — CS Student building browser extensions, desktop utilities, and automation tools.">
  <defs>
    <pattern id="dot-grid" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1" fill="#ffffff" fill-opacity="0.055"/>
    </pattern>
    <radialGradient id="top-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(720 34) rotate(145) scale(360 150)">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <style>
      .cursor { animation: blink 1.2s steps(2, start) infinite; }
      @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.15; } }
      @media (prefers-reduced-motion: reduce) { .cursor { animation: none; opacity: 1; } }
    </style>
  </defs>

  <rect x="0.5" y="0.5" width="879" height="189" rx="14" fill="#09090b" stroke="#27272a"/>
  <rect x="1" y="35" width="878" height="154" rx="13" fill="url(#dot-grid)"/>
  <rect x="1" y="35" width="878" height="154" rx="13" fill="url(#top-glow)"/>

  <path d="M1 14C1 6.8203 6.8203 1 14 1H866C873.18 1 879 6.8203 879 14V35H1V14Z" fill="#111115"/>
  <line x1="1" y1="35.5" x2="879" y2="35.5" stroke="#27272a"/>

  <circle cx="22" cy="18" r="4" fill="#3f3f46"/>
  <circle cx="36" cy="18" r="4" fill="#3f3f46"/>
  <circle cx="50" cy="18" r="4" fill="#3f3f46"/>
  <text x="858" y="22" text-anchor="end" fill="#71717a" font-family="${FONT_MONO}" font-size="11.5">zealotch.github.io</text>

  <circle cx="38" cy="70" r="3" fill="#38bdf8"/>
  <text x="48" y="74" fill="#38bdf8" font-family="${FONT_MONO}" font-size="11" font-weight="600" letter-spacing="1.6">CS STUDENT // INDONESIA</text>

  <text x="34" y="122" fill="#f4f4f5" font-family="${FONT_SANS}" font-size="40" font-weight="700" letter-spacing="-1">Zealotch</text>
  <rect class="cursor" x="202" y="92" width="11" height="32" rx="2" fill="#38bdf8"/>

  <text x="36" y="154" fill="#a1a1aa" font-family="${FONT_SANS}" font-size="15">CS Student building browser extensions, desktop utilities, and automation tools.</text>
</svg>
`;

const renderStatsStripSvg = ({ publicRepos, totalStars, flagshipCount, syncedDateWib }) => {
  const items = [
    { label: 'PUBLIC REPOS', value: String(publicRepos) },
    { label: 'TOTAL STARS', value: String(totalStars) },
    { label: 'FLAGSHIP APPS', value: String(flagshipCount) },
    { label: 'LAST SYNC (WIB)', value: syncedDateWib },
  ];

  const cells = items
    .map((item, idx) => {
      const colX = idx * 220;
      const divider =
        idx > 0 ? `<line x1="${colX}.5" y1="18" x2="${colX}.5" y2="70" stroke="#27272a"/>` : '';
      return `
  ${divider}
  <text x="${colX + 24}" y="35" fill="#71717a" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.2">${escapeXml(item.label)}</text>
  <text x="${colX + 24}" y="62" fill="#f4f4f5" font-family="${FONT_MONO}" font-size="20" font-weight="600">${escapeXml(item.value)}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="88" viewBox="0 0 880 88" fill="none" role="img" aria-label="GitHub Stats: ${escapeXml(publicRepos)} public repos, ${escapeXml(totalStars)} stars, ${escapeXml(flagshipCount)} flagship apps, synced ${escapeXml(syncedDateWib)}">
  <rect x="0.5" y="0.5" width="879" height="87" rx="12" fill="#111115" stroke="#27272a"/>${cells}
</svg>
`;
};

const renderProjectCardSvg = ({ name, version, description, language, stars, accent, pushedDate }) => {
  const lines = wrapLines(description, 54, 2);
  const titleApproxWidth = Math.round(name.length * 9.0);
  const pillX = 24 + titleApproxWidth + 10;
  const pillWidth = version ? Math.max(46, Math.round(version.length * 7.2 + 16)) : 0;
  const langColor = LANG_COLORS[language] ?? '#a1a1aa';
  const langTextWidth = Math.round(language.length * 6.8);
  const starGroupX = 36 + langTextWidth + 14;

  const descMarkup = lines
    .map(
      (line, idx) =>
        `  <text x="24" y="${60 + idx * 19}" fill="#a1a1aa" font-family="${FONT_SANS}" font-size="12.5">${escapeXml(line)}</text>`
    )
    .join('\n');

  const versionMarkup = version
    ? `  <rect x="${pillX}" y="17" width="${pillWidth}" height="20" rx="5" fill="#18181b" stroke="#27272a"/>
  <text x="${pillX + pillWidth / 2}" y="30.5" text-anchor="middle" fill="#d4d4d8" font-family="${FONT_MONO}" font-size="10.5">${escapeXml(version)}</text>`
    : '';

  const pushedMarkup = pushedDate
    ? `  <text x="406" y="114" text-anchor="end" fill="#71717a" font-family="${FONT_MONO}" font-size="10.5">updated ${escapeXml(pushedDate)}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="430" height="132" viewBox="0 0 430 132" fill="none" role="img" aria-label="${escapeXml(name)} — ${escapeXml(description)}">
  <rect x="0.5" y="0.5" width="429" height="131" rx="12" fill="#111115" stroke="#27272a"/>
  <rect x="1" y="14" width="3" height="104" rx="1.5" fill="${escapeXml(accent)}"/>

  <text x="24" y="32" fill="#f4f4f5" font-family="${FONT_SANS}" font-size="16" font-weight="600">${escapeXml(name)}</text>
${versionMarkup}
  <text x="406" y="31" text-anchor="end" fill="#71717a" font-family="${FONT_MONO}" font-size="13">↗</text>

${descMarkup}

  <circle cx="28" cy="110" r="3.5" fill="${escapeXml(langColor)}"/>
  <text x="38" y="114" fill="#d4d4d8" font-family="${FONT_MONO}" font-size="11">${escapeXml(language)}</text>

  <g transform="translate(${starGroupX}, 103.5)">
    <path d="M6 0.8L7.46 3.93L10.9 4.41L8.41 6.82L9.01 10.25L6 8.62L2.99 10.25L3.59 6.82L1.1 4.41L4.54 3.93L6 0.8Z" fill="#a1a1aa"/>
    <text x="15" y="10.5" fill="#d4d4d8" font-family="${FONT_MONO}" font-size="11">${escapeXml(stars)}</text>
  </g>
${pushedMarkup}
</svg>
`;
};

const renderActivitySvg = (events) => {
  const days = 30;
  const now = new Date();
  const countsByDay = new Map();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d);
    countsByDay.set(key, 0);
  }

  for (const ev of events) {
    if (!ev?.created_at) continue;
    const key = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(
      new Date(ev.created_at)
    );
    if (countsByDay.has(key)) {
      countsByDay.set(key, (countsByDay.get(key) ?? 0) + 1);
    }
  }

  const series = Array.from(countsByDay.entries());
  const totalEvents = series.reduce((acc, [, n]) => acc + n, 0);
  const activeDays = series.filter(([, n]) => n > 0).length;

  if (totalEvents < 5 || activeDays < 3) {
    return null;
  }

  const maxCount = Math.max(1, ...series.map(([, n]) => n));
  const barW = 21;
  const gap = 7;
  const startX = 24;
  const baseY = 78;
  const maxBarH = 34;

  const bars = series
    .map(([dateKey, count], idx) => {
      const x = startX + idx * (barW + gap);
      const height = count === 0 ? 5 : Math.max(9, Math.round((count / maxCount) * maxBarH));
      const y = baseY - height;
      const opacity = count === 0 ? 1 : (0.35 + (count / maxCount) * 0.65).toFixed(2);
      const fill = count === 0 ? '#1f1f24' : '#38bdf8';
      return `  <rect x="${x}" y="${y}" width="${barW}" height="${height}" rx="3" fill="${fill}" fill-opacity="${opacity}"><title>${escapeXml(dateKey)}: ${count} events</title></rect>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="96" viewBox="0 0 880 96" fill="none" role="img" aria-label="Recent 30-day public GitHub activity: ${totalEvents} events across ${activeDays} active days">
  <rect x="0.5" y="0.5" width="879" height="95" rx="12" fill="#111115" stroke="#27272a"/>
  <text x="24" y="27" fill="#71717a" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.2">RECENT PUBLIC ACTIVITY (30D)</text>
  <text x="856" y="27" text-anchor="end" fill="#a1a1aa" font-family="${FONT_MONO}" font-size="11">${escapeXml(totalEvents)} events · ${escapeXml(activeDays)} active days</text>
${bars}
</svg>
`;
};

const updateReadmeReposBlock = (otherRepos) => {
  if (!existsSync(README_PATH)) return;
  const current = readFileSync(README_PATH, 'utf8');
  const startMarker = '<!-- REPOS:START -->';
  const endMarker = '<!-- REPOS:END -->';
  if (!current.includes(startMarker) || !current.includes(endMarker)) return;

  let blockContent = '';
  if (otherRepos.length === 0) {
    blockContent = '_No additional public repositories right now._';
  } else {
    const rows = otherRepos.map((r) => {
      const desc = r.description?.trim() || 'Public repository';
      const lang = r.language || '—';
      return `| [**${r.name}**](${r.html_url}) | ${desc.replace(/\|/g, '\\|')} | \`${lang}\` |`;
    });
    blockContent = [
      '| Repository | Description | Language |',
      '| :--- | :--- | :--- |',
      ...rows,
    ].join('\n');
  }

  const updated = current.replace(
    new RegExp(`${startMarker}[\\s\\S]*?${endMarker}`),
    `${startMarker}\n\n${blockContent}\n\n${endMarker}`
  );

  if (updated !== current) {
    writeFileSync(README_PATH, updated, 'utf8');
  }
};

const main = async () => {
  mkdirSync(ASSETS_DIR, { recursive: true });

  const [user, reposRaw, eventsRaw] = await Promise.all([
    fetchJson(`https://api.github.com/users/${USERNAME}`),
    fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&sort=updated`),
    fetchJson(`https://api.github.com/users/${USERNAME}/events/public?per_page=100`),
  ]);

  const publicReposList = Array.isArray(reposRaw)
    ? reposRaw.filter((r) => r && !r.private && !r.fork)
    : [];
  const repoMap = new Map(publicReposList.map((r) => [r.name.toLowerCase(), r]));

  const syncedDateWib = formatWibDate(new Date());
  const publicReposCount =
    typeof user?.public_repos === 'number' ? user.public_repos : publicReposList.length;
  const totalStars = publicReposList.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);

  writeFileSync(join(ASSETS_DIR, 'banner.svg'), renderBannerSvg(), 'utf8');
  writeFileSync(
    join(ASSETS_DIR, 'stats-strip.svg'),
    renderStatsStripSvg({
      publicRepos: publicReposCount,
      totalStars,
      flagshipCount: FLAGSHIP.length,
      syncedDateWib,
    }),
    'utf8'
  );

  await Promise.all(
    FLAGSHIP.map(async (item) => {
      const repoData = repoMap.get(item.repo.toLowerCase());
      const releaseData = await fetchJson(
        `https://api.github.com/repos/${USERNAME}/${item.repo}/releases/latest`
      );
      const svg = renderProjectCardSvg({
        name: item.repo,
        version: releaseData?.tag_name ?? item.fallbackVersion,
        description: repoData?.description?.trim() || item.fallbackDesc,
        language: repoData?.language || item.fallbackLang,
        stars: typeof repoData?.stargazers_count === 'number' ? repoData.stargazers_count : 0,
        accent: item.accent,
        pushedDate: formatShortDate(repoData?.pushed_at),
      });
      writeFileSync(join(ASSETS_DIR, `card-${item.slug}.svg`), svg, 'utf8');
    })
  );

  const activitySvg = renderActivitySvg(Array.isArray(eventsRaw) ? eventsRaw : []);
  if (activitySvg) {
    writeFileSync(join(ASSETS_DIR, 'activity.svg'), activitySvg, 'utf8');
  }

  const excluded = new Set([
    USERNAME.toLowerCase(),
    'zealotch.github.io',
    ...FLAGSHIP.map((f) => f.repo.toLowerCase()),
  ]);
  const otherRepos = publicReposList.filter((r) => !excluded.has(r.name.toLowerCase()));
  updateReadmeReposBlock(otherRepos);

  console.log(
    JSON.stringify({
      publicReposCount,
      totalStars,
      syncedDateWib,
      activityGenerated: Boolean(activitySvg),
      otherRepos: otherRepos.map((r) => r.name),
    })
  );
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
