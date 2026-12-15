/**
 * Dessine un objet de classe (mobilier, décoration) dans un viewBox carré 0 0 100 100.
 * Sert à la fois pour la scène de la classe et pour les vignettes de la boutique.
 */
export default function ObjetClasse({ objet, taille = 72 }) {
  const { principale: p, secondaire: s } = objet.couleurs ?? {}

  // Les rideaux habillent un cadre de fenêtre rectangulaire (pas carré comme
  // le reste du mobilier) : on étire leur dessin pour qu'il remplisse tout le
  // cadre fourni par l'appelant, au lieu de garder ses proportions d'origine.
  const estRideaux = objet.forme === 'rideaux' || objet.forme === 'rideaux-paillettes'

  return (
    <svg
      width={taille}
      height={estRideaux ? '100%' : taille}
      viewBox="0 0 100 100"
      preserveAspectRatio={estRideaux ? 'none' : 'xMidYMid meet'}
      role="img"
      aria-label={objet.nom}
    >
      {dessin(objet.forme, p, s, objet.motif)}
    </svg>
  )
}

function dessin(forme, p, s, motif) {
  switch (forme) {
    case 'tapis':
      return (
        <g>
          <ellipse cx="50" cy="62" rx="44" ry="22" fill={p} />
          <ellipse cx="50" cy="62" rx="30" ry="14" fill={s} />
          <ellipse cx="50" cy="62" rx="14" ry="6" fill={p} />
        </g>
      )

    case 'etagere':
      return (
        <g>
          <rect x="14" y="22" width="72" height="8" rx="3" fill={p} />
          <rect x="14" y="56" width="72" height="8" rx="3" fill={p} />
          {[20, 32, 44, 56].map((x, i) => (
            <rect key={x} x={x} y={i % 2 ? 6 : 8} width="10" height={i % 2 ? 16 : 14} rx="2" fill={i % 2 ? s : '#6FA8DC'} />
          ))}
          {[22, 36, 50, 64].map((x, i) => (
            <rect key={x} x={x} y={i % 2 ? 40 : 42} width="11" height={i % 2 ? 16 : 14} rx="2" fill={i % 2 ? '#BDEBD6' : s} />
          ))}
        </g>
      )

    case 'lampe':
      return (
        <g>
          <ellipse cx="50" cy="86" rx="20" ry="6" fill={s} />
          <path d="M48 84 L48 46 Q48 36 60 34" stroke={s} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M46 34 H78 L70 16 H54 Z" fill={p} />
          <circle cx="62" cy="40" r="5" fill="#FFF8EC" />
        </g>
      )

    case 'pouf':
      return (
        <g>
          <ellipse cx="50" cy="78" rx="34" ry="12" fill="#3A2E39" opacity="0.1" />
          <ellipse cx="50" cy="60" rx="34" ry="24" fill={p} />
          <ellipse cx="50" cy="52" rx="34" ry="18" fill={s} />
          <path d="M28 52 Q50 62 72 52" stroke={p} strokeWidth="3" fill="none" />
        </g>
      )

    case 'aquarium':
      return (
        <g>
          <rect x="18" y="30" width="64" height="48" rx="6" fill={p} stroke="#9AC6DE" strokeWidth="3" />
          <rect x="18" y="26" width="64" height="8" rx="4" fill="#9AC6DE" />
          <ellipse cx="42" cy="54" rx="9" ry="6" fill={s} />
          <path d="M51 54 L58 49 L58 59 Z" fill={s} />
          <circle cx="39" cy="52" r="1.5" fill="#3A2E39" />
          <g fill="#BFE3A8">
            <path d="M64 74 Q62 60 68 56 Q70 66 68 74 Z" />
          </g>
          <rect x="22" y="72" width="56" height="6" rx="3" fill="#E6D3A8" />
        </g>
      )

    case 'rideaux':
      return (
        <g>
          <rect x="4" y="4" width="92" height="7" rx="3.5" fill="#A8774F" />
          <path d="M8 11 Q20 50 12 100 L34 100 Q40 50 32 11 Z" fill={p} />
          <path d="M92 11 Q80 50 88 100 L66 100 Q60 50 68 11 Z" fill={p} />
          <path d="M16 24 Q24 54 18 94 M84 24 Q76 54 82 94" stroke={s} strokeWidth="3" fill="none" />
        </g>
      )

    case 'rideaux-paillettes':
      return (
        <g>
          <rect x="4" y="4" width="92" height="7" rx="3.5" fill="#A8774F" />
          <path d="M8 11 Q20 50 12 100 L34 100 Q40 50 32 11 Z" fill={p} />
          <path d="M92 11 Q80 50 88 100 L66 100 Q60 50 68 11 Z" fill={p} />
          <path d="M16 24 Q24 54 18 94 M84 24 Q76 54 82 94" stroke={s} strokeWidth="3" fill="none" />
          {[
            [18, 36], [26, 54], [19, 72], [28, 88],
            [82, 36], [74, 54], [81, 72], [72, 88],
          ].map(([cx, cy], i) => (
            <Etoile key={`${cx}-${cy}`} cx={cx} cy={cy} r={i % 2 ? 3.5 : 2.5} fill={s} />
          ))}
        </g>
      )

    case 'plante':
      return (
        <g>
          <path d="M36 62 H64 L60 86 H40 Z" fill={s} />
          <rect x="34" y="56" width="32" height="8" rx="3" fill={s} />
          <path d="M50 56 Q50 36 38 26 Q46 40 48 56 Z" fill={p} />
          <path d="M50 56 Q50 32 64 24 Q56 40 52 56 Z" fill={p} />
          <path d="M50 56 Q44 40 28 40 Q42 48 48 58 Z" fill="#95D086" />
        </g>
      )

    case 'vase-fleurs':
      return (
        <g>
          <path d="M42 66 Q42 50 50 50 Q58 50 58 66 L55 86 H45 Z" fill={s} />
          <ellipse cx="50" cy="66" rx="9" ry="3" fill="#3A2E39" opacity="0.08" />
          {[
            [38, 46],
            [50, 36],
            [62, 46],
          ].map(([cx, cy], i) => (
            <g key={cx}>
              <path d={`M50 52 L${cx} ${cy + 10}`} stroke="#7CC67F" strokeWidth="2.5" fill="none" />
              {[0, 1, 2, 3, 4].map((k) => {
                const a = (Math.PI * 2 * k) / 5
                return (
                  <circle key={k} cx={cx + 6 * Math.cos(a)} cy={cy + 6 * Math.sin(a)} r="5" fill={i % 2 ? '#FFFFFF' : p} />
                )
              })}
              <circle cx={cx} cy={cy} r="3.5" fill="#F2B632" />
            </g>
          ))}
        </g>
      )

    case 'petit-cactus':
      return (
        <g>
          <ellipse cx="50" cy="84" rx="22" ry="6" fill={s} />
          <rect x="40" y="62" width="20" height="24" rx="8" fill={p} />
          <path d="M40 72 Q26 72 26 58 Q34 60 40 66 Z" fill={p} />
          <path d="M60 68 Q74 68 74 56 Q66 58 60 64 Z" fill={p} />
          {[46, 50, 54].map((x) => (
            <circle key={x} cx={x} cy={70} r="1.3" fill="#FFF8EC" />
          ))}
        </g>
      )

    case 'bocal-coquillages':
      return (
        <g>
          <path d="M32 50 H68 L64 84 Q50 90 36 84 Z" fill={p} opacity="0.4" stroke="#9AC6DE" strokeWidth="3" />
          <rect x="30" y="44" width="40" height="9" rx="4" fill="#9AC6DE" />
          <path d="M40 74 L46 66 L52 74 L58 68 L62 76 H40 Z" fill={s} />
          <circle cx="44" cy="62" r="3" fill="#F2B632" />
        </g>
      )

    case 'guirlande':
      return (
        <g>
          <path d="M8 26 Q50 50 92 26" stroke="#A8774F" strokeWidth="3" fill="none" />
          {[
            [20, 35],
            [34, 42],
            [50, 45],
            [66, 42],
            [80, 35],
          ].map(([x, y], i) => (
            <path key={x} d={`M${x - 8} ${y} H${x + 8} L${x} ${y + 18} Z`} fill={i % 2 ? s : p} />
          ))}
        </g>
      )

    case 'horloge':
      return (
        <g>
          <circle cx="50" cy="52" r="30" fill={p} />
          <circle cx="50" cy="52" r="21" fill="#FFF8EC" />
          <path d="M26 30 L20 18 L34 22 Z M74 30 L80 18 L66 22 Z" fill={p} />
          <circle cx="42" cy="46" r="4" fill="#FFF8EC" stroke="#3A2E39" strokeWidth="1.6" />
          <circle cx="58" cy="46" r="4" fill="#FFF8EC" stroke="#3A2E39" strokeWidth="1.6" />
          <circle cx="42" cy="46" r="1.6" fill="#3A2E39" />
          <circle cx="58" cy="46" r="1.6" fill="#3A2E39" />
          <path d="M46 56 L50 60 L54 56" fill={s} />
          <path d="M50 52 V40 M50 52 H62" stroke="#3A2E39" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )

    case 'affiche':
      return (
        <g>
          <rect x="16" y="14" width="68" height="72" rx="5" fill={p} stroke={s} strokeWidth="3" />
          <text x="50" y="36" fontSize="15" fontWeight="900" fill={s} textAnchor="middle">
            70
          </text>
          <text x="50" y="52" fontSize="8" fontWeight="800" fill="#6B5E68" textAnchor="middle">
            septante
          </text>
          <text x="50" y="68" fontSize="15" fontWeight="900" fill={s} textAnchor="middle">
            90
          </text>
          <text x="50" y="80" fontSize="8" fontWeight="800" fill="#6B5E68" textAnchor="middle">
            nonante
          </text>
        </g>
      )

    case 'mobile':
      return (
        <g>
          <path d="M20 16 H80" stroke="#A8774F" strokeWidth="3" strokeLinecap="round" />
          <path d="M30 16 V34 M50 16 V46 M70 16 V28" stroke="#A8774F" strokeWidth="2" />
          <circle cx="30" cy="42" r="9" fill={p} />
          <circle cx="50" cy="56" r="12" fill={s} />
          <ellipse cx="50" cy="56" rx="19" ry="4.5" fill={p} opacity="0.75" />
          <circle cx="70" cy="36" r="7" fill="#F2655F" />
        </g>
      )

    case 'vitrine':
      return (
        <g>
          <rect x="18" y="16" width="64" height="70" rx="6" fill={s} />
          <rect x="24" y="22" width="52" height="58" rx="4" fill="#FFF8EC" />
          <rect x="24" y="48" width="52" height="4" fill={s} />
          {/* Trophée */}
          <path d="M42 40 H58 L55 30 H45 Z" fill={p} />
          <rect x="46" y="40" width="8" height="5" fill={p} />
          <rect x="40" y="45" width="20" height="4" rx="2" fill={p} />
          {/* Médailles sur l'étagère du bas */}
          <circle cx="38" cy="66" r="7" fill={p} />
          <circle cx="54" cy="66" r="7" fill="#C9D1D9" />
          <circle cx="68" cy="68" r="5.5" fill="#D68A4F" />
        </g>
      )

    // ───── Objets portés par Goblet : vignettes de boutique ─────

    case 'bonnet':
      return (
        <g>
          <path d="M26 64 C26 24 74 24 74 64 Z" fill={p} />
          <rect x="22" y="58" width="56" height="12" rx="6" fill={s} />
          <circle cx="50" cy="20" r="9" fill={s} />
        </g>
      )

    case 'couronne-fleurs':
      return (
        <g>
          <path d="M20 58 C34 34 66 34 80 58" stroke={p} strokeWidth="9" fill="none" strokeLinecap="round" />
          {[
            [30, 52],
            [50, 40],
            [70, 52],
          ].map(([cx, cy], i) => (
            <g key={cx}>
              {[0, 1, 2, 3, 4].map((k) => {
                const a = (Math.PI * 2 * k) / 5
                return (
                  <circle key={k} cx={cx + 8 * Math.cos(a)} cy={cy + 8 * Math.sin(a)} r="6" fill={i % 2 ? '#FFFFFF' : s} />
                )
              })}
              <circle cx={cx} cy={cy} r="4.5" fill="#F2B632" />
            </g>
          ))}
        </g>
      )

    case 'chapeau-explorateur':
      return (
        <g>
          <path d="M30 56 C30 24 70 24 70 56 Z" fill={p} />
          <ellipse cx="50" cy="62" rx="40" ry="11" fill={p} />
          <ellipse cx="50" cy="59" rx="40" ry="9" fill={s} opacity="0.5" />
          <rect x="30" y="48" width="40" height="10" fill={s} />
        </g>
      )

    case 'echarpe':
      return (
        <g>
          <path d="M20 40 Q50 58 80 40 L80 56 Q50 74 20 56 Z" fill={p} />
          <path d="M34 48 L36 64 M50 52 L50 70 M66 51 L64 67" stroke={s} strokeWidth="5" strokeLinecap="round" />
          <rect x="62" y="54" width="16" height="32" rx="6" fill={p} transform="rotate(-10 70 54)" />
        </g>
      )

    case 'pull-etoiles':
      return (
        <g>
          <path d="M28 34 H72 L78 46 L70 50 V80 H30 V50 L22 46 Z" fill={p} />
          {[
            [42, 56, 7],
            [60, 66, 6],
            [62, 48, 5],
          ].map(([cx, cy, r]) => (
            <Etoile key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={s} />
          ))}
        </g>
      )

    case 'pere-noel':
      return (
        <g>
          <path d="M28 32 H72 L80 46 L70 50 V82 H30 V50 L20 46 Z" fill={p} />
          <rect x="18" y="42" width="11" height="7" rx="3" fill={s} transform="rotate(28 23 45)" />
          <rect x="71" y="42" width="11" height="7" rx="3" fill={s} transform="rotate(-28 77 45)" />
          <path d="M38 32 Q50 40 62 32" stroke={s} strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="46" y="34" width="8" height="40" rx="2" fill={s} />
          <rect x="30" y="58" width="40" height="7" fill="#3A2E39" />
          <rect x="44" y="56" width="12" height="11" rx="2" fill="none" stroke="#F2B632" strokeWidth="2.5" />
          <rect x="28" y="74" width="44" height="10" rx="5" fill={s} />
        </g>
      )

    case 'bonnet-noel':
      return (
        <g>
          <path d="M24 66 C24 34 60 20 76 34 C82 40 86 48 88 56 L80 58 C78 52 74 48 70 46 C74 54 76 60 76 66 Z" fill={p} />
          <rect x="20" y="60" width="60" height="12" rx="6" fill={s} />
          <circle cx="84" cy="62" r="8" fill={s} />
        </g>
      )

    case 'costume-heros':
      return (
        <g>
          <path d="M28 30 H72 L80 44 L70 49 V82 H30 V49 L20 44 Z" fill={p} />
          <SymboleHerosVignette motif={motif} fill={s} />
        </g>
      )

    case 'cape':
      return (
        <g>
          <path d="M28 24 Q50 16 72 24 L84 82 Q50 70 16 82 Z" fill={p} />
          <path d="M28 24 Q50 16 72 24 L76 44 Q50 36 24 44 Z" fill={s} opacity="0.4" />
          <Etoile cx={50} cy={58} r={15} fill={s} />
        </g>
      )

    case 'loupe':
      return (
        <g>
          <circle cx="42" cy="40" r="22" fill={p} opacity="0.45" stroke="#9AA3AD" strokeWidth="7" />
          <rect x="56" y="58" width="11" height="34" rx="5.5" fill={s} transform="rotate(-38 61 58)" />
        </g>
      )

    case 'lunettes':
      return (
        <g>
          <rect x="12" y="42" width="76" height="9" rx="4.5" fill={p} />
          <circle cx="32" cy="54" r="16" fill={s} opacity="0.55" stroke={p} strokeWidth="6" />
          <circle cx="68" cy="54" r="16" fill={s} opacity="0.55" stroke={p} strokeWidth="6" />
          <path d="M48 52 H52" stroke={p} strokeWidth="6" />
        </g>
      )

    case 'baguette':
      return (
        <g>
          <rect x="46" y="40" width="8" height="48" rx="4" fill="#FFFFFF" stroke="#E3D6C6" strokeWidth="2" />
          <Etoile cx={50} cy={32} r={24} fill={p} />
          <Etoile cx={50} cy={32} r={11} fill={s} />
        </g>
      )

    case 'sac':
      return (
        <g>
          <rect x="26" y="34" width="48" height="52" rx="14" fill={p} />
          <rect x="32" y="48" width="36" height="10" rx="5" fill={s} />
          <circle cx="50" cy="70" r="11" fill={s} />
          <path d="M50 63 L54 72 L46 72 Z" fill="#C2413B" />
          <path d="M34 34 Q50 18 66 34" stroke={p} strokeWidth="7" fill="none" />
        </g>
      )

    case 'chat':
      return (
        <g>
          <ellipse cx="50" cy="86" rx="28" ry="6" fill="#3A2E39" opacity="0.1" />
          <ellipse cx="50" cy="66" rx="26" ry="20" fill={p} />
          <circle cx="56" cy="40" r="19" fill={p} />
          <path d="M43 27 L40 13 L51 23 Z M64 24 L74 13 L74 28 Z" fill={p} />
          <circle cx="50" cy="38" r="3" fill="#3A2E39" />
          <circle cx="62" cy="38" r="3" fill="#3A2E39" />
          <path d="M53 45 Q56 48 59 45" stroke="#3A2E39" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="50" cy="72" rx="14" ry="9" fill={s} />
          <path d="M24 62 Q10 48 18 36" stroke={p} strokeWidth="9" fill="none" strokeLinecap="round" />
        </g>
      )

    case 'renne':
      return (
        <g>
          <ellipse cx="46" cy="90" rx="30" ry="5" fill="#3A2E39" opacity="0.1" />
          {[28, 36, 52, 60].map((x) => (
            <rect key={x} x={x} y="66" width="6" height="22" rx="3" fill="#6E4630" />
          ))}
          <circle cx="20" cy="58" r="5" fill={s} />
          <ellipse cx="44" cy="62" rx="24" ry="14" fill={p} />
          <ellipse cx="44" cy="68" rx="13" ry="6" fill={s} />
          <path d="M56 58 L62 34 L72 36 L68 62 Z" fill={p} />
          <path
            d="M62 28 L56 10 M59 18 L50 14 M72 28 L78 10 M75 18 L84 14"
            stroke="#8A5A3B"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="68" cy="34" rx="12" ry="11" fill={p} />
          <ellipse cx="77" cy="39" rx="7" ry="5.5" fill={s} />
          <circle cx="83" cy="38" r="4.5" fill="#F2655F" />
          <circle cx="67" cy="31" r="2.6" fill="#3A2E39" />
        </g>
      )

    case 'traineau':
      return (
        <g>
          <ellipse cx="50" cy="90" rx="40" ry="5" fill="#3A2E39" opacity="0.1" />
          {/* Patins dorés recourbés à l'avant */}
          <path d="M10 84 H78 Q92 84 90 72 Q88 66 82 68" stroke={s} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M28 84 V74 M64 84 V74" stroke={s} strokeWidth="4" strokeLinecap="round" />
          {/* Cadeaux chargés à l'arrière */}
          <rect x="22" y="34" width="18" height="18" rx="2" fill="#6FA8DC" />
          <path d="M31 34 V52 M22 43 H40" stroke="#FFE49A" strokeWidth="3" />
          <rect x="40" y="40" width="16" height="14" rx="2" fill="#2B7A45" />
          <path d="M48 40 V54" stroke="#F2655F" strokeWidth="3" />
          {/* Caisse rouge, dossier haut à l'arrière */}
          <path d="M14 34 Q12 26 22 26 H24 V50 H62 Q78 50 80 62 L76 76 H16 Z" fill={p} />
          <path d="M18 60 H74" stroke={s} strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="68" r="3" fill={s} />
          <circle cx="46" cy="68" r="3" fill={s} />
          <circle cx="62" cy="68" r="3" fill={s} />
        </g>
      )

    case 'oiseau':
      return (
        <g>
          <ellipse cx="54" cy="58" rx="24" ry="21" fill={p} />
          <circle cx="40" cy="40" r="15" fill={p} />
          <circle cx="34" cy="37" r="3.2" fill="#3A2E39" />
          <path d="M26 42 L10 46 L26 51 Z" fill={s} />
          <path d="M56 54 Q78 44 82 66 Q64 70 56 54 Z" fill={s} opacity="0.85" />
          <path d="M48 78 L44 90 M62 78 L66 90" stroke={s} strokeWidth="4" strokeLinecap="round" />
        </g>
      )

    case 'dragon':
      return (
        <g>
          <ellipse cx="50" cy="86" rx="28" ry="6" fill="#3A2E39" opacity="0.1" />
          <ellipse cx="52" cy="66" rx="26" ry="20" fill={p} />
          <circle cx="58" cy="38" r="18" fill={p} />
          <path d="M46 24 L48 10 L57 22 Z M66 22 L78 10 L79 26 Z" fill={s} />
          <circle cx="52" cy="36" r="3.2" fill="#3A2E39" />
          <circle cx="65" cy="36" r="3.2" fill="#3A2E39" />
          <path d="M24 62 Q8 48 16 34" stroke={p} strokeWidth="10" fill="none" strokeLinecap="round" />
          <path d="M34 58 Q22 30 54 38 Q46 52 34 58 Z" fill={s} opacity="0.85" />
        </g>
      )

    case 'grand-dragon':
      return (
        <g>
          <ellipse cx="50" cy="88" rx="34" ry="7" fill="#3A2E39" opacity="0.1" />
          {/* Ailes posées sur le dos, dessinées avant le corps pour rester dessous */}
          <path d="M66 50 Q98 38 94 68 Q70 66 66 50 Z" fill={s} opacity="0.9" />
          <path d="M38 50 Q6 38 10 68 Q34 66 38 50 Z" fill={s} opacity="0.9" />
          <ellipse cx="52" cy="66" rx="32" ry="23" fill={p} />
          <circle cx="60" cy="36" r="20" fill={p} />
          <path d="M46 20 L49 4 L60 17 Z M70 17 L83 4 L84 21 Z" fill={s} />
          <circle cx="53" cy="34" r="5.4" fill="#FFF8EC" />
          <circle cx="68" cy="34" r="5.4" fill="#FFF8EC" />
          <circle cx="54" cy="35" r="2.8" fill="#3A2E39" />
          <circle cx="69" cy="35" r="2.8" fill="#3A2E39" />
          <path d="M20 62 Q2 46 11 28" stroke={p} strokeWidth="12" fill="none" strokeLinecap="round" />
        </g>
      )

    case 'couronne-etoile':
      return (
        <g>
          <path d="M22 60 L28 30 L42 48 L50 24 L58 48 L72 30 L78 60 Z" fill={p} />
          <rect x="20" y="58" width="60" height="10" rx="4" fill={p} />
          {[28, 50, 72].map((cx) => (
            <Etoile key={cx} cx={cx} cy={38} r={5} fill={s} />
          ))}
        </g>
      )

    case 'pull-arcenciel':
      return (
        <g>
          <path d="M28 34 H72 L78 46 L70 50 V80 H30 V50 L22 46 Z" fill="#FFF8EC" />
          <path d="M34 48 Q50 38 66 48" stroke={p} strokeWidth="5" fill="none" />
          <path d="M34 58 Q50 48 66 58" stroke={s} strokeWidth="5" fill="none" />
          <path d="M34 68 Q50 58 66 68" stroke="#F2B632" strokeWidth="5" fill="none" />
        </g>
      )

    case 'montre':
      return (
        <g>
          <circle cx="50" cy="50" r="26" fill={p} stroke={s} strokeWidth="5" />
          <circle cx="50" cy="50" r="17" fill="#FFF8EC" />
          <path d="M50 50 V38 M50 50 L60 56" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
          <rect x="42" y="18" width="16" height="10" rx="3" fill={s} />
          <rect x="42" y="72" width="16" height="10" rx="3" fill={s} />
        </g>
      )

    case 'lapin':
      return (
        <g>
          <ellipse cx="50" cy="86" rx="26" ry="5" fill="#3A2E39" opacity="0.1" />
          <ellipse cx="50" cy="64" rx="24" ry="19" fill={p} />
          <circle cx="50" cy="38" r="17" fill={p} />
          <path d="M38 26 Q34 2 44 4 Q46 20 42 30 Z" fill={s} />
          <path d="M62 26 Q66 2 56 4 Q54 20 58 30 Z" fill={s} />
          <circle cx="44" cy="38" r="2.6" fill="#3A2E39" />
          <circle cx="56" cy="38" r="2.6" fill="#3A2E39" />
          <ellipse cx="50" cy="68" rx="12" ry="8" fill={s} />
        </g>
      )

    case 'confettis':
      return (
        <g>
          {[
            [20, 24], [70, 18], [50, 40], [30, 62], [76, 58], [54, 76], [16, 72],
          ].map(([cx, cy], i) => (
            <rect
              key={i}
              x={cx}
              y={cy}
              width="9"
              height="9"
              rx="2"
              fill={i % 2 ? p : s}
              transform={`rotate(${i * 30} ${cx} ${cy})`}
            />
          ))}
        </g>
      )

    case 'etincelles':
      return (
        <g>
          <Etoile cx={50} cy={46} r={22} fill={p} />
          <Etoile cx={50} cy={46} r={10} fill={s} />
          <Etoile cx={22} cy={70} r={8} fill={s} />
          <Etoile cx={76} cy={70} r={8} fill={p} />
        </g>
      )

    case 'danse':
      return (
        <g>
          <circle cx="50" cy="34" r="12" fill="#FFDDBF" />
          <path d="M38 48 L20 30 M62 48 L80 30" stroke={p} strokeWidth="7" strokeLinecap="round" fill="none" />
          <rect x="38" y="46" width="24" height="28" rx="10" fill={p} />
          <path d="M40 74 L24 90 M60 74 L76 90" stroke={s} strokeWidth="7" strokeLinecap="round" fill="none" />
        </g>
      )

    case 'coffre':
      return (
        <g>
          <path d="M18 46 Q50 28 82 46 V72 H18 Z" fill={p} />
          <rect x="18" y="56" width="64" height="24" rx="4" fill={p} />
          <rect x="18" y="54" width="64" height="8" fill={s} />
          <circle cx="50" cy="60" r="6" fill={s} />
          <path d="M20 46 Q50 30 80 46" stroke={s} strokeWidth="3" fill="none" />
        </g>
      )

    case 'ballons':
      return (
        <g>
          <ellipse cx="34" cy="34" rx="16" ry="20" fill={p} />
          <ellipse cx="66" cy="30" rx="14" ry="18" fill={s} />
          <ellipse cx="50" cy="44" rx="13" ry="17" fill={p} opacity="0.85" />
          <path d="M34 54 L30 86 M66 48 L68 86 M50 61 L52 90" stroke="#A8774F" strokeWidth="2" fill="none" />
        </g>
      )

    default:
      return <circle cx="50" cy="50" r="30" fill={p ?? '#CDBFB2'} />
  }
}

