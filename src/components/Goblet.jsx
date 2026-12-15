import { motion } from 'framer-motion'
import { objetParId } from '../config/boutique.js'

// Goblet, dessiné en SVG par calques dans le viewBox partagé 0 0 200 250 :
// dos · corps · tenue · tête/chapeau · accessoire main · effet.
// Les objets équipés viennent s'insérer dans le bon calque.

const RESPIRATION = {
  animate: { scale: [1, 1.025, 1], y: [0, -2, 0] },
  transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
}

const SAUT = {
  animate: { y: [0, -26, 0, -10, 0] },
  transition: { duration: 0.9, ease: 'easeOut' },
}

const GRATTE = {
  animate: { rotate: [0, -4, 4, -3, 0] },
  transition: { duration: 1.1, ease: 'easeInOut' },
}

const MARCHE = {
  animate: { y: [0, -6, 0], rotate: [0, 2, 0, -2, 0] },
  transition: { duration: 0.5, repeat: Infinity, ease: 'easeInOut' },
}

const DANSE = {
  animate: { rotate: [0, -8, 0, 8, 0], y: [0, -10, 0, -10, 0] },
  transition: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
}

/**
 * @param {object} props
 * @param {number} [props.taille] largeur en px (la hauteur suit le ratio 200/250)
 * @param {'idle'|'saut'|'gratte'|'marche'|'danse'|'fixe'} [props.humeur]
 * @param {object} [props.equipes] { emplacement: idObjet }
 * @param {'fille'|'garcon'} [props.sexe] apparence des cheveux sous le casque/chapeau
 * @param {boolean} [props.ombre] affiche l'ombre au sol
 * @param {boolean} [props.retourne] vu de dos (pour montrer un objet porté au dos)
 */
