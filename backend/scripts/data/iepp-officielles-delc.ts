import { DRENA_OFFICIELLES } from './drena-officielles';

export interface IeppOfficielleDelc {
  /** Code interne Doniso genere depuis la DRENA et le libelle DELC. */
  code: string;
  /** Libelle IEPP tel que publie par la DELC. */
  nom: string;
  drenaCode: string;
  drenaNomSource: string;
  email: string;
  source: 'DELC';
  sourceUrl: string;
  sourcePage: number;
  sourceRow: number;
  niveauValidation: 'officiel_public';
  sourceDuplicateIndex: number | null;
}

interface IeppDelcRow {
  sourcePage: number;
  sourceRow: number;
  drenaSource: string;
  nom: string;
  email: string;
}

export const IEPP_DELC_SOURCE = {
  organisme: 'Direction des Ecoles, Lycees et Colleges (DELC)',
  url: 'https://men-delc.org/views/repertoire-des-inspections/',
  derniereMiseAJour: 'Avril 2021',
  totalAnnonce: 297,
  lignesPublieesExtraites: 296,
  doublonsDetectes: 1,
  noteControle: 'La page DELC annonce 297 lignes ; les 6 pages publient 296 lignes HTML, dont un doublon exact IEPP DUEKOUE.',
} as const;

