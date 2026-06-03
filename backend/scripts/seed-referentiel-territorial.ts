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
import { DRENA_OFFICIELLES } from './data/drena-officielles';

if (process.env.NODE_ENV === 'production') {
  console.error('⛔  Refus d\'exécution : NODE_ENV=production.');
  process.exit(1);
}

const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/doniso';

function mongoUriPourLogs(uri: string): string {
  return uri
    .replace(/\/\/([^@/]+)@/, '//***@')
    .replace(/\?.*$/, '?…');
}

const DrenaSchema = new mongoose.Schema({
  code: { type: String, unique: true }, nom: String, villeSiege: String,
  territoireAdministratif: String,
  actif: { type: Boolean, default: true },
}, { timestamps: true, collection: 'drena' });

const IeppSchema = new mongoose.Schema({
  code: { type: String, unique: true }, nom: String,
  drenaId: mongoose.Schema.Types.ObjectId,
  actif: { type: Boolean, default: true },
}, { timestamps: true, collection: 'iepp' });

const Drena = mongoose.model('SeedDrena', DrenaSchema);
const Iepp  = mongoose.model('SeedIepp',  IeppSchema);

/**
 * Les 41 DRENA officielles et leur rattachement géographique.
 *
 * Les IEPP ne sont renseignées que lorsqu'elles existent déjà dans le jeu de
 * démonstration : le seed n'invente pas un référentiel local non vérifié.
 */
