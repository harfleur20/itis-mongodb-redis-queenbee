// J1-03 : 5 requetes commentees sur la base queenbee

print("=== 1. REQUETE DE COMPARAISON ($gt) ===");
// Trouver les mesures ou la temperature depasse 35 degres
const hotMeasures = db.measures.find({ temperature: { $gt: 35 } }).limit(5).toArray();
print("Nombre affiche (max 5) : " + hotMeasures.length);
printjson(hotMeasures);

print("\n=== 2. REQUETE AVEC $in OU $or ===");
// Trouver les ruches situees sur Kolda-03 ou Dakar-01
const hivesInSites = db.hives.find({
  site: { $in: ["Kolda-03", "Dakar-01"] }
}).limit(5).toArray();
print("Ruches dans Kolda-03 ou Dakar-01 (max 5) : " + hivesInSites.length);
printjson(hivesInSites);

print("\n=== 3. TABLEAU IMBRIQUE ($elemMatch) ===");
// Trouver les inspections ayant au moins une observation de type 'couvain' avec l'etat 'irregulier'
const couvainInspections = db.inspections.find({
  observations: {
    $elemMatch: { type: "couvain", etat: "irregulier" }
  }
}).limit(5).toArray();
print("Inspections avec couvain irregulier (max 5) : " + couvainInspections.length);
printjson(couvainInspections);

print("\n=== 4. PROJECTION, TRI (sort) ET LIMITE (limit) ===");
// Afficher uniquement ruche_id, date et poids_kg des 5 mesures les plus recentes (sans _id)
const recentWeights = db.measures.find(
  {},
  { _id: 0, ruche_id: 1, date: 1, poids_kg: 1 }
).sort({ date: -1 }).limit(5).toArray();
print("5 mesures les plus recentes (projection + sort + limit) :");
printjson(recentWeights);

print("\n=== 5. DIFFERENCE ENTRE { x: null } ET { x: { $exists: false } } ===");
// { champ: null } correspond a DEUX cas :
//   - le champ existe et vaut explicitement null
//   - le champ est totalement absent du document
// { champ: { $exists: false } } correspond UNIQUEMENT aux documents ou le champ est absent.
const countNull = db.hives.countDocuments({ remarque: null });
const countNotExists = db.hives.countDocuments({ remarque: { $exists: false } });
print("hives avec { remarque: null } : " + countNull);
print("hives avec { remarque: { $exists: false } } : " + countNotExists);
