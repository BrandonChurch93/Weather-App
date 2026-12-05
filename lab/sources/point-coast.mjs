// DATA.md 13, row 18, as far as it goes before the place list exists: POINT for coast and lake cities.
//   node lab/sources/point-coast.mjs
// The coordinates are city centres typed in here, not the place list's points. Run it again from the place list when that is built.
const places = [
  ['Miami, Florida', 25.7617, -80.1918], ['Miami Beach, Florida', 25.7907, -80.13], ['Key West, Florida', 24.5551, -81.78], ['Tampa, Florida', 27.9506, -82.4572],
  ['St. Petersburg, Florida', 27.7676, -82.6403], ['Jacksonville, Florida', 30.3322, -81.6557], ['Charleston, South Carolina', 32.7765, -79.9311], ['Virginia Beach, Virginia', 36.8529, -75.978],
  ['Norfolk, Virginia', 36.8508, -76.2859], ['Atlantic City, New Jersey', 39.3643, -74.4229], ['New York, New York', 40.7128, -74.006], ['Boston, Massachusetts', 42.3601, -71.0589],
  ['Portland, Maine', 43.6591, -70.2568], ['New Orleans, Louisiana', 29.9511, -90.0715], ['Galveston, Texas', 29.3013, -94.7977], ['Corpus Christi, Texas', 27.8006, -97.3964],
  ['Houston, Texas', 29.7604, -95.3698], ['San Diego, California', 32.7157, -117.1611], ['Long Beach, California', 33.7701, -118.1937], ['Los Angeles, California', 34.0522, -118.2437],
  ['Santa Monica, California', 34.0195, -118.4912], ['San Francisco, California', 37.7749, -122.4194], ['Oakland, California', 37.8044, -122.2712], ['Seattle, Washington', 47.6062, -122.3321],
  ['Chicago, Illinois', 41.8781, -87.6298], ['Milwaukee, Wisconsin', 43.0389, -87.9065], ['Cleveland, Ohio', 41.4993, -81.6944], ['Buffalo, New York', 42.8864, -78.8784],
  ['Duluth, Minnesota', 46.7867, -92.1005], ['Detroit, Michigan', 42.3314, -83.0458], ['Honolulu, Hawaii', 21.3069, -157.8583], ['Anchorage, Alaska', 61.2181, -149.9003],
];
const rows = [];
for (const [name, lat, lon] of places) {
  let row = { name, lat, lon };
  try {
    const r = await fetch(`https://api.weather.gov/points/${lat},${lon}`, { headers: { accept: 'application/geo+json', 'user-agent': 'weather-app source check' } });
    const p = r.status === 200 ? (await r.json()).properties : {};
    row = { ...row, status: r.status, type: p.type ?? null, office: p.gridId ?? null, hourly: Boolean(p.forecastHourly), ok: r.status === 200 && p.type === 'land' && Boolean(p.forecastHourly) };
  } catch (e) { row = { ...row, status: 0, ok: false, error: String(e) }; }
  rows.push(row);
  console.log(`${row.ok ? 'land, with forecast' : 'NOT'}  ${name} (${lat}, ${lon}): ${row.status} ${row.type} ${row.office}`);
}
console.log(`${rows.filter((r) => r.ok).length} of ${rows.length} answer as land with a forecast address`);
