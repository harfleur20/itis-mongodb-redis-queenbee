// J1-07 : Mesure avant/apres des index MongoDB + index 2dsphere et text

print("=== 1. ETAT INITIAL (SANS INDEX COMPOSE SUR measures) ===");
// Supprime l'index compose s'il existe deja pour mesurer un vrai COLLSCAN
try {
  db.measures.dropIndex({ ruche_id: 1, date: -1 });
} catch (e) {}

const query = { ruche_id: "RU-001" };
const sort = { date: -1 };

const before = db.measures.find(query).sort(sort).limit(10).explain("executionStats");
print("AVANT - Stage             : " + before.queryPlanner.winningPlan.inputStage?.stage || before.queryPlanner.winningPlan.stage);
print("AVANT - totalDocsExamined : " + before.executionStats.totalDocsExamined);
print("AVANT - nReturned         : " + before.executionStats.nReturned);
print("AVANT - executionTimeMs   : " + before.executionStats.executionTimeMillis);

print("\n=== 2. CREATION DE L'INDEX COMPOSE { ruche_id: 1, date: -1 } ===");
db.measures.createIndex({ ruche_id: 1, date: -1 });

const after = db.measures.find(query).sort(sort).limit(10).explain("executionStats");
print("APRES - Stage             : " + (after.queryPlanner.winningPlan.inputStage?.stage || after.queryPlanner.winningPlan.stage));
print("APRES - totalDocsExamined : " + after.executionStats.totalDocsExamined);
print("APRES - nReturned         : " + after.executionStats.nReturned);
print("APRES - executionTimeMs   : " + after.executionStats.executionTimeMillis);

print("\n=== 3. INDEX GEOSPATIAL 2dsphere SUR hives.position ===");
db.hives.createIndex({ position: "2dsphere" });
const nearHives = db.hives.find({
  position: {
    $near: {
      $geometry: { type: "Point", coordinates: [-14.95, 12.88] },
      $maxDistance: 5000
    }
  }
}).limit(3).toArray();
print("Ruches trouvees a moins de 5 km (max 3) : " + nearHives.length);
printjson(nearHives.map(h => ({ code: h.code, site: h.site })));

print("\n=== 4. INDEX TEXT SUR inspections.observations.texte ===");
db.inspections.createIndex({ "observations.texte": "text" });
const textHits = db.inspections.find({ $text: { $search: "frelon" } }).limit(3).toArray();
print("Inspections contenant 'frelon' (max 3) : " + textHits.length);
printjson(textHits.map(i => ({ ruche_id: i.ruche_id, etat: i.etat })));
