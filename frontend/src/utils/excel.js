// utils/excel.js — aides de mise en page pour les exports Excel

// Nombre de lignes rendues par un texte enveloppé dans une cellule de largeur donnée.
const linesFor = (value, width) => {
  const text = value == null ? '' : String(value);
  const w = Math.max(6, (width || 10) - 2);
  return text.split('\n').reduce((max, line) => Math.max(max, Math.ceil(line.length / w)), 1);
};

// Hauteur estimée (en points) pour une ligne dont le contenu est enveloppé.
export const wrapRowHeight = (values, widths) => {
  const maxLines = values.reduce((max, value, i) => Math.max(max, linesFor(value, widths[i])), 1);
  return Math.max(22, maxLines * 15 + 6);
};
