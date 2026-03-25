"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const CompetenceRefSchema = new mongoose_1.default.Schema({
    ecoleId: { type: mongoose_1.Types.ObjectId, required: true, index: true },
    niveau: { type: String, required: true, enum: ['TPS', 'PS', 'MS', 'GS'] },
    domaine: { type: String, default: null },
    libelle: { type: String, required: true },
    ordre: { type: Number, default: 0 },
}, { timestamps: true, collection: 'referentiel_competences' });
const CompetenceRefModel = mongoose_1.default.model('CompetenceRef', CompetenceRefSchema);
const COMPETENCES = [
    { niveau: 'TPS', domaine: 'Langage', libelle: 'Écouter et comprendre une consigne simple' },
    { niveau: 'TPS', domaine: 'Langage', libelle: 'Répéter des mots nouveaux' },
    { niveau: 'TPS', domaine: 'Langage', libelle: 'Nommer les personnes de son entourage proche' },
    { niveau: 'TPS', domaine: 'Langage', libelle: 'Écouter une courte histoire sans s\'agiter' },
    { niveau: 'TPS', domaine: 'Mathématiques', libelle: 'Distinguer le un et les plusieurs' },
    { niveau: 'TPS', domaine: 'Mathématiques', libelle: 'Reconnaître les formes simples (rond, carré)' },
    { niveau: 'TPS', domaine: 'Mathématiques', libelle: 'Trier des objets selon leur couleur' },
    { niveau: 'TPS', domaine: 'Mathématiques', libelle: 'Comparer des collections (plus / moins)' },
    { niveau: 'TPS', domaine: 'Activités artistiques', libelle: 'Explorer les matières (peinture, argile, sable)' },
    { niveau: 'TPS', domaine: 'Activités artistiques', libelle: 'Imiter des gestes rhythmiques' },
    { niveau: 'TPS', domaine: 'Activités artistiques', libelle: 'Écouter et réagir à de la musique' },
    { niveau: 'TPS', domaine: 'Éducation physique', libelle: 'Courir sans tomber' },
    { niveau: 'TPS', domaine: 'Éducation physique', libelle: 'Sauter à deux pieds' },
    { niveau: 'TPS', domaine: 'Éducation physique', libelle: 'Grimper un obstacle bas' },
    { niveau: 'TPS', domaine: 'Éducation physique', libelle: 'Lancer un objet dans une direction' },
    { niveau: 'TPS', domaine: 'Découverte du monde', libelle: 'Observer son environnement proche' },
    { niveau: 'TPS', domaine: 'Découverte du monde', libelle: 'Distinguer le vivant du non-vivant' },
    { niveau: 'TPS', domaine: 'Découverte du monde', libelle: 'Reconnaître les animaux familiers' },
    { niveau: 'TPS', domaine: 'Comportement / Vie de classe', libelle: 'Accepter de se séparer de sa famille' },
    { niveau: 'TPS', domaine: 'Comportement / Vie de classe', libelle: 'Respecter les règles de vie de la classe' },
    { niveau: 'TPS', domaine: 'Comportement / Vie de classe', libelle: 'Dire bonjour et au revoir' },
    { niveau: 'PS', domaine: 'Langage', libelle: 'Comprendre une consigne simple en contexte' },
    { niveau: 'PS', domaine: 'Langage', libelle: 'S\'exprimer dans un langage compréhensible' },
    { niveau: 'PS', domaine: 'Langage', libelle: 'Mémoriser et répéter une comptine courte' },
    { niveau: 'PS', domaine: 'Langage', libelle: 'Décrire une image simple' },
    { niveau: 'PS', domaine: 'Langage', libelle: 'Écouter et comprendre une histoire lue' },
    { niveau: 'PS', domaine: 'Mathématiques', libelle: 'Compter jusqu\'à 5' },
    { niveau: 'PS', domaine: 'Mathématiques', libelle: 'Reconnaître son prénom écrit' },
    { niveau: 'PS', domaine: 'Mathématiques', libelle: 'Classer des objets par taille' },
    { niveau: 'PS', domaine: 'Mathématiques', libelle: 'Reconnaître les formes géométriques simples' },
    { niveau: 'PS', domaine: 'Mathématiques', libelle: 'Associer une quantité à un nombre (jusqu\'à 3)' },
    { niveau: 'PS', domaine: 'Activités artistiques', libelle: 'Réaliser un dessin reconnaissable' },
    { niveau: 'PS', domaine: 'Activités artistiques', libelle: 'Chanter une comptine avec le groupe' },
    { niveau: 'PS', domaine: 'Activités artistiques', libelle: 'Utiliser différents outils (pinceau, crayon, ciseaux)' },
    { niveau: 'PS', domaine: 'Éducation physique', libelle: 'Se déplacer en équilibre sur un banc' },
    { niveau: 'PS', domaine: 'Éducation physique', libelle: 'Attraper une balle' },
    { niveau: 'PS', domaine: 'Éducation physique', libelle: 'Ramper, rouler, se glisser' },
    { niveau: 'PS', domaine: 'Éducation physique', libelle: 'Respecter un signal de départ et d\'arrêt' },
    { niveau: 'PS', domaine: 'Découverte du monde', libelle: 'Identifier les saisons (été / hiver)' },
    { niveau: 'PS', domaine: 'Découverte du monde', libelle: 'Reconnaître les animaux et leurs cris' },
    { niveau: 'PS', domaine: 'Découverte du monde', libelle: 'Planter une graine et observer sa croissance' },
    { niveau: 'PS', domaine: 'Découverte du monde', libelle: 'Identifier les moments de la journée (matin / midi / soir)' },
    { niveau: 'PS', domaine: 'Comportement / Vie de classe', libelle: 'Respecter son tour de parole' },
    { niveau: 'PS', domaine: 'Comportement / Vie de classe', libelle: 'Attendre son tour dans un jeu' },
    { niveau: 'PS', domaine: 'Comportement / Vie de classe', libelle: 'Ranger ses affaires à leur place' },
    { niveau: 'MS', domaine: 'Langage', libelle: 'Décrire une image avec des phrases complètes' },
    { niveau: 'MS', domaine: 'Langage', libelle: 'Raconter un événement vécu de façon ordonnée' },
    { niveau: 'MS', domaine: 'Langage', libelle: 'Mémoriser et réciter une comptine longue' },
    { niveau: 'MS', domaine: 'Langage', libelle: 'Poser des questions pertinentes' },
    { niveau: 'MS', domaine: 'Langage', libelle: 'Reconnaître les lettres de son prénom' },
    { niveau: 'MS', domaine: 'Langage', libelle: 'Comprendre la notion de phrase et de mot' },
    { niveau: 'MS', domaine: 'Mathématiques', libelle: 'Compter jusqu\'à 10' },
    { niveau: 'MS', domaine: 'Mathématiques', libelle: 'Reconnaître les chiffres de 1 à 5' },
    { niveau: 'MS', domaine: 'Mathématiques', libelle: 'Classer par taille, couleur et forme' },
    { niveau: 'MS', domaine: 'Mathématiques', libelle: 'Résoudre des problèmes simples (ajouter, enlever)' },
    { niveau: 'MS', domaine: 'Mathématiques', libelle: 'Reproduire un rythme ou un motif' },
    { niveau: 'MS', domaine: 'Mathématiques', libelle: 'Se repérer dans l\'espace (devant/derrière, dessus/dessous)' },
    { niveau: 'MS', domaine: 'Activités artistiques', libelle: 'Réaliser une production plastique avec intention' },
    { niveau: 'MS', domaine: 'Activités artistiques', libelle: 'Représenter un personnage ou un animal' },
    { niveau: 'MS', domaine: 'Activités artistiques', libelle: 'Participer à un jeu de mime ou de théâtre' },
    { niveau: 'MS', domaine: 'Activités artistiques', libelle: 'Reconnaître différents instruments de musique' },
    { niveau: 'MS', domaine: 'Éducation physique', libelle: 'Coordonner ses mouvements (courir et attraper)' },
    { niveau: 'MS', domaine: 'Éducation physique', libelle: 'Respecter les règles d\'un jeu collectif' },
    { niveau: 'MS', domaine: 'Éducation physique', libelle: 'Enchaîner des sauts sur des appuis variés' },
    { niveau: 'MS', domaine: 'Éducation physique', libelle: 'Lancer avec précision dans une cible' },
    { niveau: 'MS', domaine: 'Découverte du monde', libelle: 'Observer et décrire un animal ou une plante' },
    { niveau: 'MS', domaine: 'Découverte du monde', libelle: 'Comprendre les changements de saison' },
    { niveau: 'MS', domaine: 'Découverte du monde', libelle: 'Distinguer les états de la matière (solide / liquide)' },
    { niveau: 'MS', domaine: 'Découverte du monde', libelle: 'Utiliser des outils d\'observation (loupe, règle)' },
    { niveau: 'MS', domaine: 'Comportement / Vie de classe', libelle: 'Identifier et nommer ses émotions' },
    { niveau: 'MS', domaine: 'Comportement / Vie de classe', libelle: 'Gérer un conflit avec les mots' },
    { niveau: 'MS', domaine: 'Comportement / Vie de classe', libelle: 'Travailler en groupe et partager le matériel' },
    { niveau: 'MS', domaine: 'Comportement / Vie de classe', libelle: 'Respecter les règles du vivre ensemble' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Produire un récit oral structuré (début, milieu, fin)' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Comprendre un texte lu à voix haute' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Reconnaître toutes les lettres de l\'alphabet' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Distinguer les syllabes d\'un mot' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Identifier des rimes dans des mots' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Écrire son prénom en lettres cursives' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Copier des mots simples en script' },
    { niveau: 'GS', domaine: 'Langage', libelle: 'Associer une lettre à son son (conscience phonémique)' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Compter jusqu\'à 30 et au-delà' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Écrire les chiffres de 0 à 9' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Décomposer un nombre (ex : 7 = 5 + 2)' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Comparer et ordonner des nombres' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Résoudre des problèmes d\'addition et soustraction simples' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Reconnaître et décrire des figures géométriques' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Mesurer avec une unité non standard' },
    { niveau: 'GS', domaine: 'Mathématiques', libelle: 'Comprendre la notion d\'ordre (1er, 2e, 3e…)' },
    { niveau: 'GS', domaine: 'Activités artistiques', libelle: 'Créer une œuvre personnelle avec intention esthétique' },
    { niveau: 'GS', domaine: 'Activités artistiques', libelle: 'Décrire et expliquer ses choix artistiques' },
    { niveau: 'GS', domaine: 'Activités artistiques', libelle: 'Jouer un rôle dans un spectacle de classe' },
    { niveau: 'GS', domaine: 'Activités artistiques', libelle: 'Lire et suivre un graphique rythmique simple' },
    { niveau: 'GS', domaine: 'Éducation physique', libelle: 'Enchaîner des actions motrices (courir, sauter, rouler)' },
    { niveau: 'GS', domaine: 'Éducation physique', libelle: 'Coopérer dans un jeu collectif avec des rôles définis' },
    { niveau: 'GS', domaine: 'Éducation physique', libelle: 'Gérer son effort sur la durée (endurance)' },
    { niveau: 'GS', domaine: 'Éducation physique', libelle: 'Maîtriser la motricité fine (découpage, pliage, traçage)' },
    { niveau: 'GS', domaine: 'Découverte du monde', libelle: 'Comprendre et expliquer un cycle de vie' },
    { niveau: 'GS', domaine: 'Découverte du monde', libelle: 'Utiliser un calendrier et situer des événements' },
    { niveau: 'GS', domaine: 'Découverte du monde', libelle: 'Lire un plan simple (classe, école)' },
    { niveau: 'GS', domaine: 'Découverte du monde', libelle: 'Trier et classer selon des critères scientifiques' },
    { niveau: 'GS', domaine: 'Découverte du monde', libelle: 'Distinguer passé, présent et futur' },
    { niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: 'Argumenter et défendre son point de vue' },
    { niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: 'Assumer une responsabilité dans la classe' },
    { niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: 'Respecter les différences entre individus' },
    { niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: 'Être autonome dans les tâches quotidiennes' },
    { niveau: 'GS', domaine: 'Comportement / Vie de classe', libelle: 'Participer activement à la vie de la classe' },
];
async function main() {
    const ecoleId = process.argv[2];
    if (!ecoleId) {
        console.error('❌  Usage : npx ts-node scripts/seed-referentiel.ts <ecoleId>');
        process.exit(1);
    }
    if (!mongoose_1.default.isValidObjectId(ecoleId)) {
        console.error('❌  ecoleId invalide (doit être un ObjectId MongoDB valide)');
        process.exit(1);
    }
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error('❌  MONGO_URI manquant dans .env');
        process.exit(1);
    }
    console.log('🔌  Connexion à MongoDB…');
    await mongoose_1.default.connect(uri);
    console.log('✅  Connecté');
    const existing = await CompetenceRefModel.countDocuments({ ecoleId: new mongoose_1.Types.ObjectId(ecoleId) });
    if (existing > 0) {
        console.log(`⚠️   ${existing} compétence(s) déjà présente(s) pour cette école.`);
        const answer = process.argv[3];
        if (answer !== '--force') {
            console.log('   Ajoutez --force pour insérer quand même (doublons possibles).');
            await mongoose_1.default.disconnect();
            process.exit(0);
        }
        console.log('   Mode --force : insertion en cours…');
    }
    const ordreCounters = {};
    const docs = COMPETENCES.map((c) => {
        const key = `${c.niveau}__${c.domaine}`;
        ordreCounters[key] = (ordreCounters[key] ?? 0) + 1;
        return {
            ecoleId: new mongoose_1.Types.ObjectId(ecoleId),
            niveau: c.niveau,
            domaine: c.domaine,
            libelle: c.libelle,
            ordre: ordreCounters[key],
        };
    });
    const result = await CompetenceRefModel.insertMany(docs);
    console.log(`\n✅  ${result.length} compétences insérées :`);
    const resume = {};
    for (const d of docs) {
        const k = `${d.niveau} — ${d.domaine}`;
        resume[k] = (resume[k] ?? 0) + 1;
    }
    for (const [k, n] of Object.entries(resume).sort()) {
        console.log(`   ${k.padEnd(48)} ${n} compétence(s)`);
    }
    await mongoose_1.default.disconnect();
    console.log('\n🎉  Terminé !');
}
main().catch((err) => {
    console.error('❌  Erreur :', err.message);
    process.exit(1);
});
//# sourceMappingURL=seed-referentiel.js.map