const IEPP_DELC_ROWS = [
  {
    "sourcePage": 1,
    "sourceRow": 1,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP ABENGOUROU CENTRE",
    "email": "adoukorosaire@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 2,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP ABENGOUROU INDENIE",
    "email": "jeanodkofi@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 3,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP AGNIBILEKROU",
    "email": "iepagnibilekrou@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 4,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP AMELEKIA",
    "email": "ndaymaxime@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 5,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP BETTIE",
    "email": "adamafofana@ymail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 6,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP NIABLE",
    "email": "assoumanyssan@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 7,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP TANGUELAN",
    "email": "rachelleandjou@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 8,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP YAKASSE FEYASSE",
    "email": "ieppyakassefeyassel@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 9,
    "drenaSource": "DRENA ABENGOUROU",
    "nom": "IEPP ZARANOU",
    "email": "assanetraore522@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 10,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP ADJAME 220 LOGEMENTS",
    "email": "iepyop2@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 11,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP ADJAME MUNICAPLITE",
    "email": "ouattaralacine20@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 12,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP BINGERVILLE",
    "email": "dariuskoffika@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 13,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP COCODY AKOUEDO",
    "email": "iepcocakouedo@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 14,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP COCODY ATTOBAN",
    "email": "iepcocodyattoban@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 15,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP COCODY BLOCHAUSSE",
    "email": "sidibeyacoub@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 16,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP COCODY-DEUX PLATEAUX",
    "email": "iepcocodydeuxplateaux@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 17,
    "drenaSource": "DRENA ABIDJAN 1",
    "nom": "IEPP PLATEAU",
    "email": "dagnogomatenin@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 18,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP BIETRY",
    "email": "leadutozeit@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 19,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP KOUMASSI PRODOMO",
    "email": "ieppkoumprodo@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 20,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP KOUMASSI REMBLAIS",
    "email": "ahouakone2@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 21,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP KOUMASSI SICOGI",
    "email": "veronoquehalla@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 22,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP MARCORY",
    "email": "matacoul@hotmail.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 23,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP PORT-BOUET",
    "email": "gbilucien@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 24,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP TREICHVILLE",
    "email": "topkajustine@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 25,
    "drenaSource": "DRENA ABIDJAN 2",
    "nom": "IEPP VRIDI",
    "email": "solange_knguessan@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 26,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP ATTECOUBE",
    "email": "iepattecoube49@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 27,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP SONGON",
    "email": "kouakouedou@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 28,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON ANANERAIE",
    "email": "myl2762@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 29,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON ANDOKOI",
    "email": "angbokouassi@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 30,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON CENTRE",
    "email": "iepyopcentre@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 31,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON GESCO",
    "email": "ieppyopgesco@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 32,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON KOUTE",
    "email": "yopougonkouteiep@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 33,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON MAROC",
    "email": "iepyopmaroc@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 34,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON NIANGON",
    "email": "iepyopougonniangn@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 35,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON SELMER",
    "email": "lavritchiepierre2035@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 36,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON SIDECI",
    "email": "iepyopsideci22@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 37,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON SIPOREX",
    "email": "ieptoure@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 38,
    "drenaSource": "DRENA ABIDJAN 3",
    "nom": "IEPP YOPOUGON TOIT ROUGE",
    "email": "ouragaeugenie@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 39,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ABOBO AGBEKOI",
    "email": "iepabobo1@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 40,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ABOBO AGNISSANKOI",
    "email": "banjeannot@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 41,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ABOBO AVOCATIER",
    "email": "iepabobo3@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 42,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ABOBO BANCO",
    "email": "tidankaba@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 43,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ABOBO HOUANTOUE",
    "email": "penanyabacoulibaly@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 44,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ABOBO PLATEAU DOKOUI",
    "email": "iepabobo3@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 45,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ANONKOUA KOUTE",
    "email": "azizabdoul2011@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 46,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ANYAMA 1",
    "email": "kablanparyce@yahoo.fr"
  },
  {
    "sourcePage": 1,
    "sourceRow": 47,
    "drenaSource": "DRENA ABIDJAN 4",
    "nom": "IEPP ANYAMA 2",
    "email": "mayeye63@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 48,
    "drenaSource": "DRENA ABOISSO",
    "nom": "IEPP ABOISSO",
    "email": "drenaboisso2018@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 49,
    "drenaSource": "DRENA ABOISSO",
    "nom": "IEPP ADIAKE",
    "email": "dren_adiake@gmail.com"
  },
  {
    "sourcePage": 1,
    "sourceRow": 50,
    "drenaSource": "DRENA ABOISSO",
    "nom": "IEPP AYAME",
    "email": "iep.ayame@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 1,
    "drenaSource": "DRENA ABOISSO",
    "nom": "IEPP MAFERE",
    "email": "bertcoul@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 2,
    "drenaSource": "DRENA ABOISSO",
    "nom": "IEPP TIAPOUM",
    "email": "ieptiapoum@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 3,
    "drenaSource": "DRENA ADZOPE",
    "nom": "IEPP ABOISSO-COMOE",
    "email": "mariamesoro98@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 4,
    "drenaSource": "DRENA ADZOPE",
    "nom": "IEPP ADZOPE 1",
    "email": "iepadzope1@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 5,
    "drenaSource": "DRENA ADZOPE",
    "nom": "IEPP ADZOPE 2",
    "email": "ouattarama2014@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 6,
    "drenaSource": "DRENA ADZOPE",
    "nom": "IEPP AGOU",
    "email": "emmaflorapierre-georges@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 7,
    "drenaSource": "DRENA ADZOPE",
    "nom": "IEPP AKOUPE",
    "email": "ascobaba1@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 8,
    "drenaSource": "DRENA ADZOPE",
    "nom": "IEPP ALEPE",
    "email": "mbfets@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 9,
    "drenaSource": "DRENA ADZOPE",
    "nom": "IEPP YAKASSE-ATTOBROU",
    "email": "ouas.kouadio@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 10,
    "drenaSource": "DRENA AGBOVILLE",
    "nom": "IEPP AGBOVILLE 1",
    "email": "bolibitiejulien1966@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 11,
    "drenaSource": "DRENA AGBOVILLE",
    "nom": "IEPP AGBOVILLE 2",
    "email": "iepagbodeux@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 12,
    "drenaSource": "DRENA AGBOVILLE",
    "nom": "IEPP AGBOVILLE 3",
    "email": "iepagboville@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 13,
    "drenaSource": "DRENA AGBOVILLE",
    "nom": "IEPP AZAGUIE",
    "email": "camarasita71@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 14,
    "drenaSource": "DRENA AGBOVILLE",
    "nom": "IEPP GRAND MORIE",
    "email": "plegue.brahima@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 15,
    "drenaSource": "DRENA AGBOVILLE",
    "nom": "IEPP RUBINO",
    "email": "djahakiss@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 16,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP ASSUEFRY",
    "email": "doumsiaka4@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 17,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP BONDOUKOU 1",
    "email": "iepbkou1@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 18,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP BONDOUKOU 2",
    "email": "salifoucissoko@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 19,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP KOUASSI-DATEKRO",
    "email": "iepkdatekro@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 20,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP KOUN-FAO",
    "email": "ehouraouattara@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 21,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP LAOUDIBA",
    "email": "ieplaoudiba@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 22,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP SANDEGUE",
    "email": "koffiappia1968@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 23,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP SOROBANGO",
    "email": "gueassiognon@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 24,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP TABAGNE",
    "email": "ekorahelene@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 25,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP TANDA",
    "email": "iepanda@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 26,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP TANKESSE",
    "email": "iep.tankess@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 27,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP TAOUDI",
    "email": "aliou011012@hotmail.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 28,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP TIEDIO",
    "email": "nguessndri07@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 29,
    "drenaSource": "DRENA BONDOUKOU",
    "nom": "IEPP TRANSUA",
    "email": "iep2008@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 30,
    "drenaSource": "DRENA BONGOUANOU",
    "nom": "IEPP ANDE",
    "email": "kouaobrou1958@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 31,
    "drenaSource": "DRENA BONGOUANOU",
    "nom": "IEPP ARRAH",
    "email": "ieparrah@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 32,
    "drenaSource": "DRENA BONGOUANOU",
    "nom": "IEPP BONGOUANOU",
    "email": "kouacoutably@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 33,
    "drenaSource": "DRENA BONGOUANOU",
    "nom": "IEPP M'BATTO",
    "email": "aboudos@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 34,
    "drenaSource": "DRENA BONGOUANOU",
    "nom": "IEPP TIEMELEKRO",
    "email": "bragariahou@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 35,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP BONON",
    "email": "b.dosso@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 36,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP BOUAFLE 3",
    "email": "claudinedubard@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 37,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP BOUAFLE NORD",
    "email": "iepbfle1@aviso.ci"
  },
  {
    "sourcePage": 2,
    "sourceRow": 38,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP BOUAFLE SUD",
    "email": "yronaho@ymail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 39,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP GOHITAFLA",
    "email": "julienyao107@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 40,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP KANZRA",
    "email": "kanatedogokimba@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 41,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP ZAGUIETA",
    "email": "bakayoko1964@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 42,
    "drenaSource": "DRENA BOUAFLE",
    "nom": "IEPP ZUENOULA",
    "email": "bekeakati@yahoo.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 43,
    "drenaSource": "DRENA BOUAKE 1",
    "nom": "IEPP BOUAKE AIRE FRANCE",
    "email": "padremarceline@live.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 44,
    "drenaSource": "DRENA BOUAKE 1",
    "nom": "IEPP BOUAKE BELLEVILLE",
    "email": "benoitboehi@gmaikl.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 45,
    "drenaSource": "DRENA BOUAKE 1",
    "nom": "IEPP BROBO",
    "email": "hewianahien@outlook.fr"
  },
  {
    "sourcePage": 2,
    "sourceRow": 46,
    "drenaSource": "DRENA BOUAKE 1",
    "nom": "IEPP DJEBONOUA",
    "email": "yacoubasylla29@yahoo.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 47,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP AYAOU SRAN",
    "email": "dembeleamy75@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 48,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BEOUMI 1",
    "email": "nguesskonan58@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 49,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BEOUMI 2",
    "email": "iepbeoumi.@gmail.com"
  },
  {
    "sourcePage": 2,
    "sourceRow": 50,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BODOKRO",
    "email": "pomoinrogers@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 1,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BOTRO",
    "email": "diabagarelass@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 2,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BOUAKE GONFREVILLE",
    "email": "adikogilberte@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 3,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BOUAKE KOKO",
    "email": "nadoum@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 4,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BOUAKE N'GATTAKRO",
    "email": "karamokonklo@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 5,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP BOUAKE SOKOURA",
    "email": "iepassala@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 6,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP DIABO",
    "email": "dokologoapo@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 7,
    "drenaSource": "DRENA BOUAKE 2",
    "nom": "IEPP SAKASSOU",
    "email": "abou.koffi@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 8,
    "drenaSource": "DRENA BOUNA",
    "nom": "IEPP BOUNA",
    "email": "bkorofi_badi@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 9,
    "drenaSource": "DRENA BOUNA",
    "nom": "IEPP DOROPO",
    "email": "kouadiohermann@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 10,
    "drenaSource": "DRENA BOUNA",
    "nom": "IEPP NASSIAN",
    "email": "iepnassian@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 11,
    "drenaSource": "DRENA BOUNA",
    "nom": "IEPP TEHINI",
    "email": "kanon@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 12,
    "drenaSource": "DRENA BOUNDIALI",
    "nom": "IEPP BOUNDIALI",
    "email": "iepkolia@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 13,
    "drenaSource": "DRENA BOUNDIALI",
    "nom": "IEPP GBON",
    "email": "bakaryouattara31@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 14,
    "drenaSource": "DRENA BOUNDIALI",
    "nom": "IEPP KASSERE",
    "email": "wawaklashangele@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 15,
    "drenaSource": "DRENA BOUNDIALI",
    "nom": "IEPP KOLIA",
    "email": "dembelelagazani@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 16,
    "drenaSource": "DRENA BOUNDIALI",
    "nom": "IEPP KOUTO",
    "email": "yeomamadou99@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 17,
    "drenaSource": "DRENA BOUNDIALI",
    "nom": "IEPP TENGRELA",
    "email": "assamoa.michel@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 18,
    "drenaSource": "DRENA DABOU",
    "nom": "IEPP DABOU 1",
    "email": "fouscoz@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 19,
    "drenaSource": "DRENA DABOU",
    "nom": "IEPP DABOU 2",
    "email": "mdiomande2@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 20,
    "drenaSource": "DRENA DABOU",
    "nom": "IEPP EBONOU",
    "email": "delatoureflech@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 21,
    "drenaSource": "DRENA DABOU",
    "nom": "IEPP GRAND-LAHOU",
    "email": "kdjosonne@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 22,
    "drenaSource": "DRENA DABOU",
    "nom": "IEPP JACQUEVILLE",
    "email": "iepjacqueville@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 23,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP BEDIALA",
    "email": "teninouat@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 24,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP DALOA ABATTOIR",
    "email": "minataouattara59@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 25,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP DALOA DIOULABOUGOU",
    "email": "ouattassiata01@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 26,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP DALOA GUEULYVILLE",
    "email": "iepdaloa1@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 27,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP DALOA KENNEDY",
    "email": "coulbarakiss@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 28,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP DALOA LABIA",
    "email": "fofanakoro2014@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 29,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP DALOA TAZIBOUO",
    "email": "abiahi@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 30,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP DANIA",
    "email": "iepdjanai@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 31,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP GADOUAN",
    "email": "iepgadouan@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 32,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP GBOGUHE",
    "email": "yaccoul25@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 33,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP GONATE",
    "email": "ieppgonate@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 34,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP SEITIFLA",
    "email": "iepsietifla@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 35,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP VAVOUA 1",
    "email": "ndricastel@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 36,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP VAVOUA 2",
    "email": "amisolo77@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 37,
    "drenaSource": "DRENA DALOA",
    "nom": "IEPP ZOUKOUGBEU",
    "email": "oumarsil1971@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 38,
    "drenaSource": "DRENA DANANE",
    "nom": "IEPP BIN-HOUYE",
    "email": "frindekokora@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 39,
    "drenaSource": "DRENA DANANE",
    "nom": "IEPP DANANE",
    "email": "iepdanane@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 40,
    "drenaSource": "DRENA DANANE",
    "nom": "IEPP KOUAN-HOULE",
    "email": "diallonouhounpele@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 41,
    "drenaSource": "DRENA DANANE",
    "nom": "IEPP MAHAPLEU",
    "email": "tuokpatarga@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 42,
    "drenaSource": "DRENA DANANE",
    "nom": "IEPP TEAPLEU",
    "email": "othomasalomon@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 43,
    "drenaSource": "DRENA DANANE",
    "nom": "IEPP ZOUAN-HOUANIEN",
    "email": "diazakus@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 44,
    "drenaSource": "DRENA DAOUKRO",
    "nom": "IEPP BONGUERA",
    "email": "iepfresco@yahoo.fr"
  },
  {
    "sourcePage": 3,
    "sourceRow": 45,
    "drenaSource": "DRENA DAOUKRO",
    "nom": "IEPP DAOUKRO",
    "email": "kouassimorou@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 46,
    "drenaSource": "DRENA DAOUKRO",
    "nom": "IEPP ETTROKRO",
    "email": "aboubakarysiriki@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 47,
    "drenaSource": "DRENA DAOUKRO",
    "nom": "IEPP M'BAHIAKRO",
    "email": "ksoum67@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 48,
    "drenaSource": "DRENA DAOUKRO",
    "nom": "IEPP OUELLE",
    "email": "vaniemichel12@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 49,
    "drenaSource": "DRENA DAOUKRO",
    "nom": "IEPP PRIKRO",
    "email": "akpouen@gmail.com"
  },
  {
    "sourcePage": 3,
    "sourceRow": 50,
    "drenaSource": "DRENA DIMBOKRO",
    "nom": "IEPP BENGASSOU",
    "email": "othm0217@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 1,
    "drenaSource": "DRENA DIMBOKRO",
    "nom": "IEPP BOCANDA",
    "email": "ambroisedigoloe@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 2,
    "drenaSource": "DRENA DIMBOKRO",
    "nom": "IEPP DIMBOKRO",
    "email": "ykoffi3@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 3,
    "drenaSource": "DRENA DIMBOKRO",
    "nom": "IEPP KOUASSI-KOUASSIKRO",
    "email": "ieppkkouassikro@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 4,
    "drenaSource": "DRENA DIMBOKRO",
    "nom": "IEPP N'ZEKREZESSOU",
    "email": "doyerisekongo@yhoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 5,
    "drenaSource": "DRENA DIMBOKRO",
    "nom": "IEPP NOFOU",
    "email": "yepiefaustin@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 6,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP DIVO 3",
    "email": "thionro@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 7,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP DIVO MUNICIPALE",
    "email": "coulibalyfati@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 8,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP DIVO PLATEAU",
    "email": "ornelagao@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 9,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP GUITRY",
    "email": "sdiakaridja@ymail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 10,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP HIRE",
    "email": "lossenidosso74@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 11,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP LAKOTA 2",
    "email": "madameguehi2014@dmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 12,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP LAKOTA COMMERCE",
    "email": "sidikouel@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 13,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP NIAMBEZARIA",
    "email": "guefso@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 14,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP OGODOU",
    "email": "pegnontuo@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 15,
    "drenaSource": "DRENA DIVO",
    "nom": "IEPP ZIKISSO",
    "email": "cicissouf02@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 16,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP BANGOLO 1",
    "email": "iepbangolo@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 17,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP BANGOLO 2",
    "email": "inspectionbangolo2@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 18,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP DUEKOUE",
    "email": "iepduekoue@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 19,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP DUEKOUE",
    "email": "iepduekoue@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 20,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP FACOBLY",
    "email": "iepfac2012@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 21,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP GBAPLEU",
    "email": "bassaria22@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 22,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP GUEHIEBLY",
    "email": "kouamedenis.konan@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 23,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP GUEZON",
    "email": "siluebrahima12@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 24,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP KAEIN",
    "email": "kouadiopsteph1@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 25,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP KOUIBLY",
    "email": "iepkouibly@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 26,
    "drenaSource": "DRENA DUEKOUE",
    "nom": "IEPP SEMIEN",
    "email": "k.konanjules@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 27,
    "drenaSource": "DRENA FERKESSEDOUGOU",
    "nom": "IEPP DIAWALA",
    "email": "iepdiawala@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 28,
    "drenaSource": "DRENA FERKESSEDOUGOU",
    "nom": "IEPP FERKESSEDOUGOU",
    "email": "iepferke@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 29,
    "drenaSource": "DRENA FERKESSEDOUGOU",
    "nom": "IEPP FERKESSEDOUGOU SUD",
    "email": "karamokoabdoul1975@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 30,
    "drenaSource": "DRENA FERKESSEDOUGOU",
    "nom": "IEPP KONG",
    "email": "iepkong2017@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 31,
    "drenaSource": "DRENA FERKESSEDOUGOU",
    "nom": "IEPP KOUMBALA",
    "email": "iepkoumbala@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 32,
    "drenaSource": "DRENA FERKESSEDOUGOU",
    "nom": "IEPP OUANGOLODOUGOU",
    "email": "iepouang@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 33,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP BAYOTA",
    "email": "iepboyota@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 34,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP DIEGONEFLA",
    "email": "bambaigen@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 35,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP DIGNAGO",
    "email": "hdjeka20@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 36,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP GAGNOA DIOULABOUGOU",
    "email": "cyessonqui@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 37,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP GAGNOA LONACI",
    "email": "iepawoti@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 38,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP GALEBOUO",
    "email": "syllafodecaba@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 39,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP GNAGBODOUGNOA",
    "email": "karidjamaiga1@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 40,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP GUEPAHIO",
    "email": "agridi68@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 41,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP GUIBEROUA",
    "email": "fofanakassoumou@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 42,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP OUME",
    "email": "gynakra@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 43,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP OURAGAHIO",
    "email": "manutigue@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 44,
    "drenaSource": "DRENA GAGNOA",
    "nom": "IEPP SERIHIO",
    "email": "meitebangaly@yhoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 45,
    "drenaSource": "DRENA GRAND-BASSAM",
    "nom": "IEPP BONOUA",
    "email": "iepbonoua@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 46,
    "drenaSource": "DRENA GRAND-BASSAM",
    "nom": "IEPP GRAND-BASSAM",
    "email": "iepbassam@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 47,
    "drenaSource": "DRENA GUIGLO",
    "nom": "IEPP BLOLEQUIN",
    "email": "iepblolequin@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 48,
    "drenaSource": "DRENA GUIGLO",
    "nom": "IEPP GUIGLO",
    "email": "paulains@yahoo.fr"
  },
  {
    "sourcePage": 4,
    "sourceRow": 49,
    "drenaSource": "DRENA GUIGLO",
    "nom": "IEPP GUIGLO 2",
    "email": "amidoubamba64@gmail.com"
  },
  {
    "sourcePage": 4,
    "sourceRow": 50,
    "drenaSource": "DRENA GUIGLO",
    "nom": "IEPP TAI",
    "email": "kouamejo15@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 1,
    "drenaSource": "DRENA GUIGLO",
    "nom": "IEPP TOULEPLEU",
    "email": "pascal76kouame@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 2,
    "drenaSource": "DRENA ISSIA",
    "nom": "IEPP IBOGUHE",
    "email": "ouedhamede@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 3,
    "drenaSource": "DRENA ISSIA",
    "nom": "IEPP ISSIA 1",
    "email": "henochpohe@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 4,
    "drenaSource": "DRENA ISSIA",
    "nom": "IEPP ISSIA 2",
    "email": "tiedoz@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 5,
    "drenaSource": "DRENA ISSIA",
    "nom": "IEPP NAHIO",
    "email": "soumnognale@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 6,
    "drenaSource": "DRENA ISSIA",
    "nom": "IEPP SAIOUA",
    "email": "moisekoffi64@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 7,
    "drenaSource": "DRENA KATIOLA",
    "nom": "IEPP BONIEREDOUGOU",
    "email": "aikonoel@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 8,
    "drenaSource": "DRENA KATIOLA",
    "nom": "IEPP DABAKALA",
    "email": "ayoumarcelle@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 9,
    "drenaSource": "DRENA KATIOLA",
    "nom": "IEPP FRONAN",
    "email": "severainnguessan@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 10,
    "drenaSource": "DRENA KATIOLA",
    "nom": "IEPP KATIOLA",
    "email": "siluekoronan7@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 11,
    "drenaSource": "DRENA KATIOLA",
    "nom": "IEPP NIAKARAMADOUGOU",
    "email": "claudakpess@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 12,
    "drenaSource": "DRENA KATIOLA",
    "nom": "IEPP SATAMA SOKOURA",
    "email": "mariesther888@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 13,
    "drenaSource": "DRENA KATIOLA",
    "nom": "IEPP TAFIRE",
    "email": "konetchibour@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 14,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP DIKODOUGOU",
    "email": "brahimayao@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 15,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP KARAKORO",
    "email": "ouattarakafan@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 16,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP KORHOGO CENTRE",
    "email": "ramecoul@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 17,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP KORHOGO EST",
    "email": "kouakoukouassi875@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 18,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP KORHOGO NORD",
    "email": "dou_fati@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 19,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP KORHOGO SUD",
    "email": "siraconde83borry@gamail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 20,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP M'BENGUE",
    "email": "bambabrahima2020@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 21,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP NAPIE",
    "email": "siomibiny@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 22,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP NIOFOIN",
    "email": "ndassiaka@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 23,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP SINEMATIALI",
    "email": "kktehua@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 24,
    "drenaSource": "DRENA KORHOGO",
    "nom": "IEPP SIRASSO",
    "email": "adamsblaise2010@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 25,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP BIANKOUMA",
    "email": "iepbiankouma@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 26,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP GBONNE",
    "email": "samiratroare1@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 27,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP LOGOUALE",
    "email": "brou_brou@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 28,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP MAN DOYAGOUINE",
    "email": "amadououatt71@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 29,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP MAN KOKO",
    "email": "iepman1@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 30,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP MAN LIBREVILLE",
    "email": "jeanfrederictere@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 31,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP SANGOUINE",
    "email": "theodoregnonsihan64@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 32,
    "drenaSource": "DRENA MAN",
    "nom": "IEPP SIPILOU",
    "email": "tornayeo06@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 33,
    "drenaSource": "DRENA MANKONO",
    "nom": "IEPP DIANRA",
    "email": "cheikabdoul67@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 34,
    "drenaSource": "DRENA MANKONO",
    "nom": "IEPP KOUNAHIRI",
    "email": "djororoger@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 35,
    "drenaSource": "DRENA MANKONO",
    "nom": "IEPP MANKONO",
    "email": "kouassicamara@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 36,
    "drenaSource": "DRENA MANKONO",
    "nom": "IEPP SARHALA",
    "email": "yacoubakon@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 37,
    "drenaSource": "DRENA MANKONO",
    "nom": "IEPP TIENINGBOUE",
    "email": "dritrao@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 38,
    "drenaSource": "DRENA MINIGNAN",
    "nom": "IEPP KANIASSO",
    "email": "kaximkone@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 39,
    "drenaSource": "DRENA MINIGNAN",
    "nom": "IEPP MINIGNAN",
    "email": "tehebarthelemy@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 40,
    "drenaSource": "DRENA ODIENNE",
    "nom": "IEPP GBELEBAN",
    "email": "ouattaradaouda81@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 41,
    "drenaSource": "DRENA ODIENNE",
    "nom": "IEPP MADINANI",
    "email": "nabankandioh@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 42,
    "drenaSource": "DRENA ODIENNE",
    "nom": "IEPP ODIENNE 1",
    "email": "iepodienne1@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 43,
    "drenaSource": "DRENA ODIENNE",
    "nom": "IEPP ODIENNE 2",
    "email": "sidikibamba6184@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 44,
    "drenaSource": "DRENA ODIENNE",
    "nom": "IEPP SEGUELON",
    "email": "sraphint@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 45,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP COMMUNE DE SAN-PEDRO",
    "email": "sekou1412@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 46,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP DOBA",
    "email": "djama_k@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 47,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP DOBGO",
    "email": "ouhedjilaemile@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 48,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP GABIAGJI",
    "email": "iepgabiadji@gmail.com"
  },
  {
    "sourcePage": 5,
    "sourceRow": 49,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP GRABO",
    "email": "ettien62@yahoo.fr"
  },
  {
    "sourcePage": 5,
    "sourceRow": 50,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP GRAND-BEREBI",
    "email": "bertille_deli@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 1,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP SAN-PEDRO BARDOT",
    "email": "sanasfof.1@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 2,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP SAN-PEDRO SEWEKE",
    "email": "konatezariatou@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 3,
    "drenaSource": "DRENA SAN-PEDRO",
    "nom": "IEPP TABOU",
    "email": "nguessanjeanmarie3@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 4,
    "drenaSource": "DRENA SASSANDRA",
    "nom": "IEPP DAKPADOU",
    "email": "lonankey@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 5,
    "drenaSource": "DRENA SASSANDRA",
    "nom": "IEPP FRESCO",
    "email": "tyacouba44@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 6,
    "drenaSource": "DRENA SASSANDRA",
    "nom": "IEPP LOBAKUYA",
    "email": "sevede.alassane@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 7,
    "drenaSource": "DRENA SASSANDRA",
    "nom": "IEPP SAGO",
    "email": "iepsago@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 8,
    "drenaSource": "DRENA SASSANDRA",
    "nom": "IEPP SASSANDRA",
    "email": "monfreregouro@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 9,
    "drenaSource": "DRENA SEGUELA",
    "nom": "IEPP KANI",
    "email": "iepkani@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 10,
    "drenaSource": "DRENA SEGUELA",
    "nom": "IEPP MASSALA",
    "email": "kmcfampis@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 11,
    "drenaSource": "DRENA SEGUELA",
    "nom": "IEPP MORONDO",
    "email": "iepmorondo@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 12,
    "drenaSource": "DRENA SEGUELA",
    "nom": "IEPP SEGUELA",
    "email": "iepseguela@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 13,
    "drenaSource": "DRENA SEGUELA",
    "nom": "IEPP SIFIE",
    "email": "iepsifie@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 14,
    "drenaSource": "DRENA SEGUELA",
    "nom": "IEPP WOROFLA",
    "email": "iepworofla@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 15,
    "drenaSource": "DRENA SINFRA",
    "nom": "IEPP KONONFLA",
    "email": "iepkononfla@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 16,
    "drenaSource": "DRENA SINFRA",
    "nom": "IEPP KOUETINFLA",
    "email": "hmiriellejocelyne@hotmail.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 17,
    "drenaSource": "DRENA SINFRA",
    "nom": "IEPP SINFRA",
    "email": "ahoutoup@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 18,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP BUYO",
    "email": "angamanjeanclaude@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 19,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP BUYO 2",
    "email": "iepbuyo2@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 20,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP GRAND-ZATTRY",
    "email": "ylagnon@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 21,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP GUEYO",
    "email": "dagotoussaint@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 22,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP MAYO",
    "email": "dnemasso@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 23,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP MEAGUI",
    "email": "yobouetkouakoukan@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 24,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP OKROUYO",
    "email": "yacoubaouattara2000@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 25,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP OUPOYO",
    "email": "ieppoupoya@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 26,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP SOUBRE 1",
    "email": "iepsoub1@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 27,
    "drenaSource": "DRENA SOUBRE",
    "nom": "IEPP SOUBRE 2",
    "email": "lazanebouadou@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 28,
    "drenaSource": "DRENA TIASSALE",
    "nom": "IEPP N'DOUCI",
    "email": "iepndouci@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 29,
    "drenaSource": "DRENA TIASSALE",
    "nom": "IEPP SIKENSI",
    "email": "lebataudhe@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 30,
    "drenaSource": "DRENA TIASSALE",
    "nom": "IEPP TAABO",
    "email": "iepptiassale2@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 31,
    "drenaSource": "DRENA TIASSALE",
    "nom": "IEPP TIASSALE 1",
    "email": "nougnouman@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 32,
    "drenaSource": "DRENA TIASSALE",
    "nom": "IEPP TIASSALE 2",
    "email": "itaabo@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 33,
    "drenaSource": "DRENA TOUBA",
    "nom": "IEPP KORO",
    "email": "ieppkoro@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 34,
    "drenaSource": "DRENA TOUBA",
    "nom": "IEPP OUANINOU",
    "email": "ieppouaninou@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 35,
    "drenaSource": "DRENA TOUBA",
    "nom": "IEPP TOUBA",
    "email": "lydepapa@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 36,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP ATTIEGOUAKRO",
    "email": "laibonkone@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 37,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP DIDIEVI",
    "email": "brouroger1960@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 38,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP DJEKANOU",
    "email": "monneymoov@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 39,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP KOKOUMBO",
    "email": "iepkokumbo@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 40,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP LOMOKANKRO",
    "email": "bambalemoffin@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 41,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP RAVIART",
    "email": "iepdidievi@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 42,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP TIEBISSOU",
    "email": "ieptiebissou@gmail.com"
  },
  {
    "sourcePage": 6,
    "sourceRow": 43,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP TOUMODI",
    "email": "ieptoumodi@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 44,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP YAMOUSSOUKRO FONDATION",
    "email": "iepyakro2@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 45,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP YAMOUSSOUKRO MOREFE",
    "email": "iepyakro3@yahoo.fr"
  },
  {
    "sourcePage": 6,
    "sourceRow": 46,
    "drenaSource": "DRENA YAMOUSSOUKRO",
    "nom": "IEPP YAMOUSSOUKRO SINZIBO",
    "email": "edwigedjekre2014@gmail.com"
  }
] as const satisfies readonly IeppDelcRow[];

