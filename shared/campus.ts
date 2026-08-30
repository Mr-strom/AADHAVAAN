export const CMRIT_BENGALURU_CAMPUS = {
  latitude: 12.9666,
  longitude: 77.7118,
  radiusMeters: 650,
} as const;

export function isWithinCmritCampus(latitude: number, longitude: number) {
  const toRadians = (degrees: number) => degrees * Math.PI / 180;
  const earthRadius = 6_371_000;
  const deltaLatitude = toRadians(latitude - CMRIT_BENGALURU_CAMPUS.latitude);
  const deltaLongitude = toRadians(longitude - CMRIT_BENGALURU_CAMPUS.longitude);
  const a = Math.sin(deltaLatitude / 2) ** 2 + Math.cos(toRadians(CMRIT_BENGALURU_CAMPUS.latitude)) * Math.cos(toRadians(latitude)) * Math.sin(deltaLongitude / 2) ** 2;
  return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) <= CMRIT_BENGALURU_CAMPUS.radiusMeters;
}