export default function Goblet({
  taille = 160,
  humeur = 'idle',
  equipes = {},
  sexe = 'fille',
  ombre = true,
  className = '',
  retourne = false,
}) {
  const hauteur = (taille * 250) / 200
  const animation =
    humeur === 'saut'
      ? SAUT
      : humeur === 'gratte'
        ? GRATTE
        : humeur === 'marche'
          ? MARCHE
          : humeur === 'danse'
            ? DANSE
            : humeur === 'fixe'
              ? {}
              : RESPIRATION

  const objet = (emplacement) => objetParId(equipes[emplacement])
  const chapeau = objet('tete')
  const echarpe = objet('cou')
  const lunettes = objet('visage')
  const dos = objet('dos')
  const main = objet('main')
  const compagnon = objet('compagnon')
  const tenue = objet('tenue')
  const effet = objet('effet')

  // Les manches suivent la couleur du costume (un déguisement de héros est teint
  // jusqu'aux poignets), sinon le vert de la veste par défaut.
  const tenuePereNoel = tenue?.forme === 'pere-noel'
  const couleurManches =
    tenue?.forme === 'costume-heros' || tenuePereNoel ? tenue.couleurs.principale : '#6DB872'

  // Le gyrophare clignote à la réussite.
  const gyrophareActif = humeur === 'saut'

  if (retourne) {
    return (
      <motion.svg
        viewBox="0 0 200 250"
        width={taille}
        height={hauteur}
        className={className}
        role="img"
        aria-label="Goblet, vu de dos"
        style={{ overflow: 'visible' }}
        {...animation}
      >
        {ombre && <ellipse cx="100" cy="241" rx="54" ry="7" fill="#3A2E39" opacity="0.1" />}

        {/* Corps vu de dos : jambes, bras, veste et tête pleine, sans visage */}
        <g>
          <rect x="66" y="216" width="30" height="20" rx="10" fill="#8A5A3B" />
          <rect x="104" y="216" width="30" height="20" rx="10" fill="#8A5A3B" />
          <rect x="66" y="228" width="30" height="8" rx="4" fill="#6E4630" />
          <rect x="104" y="228" width="30" height="8" rx="4" fill="#6E4630" />
          <rect x="76" y="198" width="14" height="22" fill="#FFDDBF" />
          <rect x="110" y="198" width="14" height="22" fill="#FFDDBF" />
          <path d="M66 176 H134 V198 A6 6 0 0 1 128 204 H108 Q100 200 92 204 H72 A6 6 0 0 1 66 198 Z" fill="#A8774F" />
        </g>
        <g>
          <rect x="46" y="144" width="20" height="38" rx="10" fill={couleurManches} transform="rotate(16 62 152)" />
          <rect x="134" y="144" width="20" height="38" rx="10" fill={couleurManches} transform="rotate(-16 138 152)" />
          <circle cx="48" cy="179" r="9" fill="#FFDDBF" />
          <circle cx="152" cy="179" r="9" fill="#FFDDBF" />
          <rect x="60" y="136" width="80" height="52" rx="24" fill={tenue?.couleurs?.principale ?? '#7CC67F'} />
          {tenuePereNoel && (
            // Fourrure du bas seulement : une ceinture noire passerait sous
            // le texte « Rien au dos » (y = 170) et le rendrait illisible.
            <rect x="61" y="175" width="78" height="14" rx="7" fill={tenue.couleurs.secondaire} />
          )}
        </g>
        <g>
          <CheveuxDos sexe={sexe} />
          <circle cx="100" cy="98" r="57" fill="#FFDDBF" />
          {!chapeau && (
            <g>
              <path d="M41 92 C41 36 159 36 159 92 Z" fill="#E8B84E" />
              <rect x="32" y="85" width="136" height="15" rx="7.5" fill="#C99536" />
            </g>
          )}
          {(chapeau?.forme === 'couronne-fleurs' || chapeau?.forme === 'couronne-etoile') && <TouffeSommet />}
          {chapeau && <Chapeau objet={chapeau} />}
        </g>

        {/* ───── Calque dos : au centre, bien visible ───── */}
        {dos ? (
          <CalqueDos objet={dos} centre />
        ) : (
          <text
            x="100"
            y="170"
            textAnchor="middle"
            fontSize="15"
            fontWeight="800"
            fill="#6B5E68"
          >
            Rien au dos
          </text>
        )}
      </motion.svg>
    )
  }

  return (
    <motion.svg
      viewBox="0 0 200 250"
      width={taille}
      height={hauteur}
      className={className}
      role="img"
      aria-label="Goblet"
      style={{ overflow: 'visible' }}
      {...animation}
    >
      {ombre && <ellipse cx="100" cy="241" rx="54" ry="7" fill="#3A2E39" opacity="0.1" />}

      {/* ───── Calque dos ───── */}
      {dos && <CalqueDos objet={dos} />}

      {/* ───── Calque corps : jambes, bottines, short ───── */}
      <g>
        <rect x="66" y="216" width="30" height="20" rx="10" fill="#8A5A3B" />
        <rect x="104" y="216" width="30" height="20" rx="10" fill="#8A5A3B" />
        <rect x="66" y="228" width="30" height="8" rx="4" fill="#6E4630" />
        <rect x="104" y="228" width="30" height="8" rx="4" fill="#6E4630" />
        <rect x="76" y="198" width="14" height="22" fill="#FFDDBF" />
        <rect x="110" y="198" width="14" height="22" fill="#FFDDBF" />
        <path
          d="M66 176 H134 V198 A6 6 0 0 1 128 204 H108 Q100 200 92 204 H72 A6 6 0 0 1 66 198 Z"
          fill="#A8774F"
        />
      </g>

      {/* ───── Calque tenue : bras et veste ───── */}
      <g>
        {/* Bras pivotés à l'épaule (62,152) / (138,152) : la main retombe à mi-torse,
            au-dessus du short, et l'emmanchure reste couverte par la veste.
            Repos et gestes (grattage, bras levés du saut) sont entièrement en CSS
            (`.bras-gauche` / `.bras-droit` et leurs animations, index.css), sans
            transform d'attribut : transform-origin s'applique aussi au transform
            d'attribut SVG, donc rotate(-16 138 152) combiné à l'origine (138,152)
            d'une animation ferait pivoter le bras autour de (276,304) dès la fin
            du geste — bras décollé de l'épaule. (framer-motion est écarté pour la
            même raison : il recalcule l'origine au centre de l'élément et ignore
            celle passée en style.) */}
        <g className={humeur === 'saut' ? 'bras-gauche bras-saut-gauche' : 'bras-gauche'}>
          <rect x="46" y="144" width="20" height="38" rx="10" fill={couleurManches} />
          {tenuePereNoel && <rect x="45" y="166" width="22" height="9" rx="4.5" fill={tenue.couleurs.secondaire} />}
          {/* La main doit tourner avec le bras : les deux dans le même <g>, sinon
              elle reste figée à sa position de repos pendant que le bras bouge. */}
          <circle cx="48" cy="179" r="9" fill="#FFDDBF" />
        </g>
        <g
          className={
            humeur === 'gratte'
              ? 'bras-droit bras-gratte'
              : humeur === 'saut'
                ? 'bras-droit bras-saut-droit'
                : 'bras-droit'
          }
        >
          <rect x="134" y="144" width="20" height="38" rx="10" fill={couleurManches} />
          {tenuePereNoel && <rect x="133" y="166" width="22" height="9" rx="4.5" fill={tenue.couleurs.secondaire} />}
          {/* Coordonnées avant rotation : le <g> applique le -16°, la main atterrit
              donc en (151.5, 177.3) à l'écran et suit le bras pendant le grattage. */}
          <circle cx="144" cy="180" r="9" fill="#FFDDBF" />
        </g>
        <rect x="60" y="136" width="80" height="52" rx="24" fill={tenue?.couleurs?.principale ?? '#7CC67F'} />
        {/* Couture centrale de la veste par défaut : un déguisement de héros couvre le
            torse d'un seul tenant, sans fermeture apparente, donc pas de couture dessus. */}
        {tenue?.forme !== 'costume-heros' && !tenuePereNoel && (
          <path d="M100 140 V186" stroke="#5FA963" strokeWidth="3" strokeLinecap="round" />
        )}
        {tenuePereNoel ? (
          <VestePereNoel couleurs={tenue.couleurs} />
        ) : tenue?.forme === 'costume-heros' ? (
          <SymboleCostume motif={tenue.motif} fill={tenue.couleurs.secondaire} />
        ) : tenue?.forme === 'pull-etoiles' ? (
          <g fill={tenue.couleurs.secondaire}>
            <Etoile cx={84} cy={152} r={6} />
            <Etoile cx={112} cy={166} r={5} />
            <Etoile cx={116} cy={146} r={4} />
          </g>
        ) : (
          <>
            <circle cx="108" cy="156" r="3.5" fill="#F7E7A8" />
            <circle cx="108" cy="170" r="3.5" fill="#F7E7A8" />
            <rect x="64" y="146" width="16" height="10" rx="4" fill="#5FA963" />
          </>
        )}
      </g>

      {/* ───── Écharpe (par-dessus la veste, sous la tête) ───── */}
      {echarpe && <Echarpe couleurs={echarpe.couleurs} />}

      {/* ───── Calque tête ───── */}
      <g>
        <circle cx="44" cy="102" r="11" fill="#FFD2AE" />
        <circle cx="156" cy="102" r="11" fill="#FFD2AE" />
        <circle cx="100" cy="98" r="57" fill="#FFDDBF" />

        {/* Casque-cloche en laiton, caché si un chapeau est équipé */}
        {!chapeau && (
          <g>
            <path d="M41 92 C41 36 159 36 159 92 Z" fill="#E8B84E" />
            <path d="M58 66 C66 52 80 46 92 45" stroke="#F6D88A" strokeWidth="6" strokeLinecap="round" fill="none" />
            <rect x="32" y="85" width="136" height="15" rx="7.5" fill="#C99536" />
            <circle cx="70" cy="78" r="3" fill="#C99536" />
            <circle cx="100" cy="74" r="3" fill="#C99536" />
            <circle cx="130" cy="78" r="3" fill="#C99536" />
            {/* Gyrophare rouge sur ressort */}
            <polyline
              points="100,52 91,46 109,40 91,34 109,28 100,24"
              fill="none"
              stroke="#9AA3AD"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="86" y="19" width="28" height="7" rx="3.5" fill="#C99536" />
            <motion.path
              d="M88 20 A12 12 0 0 1 112 20 Z"
              fill="#F2655F"
              {...(gyrophareActif
                ? { animate: { opacity: [1, 0.35, 1, 0.35, 1] }, transition: { duration: 0.9, repeat: 1 } }
                : {})}
            />
            <ellipse cx="96" cy="13" rx="3" ry="2.2" fill="#FFB3AE" />
          </g>
        )}

        {(chapeau?.forme === 'couronne-fleurs' || chapeau?.forme === 'couronne-etoile') && <TouffeSommet />}
        {chapeau && <Chapeau objet={chapeau} />}

        {/* Cheveux, par-dessus le casque/chapeau : dépassent sous son bord
            pour rester visibles quel que soit le couvre-tête équipé. */}
        <Cheveux sexe={sexe} />

        {/* Yeux */}
        <ellipse cx="80" cy="116" rx="9.5" ry="12" fill="#3A2E39" />
        <ellipse cx="120" cy="116" rx="9.5" ry="12" fill="#3A2E39" />
        <circle cx="83.5" cy="111" r="3.6" fill="#FFFFFF" />
        <circle cx="123.5" cy="111" r="3.6" fill="#FFFFFF" />

        {/* Joues rondes */}
        <ellipse cx="62" cy="128" rx="9" ry="6" fill="#FFB3AE" opacity="0.75" />
        <ellipse cx="138" cy="128" rx="9" ry="6" fill="#FFB3AE" opacity="0.75" />

        {/* Bouche */}
        {humeur === 'gratte' ? (
          <path d="M92 138 Q100 133 108 138" stroke="#3A2E39" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M90 136 Q100 148 110 136" stroke="#3A2E39" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        )}

        {lunettes && <Lunettes couleurs={lunettes.couleurs} />}
      </g>

      {/* ───── Calque accessoire main ───── */}
      {main && <AccessoireMain objet={main} />}

      {/* ───── Calque compagnon ───── */}
      {compagnon && <Compagnon objet={compagnon} />}

      {/* ───── Calque effet ───── */}
      {humeur === 'saut' && (
        <motion.g
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0], scale: [0.4, 1.3, 1.6] }}
          transition={{ duration: 0.9 }}
        >
          <Etoile cx={26} cy={60} r={9} fill="#FFE49A" />
          <Etoile cx={176} cy={74} r={7} fill="#F2655F" />
          <Etoile cx={44} cy={30} r={6} fill="#BDEBD6" />
        </motion.g>
      )}
      {/* Un effet porté reste visible en continu, pas seulement à la victoire. */}
      {effet && <EffetSpecial objet={effet} />}
      {humeur === 'gratte' && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0], y: [0, -8, -14, -18] }}
          transition={{ duration: 1.4 }}
        >
          <circle cx="168" cy="48" r="5" fill="#CFE9FA" />
          <circle cx="180" cy="34" r="7" fill="#CFE9FA" />
          <text x="172" y="24" fontSize="20" fontWeight="900" fill="#6B5E68" textAnchor="middle">
            ?
          </text>
        </motion.g>
      )}
    </motion.svg>
  )
}