function normaliser(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^A-Z0-9]+/gi, ' ')
    .trim()
    .toUpperCase();
}

function slugifier(value: string): string {
  return normaliser(value.replace(/^IEPP\s+/i, '')).replace(/\s+/g, '-');
}

function resoudreDrenaCode(drenaSource: string): string {
  const nom = normaliser(drenaSource.replace(/^DRENA\s+/i, ''));
  const drena = DRENA_OFFICIELLES.find((item) => normaliser(item.nom) === nom);
  if (!drena) throw new Error('DRENA DELC non rattachee au referentiel Doniso : ' + drenaSource);
  return drena.code;
}

function sourceUrlPourPage(page: number): string {
  return page === 1 ? IEPP_DELC_SOURCE.url : IEPP_DELC_SOURCE.url + '?_p=' + page;
}

function construireIeppOfficielles(): IeppOfficielleDelc[] {
  const codesVus = new Map<string, number>();

  return IEPP_DELC_ROWS.map((row) => {
    const drenaCode = resoudreDrenaCode(row.drenaSource);
    const baseCode = 'IEPP-' + drenaCode.replace(/^DRENA-/, '') + '-' + slugifier(row.nom);
    const duplicateIndex = (codesVus.get(baseCode) ?? 0) + 1;
    codesVus.set(baseCode, duplicateIndex);

    return {
      code: duplicateIndex === 1 ? baseCode : baseCode + '-' + duplicateIndex,
      nom: row.nom,
      drenaCode,
      drenaNomSource: row.drenaSource,
      email: row.email,
      source: 'DELC',
      sourceUrl: sourceUrlPourPage(row.sourcePage),
      sourcePage: row.sourcePage,
      sourceRow: row.sourceRow,
      niveauValidation: 'officiel_public',
      sourceDuplicateIndex: duplicateIndex > 1 ? duplicateIndex : null,
    };
  });
}

export const IEPP_OFFICIELLES_DELC: readonly IeppOfficielleDelc[] = construireIeppOfficielles();
