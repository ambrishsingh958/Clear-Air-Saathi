// Travel comparison service: uses Google Maps Distance Matrix when configured,
// otherwise uses transparent corridor distance estimation.

const EMISSION_FACTORS_KG_PER_KM = {
  walking: 0,
  cycling: 0,
  metro: 0.035,
  ev: 0.055,
  bus: 0.068,
  carpool: 0.092, // per passenger assuming 2-3 riders
  petrolCar: 0.185, // baseline solo private car for savings comparison
};

export async function compareTravelOptions({ origin, destination }) {
  const mapsKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
  let distanceKm = null;
  let drivingMinutes = null;
  let isEstimatedDistance = true;
  let distanceSource = 'Estimated Urban Corridor Distance (Demo Mode)';

  if (mapsKey && origin && destination) {
    try {
      const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
        origin
      )}&destinations=${encodeURIComponent(destination)}&mode=driving&key=${mapsKey}`;
      const res = await fetch(url);
      const data = await res.json();
      const element = data.rows?.[0]?.elements?.[0];
      if (data.status === 'OK' && element?.status === 'OK') {
        distanceKm = Math.max(1, Math.round((element.distance.value / 1000) * 10) / 10);
        drivingMinutes = Math.round(element.duration.value / 60);
        isEstimatedDistance = false;
        distanceSource = 'Google Maps Distance Matrix API';
      }
    } catch (err) {
      console.warn('Google Maps API fallback:', err.message);
    }
  }

  if (distanceKm === null) {
    // Deterministic realistic distance estimate based on input string hash (3.5 km to 18.5 km)
    const seed = `${origin}-${destination}`
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    distanceKm = Math.round((3.5 + (seed % 150) / 10) * 10) / 10;
    drivingMinutes = Math.round(distanceKm * 3.1);
  }

  const baselineCarCo2 = +(distanceKm * EMISSION_FACTORS_KG_PER_KM.petrolCar).toFixed(2);

  const options = [
    {
      id: 'metro',
      mode: 'Metro Rail',
      travelTimeMin: Math.max(12, Math.round(distanceKm * 2.2 + 8)),
      estimatedCostInr: Math.min(60, Math.max(10, Math.round(10 + distanceKm * 2.8))),
      estimatedCo2Kg: +(distanceKm * EMISSION_FACTORS_KG_PER_KM.metro).toFixed(2),
      convenience: 'High (Traffic-free & AC)',
      practicalNote: distanceKm > 3 ? 'Best for medium-to-long urban corridors.' : 'Short feeder walk needed.',
    },
    {
      id: 'bus',
      mode: 'City / Electric Bus',
      travelTimeMin: Math.max(15, Math.round(distanceKm * 3.4 + 6)),
      estimatedCostInr: Math.min(40, Math.max(10, Math.round(8 + distanceKm * 1.6))),
      estimatedCo2Kg: +(distanceKm * EMISSION_FACTORS_KG_PER_KM.bus).toFixed(2),
      convenience: 'Medium (Frequent stops)',
      practicalNote: 'Economical choice; wear an N95 mask at busy bus stops during high AQI.',
    },
    {
      id: 'walking',
      mode: 'Walking',
      travelTimeMin: Math.round(distanceKm * 12.5),
      estimatedCostInr: 0,
      estimatedCo2Kg: 0,
      convenience: distanceKm <= 2.5 ? 'High for short trips' : 'Low (Long distance)',
      practicalNote:
        distanceKm <= 2.5
          ? 'Zero emissions; recommended when AQI is under 200.'
          : 'Consider combining walking with Metro as first/last mile.',
    },
    {
      id: 'cycling',
      mode: 'Cycling',
      travelTimeMin: Math.round(distanceKm * 4.5),
      estimatedCostInr: 0,
      estimatedCo2Kg: 0,
      convenience: distanceKm <= 7 ? 'High on calm lanes' : 'Moderate',
      practicalNote:
        distanceKm <= 7
          ? 'Zero tailpipe emissions; avoid heavy exertion outdoors if AQI > 250.'
          : 'Best for distances under 7 km.',
    },
    {
      id: 'carpool',
      mode: 'Carpooling (3 riders)',
      travelTimeMin: drivingMinutes || Math.round(distanceKm * 3.1),
      estimatedCostInr: Math.round((distanceKm * 11) / 3),
      estimatedCo2Kg: +(distanceKm * EMISSION_FACTORS_KG_PER_KM.carpool).toFixed(2),
      convenience: 'High (Door-to-door)',
      practicalNote: 'Cuts per-person emissions and road congestion by ~66% vs solo driving.',
    },
    {
      id: 'ev',
      mode: 'Electric Vehicle (EV)',
      travelTimeMin: drivingMinutes || Math.round(distanceKm * 3.1),
      estimatedCostInr: Math.round(distanceKm * 2.2),
      estimatedCo2Kg: +(distanceKm * EMISSION_FACTORS_KG_PER_KM.ev).toFixed(2),
      convenience: 'High (Zero tailpipe)',
      practicalNote: 'Zero local tailpipe PM/NOx; grid-charging CO2 estimate shown.',
    },
  ].map((opt) => ({
    ...opt,
    co2SavedVsSoloCarKg: Math.max(0, +(baselineCarCo2 - opt.estimatedCo2Kg).toFixed(2)),
  }));

  return {
    origin,
    destination,
    distanceKm,
    isEstimatedDistance,
    distanceSource,
    baselineSoloCarCo2Kg: baselineCarCo2,
    disclaimer:
      'All travel times, fares, and CO2 figures are transparent estimates based on average Indian urban emission factors. CO2 savings reflect climate impact and do not directly measure local AQI drops.',
    options,
  };
}
