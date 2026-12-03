/**
 * Création (ou réinitialisation) d'un compte administrateur.
 *
 * Usage :
 *   npm run admin:create -- --username admin --email dsi@sonabel.bf --nom "DSI"
 *   npm run admin:create -- --username admin --email dsi@sonabel.bf --password "MotDePasseSolide"
 *
 * Sans --password, un mot de passe aléatoire est généré et affiché une
 * seule fois : il doit être changé à la première connexion.
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../src/models');

/** Lit les arguments de la forme --cle valeur. */
function lireArguments() {
  const args = {};
  const liste = process.argv.slice(2);
  for (let i = 0; i < liste.length; i += 1) {
    if (liste[i].startsWith('--')) {
      args[liste[i].slice(2)] = liste[i + 1];
      i += 1;
    }
  }
  return args;
}

async function main() {
  const args = lireArguments();
  const username = args.username || 'admin';
  const email = args.email;
  const genere = !args.password;
  const password = args.password || crypto.randomBytes(9).toString('base64url');

  if (!email) {
    console.error('Paramètre --email obligatoire.');
    process.exitCode = 1;
    return;
  }
  if (password.length < 8) {
    console.error('Le mot de passe doit contenir au moins 8 caractères.');
    process.exitCode = 1;
    return;
  }

  try {
    await sequelize.authenticate();
    const hash = await bcrypt.hash(password, 12);
    const existant = await User.findOne({ where: { username } });

    if (existant) {
      await existant.update({ password: hash, role: 'admin', actif: true, email });
      console.log(`Compte « ${username} » mis à jour avec le rôle administrateur.`);
    } else {
      await User.create({
        username,
        password: hash,
        email,
        nom: args.nom || 'Administrateur',
        prenom: args.prenom || null,
        role: 'admin',
        actif: true,
      });
      console.log(`Compte administrateur « ${username} » créé.`);
    }

    if (genere) {
      console.log(`Mot de passe provisoire : ${password}`);
      console.log('Changez-le dès la première connexion (menu Mon compte).');
    }
  } catch (error) {
    console.error('Échec :', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

main();
