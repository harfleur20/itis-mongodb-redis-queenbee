// J1-06 : Generation reproductible de >= 100 000 mesures (400 ruches x 96 releves/jour x 3 jours = 115 200)
// Champs officiels du depot : ruche_id, date (BSON Date), temperature, humidite, poids_kg

const TARGET_HIVES = 400;
const READINGS_PER_DAY = 96; // 1 mesure toutes les 15 minutes
const DAYS = 3;
const TOTAL_EXPECTED = TARGET_HIVES * READINGS_PER_DAY * DAYS; // 115 200

const existingMeasures = db.measures.countDocuments();
if (existingMeasures >= 100000) {
  print(`SKIP : La collection measures contient deja ${existingMeasures} documents (>= 100 000).`);
  quit(0);
}

print(`=== 1. VERIFICATION / GENERATION DES ${TARGET_HIVES} RUCHES ===`);
const sites = [
  { name: "Kolda-01", lon: -14.95, lat: 12.88 },
  { name: "Kolda-02", lon: -14.92, lat: 12.90 },
  { name: "Kolda-03", lon: -14.98, lat: 12.85 },
  { name: "Dakar-01", lon: -17.44, lat: 14.70 },
  { name: "Dakar-02", lon: -17.40, lat: 14.73 },
  { name: "Bouake-01", lon: -5.03, lat: 7.69 },
  { name: "Korhogo-01", lon: -5.63, lat: 9.45 },
  { name: "Garoua-01", lon: 13.40, lat: 9.30 }
];

const hiveOps = [];
for (let i = 1; i <= TARGET_HIVES; i++) {
  const code = `RU-${String(i).padStart(3, "0")}`;
  const site = sites[i % sites.length];
  hiveOps.push({
    updateOne: {
      filter: { code },
      update: {
        $setOnInsert: {
          code,
          site: site.name,
          espece: i % 3 === 0 ? "Apis mellifera scutellata" : "Apis mellifera adansonii",
          actif: i % 10 !== 0,
          tags: i % 2 === 0 ? ["ombre", "connectee"] : ["soleil", "connectee"],
          position: {
            type: "Point",
            coordinates: [
              Number((site.lon + ((i % 20) - 10) * 0.002).toFixed(5)),
              Number((site.lat + ((Math.floor(i / 20) % 20) - 10) * 0.002).toFixed(5))
            ]
          }
        }
      },
      upsert: true
    }
  });
}
db.hives.bulkWrite(hiveOps);
print(`Ruches totales en base : ${db.hives.countDocuments()}`);

print(`\n=== 2. GENERATION DE ${TOTAL_EXPECTED} MESURES (PAR LOTS) ===`);
const startDate = new Date("2026-12-13T00:00:00Z");
const stepMs = 15 * 60 * 1000; // 15 minutes
const BATCH_SIZE = 5000;
let batch = [];
let inserted = 0;

for (let h = 1; h <= TARGET_HIVES; h++) {
  const rucheId = `RU-${String(h).padStart(3, "0")}`;
  const baseTemp = 33.5 + (h % 3) * 0.7;
  const baseHum = 52 + (h % 15);
  const baseWeight = 36 + (h % 12) * 1.1;

  for (let t = 0; t < READINGS_PER_DAY * DAYS; t++) {
    const date = new Date(startDate.getTime() + t * stepMs);
    const wave = Math.sin((t % READINGS_PER_DAY) / READINGS_PER_DAY * Math.PI * 2);

    batch.push({
      ruche_id: rucheId,
      date,
      temperature: Number((baseTemp + wave * 1.8).toFixed(2)),
      humidite: Number((baseHum - wave * 5.0).toFixed(1)),
      poids_kg: Number((baseWeight + t * 0.004).toFixed(2))
    });

    if (batch.length === BATCH_SIZE) {
      db.measures.insertMany(batch, { ordered: false });
      inserted += batch.length;
      batch = [];
    }
  }
}

if (batch.length > 0) {
  db.measures.insertMany(batch, { ordered: false });
  inserted += batch.length;
}

print(`Mesures inserees par le script : ${inserted}`);
print(`Total measures en base         : ${db.measures.countDocuments()}`);
print("=== GENERATION J1-06 TERMINEE ===");
