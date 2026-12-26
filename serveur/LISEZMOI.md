# Serveur

Il garde la clé PRIM, partage les réponses entre tous les téléphones et respecte les quotas de PRIM (900 demandes par jour et par service, sur 1 000 autorisées). Pour les trains, 300 demandes sont réservées aux suivis de mission, toutes les 30 s ; les autres sont étalées sur la journée. Il ne garde aucune adresse IP : elle sert seulement, en mémoire, à limiter les recherches trop nombreuses.

Mise en service, depuis ce dossier :

1. `npx wrangler login`
2. `npx wrangler deploy`
3. `npx wrangler secret put PRIM_CLE`, puis colle la clé quand elle est demandée. Elle ne s'écrit dans aucun fichier.
4. Copie l'adresse `https://contre-marche-b.….workers.dev` dans `docs/app/app.js` (SERVEUR) et dans la règle connect-src de `docs/app/index.html`.
