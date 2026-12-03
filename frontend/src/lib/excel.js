/**
 * Génération de classeurs Excel aux couleurs de la SONABEL.
 * La bibliothèque ExcelJS est chargée à la demande pour alléger l'application.
 */

/**
 * @param {object} options
 * @param {string} options.titre        Titre affiché en tête de feuille
 * @param {string} options.nomFichier   Nom du fichier sans extension
 * @param {{entete: string, largeur?: number, valeur: (ligne) => any}[]} options.colonnes
 * @param {object[]} options.lignes
 * @param {string} [options.sousTitre]  Filtres appliqués, périmètre...
 */
export async function exporterExcel({ titre, nomFichier, colonnes, lignes, sousTitre }) {
  const [{ default: ExcelJS }, { saveAs }] = await Promise.all([import('exceljs'), import('file-saver')]);

  const classeur = new ExcelJS.Workbook();
  classeur.creator = 'SONABEL - Gestion du parc matériel';
  classeur.created = new Date();

  const feuille = classeur.addWorksheet(titre.slice(0, 31), {
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 },
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  const derniereColonne = colonnes.length;

  // En-tête du document
  feuille.mergeCells(1, 1, 1, derniereColonne);
  feuille.getCell(1, 1).value = `SONABEL - ${titre}`;
  feuille.getCell(1, 1).font = { bold: true, size: 14, color: { argb: 'FF0F3F1D' } };

  feuille.mergeCells(2, 1, 2, derniereColonne);
  feuille.getCell(2, 1).value = [
    `Édité le ${new Date().toLocaleString('fr-FR')}`,
    `${lignes.length} ligne(s)`,
    sousTitre,
  ]
    .filter(Boolean)
    .join('  |  ');
  feuille.getCell(2, 1).font = { size: 9, color: { argb: 'FF555555' } };

  // Ligne des titres de colonnes
  const ligneEntete = feuille.getRow(4);
  colonnes.forEach((colonne, index) => {
    const cellule = ligneEntete.getCell(index + 1);
    cellule.value = colonne.entete;
    cellule.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cellule.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF17632A' } };
    cellule.alignment = { vertical: 'middle', wrapText: true };
    feuille.getColumn(index + 1).width = colonne.largeur || 18;
  });
  ligneEntete.height = 22;

  // Données
  lignes.forEach((ligne, rang) => {
    const row = feuille.getRow(5 + rang);
    colonnes.forEach((colonne, index) => {
      const valeur = colonne.valeur(ligne);
      row.getCell(index + 1).value = valeur === undefined || valeur === null ? '' : valeur;
      row.getCell(index + 1).alignment = { vertical: 'top', wrapText: true };
    });
    if (rang % 2 === 1) {
      row.eachCell((cellule) => {
        cellule.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3F7F4' } };
      });
    }
  });

  feuille.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4, column: derniereColonne } };

  const tampon = await classeur.xlsx.writeBuffer();
  saveAs(
    new Blob([tampon], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    `${nomFichier}.xlsx`
  );
}
