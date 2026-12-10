// Vector SVG Data-URI Library compatible with both WeChat Mini Program (<image>) and H5
function toSvgUri(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim().replace(/\s+/g, ' '))
}

// Calligraphic script wordmark: "Play / Tennis / Live Better"
export const WORDMARK_PLAY_TENNIS = toSvgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 132" fill="none">
  <text x="4" y="36" fill="rgba(255,255,255,0.92)" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="34" font-weight="400" letter-spacing="0.5">Play</text>
  <text x="18" y="76" fill="rgba(255,255,255,0.92)" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="33" font-weight="400" letter-spacing="0.5">Tennis</text>
  <text x="2" y="118" fill="rgba(255,255,255,0.92)" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="33" font-weight="400" letter-spacing="0.4">Live Better</text>
</svg>
`)

// Detailed Tennis Racket SVG generator by colorway theme
const RACKET_THEMES = {
  clash: { frame: '#2A2526', accent: '#B84A39', accent2: '#E06D53', grip: '#1D1F1E' },
  puredrive: { frame: '#1E4E79', accent: '#B9E23B', accent2: '#4BA3E3', grip: '#222629' },
  blade: { frame: '#164E35', accent: '#35A86B', accent2: '#A3E635', grip: '#1B1E1C' },
  speed: { frame: '#23272A', accent: '#E5ECE8', accent2: '#8FA399', grip: '#1F2326' },
  ezone: { frame: '#123C69', accent: '#2EC4B6', accent2: '#63E2C6', grip: '#1E2226' }
}

export function getRacketSvg(themeKey = 'clash') {
  const t = RACKET_THEMES[themeKey] || RACKET_THEMES.clash
  return toSvgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 156" fill="none">
    <defs>
      <clipPath id="headClip">
        <ellipse cx="44" cy="48" rx="26" ry="35"/>
      </clipPath>
    </defs>
    <!-- String Bed -->
    <g clip-path="url(#headClip)" stroke="#B7C2BC" stroke-width="0.9" opacity="0.85">
      <line x1="23" y1="10" x2="23" y2="86"/><line x1="29" y1="10" x2="29" y2="86"/>
      <line x1="35" y1="10" x2="35" y2="86"/><line x1="41" y1="10" x2="41" y2="86"/>
      <line x1="47" y1="10" x2="47" y2="86"/><line x1="53" y1="10" x2="53" y2="86"/>
      <line x1="59" y1="10" x2="59" y2="86"/><line x1="65" y1="10" x2="65" y2="86"/>
      <line x1="15" y1="20" x2="73" y2="20"/><line x1="15" y1="27" x2="73" y2="27"/>
      <line x1="15" y1="34" x2="73" y2="34"/><line x1="15" y1="41" x2="73" y2="41"/>
      <line x1="15" y1="48" x2="73" y2="48"/><line x1="15" y1="55" x2="73" y2="55"/>
      <line x1="15" y1="62" x2="73" y2="62"/><line x1="15" y1="69" x2="73" y2="69"/>
      <line x1="15" y1="76" x2="73" y2="76"/>
    </g>
    <!-- Throat Yoke -->
    <path d="M31 79 L41 109 L44 109 L36 81 Z" fill="${t.frame}"/>
    <path d="M57 79 L47 109 L44 109 L52 81 Z" fill="${t.frame}"/>
    <path d="M33 84 Q44 88 55 84" stroke="${t.accent}" stroke-width="2.4" fill="none"/>
    <!-- Outer Frame -->
    <ellipse cx="44" cy="48" rx="27.5" ry="36.5" stroke="${t.frame}" stroke-width="4.2"/>
    <!-- Color Accents at 3 & 9 o'clock -->
    <path d="M17.2 38 A27.5 36.5 0 0 0 17.2 58" stroke="${t.accent}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M70.8 38 A27.5 36.5 0 0 1 70.8 58" stroke="${t.accent}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M30 15.8 A27.5 36.5 0 0 1 58 15.8" stroke="${t.accent2}" stroke-width="2.6" stroke-linecap="round"/>
    <!-- Handle & Grip Tape -->
    <rect x="40.2" y="108" width="7.6" height="39" rx="2.4" fill="${t.grip}"/>
    <line x1="40.2" y1="115" x2="47.8" y2="117" stroke="#555D59" stroke-width="1"/>
    <line x1="40.2" y1="123" x2="47.8" y2="125" stroke="#555D59" stroke-width="1"/>
    <line x1="40.2" y1="131" x2="47.8" y2="133" stroke="#555D59" stroke-width="1"/>
    <line x1="40.2" y1="139" x2="47.8" y2="141" stroke="#555D59" stroke-width="1"/>
    <rect x="39.2" y="144" width="9.6" height="4" rx="1.5" fill="${t.accent}"/>
  </svg>
  `)
}

