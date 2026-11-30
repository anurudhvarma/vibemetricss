// ─────────────────────────────────────────────────────────────────────────────
//  VibeMetricss — car comparison data
//
//  Add one entry to CARS per model. Only add numbers you have checked against an
//  official source (the brand's website or brochure) and list that source.
//  Leave a field out if you don't know it: the page shows "—" and the score
//  skips that category for both cars, so nothing is guessed.
//
//  Shape of one car:
//  {
//    id: 'hyundai-i20-n-line',            // unique, lowercase, dashes
//    make: 'Hyundai', model: 'i20 N Line',
//    body: 'hatchback',                   // hatchback | sedan | suv | mpv | coupe | pickup
//    lastChecked: '2026-11-30',           // when you last checked prices/specs
//    sources: [{ label: 'Hyundai India — i20 N Line', url: 'https://…' }],
//    reviews: [{ label: 'Owner reviews on Team-BHP', url: 'https://…' }],   // links out, never copied
//    reviewVideo: 'https://www.youtube.com/watch?v=…',                       // optional, embedded
//    safety: { stars: 5, agency: 'Bharat NCAP', year: 2025 },               // optional
//    dims: { lengthMm, widthMm, heightMm, wheelbaseMm, groundClearanceMm, bootL, kerbKg },
//    variants: [
//      {
//        name: 'N8 DCT',
//        price: 12.5,                     // ex-showroom, ₹ lakh
//        fuel: 'Petrol',                  // Petrol | Diesel | CNG | Hybrid | Electric
//        engineCc: 998, powerPs: 120, torqueNm: 172,
//        transmission: '7-speed DCT',
//        mileage: 20.0, mileageUnit: 'kmpl',   // claimed (ARAI); km/kg for CNG, km for EV range
//        features: ['sunroof', 'auto-climate', …],   // keys from FEATURES below
//      },
//    ],
//  }
// ─────────────────────────────────────────────────────────────────────────────

export const CARS = [];

// Feature keys used in variants[].features, grouped for the comparison table.
export const FEATURES = [
  { group: 'Safety', items: [
    ['airbags-6', '6 airbags'],
    ['esc', 'Electronic stability control'],
    ['hill-assist', 'Hill-start assist'],
    ['tpms', 'Tyre pressure monitor'],
    ['isofix', 'ISOFIX child-seat mounts'],
    ['rear-camera', 'Rear camera'],
    ['camera-360', '360° camera'],
    ['adas', 'ADAS (driver assistance)'],
    ['rear-disc', 'Rear disc brakes'],
  ] },
  { group: 'Comfort', items: [
    ['auto-climate', 'Automatic climate control'],
    ['rear-ac', 'Rear AC vents'],
    ['sunroof', 'Sunroof'],
    ['vent-seats', 'Ventilated front seats'],
    ['cruise', 'Cruise control'],
    ['keyless', 'Keyless entry & push start'],
    ['auto-headlamps', 'Auto headlamps'],
    ['rain-wipers', 'Rain-sensing wipers'],
    ['power-seat', 'Powered driver seat'],
  ] },
  { group: 'Tech', items: [
    ['touchscreen', 'Touchscreen infotainment'],
    ['wireless-carplay', 'Wireless Android Auto / CarPlay'],
    ['digital-cluster', 'Digital instrument cluster'],
    ['connected', 'Connected-car app'],
    ['wireless-charger', 'Wireless phone charger'],
    ['premium-audio', 'Branded / premium audio'],
  ] },
  { group: 'Looks', items: [
    ['alloys', 'Alloy wheels'],
    ['led-headlamps', 'LED headlamps'],
    ['paddle-shifters', 'Paddle shifters'],
  ] },
];

export const FEATURE_LABELS = Object.fromEntries(FEATURES.flatMap((g) => g.items));