// ───────────────────────── Calques d'objets ─────────────────────────

function Etoile({ cx, cy, r, fill }) {
  const points = []
  for (let i = 0; i < 10; i += 1) {
    const rayon = i % 2 === 0 ? r : r * 0.45
    const angle = (Math.PI / 5) * i - Math.PI / 2
    points.push(`${(cx + rayon * Math.cos(angle)).toFixed(1)},${(cy + rayon * Math.sin(angle)).toFixed(1)}`)
  }
  return <polygon points={points.join(' ')} fill={fill} />
}

/**
 * Emblème de poitrine des déguisements de héros : une poignée de motifs
 * génériques (pas de logo de licence) suffisent à distinguer 20 costumes par
 * leurs seules couleurs, plutôt que 20 silhouettes dessinées à la main.
 */
function SymboleCostume({ motif, fill }) {
  const cx = 100
  const cy = 158
  if (motif === 'eclair') {
    return <path d="M106 142 L90 162 L100 162 L94 176 L112 154 L101 154 Z" fill={fill} />
  }
  if (motif === 'croissant') {
    return <path d="M108 144 A16 16 0 1 0 108 174 A12 12 0 1 1 108 144 Z" fill={fill} />
  }
  if (motif === 'losange') {
    return <polygon points={`${cx},144 ${cx + 13},158 ${cx},172 ${cx - 13},158`} fill={fill} />
  }
  if (motif === 'flamme') {
    return (
      <path
        d="M100 142 C108 150 110 158 104 164 C106 158 102 156 100 160 C98 156 95 159 97 164 C90 158 92 149 100 142 Z"
        fill={fill}
      />
    )
  }
  if (motif === 'toile') {
    return (
      <g stroke={fill} strokeWidth="1.6" fill="none">
        <circle cx={cx} cy={cy} r="13" />
        <path d="M100 145 V171 M88 158 H112 M91 148 L109 168 M109 148 L91 168" />
      </g>
    )
  }
  // Étoile par défaut.
  return <Etoile cx={cx} cy={cy} r={10} fill={fill} />
}