// Expense Category Illustrated Icons (IMG_0803)
export const CATEGORY_ICONS = {
  court: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M12 22 L50 22 L56 46 L6 46 Z" fill="#3B8754"/>
      <path d="M12 22 L50 22 L56 46 L6 46 Z" stroke="#28643C" stroke-width="2" stroke-linejoin="round"/>
      <line x1="10" y1="34" x2="53" y2="34" stroke="#DCEFE2" stroke-width="1.6"/>
      <line x1="31" y1="22" x2="31" y2="46" stroke="#DCEFE2" stroke-width="1.6"/>
      <rect x="8" y="46" width="48" height="4" rx="2" fill="#235734"/>
      <circle cx="44" cy="36" r="9.5" fill="#C9E83B" stroke="#9AB81E" stroke-width="1.2"/>
      <path d="M38 30 Q44 36 38 42" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
      <path d="M50 30 Q44 36 50 42" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
    </svg>
  `),
  transport: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect x="13" y="43" width="8" height="7" rx="2.5" fill="#25382C"/>
      <rect x="43" y="43" width="8" height="7" rx="2.5" fill="#25382C"/>
      <path d="M16 27 L21 17 C22 15.2 24 14 26.2 14 H37.8 C40 14 42 15.2 43 17 L48 27 L52 31 C53.2 32.2 54 34 54 36 V43 C54 44.7 52.7 46 51 46 H13 C11.3 46 10 44.7 10 43 V36 C10 34 10.8 32.2 12 31 L16 27 Z" fill="#5D8F49"/>
      <path d="M19 27 L23 18.5 H41 L45 27 H19 Z" fill="#CFE6D8"/>
      <circle cx="17.5" cy="36.5" r="3.5" fill="#FFF7D6"/>
      <circle cx="46.5" cy="36.5" r="3.5" fill="#FFF7D6"/>
      <rect x="25" y="36" width="14" height="4" rx="2" fill="#325626"/>
    </svg>
  `),
  drink: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M34 10 L39 10 L35 23" stroke="#2D7A4B" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 23 H44 L41 51 C40.8 52.7 39.4 54 37.7 54 H26.3 C24.6 54 23.2 52.7 23 51 L20 23 Z" fill="#CBE7C8"/>
      <path d="M21.5 31 H42.5 L40.8 50.5 C40.6 52 39.4 53 38 53 H26 C24.6 53 23.4 52 23.2 50.5 L21.5 31 Z" fill="#6BA84F"/>
      <rect x="18" y="20" width="28" height="4.5" rx="2.2" fill="#E4F2E7" stroke="#A7C9B0" stroke-width="1"/>
      <circle cx="32" cy="41" r="6" fill="#D5EE4E"/>
      <path d="M28 37 Q32 41 28 45" stroke="#FFFFFF" stroke-width="1.2" fill="none"/>
    </svg>
  `),
  coach: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M15 34 H43 C47 34 50 31 51 25" stroke="#167A4B" stroke-width="3.6" stroke-linecap="round"/>
      <line x1="25" y1="34" x2="21" y2="46" stroke="#167A4B" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="36" y1="34" x2="40" y2="46" stroke="#167A4B" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="42" cy="24" r="4" fill="#C9E83B" stroke="#167A4B" stroke-width="1.8"/>
      <circle cx="23" cy="26" r="3.2" fill="#167A4B"/>
    </svg>
  `),
  match: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M20 18 H44 V29 C44 35.6 38.6 41 32 41 C25.4 41 20 35.6 20 29 V18 Z" stroke="#C58B24" stroke-width="3.4" fill="#FFF6DF"/>
      <path d="M20 21 H13 C13 28 16 32 20 32" stroke="#C58B24" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M44 21 H51 C51 28 48 32 44 32" stroke="#C58B24" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="32" y1="41" x2="32" y2="49" stroke="#C58B24" stroke-width="3.4"/>
      <line x1="23" y1="49" x2="41" y2="49" stroke="#C58B24" stroke-width="3.6" stroke-linecap="round"/>
      <polygon points="32,23 34,27.5 39,28 35.2,31.2 36.3,36 32,33.4 27.7,36 28.8,31.2 25,28 30,27.5" fill="#D89A2B"/>
    </svg>
  `),
  string: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="18" stroke="#18794B" stroke-width="3.2" fill="#EAF6EE"/>
      <line x1="24" y1="16" x2="24" y2="48" stroke="#18794B" stroke-width="1.8"/>
      <line x1="32" y1="14" x2="32" y2="50" stroke="#18794B" stroke-width="1.8"/>
      <line x1="40" y1="16" x2="40" y2="48" stroke="#18794B" stroke-width="1.8"/>
      <line x1="16" y1="24" x2="48" y2="24" stroke="#18794B" stroke-width="1.8"/>
      <line x1="14" y1="32" x2="50" y2="32" stroke="#18794B" stroke-width="1.8"/>
      <line x1="16" y1="40" x2="48" y2="40" stroke="#18794B" stroke-width="1.8"/>
    </svg>
  `),
  gear: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect x="21" y="13" width="22" height="38" rx="6" fill="#DDF0E4" stroke="#1A7A4C" stroke-width="2.6"/>
      <rect x="19" y="11" width="26" height="5" rx="2.5" fill="#1A7A4C"/>
      <circle cx="32" cy="25" r="6" fill="#C9E83B" stroke="#8FB11A" stroke-width="1.2"/>
      <circle cx="32" cy="39" r="6" fill="#C9E83B" stroke="#8FB11A" stroke-width="1.2"/>
    </svg>
  `),
  other: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect x="13" y="18" width="38" height="28" rx="7" fill="#E3F2E8" stroke="#18794B" stroke-width="2.8"/>
      <path d="M37 28 H51 V36 H37 C34.8 36 33 34.2 33 32 C33 29.8 34.8 28 37 28 Z" fill="#18794B"/>
      <circle cx="38" cy="32" r="2" fill="#FFFFFF"/>
    </svg>
  `)
}

