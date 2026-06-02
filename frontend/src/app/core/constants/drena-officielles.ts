export interface DrenaOfficielle {
  code: string;
  nom: string;
  villeSiege: string;
  territoireAdministratif: string;
  latitude: number;
  longitude: number;
}

/**
 * Référentiel des 41 DRENA ivoiriennes.
 *
 * Les DRENA sont des circonscriptions scolaires : elles ne se confondent pas
 * avec les 31 régions et 2 districts autonomes du fond cartographique ADM2.
 * Le rattachement sert à superposer proprement les deux niveaux de lecture.
 */
export const DRENA_OFFICIELLES: readonly DrenaOfficielle[] = [
  { code: 'DRENA-ABG', nom: 'Abengourou', villeSiege: 'Abengourou', territoireAdministratif: 'Indénié-Djuablin', latitude: 6.7297, longitude: -3.4964 },
  { code: 'DRENA-ABJ-1', nom: 'Abidjan 1', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', latitude: 5.3600, longitude: -3.9800 },
  { code: 'DRENA-ABJ-2', nom: 'Abidjan 2', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', latitude: 5.3000, longitude: -4.0200 },
  { code: 'DRENA-ABJ-3', nom: 'Abidjan 3', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', latitude: 5.3400, longitude: -4.0900 },
  { code: 'DRENA-ABJ-4', nom: 'Abidjan 4', villeSiege: 'Abidjan', territoireAdministratif: 'Abidjan', latitude: 5.4300, longitude: -4.0300 },
  { code: 'DRENA-ABS', nom: 'Aboisso', villeSiege: 'Aboisso', territoireAdministratif: 'Sud-Comoé', latitude: 5.4678, longitude: -3.2071 },
  { code: 'DRENA-ADZ', nom: 'Adzopé', villeSiege: 'Adzopé', territoireAdministratif: 'La Mé', latitude: 6.1069, longitude: -3.8619 },
  { code: 'DRENA-AGB', nom: 'Agboville', villeSiege: 'Agboville', territoireAdministratif: 'Agnéby-Tiassa', latitude: 5.9280, longitude: -4.2132 },
  { code: 'DRENA-BDK', nom: 'Bondoukou', villeSiege: 'Bondoukou', territoireAdministratif: 'Gontougo', latitude: 8.0402, longitude: -2.8000 },
  { code: 'DRENA-BNG', nom: 'Bongouanou', villeSiege: 'Bongouanou', territoireAdministratif: 'Moronou', latitude: 6.6518, longitude: -4.2041 },
  { code: 'DRENA-BFL', nom: 'Bouaflé', villeSiege: 'Bouaflé', territoireAdministratif: 'Marahoué', latitude: 6.9904, longitude: -5.7442 },
  { code: 'DRENA-BKE-1', nom: 'Bouaké 1', villeSiege: 'Bouaké', territoireAdministratif: 'Gbêkê', latitude: 7.7200, longitude: -5.0000 },
  { code: 'DRENA-BKE-2', nom: 'Bouaké 2', villeSiege: 'Bouaké', territoireAdministratif: 'Gbêkê', latitude: 7.6600, longitude: -5.0600 },
  { code: 'DRENA-BNA', nom: 'Bouna', villeSiege: 'Bouna', territoireAdministratif: 'Bounkani', latitude: 9.2693, longitude: -3.0012 },
  { code: 'DRENA-BND', nom: 'Boundiali', villeSiege: 'Boundiali', territoireAdministratif: 'Bagoué', latitude: 9.5217, longitude: -6.4865 },
  { code: 'DRENA-DAB', nom: 'Dabou', villeSiege: 'Dabou', territoireAdministratif: 'Grands-Ponts', latitude: 5.3256, longitude: -4.3768 },
  { code: 'DRENA-DLA', nom: 'Daloa', villeSiege: 'Daloa', territoireAdministratif: 'Haut-Sassandra', latitude: 6.8774, longitude: -6.4502 },
  { code: 'DRENA-DAN', nom: 'Danané', villeSiege: 'Danané', territoireAdministratif: 'Tonkpi', latitude: 7.2596, longitude: -8.1540 },
  { code: 'DRENA-DAO', nom: 'Daoukro', villeSiege: 'Daoukro', territoireAdministratif: 'Iffou', latitude: 7.0591, longitude: -3.9631 },
  { code: 'DRENA-DMK', nom: 'Dimbokro', villeSiege: 'Dimbokro', territoireAdministratif: 'N’Zi', latitude: 6.6468, longitude: -4.7052 },
  { code: 'DRENA-DIV', nom: 'Divo', villeSiege: 'Divo', territoireAdministratif: 'Lôh-Djiboua', latitude: 5.8374, longitude: -5.3572 },
  { code: 'DRENA-DUE', nom: 'Duékoué', villeSiege: 'Duékoué', territoireAdministratif: 'Guémon', latitude: 6.7420, longitude: -7.3492 },
  { code: 'DRENA-FER', nom: 'Ferkessédougou', villeSiege: 'Ferkessédougou', territoireAdministratif: 'Tchologo', latitude: 9.5928, longitude: -5.1945 },
  { code: 'DRENA-GGN', nom: 'Gagnoa', villeSiege: 'Gagnoa', territoireAdministratif: 'Gôh', latitude: 6.1319, longitude: -5.9506 },
  { code: 'DRENA-GBS', nom: 'Grand-Bassam', villeSiege: 'Grand-Bassam', territoireAdministratif: 'Sud-Comoé', latitude: 5.2118, longitude: -3.7388 },
  { code: 'DRENA-GUI', nom: 'Guiglo', villeSiege: 'Guiglo', territoireAdministratif: 'Cavally', latitude: 6.5437, longitude: -7.4935 },
  { code: 'DRENA-ISS', nom: 'Issia', villeSiege: 'Issia', territoireAdministratif: 'Haut-Sassandra', latitude: 6.4922, longitude: -6.5856 },
  { code: 'DRENA-KAT', nom: 'Katiola', villeSiege: 'Katiola', territoireAdministratif: 'Hambol', latitude: 8.1373, longitude: -5.1009 },
  { code: 'DRENA-KOR', nom: 'Korhogo', villeSiege: 'Korhogo', territoireAdministratif: 'Poro', latitude: 9.4580, longitude: -5.6296 },
  { code: 'DRENA-MAN', nom: 'Man', villeSiege: 'Man', territoireAdministratif: 'Tonkpi', latitude: 7.4125, longitude: -7.5538 },
  { code: 'DRENA-MNK', nom: 'Mankono', villeSiege: 'Mankono', territoireAdministratif: 'Béré', latitude: 8.0586, longitude: -6.1890 },
  { code: 'DRENA-MIN', nom: 'Minignan', villeSiege: 'Minignan', territoireAdministratif: 'Folon', latitude: 9.9974, longitude: -7.8359 },
  { code: 'DRENA-ODN', nom: 'Odienné', villeSiege: 'Odienné', territoireAdministratif: 'Kabadougou', latitude: 9.5051, longitude: -7.5643 },
  { code: 'DRENA-SP', nom: 'San-Pédro', villeSiege: 'San-Pédro', territoireAdministratif: 'San-Pédro', latitude: 4.7485, longitude: -6.6363 },
  { code: 'DRENA-SAS', nom: 'Sassandra', villeSiege: 'Sassandra', territoireAdministratif: 'Gbôklé', latitude: 4.9500, longitude: -6.0833 },
  { code: 'DRENA-SEG', nom: 'Séguéla', villeSiege: 'Séguéla', territoireAdministratif: 'Worodougou', latitude: 7.9611, longitude: -6.6731 },
  { code: 'DRENA-SIN', nom: 'Sinfra', villeSiege: 'Sinfra', territoireAdministratif: 'Marahoué', latitude: 6.6210, longitude: -5.9114 },
  { code: 'DRENA-SOU', nom: 'Soubré', villeSiege: 'Soubré', territoireAdministratif: 'Nawa', latitude: 5.7856, longitude: -6.6083 },
  { code: 'DRENA-TIA', nom: 'Tiassalé', villeSiege: 'Tiassalé', territoireAdministratif: 'Agnéby-Tiassa', latitude: 5.8984, longitude: -4.8230 },
  { code: 'DRENA-TOU', nom: 'Touba', villeSiege: 'Touba', territoireAdministratif: 'Bafing', latitude: 8.2848, longitude: -7.6819 },
  { code: 'DRENA-YKR', nom: 'Yamoussoukro', villeSiege: 'Yamoussoukro', territoireAdministratif: 'Yamoussoukro', latitude: 6.8276, longitude: -5.2893 },
];