function Etoile({ cx, cy, r, fill }) {
  const points = []
  for (let i = 0; i < 10; i += 1) {
    const rayon = i % 2 === 0 ? r : r * 0.45
    const a = (Math.PI / 5) * i - Math.PI / 2
    points.push(`${(cx + rayon * Math.cos(a)).toFixed(1)},${(cy + rayon * Math.sin(a)).toFixed(1)}`)
  }
  return <polygon points={points.join(' ')} fill={fill} />
}

/** Même jeu de motifs que `SymboleCostume` dans Goblet.jsx, à l'échelle de la vignette 100×100. */
function SymboleHerosVignette({ motif, fill }) {
  const cx = 50
  const cy = 56
  if (motif === 'eclair') {
    return <path d="M56 36 L40 60 L50 60 L44 76 L64 52 L52 52 Z" fill={fill} />
  }
  if (motif === 'croissant') {
    return <path d="M58 36 A18 18 0 1 0 58 76 A13 13 0 1 1 58 36 Z" fill={fill} />
  }
  if (motif === 'losange') {
    return <polygon points={`${cx},38 ${cx + 15},56 ${cx},74 ${cx - 15},56`} fill={fill} />
  }
  if (motif === 'flamme') {
    return (
      <path
        d="M50 34 C60 44 62 54 55 61 C57 54 52 51 50 56 C48 51 44 55 46 61 C38 54 40 42 50 34 Z"
        fill={fill}
      />
    )
  }
  if (motif === 'toile') {
    return (
      <g stroke={fill} strokeWidth="1.8" fill="none">
        <circle cx={cx} cy={cy} r="15" />
        <path d="M50 41 V71 M35 56 H65 M39 45 L61 67 M61 45 L39 67" />
      </g>
    )
  }
  return <Etoile cx={cx} cy={cy} r={11} fill={fill} />
}