// Profile 4-Tile Illustrated Icons (IMG_0804)
export const PROFILE_TILE_ICONS = {
  history: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" fill="none">
      <rect x="14" y="18" width="52" height="54" rx="10" fill="#D96B27"/>
      <rect x="14" y="18" width="52" height="17" rx="8" fill="#F07B32"/>
      <path d="M16 33 H64 L61 66 C60.6 68.5 58.5 70 56 70 H18 L16 33 Z" fill="#FFFDF9"/>
      <rect x="25" y="12" width="5" height="11" rx="2.5" fill="#CBD5D0"/>
      <rect x="49" y="12" width="5" height="11" rx="2.5" fill="#CBD5D0"/>
      <text x="27" y="57" fill="#2A332E" font-family="-apple-system, sans-serif" font-size="22" font-weight="700" font-style="italic">17</text>
      <circle cx="63" cy="62" r="12" fill="#C8E93B" stroke="#99B91B" stroke-width="1.4"/>
      <path d="M55 55 Q63 62 55 69" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
      <path d="M71 55 Q63 62 71 69" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
    </svg>
  `),
  equipment: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" fill="none">
      <g transform="rotate(38 44 44)">
        <ellipse cx="44" cy="27" rx="17" ry="22" fill="#EFF7F2" stroke="#1A6541" stroke-width="3.6"/>
        <line x1="34" y1="8" x2="34" y2="46" stroke="#A7BDB1" stroke-width="1"/>
        <line x1="40" y1="6" x2="40" y2="48" stroke="#A7BDB1" stroke-width="1"/>
        <line x1="46" y1="6" x2="46" y2="48" stroke="#A7BDB1" stroke-width="1"/>
        <line x1="52" y1="8" x2="52" y2="46" stroke="#A7BDB1" stroke-width="1"/>
        <line x1="28" y1="17" x2="60" y2="17" stroke="#A7BDB1" stroke-width="1"/>
        <line x1="27" y1="24" x2="61" y2="24" stroke="#A7BDB1" stroke-width="1"/>
        <line x1="27" y1="31" x2="61" y2="31" stroke="#A7BDB1" stroke-width="1"/>
        <line x1="29" y1="38" x2="59" y2="38" stroke="#A7BDB1" stroke-width="1"/>
        <path d="M36 47 L42 63 H46 L52 47" stroke="#1A6541" stroke-width="3" fill="none"/>
        <rect x="40.5" y="62" width="7" height="22" rx="2.5" fill="#3B312B"/>
      </g>
    </svg>
  `),
  milestone: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" fill="none">
      <!-- Golden Wings/Laurel -->
      <path d="M12 42 C12 31 20 26 26 28 C22 35 23 47 30 54 C20 53 13 48 12 42 Z" fill="#E3B34C"/>
      <path d="M76 42 C76 31 68 26 62 28 C66 35 65 47 58 54 C68 53 75 48 76 42 Z" fill="#E3B34C"/>
      <!-- Shield -->
      <path d="M44 14 L65 23 V44 C65 58 55 68 44 74 C33 68 23 58 23 44 V23 L44 14 Z" fill="#13683F" stroke="#E4B44C" stroke-width="3.6"/>
      <!-- Ribbon -->
      <rect x="24" y="48" width="40" height="9" rx="4" fill="#E5B852"/>
      <!-- Tennis ball core -->
      <circle cx="44" cy="37" r="10.5" fill="#C5E83B" stroke="#8FB019" stroke-width="1.3"/>
      <path d="M37 31 Q44 37 37 43" stroke="#FFFFFF" stroke-width="1.6" fill="none"/>
      <path d="M51 31 Q44 37 51 43" stroke="#FFFFFF" stroke-width="1.6" fill="none"/>
    </svg>
  `),
  review: toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" fill="none">
      <rect x="16" y="46" width="15" height="24" rx="4" fill="#5FBF82"/>
      <rect x="35" y="33" width="15" height="37" rx="4" fill="#2E9B5B"/>
      <rect x="54" y="18" width="15" height="52" rx="4" fill="#137347"/>
      <circle cx="53" cy="59" r="12.5" fill="#C9E93C" stroke="#96B81A" stroke-width="1.4"/>
      <path d="M45 52 Q53 59 45 66" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
      <path d="M61 52 Q53 59 61 66" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
    </svg>
  `)
}