function Echarpe({ couleurs }) {
  const { principale, secondaire } = couleurs
  return (
    <g>
      <path d="M62 140 Q100 158 138 140 L138 154 Q100 172 62 154 Z" fill={principale} />
      <path
        d="M78 147 L80 161 M96 151 L96 166 M114 150 L112 164"
        stroke={secondaire}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="112" y="152" width="16" height="34" rx="6" fill={principale} transform="rotate(-10 120 152)" />
      <path d="M114 166 L128 164 M115 176 L129 174" stroke={secondaire} strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

const COULEUR_CHEVEUX = '#6E4630'

/**
 * Cheveux vus de face, dessinés sous l'oreille (y ≈ 100-128) : le casque-cloche
 * et les chapeaux couvrent le haut de la tête jusqu'à y ≈ 100, donc une mèche
 * dessinée au-dessus de cette ligne resterait invisible. Couettes pour une
 * fille, petite mèche courte devant l'oreille pour un garçon.
 */
function Cheveux({ sexe }) {
  return (
    <g fill={COULEUR_CHEVEUX}>
      <Frange />
      {sexe === 'garcon' ? (
        <>
          <path d="M38 96 Q34 112 42 122 Q48 112 46 98 Z" />
          <path d="M162 96 Q166 112 158 122 Q152 112 154 98 Z" />
        </>
      ) : (
        <>
          <ellipse cx="34" cy="118" rx="10" ry="18" transform="rotate(-12 34 118)" />
          <ellipse cx="166" cy="118" rx="10" ry="18" transform="rotate(12 166 118)" />
        </>
      )}
    </g>
  )
}

/** Cheveux vus de dos, sous le bord du casque/chapeau (même logique que `Cheveux`). */
function CheveuxDos({ sexe }) {
  if (sexe === 'garcon') {
    return (
      <g fill={COULEUR_CHEVEUX}>
        <path d="M38 96 Q34 112 42 122 Q48 112 46 98 Z" />
        <path d="M162 96 Q166 112 158 122 Q152 112 154 98 Z" />
      </g>
    )
  }

  return (
    <g fill={COULEUR_CHEVEUX}>
      <ellipse cx="34" cy="118" rx="10" ry="18" transform="rotate(-12 34 118)" />
      <ellipse cx="166" cy="118" rx="10" ry="18" transform="rotate(12 166 118)" />
    </g>
  )
}

/**
 * Frange discrète sur le front (y ≈ 88-100), sous la ligne où s'arrête tout
 * chapeau à dôme plein (bonnet, chapeau d'explorateur, couronnes). Les
 * couronnes ont un sommet ajouré (pointes ou arc de fleurs) qui laisse
 * entrevoir le haut du crâne : sans cette frange, Goblet avait l'air chauve
 * dès qu'on lui mettait une couronne.
 */
function Frange() {
  return <path d="M58 92 Q100 78 142 92 Q100 90 58 92 Z" />
}

/**
 * Touffe de cheveux sur le sommet du crâne (y ≈ 16-82), dessinée sous les
 * couronnes à sommet ajouré (arc de fleurs, pointes d'étoile — voir
 * `Chapeau`) qui laissent voir le haut de la tête dans leurs creux ; sans
 * cette touffe Goblet y paraît chauve.
 */
function TouffeSommet() {
  return <path d="M50 82 Q44 20 100 16 Q156 20 150 82 Q100 60 50 82 Z" fill={COULEUR_CHEVEUX} />
}

/** Veste de Père Noël : fourrure blanche au milieu et en bas, ceinture noire à boucle dorée. */
function VestePereNoel({ couleurs }) {
  return (
    <g>
      <rect x="95" y="137" width="10" height="40" rx="3" fill={couleurs.secondaire} />
      <rect x="60" y="160" width="80" height="9" fill="#3A2E39" />
      <rect x="91" y="157.5" width="18" height="14" rx="2.5" fill="none" stroke="#F2B632" strokeWidth="3.5" />
      <rect x="61" y="175" width="78" height="14" rx="7" fill={couleurs.secondaire} />
      {[70, 84, 116, 130].map((cx) => (
        <circle key={cx} cx={cx} cy={182} r="3" fill="#EDE7E1" />
      ))}
    </g>
  )
}

function Chapeau({ objet }) {
  const { principale, secondaire } = objet.couleurs

  if (objet.forme === 'bonnet-noel') {
    // Bonnet de Père Noël : la pointe retombe sur le côté, pompon blanc au bout.
    return (
      <g>
        <path
          d="M44 92 C44 36 116 18 148 38 C160 46 168 60 172 74 L158 78 C154 66 148 58 140 54 C150 66 156 80 156 92 Z"
          fill={principale}
        />
        <rect x="36" y="84" width="128" height="18" rx="9" fill={secondaire} />
        <circle cx="167" cy="80" r="11" fill={secondaire} />
      </g>
    )
  }

  if (objet.forme === 'bonnet') {
    return (
      <g>
        <path d="M46 92 C46 30 154 30 154 92 Z" fill={principale} />
        <rect x="40" y="86" width="120" height="16" rx="8" fill={secondaire} />
        <circle cx="100" cy="22" r="12" fill={secondaire} />
      </g>
    )
  }

  if (objet.forme === 'couronne-fleurs') {
    return (
      <g>
        <path d="M48 86 C62 66 138 66 152 86" stroke={principale} strokeWidth="11" fill="none" strokeLinecap="round" />
        {[
          [62, 80],
          [84, 68],
          [116, 68],
          [138, 80],
        ].map(([cx, cy], i) => (
          <g key={i}>
            {[0, 1, 2, 3, 4].map((p) => {
              const angle = (Math.PI * 2 * p) / 5
              return (
                <circle
                  key={p}
                  cx={cx + 7 * Math.cos(angle)}
                  cy={cy + 7 * Math.sin(angle)}
                  r="5.5"
                  fill={i % 2 ? '#FFFFFF' : secondaire}
                />
              )
            })}
            <circle cx={cx} cy={cy} r="4" fill="#F2B632" />
          </g>
        ))}
      </g>
    )
  }

  if (objet.forme === 'couronne-etoile') {
    return (
      <g>
        <path
          d="M44 94 L56 24 L82 56 L100 16 L118 56 L144 24 L156 94 Z"
          fill={principale}
          stroke={secondaire}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="42" y="88" width="116" height="20" rx="6" fill={principale} stroke={secondaire} strokeWidth="3" />
        {[56, 100, 144].map((cx) => (
          <Etoile key={cx} cx={cx} cy={34} r={10} fill={secondaire} />
        ))}
      </g>
    )
  }

  // Chapeau d'explorateur
  return (
    <g>
      <path d="M50 84 C50 28 150 28 150 84 Z" fill={principale} />
      <ellipse cx="100" cy="88" rx="78" ry="14" fill={principale} />
      <ellipse cx="100" cy="85" rx="78" ry="11" fill={secondaire} opacity="0.5" />
      <rect x="52" y="74" width="96" height="12" fill={secondaire} />
    </g>
  )
}

function Lunettes({ couleurs }) {
  const { principale, secondaire } = couleurs
  return (
    <g>
      <rect x="52" y="104" width="96" height="10" rx="5" fill={principale} />
      <circle cx="80" cy="116" r="17" fill={secondaire} opacity="0.55" stroke={principale} strokeWidth="5" />
      <circle cx="120" cy="116" r="17" fill={secondaire} opacity="0.55" stroke={principale} strokeWidth="5" />
      <path d="M97 114 H103" stroke={principale} strokeWidth="5" />
    </g>
  )
}

function AccessoireMain({ objet }) {
  const { principale, secondaire } = objet.couleurs

  if (objet.forme === 'loupe') {
    return (
      <g>
        {/* Manche tenu dans la main, qui remonte vers la loupe tenue en l'air, loin du visage. */}
        <rect x="148" y="128" width="8" height="40" rx="4" fill={secondaire} transform="rotate(30 152 176)" />
        <circle cx="178" cy="130" r="15" fill={principale} opacity="0.5" stroke="#9AA3AD" strokeWidth="5" />
      </g>
    )
  }

  if (objet.forme === 'baguette') {
    return (
      <g>
        {/* Manche tenu dans la main, qui remonte vers l'étoile tenue en l'air, loin du visage. */}
        <rect x="148" y="110.5" width="7" height="66" rx="3.5" fill="#FFFFFF" transform="rotate(28 151.5 176)" />
        <Etoile cx={182} cy={118} r={15} fill={principale} />
        <Etoile cx={182} cy={118} r={7} fill={secondaire} />
      </g>
    )
  }

  if (objet.forme === 'montre') {
    return (
      <g>
        {/* Portée au poignet, juste au-dessus de la main. */}
        <rect x="140" y="160" width="16" height="12" rx="4" fill={secondaire} transform="rotate(-16 148 166)" />
        <circle cx="148" cy="163" r="10" fill="#FFFFFF" stroke={secondaire} strokeWidth="3" />
        <circle cx="148" cy="163" r="4" fill={principale} />
      </g>
    )
  }

  return null
}

/** Petit renne en plein vol (pattes tendues), tête vers la droite, posé en (ox, 0). */
function RenneVolant({ ox }) {
  return (
    <g>
      <path
        d={`M${ox + 4} 21 L${ox} 27 M${ox + 7} 22 L${ox + 5} 28 M${ox + 14} 22 L${ox + 18} 27 M${ox + 17} 21 L${ox + 22} 25`}
        stroke="#6E4630"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <ellipse cx={ox + 10} cy="18" rx="9.5" ry="5.5" fill="#A8774F" />
      <path d={`M${ox + 15} 17 L${ox + 18} 9 L${ox + 22} 10 L${ox + 19} 18 Z`} fill="#A8774F" />
      <path
        d={`M${ox + 18} 7 L${ox + 15} 0 M${ox + 16.5} 3.5 L${ox + 13} 2 M${ox + 21} 7 L${ox + 24} 0 M${ox + 22.5} 3.5 L${ox + 26} 2`}
        stroke="#8A5A3B"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse cx={ox + 21} cy="10" rx="4.8" ry="4" fill="#A8774F" />
      <circle cx={ox + 25.5} cy="11" r="1.8" fill="#F2655F" />
      <circle cx={ox + 21} cy="9" r="0.9" fill="#3A2E39" />
    </g>
  )
}

/** Traîneau rouge chargé d'un cadeau, tiré par deux rennes, vers la droite (largeur ≈ 100). */
function TraineauVolant({ principale, secondaire }) {
  return (
    <g transform="translate(0 -30)">
      {/* Rênes dorées */}
      <path d="M34 15 Q52 20 66 13 Q82 20 94 13" stroke={secondaire} strokeWidth="1.2" fill="none" />
      <path d="M2 30 H34 Q40 30 39 24" stroke={secondaire} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="8" y="5" width="9" height="9" rx="1.5" fill="#6FA8DC" />
      <path d="M12.5 5 V14" stroke="#FFE49A" strokeWidth="2" />
      <path d="M2 11 Q1 4 7 4 V16 H26 Q35 16 36 22 L34 27 H4 Z" fill={principale} />
      <path d="M5 21 H33" stroke={secondaire} strokeWidth="1.6" strokeLinecap="round" />
      <RenneVolant ox={46} />
      <RenneVolant ox={72} />
    </g>
  )
}

function EffetSpecial({ objet }) {
  const { principale, secondaire } = objet.couleurs

  // Un effet porté tombe/scintille en continu, en boucle : chaque particule a
  // son propre délai pour que la pluie de confettis ou le scintillement
  // n'ait pas l'air de « reset » tout d'un coup au même instant.
  if (objet.forme === 'traineau') {
    // Le traîneau tiré par deux rennes traverse le ciel au-dessus de Goblet, en boucle.
    return (
      <motion.g
        initial={{ x: -110 }}
        animate={{ x: [-110, 210], y: [0, -6, 0, -6, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
      >
        <TraineauVolant principale={principale} secondaire={secondaire} />
      </motion.g>
    )
  }

  if (objet.forme === 'confettis') {
    const points = [
      [20, 50], [180, 40], [160, 90], [36, 100], [100, 20], [60, 30], [140, 110], [10, 80],
    ]
    return (
      <g>
        {points.map(([cx, cy], i) => (
          <motion.rect
            key={i}
            x={cx}
            y={cy}
            width="7"
            height="7"
            rx="1.5"
            fill={i % 2 ? principale : secondaire}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: [0, 1, 1, 0], y: [-20, 0, 20, 40] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeIn', delay: (i * 0.22) % 1.6 }}
            transform={`rotate(${i * 37} ${cx} ${cy})`}
          />
        ))}
      </g>
    )
  }

  if (objet.forme === 'etincelles') {
    const points = [[18, 70], [182, 60], [100, 18], [150, 110], [40, 110]]
    return (
      <g>
        {points.map(([cx, cy], i) => (
          <motion.g
            key={i}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0, 1, 0.7, 0], scale: [0.3, 1.4, 1, 1.6] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
          >
            <Etoile cx={cx} cy={cy} r={i % 2 ? 6 : 10} fill={i % 2 ? secondaire : principale} />
          </motion.g>
        ))}
      </g>
    )
  }

  if (objet.forme === 'ballons') {
    const ballons = [
      [40, 60, principale],
      [100, 30, secondaire],
      [160, 55, principale],
    ]
    return (
      <g>
        {ballons.map(([cx, cy, fill], i) => (
          <motion.g
            key={i}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
          >
            <path d={`M${cx} ${cy + 24} L${cx} ${cy + 60}`} stroke="#A8774F" strokeWidth="2" fill="none" />
            <ellipse cx={cx} cy={cy} rx="16" ry="20" fill={fill} />
          </motion.g>
        ))}
      </g>
    )
  }

  if (objet.forme === 'danse') {
    return (
      <motion.g
        animate={{ opacity: [0.7, 1, 0.7, 1, 0.7], rotate: [0, -8, 8, -8, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '100px 180px' }}
      >
        <Etoile cx={60} cy={44} r={8} fill={principale} />
        <Etoile cx={140} cy={44} r={8} fill={secondaire} />
        <circle cx="30" cy="150" r="6" fill={principale} />
        <circle cx="170" cy="150" r="6" fill={secondaire} />
      </motion.g>
    )
  }

  return null
}

function CalqueDos({ objet, centre = false }) {
  const { principale, secondaire } = objet.couleurs

  if (objet.forme === 'cape') {
    return (
      <g>
        <path d="M68 142 Q100 134 132 142 L156 232 Q100 218 44 232 Z" fill={principale} />
        <path d="M68 142 Q100 134 132 142 L142 176 Q100 166 58 176 Z" fill={secondaire} opacity="0.35" />
        <Etoile cx={100} cy={198} r={16} fill={secondaire} />
      </g>
    )
  }

  if (objet.forme === 'sac') {
    // De face, le sac pointe juste derrière le bras gauche. Vu de dos, il est
    // repris plus grand et centré pour bien se voir.
    return centre ? (
      <g>
        <rect x="70" y="142" width="60" height="68" rx="16" fill={principale} />
        <rect x="78" y="160" width="44" height="12" rx="6" fill={secondaire} />
        <circle cx="100" cy="190" r="12" fill={secondaire} />
        <path d="M100 182 L106 194 L94 194 Z" fill="#C2413B" />
      </g>
    ) : (
      <g>
        <rect x="38" y="150" width="34" height="44" rx="12" fill={principale} />
        <rect x="42" y="162" width="26" height="8" rx="4" fill={secondaire} />
        <circle cx="55" cy="182" r="8" fill={secondaire} />
        <path d="M55 177 L58 183 L52 183 Z" fill="#C2413B" />
      </g>
    )
  }

  return null
}

function Compagnon({ objet }) {
  const { principale, secondaire } = objet.couleurs

  if (objet.forme === 'chat') {
    return (
      <g>
        <ellipse cx="172" cy="232" rx="24" ry="5" fill="#3A2E39" opacity="0.1" />
        <ellipse cx="172" cy="218" rx="20" ry="15" fill={principale} />
        <circle cx="178" cy="200" r="14" fill={principale} />
        <path d="M168 190 L166 180 L174 187 Z" fill={principale} />
        <path d="M184 188 L190 180 L190 190 Z" fill={principale} />
        <circle cx="174" cy="199" r="2.5" fill="#3A2E39" />
        <circle cx="183" cy="199" r="2.5" fill="#3A2E39" />
        <path d="M152 216 Q142 206 148 198" stroke={principale} strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="172" cy="222" rx="10" ry="7" fill={secondaire} />
      </g>
    )
  }

  if (objet.forme === 'renne') {
    return (
      <g transform="translate(-6 0)">
        <ellipse cx="172" cy="233" rx="26" ry="5" fill="#3A2E39" opacity="0.1" />
        {[158, 165, 179, 186].map((x) => (
          <rect key={x} x={x} y="216" width="5" height="17" rx="2.5" fill="#6E4630" />
        ))}
        <circle cx="154" cy="208" r="4" fill={secondaire} />
        <ellipse cx="172" cy="212" rx="20" ry="12" fill={principale} />
        <ellipse cx="172" cy="217" rx="11" ry="5" fill={secondaire} />
        <path d="M182 210 L186 190 L194 192 L192 212 Z" fill={principale} />
        {/* Bois */}
        <path
          d="M186 184 L181 170 M183 176 L176 172 M194 184 L198 170 M196 176 L203 173"
          stroke="#8A5A3B"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx="183" cy="187" rx="5" ry="2.5" fill={principale} transform="rotate(-25 183 187)" />
        <ellipse cx="191" cy="191" rx="10" ry="9" fill={principale} />
        <ellipse cx="198" cy="195" rx="5.5" ry="4.5" fill={secondaire} />
        <circle cx="202" cy="194" r="3.5" fill="#F2655F" />
        <circle cx="190" cy="188" r="2.2" fill="#3A2E39" />
        {/* Petit collier à grelot */}
        <path d="M182 204 Q188 208 193 204" stroke="#2B7A45" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="188" cy="208" r="2.5" fill="#F2B632" />
      </g>
    )
  }

  if (objet.forme === 'oiseau') {
    return (
      <g>
        <ellipse cx="34" cy="206" rx="15" ry="13" fill={principale} />
        <circle cx="26" cy="196" r="9" fill={principale} />
        <circle cx="23" cy="195" r="2.2" fill="#3A2E39" />
        <path d="M17 197 L9 199 L17 202 Z" fill={secondaire} />
        <path d="M34 204 Q46 198 48 210 Q38 212 34 204 Z" fill={secondaire} opacity="0.8" />
      </g>
    )
  }

  if (objet.forme === 'lapin') {
    return (
      <g>
        <ellipse cx="172" cy="232" rx="24" ry="5" fill="#3A2E39" opacity="0.1" />
        <ellipse cx="172" cy="218" rx="19" ry="16" fill={principale} />
        <circle cx="176" cy="201" r="13" fill={principale} />
        <ellipse cx="168" cy="184" rx="4.5" ry="14" fill={principale} />
        <ellipse cx="168" cy="184" rx="2" ry="10" fill={secondaire} />
        <ellipse cx="182" cy="186" rx="4.5" ry="13" fill={principale} transform="rotate(14 182 186)" />
        <ellipse cx="182" cy="186" rx="2" ry="9" fill={secondaire} transform="rotate(14 182 186)" />
        <circle cx="172" cy="200" r="2.3" fill="#3A2E39" />
        <circle cx="181" cy="200" r="2.3" fill="#3A2E39" />
        <ellipse cx="176" cy="206" rx="2.5" ry="1.8" fill={secondaire} />
        <ellipse cx="172" cy="223" rx="8" ry="6" fill={secondaire} />
      </g>
    )
  }

  if (objet.forme === 'dragon') {
    return (
      <g>
        <ellipse cx="172" cy="234" rx="24" ry="5" fill="#3A2E39" opacity="0.1" />
        <ellipse cx="172" cy="218" rx="21" ry="16" fill={principale} />
        <circle cx="180" cy="198" r="14" fill={principale} />
        <path d="M170 186 L172 176 L178 185 Z" fill={secondaire} />
        <path d="M184 185 L190 177 L191 187 Z" fill={secondaire} />
        <circle cx="177" cy="197" r="2.6" fill="#3A2E39" />
        <circle cx="186" cy="197" r="2.6" fill="#3A2E39" />
        <path d="M150 214 Q138 204 144 194" stroke={principale} strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M158 208 Q150 190 166 194 Q162 204 158 208 Z" fill={secondaire} opacity="0.85" />
      </g>
    )
  }

  // Le grand dragon se tient loin à gauche de Goblet (le corps de Goblet
  // occupe environ x 60-140) plutôt qu'à droite comme les autres compagnons,
  // et déborde volontairement du viewBox (overflow visible sur le SVG racine)
  // pour rendre sa taille imposante perceptible. Le fin contour clair le
  // détache du ciel même pour la variante de couleur la plus sombre.
  if (objet.forme === 'grand-dragon') {
    const contour = { stroke: '#FFF8EC', strokeWidth: 2.5, strokeLinejoin: 'round' }
    return (
      <g>
        <ellipse cx="-28" cy="246" rx="52" ry="9" fill="#3A2E39" opacity="0.12" />
        {/* Ailes posées sur le dos, avant le corps pour rester dessous */}
        <path d="M-10 198 Q34 176 30 220 Q0 216 -10 198 Z" fill={secondaire} opacity="0.9" {...contour} />
        <path d="M-46 198 Q-90 176 -86 220 Q-56 216 -46 198 Z" fill={secondaire} opacity="0.9" {...contour} />
        <ellipse cx="-28" cy="214" rx="47" ry="36" fill={principale} {...contour} />
        <circle cx="-8" cy="166" r="31" fill={principale} {...contour} />
        <path d="M-32 138 L-27 114 L-11 136 Z" fill={secondaire} {...contour} />
        <path d="M6 136 L22 113 L24 139 Z" fill={secondaire} {...contour} />
        <circle cx="-17" cy="163" r="7" fill="#FFF8EC" />
        <circle cx="3" cy="163" r="7" fill="#FFF8EC" />
        <circle cx="-16" cy="164" r="3.6" fill="#3A2E39" />
        <circle cx="4" cy="164" r="3.6" fill="#3A2E39" />
        <path
          d="M-75 228 Q-106 202 -90 176"
          stroke={principale}
          strokeWidth="17"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    )
  }

  return null
}
