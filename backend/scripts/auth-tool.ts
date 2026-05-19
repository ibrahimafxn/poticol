/**
 * Outil CLI de diagnostic et réparation des comptes utilisateurs.
 *
 * Usage :
 *   npm run auth:list
 *      → liste tous les comptes (email, rôles, ecoleId, statut hash)
 *   npm run auth:diag -- <email>
 *      → diagnostique pourquoi un email donné ne peut pas se connecter
 *   npm run auth:reset-password -- <email> <nouveauMotDePasse>
 *      → réinitialise le mot de passe d'un compte
 *   npm run auth:attach-orphans -- [ecoleId]
 *      → rattache les utilisateurs sans ecoleId à une école par défaut
 *        (la 1re école créée si ecoleId non fourni)
 *   npm run auth:list-schools
 *      → liste toutes les écoles (utile pour récupérer un ecoleId)
 *
 * Refuse de tourner en production.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { hash } from 'bcryptjs';

if (process.env.NODE_ENV === 'production') {
  console.error('⛔  Refus d\'exécution en production. Utilisez plutôt l\'admin Mongo officiel.');
  process.exit(1);
}

const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/doniso';

// Schemas allégés pour ne pas dépendre de tout le AppModule
const UserSchema = new mongoose.Schema({}, { collection: 'users', strict: false });
const SchoolSchema = new mongoose.Schema({}, { collection: 'schools', strict: false });
const User   = mongoose.model('AuthToolUser', UserSchema);
const School = mongoose.model('AuthToolSchool', SchoolSchema);

const [, , cmd, ...args] = process.argv;

async function main(): Promise<void> {
  await mongoose.connect(MONGO_URI);

  switch (cmd) {
    case 'list':            await listUsers();    break;
    case 'list-schools':    await listSchools();  break;
    case 'diag':            await diag(args[0]);  break;
    case 'reset-password':  await resetPassword(args[0], args[1]); break;
    case 'attach-orphans':  await attachOrphans(args[0]);          break;
    default:
      console.log('Commandes : list | list-schools | diag <email> | reset-password <email> <pwd> | attach-orphans [ecoleId]');
  }

  await mongoose.disconnect();
}

// ── list ─────────────────────────────────────────────────────────────────────
async function listUsers(): Promise<void> {
  const users = await User.find({}).select({ email: 1, roles: 1, ecoleId: 1, passwordHash: 1, mfaSecret: 1 }).lean();
  console.log(`\n📋  ${users.length} utilisateur(s) en base :\n`);
  console.log('EMAIL'.padEnd(48) + 'RÔLES'.padEnd(36) + 'ECOLE_ID'.padEnd(28) + 'HASH');
  console.log('─'.repeat(130));
  for (const u of users) {
    const user = u as Record<string, unknown>;
    const email   = String(user['email'] ?? '(vide)').padEnd(48);
    const roles   = (Array.isArray(user['roles']) ? user['roles'].join(',') : '—').padEnd(36);
    const ecoleId = String(user['ecoleId'] ?? '(orphelin)').padEnd(28);
    const hasHash = user['passwordHash'] ? '✓' : '✗';
    console.log(`${email}${roles}${ecoleId}${hasHash}`);
  }
}

// ── list-schools ─────────────────────────────────────────────────────────────
async function listSchools(): Promise<void> {
  const schools = await School.find({}).select({ nom: 1, ville: 1, statut: 1, adminEmail: 1 }).lean();
  console.log(`\n🏫  ${schools.length} école(s) en base :\n`);
  console.log('ID'.padEnd(28) + 'NOM'.padEnd(42) + 'VILLE'.padEnd(22) + 'STATUT'.padEnd(14) + 'ADMIN');
  console.log('─'.repeat(140));
  for (const s of schools) {
    const sch = s as Record<string, unknown>;
    const id     = String(sch['_id']).padEnd(28);
    const nom    = String(sch['nom'] ?? '').slice(0, 40).padEnd(42);
    const ville  = String(sch['ville'] ?? '').padEnd(22);
    const statut = String(sch['statut'] ?? '').padEnd(14);
    console.log(`${id}${nom}${ville}${statut}${sch['adminEmail'] ?? ''}`);
  }
}

// ── diag ─────────────────────────────────────────────────────────────────────
async function diag(emailArg: string | undefined): Promise<void> {
  if (!emailArg) { console.error('Usage : diag <email>'); return; }
  const email = emailArg.toLowerCase();
  const user = await User.findOne({ email }).lean() as Record<string, unknown> | null;

  console.log(`\n🔍  Diagnostic pour ${email}\n`);
  if (!user) {
    console.log('   ✗ Aucun utilisateur trouvé avec cet email (en minuscules).');
    // Tentative case-insensitive pour détecter un legacy non-normalisé
    const ci = await User.findOne({ email: { $regex: new RegExp('^' + emailArg + '$', 'i') } }).lean() as Record<string, unknown> | null;
    if (ci) {
      console.log(`   ⚠  Mais trouvé en case-insensitive : "${ci['email']}". Email en base non normalisé.`);
      console.log(`      → Fix : db.users.updateOne({_id:ObjectId("${ci['_id']}")}, {$set:{email:"${String(ci['email']).toLowerCase()}"}});`);
    }
    return;
  }

  console.log(`   ✓ Utilisateur trouvé (id=${user['_id']})`);
  console.log(`     Rôles      : ${Array.isArray(user['roles']) ? user['roles'].join(', ') : '(aucun)'}`);
  console.log(`     ecoleId    : ${user['ecoleId'] ?? '⚠  ORPHELIN (pas d\'ecoleId)'}`);
  console.log(`     mfaSecret  : ${user['mfaSecret'] ? 'configuré' : 'non configuré'}`);
  console.log(`     hash       : ${user['passwordHash'] ? '✓ présent' : '✗ MANQUANT — utilisateur ne peut pas se connecter'}`);

  if (!user['ecoleId']) {
    console.log('\n   💡 Cet utilisateur n\'a pas d\'ecoleId — utilisez `auth:attach-orphans` pour le rattacher.');
  }
  if (!user['passwordHash']) {
    console.log('\n   💡 Pas de hash → utilisez `auth:reset-password <email> <pwd>` pour en définir un.');
  }
}

// ── reset-password ───────────────────────────────────────────────────────────
async function resetPassword(emailArg: string | undefined, pwd: string | undefined): Promise<void> {
  if (!emailArg || !pwd) { console.error('Usage : reset-password <email> <motDePasse>'); return; }
  const email = emailArg.toLowerCase();
  const user = await User.findOne({ email });
  if (!user) { console.error(`✗  Utilisateur ${email} introuvable.`); return; }

  const passwordHash = await hash(pwd, 12);
  await User.updateOne({ _id: user._id }, { $set: { passwordHash } });
  console.log(`✓  Mot de passe réinitialisé pour ${email}.`);
}

// ── attach-orphans ──────────────────────────────────────────────────────────
async function attachOrphans(targetEcoleId: string | undefined): Promise<void> {
  // Si pas d'ecoleId fourni, on prend la 1re école active de la base
  let ecoleId = targetEcoleId;
  if (!ecoleId) {
    const ecole = await School.findOne({}).sort({ createdAt: 1 }).lean() as Record<string, unknown> | null;
    if (!ecole) {
      console.error('✗  Aucune école en base. Créez d\'abord une école (UI ou seed-admin.ts).');
      return;
    }
    ecoleId = String(ecole['_id']);
    console.log(`ℹ️   Aucun ecoleId fourni → utilisation de l'école par défaut : ${ecole['nom']} (${ecoleId})`);
  } else {
    const exists = await School.findById(ecoleId).lean();
    if (!exists) { console.error(`✗  École ${ecoleId} introuvable.`); return; }
  }

  // Trouve les users orphelins (pas d'ecoleId, ou vide, ou null)
  const orphans = await User.find({
    $or: [
      { ecoleId: { $exists: false } },
      { ecoleId: null },
      { ecoleId: '' },
    ],
  }).select({ email: 1, roles: 1 }).lean();

  if (orphans.length === 0) {
    console.log('✓  Aucun utilisateur orphelin trouvé. Tout est bon.');
    return;
  }

  console.log(`\n📦  ${orphans.length} utilisateur(s) orphelin(s) à rattacher à ${ecoleId} :\n`);
  for (const o of orphans) {
    const u = o as Record<string, unknown>;
    console.log(`   • ${u['email']}  [${Array.isArray(u['roles']) ? u['roles'].join(',') : '?'}]`);
  }

  await User.updateMany(
    {
      $or: [
        { ecoleId: { $exists: false } },
        { ecoleId: null },
        { ecoleId: '' },
      ],
    },
    { $set: { ecoleId } },
  );
  console.log(`\n✓  ${orphans.length} utilisateur(s) rattaché(s) à l'école ${ecoleId}.`);
}

main().catch((err) => { console.error(err); process.exit(1); });
