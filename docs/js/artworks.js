/* =========================================================
   CEC — Tactical SVG Blueprint Silhouettes
   Used for concept / AFUS units without PNG sprites yet,
   and as clean fallbacks if an image fails to load.
   ========================================================= */

window.CEC = window.CEC || {};

window.CEC.ARTWORKS = {
    an32p: `
        <svg viewBox="0 0 260 160" class="w-full h-full drop-shadow-[0_14px_18px_rgba(0,0,0,0.72)]" fill="none" aria-hidden="true">
            <path d="M95 110 C110 132, 150 132, 165 110" stroke="#38BDF8" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
            <circle cx="130" cy="128" r="10" fill="#38BDF8" opacity="0.22"/>
            <path d="M130 56 L22 72 L24 85 L130 78 L236 85 L238 72 Z" fill="#E2E8F0"/>
            <path d="M130 56 L22 72 L24 78 L130 68 L236 78 L238 72 Z" fill="#F97316"/>
            <rect x="78" y="54" width="12" height="30" rx="4" fill="#334155"/>
            <rect x="170" y="54" width="12" height="30" rx="4" fill="#334155"/>
            <line x1="72" y1="54" x2="96" y2="54" stroke="#94A3B8" stroke-width="2.5"/>
            <line x1="164" y1="54" x2="188" y2="54" stroke="#94A3B8" stroke-width="2.5"/>
            <path d="M130 22 C138 22, 141 40, 141 72 L139 128 L130 138 L121 128 L119 72 C119 40, 122 22, 130 22 Z" fill="#F8FAFC"/>
            <rect x="113" y="64" width="6" height="36" rx="3" fill="#0EA5E9"/>
            <rect x="141" y="64" width="6" height="36" rx="3" fill="#0EA5E9"/>
            <path d="M130 118 L92 130 L94 137 L130 131 L166 137 L168 130 Z" fill="#F97316"/>
            <path d="M123 36 Q130 31 137 36 L135 42 Q130 39 125 42 Z" fill="#0F172A"/>
        </svg>`,

    su25: `
        <svg viewBox="0 0 260 160" class="w-full h-full drop-shadow-[0_14px_18px_rgba(0,0,0,0.72)]" fill="none" aria-hidden="true">
            <path d="M130 58 L38 86 L42 98 L118 88 L142 88 L218 98 L222 86 Z" fill="#3B82F6"/>
            <path d="M130 58 L62 79 L72 91 L130 82 L188 91 L198 79 Z" fill="#1D4ED8"/>
            <rect x="64" y="76" width="4" height="16" rx="1" fill="#F59E0B"/>
            <rect x="86" y="72" width="4" height="18" rx="1" fill="#F59E0B"/>
            <rect x="170" y="72" width="4" height="18" rx="1" fill="#F59E0B"/>
            <rect x="192" y="76" width="4" height="16" rx="1" fill="#F59E0B"/>
            <path d="M114 66 L122 66 L121 118 L113 118 Z" fill="#1E293B"/>
            <path d="M138 66 L146 66 L147 118 L139 118 Z" fill="#1E293B"/>
            <path d="M130 18 L138 48 L139 124 L130 138 L121 124 L122 48 Z" fill="#60A5FA"/>
            <path d="M130 116 L96 132 L99 138 L130 130 L161 138 L164 132 Z" fill="#1D4ED8"/>
            <path d="M126 42 Q130 34 134 42 L133 56 Q130 59 127 56 Z" fill="#0F172A"/>
            <rect x="127" y="70" width="6" height="12" fill="#F59E0B" opacity="0.85"/>
        </svg>`,

    f16c: `
        <svg viewBox="0 0 260 160" class="w-full h-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)]" fill="none" aria-hidden="true">
            <!-- Afterburner exhaust cone -->
            <ellipse cx="130" cy="144" rx="5.5" ry="9" fill="#F59E0B" opacity="0.65"/>
            <ellipse cx="130" cy="142" rx="3" ry="5" fill="#FEF08A" opacity="0.95"/>
            <!-- Cropped Delta Wings -->
            <path d="M130 52 L54 96 L54 108 L120 102 L140 102 L206 108 L206 96 Z" fill="#64748B"/>
            <path d="M130 52 L74 86 L74 96 L130 92 L186 96 L186 86 Z" fill="#475569"/>
            <!-- Wingtip AIM-120 Missiles -->
            <rect x="50" y="88" width="3.5" height="24" rx="1" fill="#F59E0B"/>
            <rect x="206.5" y="88" width="3.5" height="24" rx="1" fill="#F59E0B"/>
            <!-- Blended Fuselage & LERX -->
            <path d="M130 12 L136 46 L142 74 L138 128 L130 140 L122 128 L118 74 L124 46 Z" fill="#CBD5E1"/>
            <path d="M130 12 L133 46 L133 136 L130 140 L127 136 L127 46 Z" fill="#94A3B8" opacity="0.5"/>
            <!-- Stabilators -->
            <path d="M130 116 L94 136 L98 142 L130 133 L162 142 L166 136 Z" fill="#475569"/>
            <!-- Bubble Canopy -->
            <path d="M126 38 Q130 28 134 38 L134 58 Q130 62 126 58 Z" fill="#0F172A"/>
            <path d="M128 40 Q130 34 132 40 L132 52 L128 52 Z" fill="#38BDF8" opacity="0.45"/>
        </svg>`,

    a10c: `
        <svg viewBox="0 0 260 160" class="w-full h-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)]" fill="none" aria-hidden="true">
            <!-- Iconic Straight High-Aspect Wings -->
            <path d="M18 68 L242 68 L240 88 L20 88 Z" fill="#65A30D" opacity="0.8"/>
            <path d="M22 70 L238 70 L236 86 L24 86 Z" fill="#4D7C0F"/>
            <!-- Underwing Hardpoints / Mavericks -->
            <rect x="54" y="64" width="4" height="24" rx="1" fill="#EAB308"/>
            <rect x="78" y="64" width="4" height="24" rx="1" fill="#EAB308"/>
            <rect x="178" y="64" width="4" height="24" rx="1" fill="#EAB308"/>
            <rect x="202" y="64" width="4" height="24" rx="1" fill="#EAB308"/>
            <!-- Fuselage -->
            <path d="M130 18 L137 42 L138 128 L130 136 L122 128 L123 42 Z" fill="#A3E635" opacity="0.88"/>
            <!-- GAU-8 Avenger 30mm Rotary Cannon -->
            <rect x="128.5" y="10" width="3" height="12" fill="#F59E0B"/>
            <circle cx="130" cy="10" r="3" fill="#F59E0B" opacity="0.45"/>
            <!-- High-Mounted Twin Turbofans -->
            <rect x="108" y="92" width="11" height="27" rx="4" fill="#1E293B"/>
            <rect x="141" y="92" width="11" height="27" rx="4" fill="#1E293B"/>
            <!-- Twin-Fin Horizontal Tail -->
            <rect x="92" y="124" width="76" height="12" rx="2" fill="#4D7C0F"/>
            <rect x="90" y="117" width="5" height="23" rx="1" fill="#365314"/>
            <rect x="165" y="117" width="5" height="23" rx="1" fill="#365314"/>
            <!-- Titanium Tub Cockpit -->
            <path d="M126 38 Q130 31 134 38 L134 54 Q130 57 126 54 Z" fill="#0F172A"/>
            <path d="M128 40 Q130 35 132 40 L132 50 L128 50 Z" fill="#A3E635" opacity="0.3"/>
        </svg>`,

    m1a1: `
        <svg viewBox="0 0 260 160" class="w-full h-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)]" fill="none" aria-hidden="true">
            <!-- Armored Tracks -->
            <rect x="86" y="48" width="18" height="90" rx="4" fill="#1E293B"/>
            <rect x="156" y="48" width="18" height="90" rx="4" fill="#1E293B"/>
            <!-- Hull -->
            <path d="M98 44 L162 44 L166 138 L94 138 Z" fill="#D6B278"/>
            <!-- Heavy Side Skirts -->
            <rect x="90" y="54" width="8" height="78" rx="2" fill="#B89156"/>
            <rect x="162" y="54" width="8" height="78" rx="2" fill="#B89156"/>
            <!-- Rear Turbine Engine Deck -->
            <rect x="106" y="110" width="48" height="22" rx="2" fill="#926F3D"/>
            <line x1="112" y1="116" x2="148" y2="116" stroke="#5C4422" stroke-width="2"/>
            <line x1="112" y1="122" x2="148" y2="122" stroke="#5C4422" stroke-width="2"/>
            <line x1="112" y1="128" x2="148" y2="128" stroke="#5C4422" stroke-width="2"/>
            <!-- Angular Chobham Turret -->
            <path d="M114 58 L146 58 L156 88 L148 112 L112 112 L104 88 Z" fill="#E5C896"/>
            <path d="M118 62 L142 62 L148 86 L112 86 Z" fill="#C9A265"/>
            <!-- 120mm Smoothbore Cannon -->
            <rect x="127" y="10" width="6" height="54" rx="1.5" fill="#F1F5F9"/>
            <rect x="125" y="32" width="10" height="12" rx="2" fill="#B89156"/>
            <!-- Crimson Combat-Only Chevron -->
            <path d="M122 96 L130 87 L138 96" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,

    ah64: `
        <svg viewBox="0 0 260 160" class="w-full h-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)]" fill="none" aria-hidden="true">
            <!-- Longbow Mast Radar -->
            <rect x="122" y="20" width="16" height="8" rx="4" fill="#3F4F35"/>
            <line x1="130" y1="28" x2="130" y2="42" stroke="#1E293B" stroke-width="3"/>
            <!-- Main Rotor Blades -->
            <line x1="34" y1="36" x2="226" y2="36" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round"/>
            <!-- Tail Boom & Rotor -->
            <path d="M40 84 L96 76 L98 88 L42 94 Z" fill="#4A5D3F"/>
            <path d="M36 62 L44 62 L48 92 L36 92 Z" fill="#3F4F35"/>
            <line x1="26" y1="54" x2="50" y2="78" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
            <line x1="50" y1="54" x2="26" y2="78" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
            <!-- Tandem Fuselage -->
            <path d="M88 68 C108 60, 152 56, 178 62 L212 76 L216 90 L196 98 L94 96 L82 84 Z" fill="#4A5D3F"/>
            <!-- Tinted Tandem Canopy -->
            <path d="M164 64 L198 76 L194 84 L160 80 Z" fill="#2563EB" opacity="0.65"/>
            <!-- Engine Nacelle & Stub Wing -->
            <rect x="108" y="60" width="38" height="14" rx="4" fill="#3B4B32"/>
            <rect x="132" y="84" width="26" height="8" rx="2" fill="#334155"/>
            <!-- M230 30mm Chain Gun & TADS Sensor -->
            <circle cx="212" cy="84" r="6" fill="#2C3825"/>
            <line x1="184" y1="100" x2="206" y2="100" stroke="#0F172A" stroke-width="3"/>
            <line x1="182" y1="94" x2="188" y2="102" stroke="#1E293B" stroke-width="2.5"/>
            <!-- Landing Gear -->
            <circle cx="158" cy="108" r="6" fill="#1E293B"/>
            <line x1="166" y1="94" x2="158" y2="108" stroke="#475569" stroke-width="3"/>
            <circle cx="38" cy="100" r="3.5" fill="#1E293B"/>
            <line x1="44" y1="92" x2="38" y2="100" stroke="#475569" stroke-width="2"/>
        </svg>`
};
