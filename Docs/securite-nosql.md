# Protection contre l'injection NoSQL (QueenBee API)

## Audit du code (`main`)
- **Validation stricte (Pydantic)** : toutes les routes `POST /validation/*` et `POST /imports/*` valident les entrées via des modèles typés (`StrictModel`) avant tout accès base. Les objets opérateurs comme `{"$ne": null}` sont rejetés en `422`.
- **Requêtes paramétrées (`app/mongo.py`)** : aucun filtre MongoDB ne reçoit de dictionnaire brut issu de l'utilisateur (`_id`, `_cle_metier`, `find_one`, `sort`, `skip`, `limit` sont tous construits explicitement).
- **Enum sur les collections (`app/main.py`)** : `GET /donnees/{dataset}` restreint `dataset` à l'enum `Dataset`, empêchant l'accès à des collections arbitraires (`system.profile`, `admin`, etc.).

## Tests reproductibles (à lancer avec `docker compose up -d`)

### Test 1 : Injection d'opérateur `$ne` dans un `POST`
```bash
curl -i -X POST http://localhost:8000/validation/mesures \
  -H "Content-Type: application/json" \
  -d '[{"id": {"$ne": null}, "sujet_id": "RU-0142", "type": "temperature_interieure", "valeur": 34.5}]'
```

Résultat observé : HTTP/1.1 422 Unprocessable Content ("code": "format_invalide", "type": "string_type" sur body.0.id).

Test 2 : Tentative d'accès à une collection système

curl -i "http://localhost:8000/donnees/system.profile"


Résultat observé : HTTP/1.1 422 Unprocessable Content ("code": "format_invalide", "type": "enum" sur path.dataset).



Once you save that, commit and push:

```bash
git add Docs/securite-nosql.md
git commit -m "docs: correction du formatage markdown"
git push
```

