import type { DiagramType, EncyclopediaPage } from './types';

function renderSvgArtwork(type: DiagramType): string {
  switch (type) {
    case 'ocean_zones':
      return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="oc1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#64c8df"/>
              <stop offset="100%" stop-color="#2c92b0"/>
            </linearGradient>
            <linearGradient id="oc2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#247391"/>
              <stop offset="100%" stop-color="#174c6b"/>
            </linearGradient>
            <linearGradient id="oc3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#123854"/>
              <stop offset="100%" stop-color="#0a2033"/>
            </linearGradient>
            <linearGradient id="oc4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#071624"/>
              <stop offset="100%" stop-color="#030a12"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="58" fill="url(#oc1)"/>
          <rect x="0" y="58" width="400" height="58" fill="url(#oc2)"/>
          <rect x="0" y="116" width="400" height="62" fill="url(#oc3)"/>
          <rect x="0" y="178" width="400" height="62" fill="url(#oc4)"/>
          <!-- Sun rays -->
          <polygon points="35,0 70,0 110,58 10,58" fill="rgba(255,250,210,0.22)"/>
          <!-- Seafloor & trench silhouette -->
          <path d="M0,178 L75,178 L115,232 L185,232 L215,178 L400,178 L400,240 L0,240 Z" fill="#2c241d" opacity="0.65"/>
          <!-- Dashed depth dividers -->
          <line x1="0" y1="58" x2="400" y2="58" stroke="#ffffff" stroke-dasharray="5 5" stroke-opacity="0.4"/>
          <line x1="0" y1="116" x2="400" y2="116" stroke="#ffffff" stroke-dasharray="5 5" stroke-opacity="0.35"/>
          <line x1="0" y1="178" x2="400" y2="178" stroke="#ffffff" stroke-dasharray="5 5" stroke-opacity="0.3"/>
          <!-- Tiny marine silhouettes -->
          <ellipse cx="62" cy="30" rx="14" ry="6" fill="#e9f8fc" opacity="0.85"/>
          <polygon points="46,30 37,24 37,36" fill="#e9f8fc" opacity="0.85"/>
          <circle cx="88" cy="88" r="10" fill="#8bd3e6" opacity="0.7"/>
          <path d="M80,96 Q84,108 82,112 M88,98 Q90,108 89,113 M95,96 Q98,107 96,111" stroke="#8bd3e6" stroke-width="2" fill="none" opacity="0.7"/>
          <circle cx="90" cy="148" r="3" fill="#ffd966"/>
          <ellipse cx="74" cy="150" rx="12" ry="7" fill="#4f8fa8" opacity="0.85"/>
          <path d="M135,205 L165,205" stroke="#62b6cb" stroke-width="2" stroke-dasharray="3 3"/>
        </svg>`;

    case 'volcano_cross':
      return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="400" height="240" fill="#f2e4ce"/>
          <!-- Sky & Ash cloud -->
          <rect x="0" y="0" width="400" height="165" fill="#d9e5ec"/>
          <circle cx="200" cy="24" r="24" fill="#7d7772" opacity="0.78"/>
          <circle cx="176" cy="28" r="18" fill="#8f8983" opacity="0.72"/>
          <circle cx="226" cy="26" r="19" fill="#6f6a66" opacity="0.75"/>
          <!-- Ground strata -->
          <rect x="0" y="165" width="400" height="35" fill="#9c7e5e"/>
          <rect x="0" y="200" width="400" height="40" fill="#6b523b"/>
          <!-- Volcano cone -->
          <polygon points="55,165 178,42 222,42 345,165" fill="#7a5c47" stroke="#4a3527" stroke-width="2"/>
          <polygon points="95,165 184,56 216,56 305,165" fill="#634836" opacity="0.55"/>
          <!-- Magma Chamber & Conduits -->
          <ellipse cx="200" cy="202" rx="68" ry="26" fill="#e85d22" stroke="#9e2a10" stroke-width="2"/>
          <path d="M188,195 L192,42 L208,42 L212,195 Z" fill="#f47b20"/>
          <!-- Side vent -->
          <path d="M206,122 L278,108 L282,116 L208,134 Z" fill="#f47b20"/>
          <!-- Crater glow -->
          <ellipse cx="200" cy="43" rx="18" ry="6" fill="#ffbe3b" stroke="#c0392b" stroke-width="2"/>
        </svg>`;

    case 'rainforest_layers':
      return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="400" height="60" fill="#d8eff7"/>
          <rect x="0" y="60" width="400" height="60" fill="#b7dfb8"/>
          <rect x="0" y="120" width="400" height="62" fill="#7cb885"/>
          <rect x="0" y="182" width="400" height="58" fill="#46734d"/>
          <rect x="0" y="218" width="400" height="22" fill="#4a3828"/>
          <!-- Emergent giant tree -->
          <rect x="92" y="34" width="16" height="186" fill="#5c4028"/>
          <ellipse cx="100" cy="34" rx="54" ry="22" fill="#2d7a47"/>
          <ellipse cx="75" cy="38" rx="30" ry="15" fill="#3a9458"/>
          <!-- Canopy layer trees -->
          <rect x="42" y="88" width="12" height="132" fill="#66472c"/>
          <rect x="150" y="92" width="13" height="128" fill="#66472c"/>
          <ellipse cx="52" cy="88" rx="44" ry="22" fill="#256b3d"/>
          <ellipse cx="154" cy="92" rx="48" ry="24" fill="#2c7a47"/>
          <!-- Understory shrubs -->
          <ellipse cx="64" cy="155" rx="34" ry="18" fill="#1e5932"/>
          <ellipse cx="136" cy="158" rx="38" ry="19" fill="#23663a"/>
          <!-- Dashed level lines -->
          <line x1="0" y1="60" x2="400" y2="60" stroke="#1b3a24" stroke-dasharray="4 4" stroke-opacity="0.35"/>
          <line x1="0" y1="120" x2="400" y2="120" stroke="#1b3a24" stroke-dasharray="4 4" stroke-opacity="0.35"/>
          <line x1="0" y1="182" x2="400" y2="182" stroke="#1b3a24" stroke-dasharray="4 4" stroke-opacity="0.35"/>
        </svg>`;

    case 'solar_orbits':
      return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="400" height="240" fill="#131c36"/>
          <!-- Stars -->
          <circle cx="38" cy="30" r="1.6" fill="#fff7d6"/>
          <circle cx="95" cy="54" r="1.2" fill="#fff"/>
          <circle cx="330" cy="36" r="1.8" fill="#ffe9a8"/>
          <circle cx="362" cy="175" r="1.5" fill="#fff"/>
          <circle cx="52" cy="195" r="1.4" fill="#d9e7ff"/>
          <circle cx="290" cy="205" r="1.2" fill="#fff"/>
          <!-- Orbit ellipse -->
          <ellipse cx="200" cy="122" rx="172" ry="72" fill="none" stroke="#6d83bd" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.55"/>
          <!-- Back ring -->
          <ellipse cx="200" cy="122" rx="112" ry="30" transform="rotate(-14 200 122)" fill="none" stroke="#d8b56c" stroke-width="14" opacity="0.85"/>
          <ellipse cx="200" cy="122" rx="98" ry="25" transform="rotate(-14 200 122)" fill="none" stroke="#f5dca0" stroke-width="4" opacity="0.9"/>
          <!-- Planet body -->
          <circle cx="200" cy="122" r="46" fill="#dfb672" stroke="#9e763a" stroke-width="2"/>
          <path d="M156,112 Q200,122 244,112" stroke="#c2954e" stroke-width="5" fill="none" opacity="0.7"/>
          <path d="M157,132 Q200,142 243,132" stroke="#b38440" stroke-width="4" fill="none" opacity="0.65"/>
          <!-- Titan moon -->
          <circle cx="322" cy="94" r="11" fill="#e8a448" stroke="#f7d38d" stroke-width="1.5"/>
        </svg>`;
  }
}

export function buildDiagramHtml(page: EncyclopediaPage): string {
  const pins = page.diagram.hotspots
    .map(
      (h) => `
      <button
        type="button"
        class="diagram-pin"
        data-fact-id="${h.id}"
        style="left:${h.xPct}%; top:${h.yPct}%;"
      >
        <span class="pin-label">${h.label}</span>
        <span class="pin-value">${h.value}</span>
      </button>`
    )
    .join('');

  return `
    <div class="diagram-viewport">
      ${renderSvgArtwork(page.diagram.svgType)}
      ${pins}
    </div>
  `;
}
