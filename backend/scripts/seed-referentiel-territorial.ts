/**
 * Seed du référentiel territorial — DRENA et IEPP de Côte d'Ivoire.
 *
 * Usage :
 *   npx ts-node -r tsconfig-paths/register scripts/seed-referentiel-territorial.ts
 *
 * Idempotent : les DRENA/IEPP existants (par code) sont mis à jour,
 * les manquants créés. Aucune suppression. Refuse NODE_ENV=production.
 *
 * Les codes IEPP sont alignés sur ceux du seed de démo (seed-demo-mena)
 * pour que les écoles déjà créées restent rattachées de façon cohérente.
 */
import 'dotenv/config';
import mongoose from 'mongoose';

if (process.env.NODE_ENV === 'production') {
  console.error('⛔  Refus d\'exécution : NODE_ENV=production.');
  process.exit(1);
}

const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/doniso';

const DrenaSchema = new mongoose.Schema({
  code: { type: String, unique: true }, nom: String, villeSiege: String,
  actif: { type: Boolean, default: true },
}, { timestamps: true, collection: 'drena' });

const IeppSchema = new mongoose.Schema({
  code: { type: String, unique: true }, nom: String,
  drenaId: mongoose.Schema.Types.ObjectId,
  actif: { type: Boolean, default: true },
}, { timestamps: true, collection: 'iepp' });

const Drena = mongoose.model('SeedDrena', DrenaSchema);
const Iepp  = mongoose.model('SeedIepp',  IeppSchema);

/** Découpage DRENA → IEPP, aligné sur le seed de démo MENA-CI. */
const REFERENTIEL: Array<{
  code: string; nom: string; villeSiege: string;
  iepps: Array<{ code: string; nom: string }>;
}> = [
  { code: 'DRENA-ABJ-1', nom: 'Abidjan 1', villeSiege: 'Plateau', iepps: [
    { code: 'IEPP-ABJ-01-A', nom: 'IEPP Abidjan 1 — Plateau' },
    { code: 'IEPP-ABJ-01-B', nom: 'IEPP Abidjan 1 — Treichville' },
  ] },
  { code: 'DRENA-ABJ-2', nom: 'Abidjan 2', villeSiege: 'Yopougon', iepps: [
    { code: 'IEPP-ABJ-02-A', nom: 'IEPP Abidjan 2 — Yopougon' },
    { code: 'IEPP-ABJ-02-B', nom: 'IEPP Abidjan 2 — Anyama' },
  ] },
  { code: 'DRENA-ABJ-3', nom: 'Abidjan 3', villeSiege: 'Cocody', iepps: [
    { code: 'IEPP-ABJ-03-A', nom: 'IEPP Abidjan 3 — Cocody' },
  ] },
  { code: 'DRENA-ABJ-4', nom: 'Abidjan 4', villeSiege: 'Koumassi', iepps: [
    { code: 'IEPP-ABJ-04-A', nom: 'IEPP Abidjan 4 — Koumassi' },
  ] },
  { code: 'DRENA-BKE', nom: 'Bouaké', villeSiege: 'Bouaké', iepps: [
    { code: 'IEPP-BKE-01', nom: 'IEPP Bouaké 1' },
    { code: 'IEPP-BKE-02', nom: 'IEPP Bouaké 2' },
  ] },
  { code: 'DRENA-KOR', nom: 'Korhogo', villeSiege: 'Korhogo', iepps: [
    { code: 'IEPP-KOR-01', nom: 'IEPP Korhogo' },
  ] },
  { code: 'DRENA-SP', nom: 'San-Pédro', villeSiege: 'San-Pédro', iepps: [
    { code: 'IEPP-SP-01', nom: 'IEPP San-Pédro' },
  ] },
  { code: 'DRENA-YKR', nom: 'Yamoussoukro', villeSiege: 'Yamoussoukro', iepps: [
    { code: 'IEPP-YKR-01', nom: 'IEPP Yamoussoukro' },
  ] },
  { code: 'DRENA-DLA', nom: 'Daloa', villeSiege: 'Daloa', iepps: [
    { code: 'IEPP-DLA-01', nom: 'IEPP Daloa' },
  ] },
  { code: 'DRENA-GGN', nom: 'Gagnoa', villeSiege: 'Gagnoa', iepps: [
    { code: 'IEPP-GGN-01', nom: 'IEPP Gagnoa' },
  ] },
  { code: 'DRENA-MAN', nom: 'Man', villeSiege: 'Man', iepps: [
    { code: 'IEPP-MAN-01', nom: 'IEPP Man' },
  ] },
  { code: 'DRENA-BDK', nom: 'Bondoukou', villeSiege: 'Bondoukou', iepps: [
    { code: 'IEPP-BDK-01', nom: 'IEPP Bondoukou' },
  ] },
];

async function seed(): Promise<void> {
  await mongoose.connect(MONGO_URI);
  console.log(`Connecté à ${MONGO_URI}`);

  let nbDrena = 0;
  let nbIepp = 0;

  for (const d of REFERENTIEL) {
    const drena = await Drena.findOneAndUpdate(
      { code: d.code },
      { $set: { nom: d.nom, villeSiege: d.villeSiege, actif: true } },
      { upsert: true, new: true },
    );
    nbDrena++;

    for (const i of d.iepps) {
      await Iepp.findOneAndUpdate(
        { code: i.code },
        { $set: { nom: i.nom, drenaId: drena!._id, actif: true } },
        { upsert: true, new: true },
      );
      nbIepp++;
    }
  }

  console.log('\n════════════════════════════════════════════════════════');
  console.log('✅  Référentiel territorial seedé');
  console.log('════════════════════════════════════════════════════════');
  console.log(`   DRENA : ${nbDrena}`);
  console.log(`   IEPP  : ${nbIepp}`);

  await mongoose.disconnect();
}

seed().catch((err) => { console.error('❌  Seed échoué :', err); process.exit(1); });
