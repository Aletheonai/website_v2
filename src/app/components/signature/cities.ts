/*
 * Generic businesses in real cities, with the language of the call (the five proven on live calls). A mix of the calls
 * Eon makes: hotels (bookings), clinics (appointments), hospitals (admissions and claims), stores and depots
 * (deliveries). Placeholder names only.
 */
export type City = [lon: number, lat: number, city: string, place: string, language: string];

export const EMEA: City[] = [
  [7.26, 43.7, 'Nice', 'Seaside Hotel', 'French'],
  [2.35, 48.86, 'Paris', 'City Clinic', 'French'],
  [6.14, 46.2, 'Geneva', 'Lakeside Hospital', 'French'],
  [-7.99, 31.63, 'Marrakech', 'Garden Hotel', 'French'],
  [9.09, 45.81, 'Lake Como', 'Lakeside Hotel', 'Italian'],
  [12.5, 41.9, 'Rome', 'North Depot', 'Italian'],
  [9.19, 45.46, 'Milan', 'City Hospital', 'Italian'],
  [30.71, 36.9, 'Antalya', 'Harbour Hotel', 'Turkish'],
  [28.98, 41.01, 'Istanbul', 'Park Clinic', 'Turkish'],
  [27.43, 37.03, 'Bodrum', 'Bay Hotel', 'Turkish'],
  [32.85, 39.93, 'Ankara', 'Central Depot', 'Turkish'],
  [31.24, 30.04, 'Cairo', 'River Hotel', 'Arabic'],
  [35.5, 33.89, 'Beirut', 'Corner Market', 'Arabic'],
  [35.93, 31.95, 'Amman', 'Hill Clinic', 'Arabic'],
  [46.72, 24.71, 'Riyadh', 'Central Hospital', 'Arabic'],
  [55.27, 25.2, 'Dubai', 'Marina Hotel', 'English'],
  [23.73, 37.98, 'Athens', 'Old Town Hotel', 'English'],
  [-0.13, 51.51, 'London', 'Park Hotel', 'English'],
  [2.17, 41.39, 'Barcelona', 'Harbour Clinic', 'English'],
  [16.37, 48.21, 'Vienna', 'South Depot', 'English'],
  [44.79, 41.72, 'Tbilisi', 'Square Hotel', 'English'],
];
export const WIDE: City[] = [
  ...EMEA,
  [73.51, 4.18, 'Malé', 'Island Resort', 'English'],
  [100.5, 13.76, 'Bangkok', 'Riverside Hotel', 'English'],
  [51.53, 25.29, 'Doha', 'Bay Hospital', 'Arabic'],
];
