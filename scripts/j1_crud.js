// J1-02 : CRUD de base sur les ruches et cycle de vie complet d'une inspection

print("=== 1. CREATION DE 3 RUCHES DISTINCTES ===");
const newHives = [
  {
    code: "RU-TEST-01",
    site: "Kolda-03",
    espece: "Apis mellifera adansonii",
    actif: true,
    tags: ["test", "ombre"],
    position: { type: "Point", coordinates: [-14.9501, 12.8801] }
  },
  {
    code: "RU-TEST-02",
    site: "Dakar-01",
    espece: "Apis mellifera adansonii",
    actif: true,
    tags: ["test", "soleil"],
    position: { type: "Point", coordinates: [-17.4401, 14.7001] }
  },
  {
    code: "RU-TEST-03",
    site: "Bouake-01",
    espece: "Apis mellifera scutellata",
    actif: false,
    tags: ["test", "colline"],
    position: { type: "Point", coordinates: [-5.0301, 7.6901] }
  }
];

const hiveResult = db.hives.insertMany(newHives);
print("Ruches inserees : " + Object.keys(hiveResult.insertedIds).length);

print("\n=== 2. CYCLE DE VIE D'UNE INSPECTION ===");

// CREATE
const insertInsp = db.inspections.insertOne({
  ruche_id: "RU-TEST-01",
  date: new Date(),
  etat: "surveillance",
  observations: [
    { type: "couvain", etat: "irregulier" },
    { type: "note", texte: "Inspection test J1-02" }
  ]
});
const inspId = insertInsp.insertedId;
print("CREATE - Inspection creee avec _id : " + inspId);

// READ
const foundInsp = db.inspections.findOne({ _id: inspId });
print("READ - Etat initial : " + foundInsp.etat);

// UPDATE
const updateInsp = db.inspections.updateOne(
  { _id: inspId },
  { $set: { etat: "bon" } }
);
const updatedInsp = db.inspections.findOne({ _id: inspId });
print("UPDATE - Documents modifies : " + updateInsp.modifiedCount);
print("UPDATE - Nouvel etat : " + updatedInsp.etat);

// DELETE (toujours deleteOne avec un filtre precis, jamais deleteMany sans filtre)
const deleteInsp = db.inspections.deleteOne({ _id: inspId });
print("DELETE - Documents supprimes : " + deleteInsp.deletedCount);
print("Verification apres suppression : " + db.inspections.findOne({ _id: inspId }));

print("\n=== NETTOYAGE DES 3 RUCHES DE TEST ===");
const cleanHives = db.hives.deleteMany({ code: { $in: ["RU-TEST-01", "RU-TEST-02", "RU-TEST-03"] } });
print("Ruches de test nettoyees : " + cleanHives.deletedCount);
