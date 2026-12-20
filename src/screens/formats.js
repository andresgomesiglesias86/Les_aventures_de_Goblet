/** « 2026-04-20 » → « 20.04.2026 ». */
export function formaterDate(iso) {
  const [a, m, j] = iso.split('-')
  return `${j}.${m}.${a}`
}

/** Date + heure lisibles à partir d'un horodatage ISO complet (ex. date d'archivage). */
export function formaterDateHeure(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  const jj = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${jj}.${mm}.${date.getFullYear()} à ${hh}:${min}`
}