const REFERENTIEL: Array<{
  code: string; nom: string; villeSiege: string; territoireAdministratif: string;
  iepps: Array<{ code: string; nom: string }>;
}> = [
  { code: 'DRENA-ABG', nom: 'Abengourou', villeSiege: 'Abengourou', territoireAdministratif: 'Indénié-Djuablin', iepps: [] },
  { code: 'DRENA-ABJ-1', nom: 'Abidjan 1', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', iepps: [
    { code: 'IEPP-ABJ-01-A', nom: 'IEPP Abidjan 1 — Plateau' },
    { code: 'IEPP-ABJ-01-B', nom: 'IEPP Abidjan 1 — Treichville' },
  ] },
  { code: 'DRENA-ABJ-2', nom: 'Abidjan 2', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', iepps: [
    { code: 'IEPP-ABJ-02-A', nom: 'IEPP Abidjan 2 — Yopougon' },
    { code: 'IEPP-ABJ-02-B', nom: 'IEPP Abidjan 2 — Anyama' },
  ] },
  { code: 'DRENA-ABJ-3', nom: 'Abidjan 3', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', iepps: [
    { code: 'IEPP-ABJ-03-A', nom: 'IEPP Abidjan 3 — Cocody' },
  ] },
  { code: 'DRENA-ABJ-4', nom: 'Abidjan 4', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', iepps: [
    { code: 'IEPP-ABJ-04-A', nom: 'IEPP Abidjan 4 — Koumassi' },
  ] },
  { code: 'DRENA-ABS', nom: 'Aboisso', villeSiege: 'Aboisso', territoireAdministratif: 'Sud-Comoé', iepps: [] },
  { code: 'DRENA-ADZ', nom: 'Adzopé', villeSiege: 'Adzopé', territoireAdministratif: 'La Mé', iepps: [] },
  { code: 'DRENA-AGB', nom: 'Agboville', villeSiege: 'Agboville', territoireAdministratif: 'Agnéby-Tiassa', iepps: [] },
  { code: 'DRENA-BDK', nom: 'Bondoukou', villeSiege: 'Bondoukou', territoireAdministratif: 'Gontougo', iepps: [
    { code: 'IEPP-BDK-01', nom: 'IEPP Bondoukou' },
  ] },
  { code: 'DRENA-BNG', nom: 'Bongouanou', villeSiege: 'Bongouanou', territoireAdministratif: 'Moronou', iepps: [] },
  { code: 'DRENA-BFL', nom: 'Bouaflé', villeSiege: 'Bouaflé', territoireAdministratif: 'Marahoué', iepps: [] },
  { code: 'DRENA-BKE-1', nom: 'Bouaké 1', villeSiege: 'Bouaké', territoireAdministratif: 'Gbêkê', iepps: [
    { code: 'IEPP-BKE-01', nom: 'IEPP Bouaké 1' },
  ] },
  { code: 'DRENA-BKE-2', nom: 'Bouaké 2', villeSiege: 'Bouaké', territoireAdministratif: 'Gbêkê', iepps: [
    { code: 'IEPP-BKE-02', nom: 'IEPP Bouaké 2' },
  ] },
  { code: 'DRENA-BNA', nom: 'Bouna', villeSiege: 'Bouna', territoireAdministratif: 'Bounkani', iepps: [] },
  { code: 'DRENA-BND', nom: 'Boundiali', villeSiege: 'Boundiali', territoireAdministratif: 'Bagoué', iepps: [] },
  { code: 'DRENA-DAB', nom: 'Dabou', villeSiege: 'Dabou', territoireAdministratif: 'Grands-Ponts', iepps: [] },
  { code: 'DRENA-DLA', nom: 'Daloa', villeSiege: 'Daloa', territoireAdministratif: 'Haut-Sassandra', iepps: [
    { code: 'IEPP-DLA-01', nom: 'IEPP Daloa' },
  ] },
  { code: 'DRENA-DAN', nom: 'Danané', villeSiege: 'Danané', territoireAdministratif: 'Tonkpi', iepps: [] },
  { code: 'DRENA-DAO', nom: 'Daoukro', villeSiege: 'Daoukro', territoireAdministratif: 'Iffou', iepps: [] },
  { code: 'DRENA-DMK', nom: 'Dimbokro', villeSiege: 'Dimbokro', territoireAdministratif: 'N’Zi', iepps: [] },
  { code: 'DRENA-DIV', nom: 'Divo', villeSiege: 'Divo', territoireAdministratif: 'Lôh-Djiboua', iepps: [] },
  { code: 'DRENA-DUE', nom: 'Duékoué', villeSiege: 'Duékoué', territoireAdministratif: 'Guémon', iepps: [] },
  { code: 'DRENA-FER', nom: 'Ferkessédougou', villeSiege: 'Ferkessédougou', territoireAdministratif: 'Tchologo', iepps: [] },
  { code: 'DRENA-GGN', nom: 'Gagnoa', villeSiege: 'Gagnoa', territoireAdministratif: 'Gôh', iepps: [
    { code: 'IEPP-GGN-01', nom: 'IEPP Gagnoa' },
  ] },
  { code: 'DRENA-GBS', nom: 'Grand-Bassam', villeSiege: 'Grand-Bassam', territoireAdministratif: 'Sud-Comoé', iepps: [] },
  { code: 'DRENA-GUI', nom: 'Guiglo', villeSiege: 'Guiglo', territoireAdministratif: 'Cavally', iepps: [] },
  { code: 'DRENA-ISS', nom: 'Issia', villeSiege: 'Issia', territoireAdministratif: 'Haut-Sassandra', iepps: [] },
  { code: 'DRENA-KAT', nom: 'Katiola', villeSiege: 'Katiola', territoireAdministratif: 'Hambol', iepps: [] },
  { code: 'DRENA-KOR', nom: 'Korhogo', villeSiege: 'Korhogo', territoireAdministratif: 'Poro', iepps: [
    { code: 'IEPP-KOR-01', nom: 'IEPP Korhogo' },
  ] },
  { code: 'DRENA-MAN', nom: 'Man', villeSiege: 'Man', territoireAdministratif: 'Tonkpi', iepps: [
    { code: 'IEPP-MAN-01', nom: 'IEPP Man' },
  ] },
  { code: 'DRENA-MNK', nom: 'Mankono', villeSiege: 'Mankono', territoireAdministratif: 'Béré', iepps: [] },
  { code: 'DRENA-MIN', nom: 'Minignan', villeSiege: 'Minignan', territoireAdministratif: 'Folon', iepps: [] },
  { code: 'DRENA-ODN', nom: 'Odienné', villeSiege: 'Odienné', territoireAdministratif: 'Kabadougou', iepps: [] },
  { code: 'DRENA-SP', nom: 'San-Pédro', villeSiege: 'San-Pédro', territoireAdministratif: 'San-Pédro', iepps: [
    { code: 'IEPP-SP-01', nom: 'IEPP San-Pédro' },
  ] },
  { code: 'DRENA-SAS', nom: 'Sassandra', villeSiege: 'Sassandra', territoireAdministratif: 'Gbôklé', iepps: [] },
  { code: 'DRENA-SEG', nom: 'Séguéla', villeSiege: 'Séguéla', territoireAdministratif: 'Worodougou', iepps: [] },
  { code: 'DRENA-SIN', nom: 'Sinfra', villeSiege: 'Sinfra', territoireAdministratif: 'Marahoué', iepps: [] },
  { code: 'DRENA-SOU', nom: 'Soubré', villeSiege: 'Soubré', territoireAdministratif: 'Nawa', iepps: [] },
  { code: 'DRENA-TIA', nom: 'Tiassalé', villeSiege: 'Tiassalé', territoireAdministratif: 'Agnéby-Tiassa', iepps: [] },
  { code: 'DRENA-TOU', nom: 'Touba', villeSiege: 'Touba', territoireAdministratif: 'Bafing', iepps: [] },
  { code: 'DRENA-YKR', nom: 'Yamoussoukro', villeSiege: 'Yamoussoukro', territoireAdministratif: 'Yamoussoukro', iepps: [
    { code: 'IEPP-YKR-01', nom: 'IEPP Yamoussoukro' },
  ] },
];

