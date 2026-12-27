import type { Lang } from './index'

/** Sample figures are written once, the English way ("18,204", "+12.4%", "1.4 M/s"). In Spanish the two separators
 *  trade places. Only for figures: a version ("v4.2") or a file name keeps its points. */
export const figureText = (text: string, lang: Lang) =>
  lang === 'es' ? text.replace(/\d[\d.,]*\d/g, (n) => n.replace(/[.,]/g, (c) => (c === ',' ? '.' : ','))) : text
