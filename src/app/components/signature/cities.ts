/*
 * The places on LiveCallMap (and in LiveDashboard's feed): 15 invented businesses in real cities worldwide, each with
 * the language of the call and what the call is about. A mix of the calls Eon makes: clinics, hotels, stores,
 * logistics firms, insurers. Business names are coined on purpose (placeholders, not real companies). Ordered west
 * to east, which is also the keyboard order on the map. Calls start from a few origins in different regions (ORIGINS),
 * picked per call, so the map shows calls going out from several places, not from one.
 */
export type Place = {
  lon: number;
  lat: number;
  city: string;
  country: string;
  /** The invented business Eon calls. */
  place: string;
  language: string;
  /** What the call is about, in a few words. */
  call: string;
};

/** Where calls start from: [lon, lat, city]. The map picks one per call (never the same one twice in a row). */
export const ORIGINS: [lon: number, lat: number, city: string][] = [
  [-79.38, 43.65, 'Toronto'],
  [-0.13, 51.51, 'London'],
  [8.68, 50.11, 'Frankfurt'],
  [35.5, 33.89, 'Beirut'],
  [55.27, 25.2, 'Dubai'],
  [103.82, 1.35, 'Singapore'],
];

/** Origins inside a lon/lat box. */
export const originsIn = (w: number, e: number, s: number, n: number) =>
  ORIGINS.filter(([lon, lat]) => lon >= w && lon <= e && lat >= s && lat <= n);

export const PLACES: Place[] = [
  { lon: -74.0, lat: 40.71, city: 'New York', country: 'United States', place: 'Brisande Dental', language: 'English', call: 'Appointment reminder' },
  { lon: -46.63, lat: -23.55, city: 'São Paulo', country: 'Brazil', place: 'Lumarra Insurance', language: 'Portuguese', call: 'Policy renewal' },
  { lon: -3.7, lat: 40.42, city: 'Madrid', country: 'Spain', place: 'Hotel Lisandre', language: 'Spanish', call: 'Reservation check' },
  { lon: -0.13, lat: 51.51, city: 'London', country: 'United Kingdom', place: 'Corvane Market', language: 'English', call: 'Order follow-up' },
  { lon: 2.35, lat: 48.86, city: 'Paris', country: 'France', place: 'Valmora Clinic', language: 'French', call: 'Appointment check' },
  { lon: 9.19, lat: 45.46, city: 'Milan', country: 'Italy', place: 'Brivenza Hospital', language: 'Italian', call: 'Admission check' },
  { lon: 16.37, lat: 48.21, city: 'Vienna', country: 'Austria', place: 'Quintar Logistics', language: 'German', call: 'Delivery slot' },
  { lon: 23.73, lat: 37.98, city: 'Athens', country: 'Greece', place: 'Pellara Pharmacy', language: 'Greek', call: 'Pickup reminder' },
  { lon: 28.98, lat: 41.01, city: 'Istanbul', country: 'Turkey', place: 'Dervanta Clinic', language: 'Turkish', call: 'Appointment check' },
  { lon: 31.24, lat: 30.04, city: 'Cairo', country: 'Egypt', place: 'Hotel Nilvara', language: 'Arabic', call: 'Reservation check' },
  { lon: 55.27, lat: 25.2, city: 'Dubai', country: 'United Arab Emirates', place: 'Sarabel Motors', language: 'Arabic', call: 'Service appointment' },
  { lon: 72.88, lat: 19.08, city: 'Mumbai', country: 'India', place: 'Tarvani Freight', language: 'Hindi', call: 'Delivery check' },
  { lon: 121.47, lat: 31.23, city: 'Shanghai', country: 'China', place: 'Orvanta Supply', language: 'Mandarin', call: 'Supplier follow-up' },
  { lon: 139.69, lat: 35.69, city: 'Tokyo', country: 'Japan', place: 'Kirasen Store', language: 'Japanese', call: 'Delivery window' },
  { lon: 151.21, lat: -33.87, city: 'Sydney', country: 'Australia', place: 'Ardelle Physio', language: 'English', call: 'Appointment reminder' },
];

/** The places inside a lon/lat box (the hero map shows Europe, the Mediterranean and the Gulf). */
export const placesIn = (w: number, e: number, s: number, n: number) =>
  PLACES.filter((p) => p.lon >= w && p.lon <= e && p.lat >= s && p.lat <= n);
