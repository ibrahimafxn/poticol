export interface BrowserCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
}

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15_000,
  maximumAge: 0,
};

export function getBrowserCoordinates(): Promise<BrowserCoordinates> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.reject(new Error('La géolocalisation n’est pas disponible sur cet appareil.'));
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: roundCoordinate(coords.latitude),
          longitude: roundCoordinate(coords.longitude),
          accuracy: Math.round(coords.accuracy),
        }),
      (error) => reject(new Error(geolocationErrorMessage(error))),
      GEOLOCATION_OPTIONS,
    );
  });
}

function roundCoordinate(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function geolocationErrorMessage(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) {
    return 'Autorisez l’accès à votre position pour géolocaliser l’établissement.';
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return 'La position GPS est indisponible. Réessayez depuis l’établissement.';
  }
  if (error.code === error.TIMEOUT) {
    return 'La recherche de position a expiré. Réessayez dans un espace dégagé.';
  }
  return 'Impossible de récupérer la position GPS.';
}