// Clean UI Micro Icons
export const UI_ICONS = {
  calendarWhite: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`),
  calendarGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#137347" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/><line x1="8" y1="17" x2="15" y2="17"/></svg>`),
  courtBadge: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#137347" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><line x1="12" y1="5" x2="12" y2="19"/><circle cx="12" cy="12" r="2.2"/></svg>`),
  clockGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#137347" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`),
  clockAmber: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#FFF6DF" stroke="#E5B94C" stroke-width="1.8"/><polyline points="12 7 12 12 15.5 14" stroke="#D19A22" stroke-width="2" stroke-linecap="round"/></svg>`),
  walletGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#137347" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M15 11 H21 V14 H15 A1.5 1.5 0 0 1 15 11 Z"/></svg>`),
  flameOrange: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M12.5 2.5 C13 7 18.5 8.5 18.5 14.2 C18.5 18.4 15.4 21.5 11.8 21.5 C8.1 21.5 5.5 18.6 5.5 14.8 C5.5 11.8 7.2 9.4 9.2 7.8 C8.9 9.8 10.1 11 11.2 11 C10.8 7.8 11.3 4.8 12.5 2.5 Z" fill="#F46A38"/><circle cx="12" cy="16.2" r="2.8" fill="#FFE0B5"/></svg>`),
  flameDropGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#137347" stroke-width="2" stroke-linecap="round"><path d="M12 3 C15 7.5 18 10.5 18 14.2 A6 6 0 1 1 6 14.2 C6 10.5 9 7.5 12 3 Z"/></svg>`),
  pinGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M12 2.5 C7.9 2.5 4.5 5.8 4.5 9.9 C4.5 15.2 12 21.5 12 21.5 C12 21.5 19.5 15.2 19.5 9.9 C19.5 5.8 16.1 2.5 12 2.5 Z" fill="#1D8A56"/><circle cx="12" cy="9.8" r="3" fill="#FFFFFF"/></svg>`),
  ballYellow: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#CEE93F" stroke="#9EBD1D" stroke-width="1"/><path d="M6 6.8 Q12 12 6 17.2" stroke="#FFFFFF" stroke-width="1.5" fill="none"/><path d="M18 6.8 Q12 12 18 17.2" stroke="#FFFFFF" stroke-width="1.5" fill="none"/></svg>`),
  ballGreenSolid: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#168350"/><path d="M6 6.5 Q12 12 6 17.5" stroke="#FFFFFF" stroke-width="1.7" fill="none"/><path d="M18 6.5 Q12 12 18 17.5" stroke="#FFFFFF" stroke-width="1.7" fill="none"/></svg>`),
  racketGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#137347" stroke-width="2" stroke-linecap="round"><ellipse cx="14.5" cy="9.5" rx="6" ry="7.2" transform="rotate(35 14.5 9.5)"/><line x1="9.8" y1="14.2" x2="4" y2="20"/></svg>`),
  trophyGold: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M7 4 H17 V10 A5 5 0 0 1 7 10 V4 Z" fill="#E3A329"/><path d="M7 6 H4.5 A2.5 2.5 0 0 0 7 10" stroke="#D18F19" stroke-width="1.8"/><path d="M17 6 H19.5 A2.5 2.5 0 0 1 17 10" stroke="#D18F19" stroke-width="1.8"/><rect x="10.8" y="15" width="2.4" height="4" fill="#C98816"/><rect x="8" y="18.5" width="8" height="2.2" rx="1" fill="#C98816"/></svg>`),
  idCardGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#137347" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2.8"/><circle cx="8.5" cy="11" r="2"/><path d="M5.8 16 C6.5 14.3 10.5 14.3 11.2 16"/><line x1="14" y1="10" x2="18" y2="10"/><line x1="14" y1="14" x2="17.5" y2="14"/></svg>`),
  databaseGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="6.5" rx="7.5" ry="3" fill="#23935D"/><path d="M4.5 6.5 V17.5 C4.5 19.2 7.8 20.5 12 20.5 C16.2 20.5 19.5 19.2 19.5 17.5 V6.5" fill="#177A4B"/><ellipse cx="12" cy="6.5" rx="7.5" ry="3" fill="#32A86E"/></svg>`),
  settingsGreen: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1A8250" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`),
  reuseWhite: toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#FFFFFF"/><path d="M8.5 11.2 A4 4 0 1 1 10 15.3" stroke="#137347" stroke-width="2" stroke-linecap="round"/><polyline points="7.5 8.5 8.3 11.6 11.3 10.8" stroke="#137347" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`)
}