function verifierReferentiel(): void {
  if (REFERENTIEL.length !== DRENA_OFFICIELLES.length) {
    throw new Error(`Référentiel territorial incomplet : ${REFERENTIEL.length}/${DRENA_OFFICIELLES.length} DRENA.`);
  }

  for (const officielle of DRENA_OFFICIELLES) {
    const locale = REFERENTIEL.find((drena) => drena.code === officielle.code);
    if (
      !locale
      || locale.nom !== officielle.nom
      || locale.villeSiege !== officielle.villeSiege
      || locale.territoireAdministratif !== officielle.territoireAdministratif
    ) {
      throw new Error(`DRENA incohérente dans le référentiel territorial : ${officielle.code}.`);
    }
  }
}

async function seed(): Promise<void> {
  verifierReferentiel();
  await mongoose.connect(MONGO_URI);
  console.log(`Connecté à ${mongoUriPourLogs(MONGO_URI)}`);

  let nbDrena = 0;
  let nbIepp = 0;

  for (const d of REFERENTIEL) {
    const drena = await Drena.findOneAndUpdate(
      { code: d.code },
      { $set: {
        nom: d.nom,
        villeSiege: d.villeSiege,
        territoireAdministratif: d.territoireAdministratif,
        actif: true,
      } },
      { upsert: true, returnDocument: 'after' },
    );
    nbDrena++;

    for (const i of d.iepps) {
      await Iepp.findOneAndUpdate(
        { code: i.code },
        { $set: { nom: i.nom, drenaId: drena!._id, actif: true } },
        { upsert: true, returnDocument: 'after' },
      );
      nbIepp++;
    }
  }

  // Ancienne entrée de démonstration fusionnant Bouaké 1 et Bouaké 2.
  await Drena.updateOne({ code: 'DRENA-BKE' }, { $set: { actif: false } });

  console.log('\n════════════════════════════════════════════════════════');
  console.log('✅  Référentiel territorial seedé');
  console.log('════════════════════════════════════════════════════════');
  console.log(`   DRENA : ${nbDrena}`);
  console.log(`   IEPP  : ${nbIepp}`);

  await mongoose.disconnect();
}

seed().catch((err) => { console.error('❌  Seed échoué :', err); process.exit(1); });
