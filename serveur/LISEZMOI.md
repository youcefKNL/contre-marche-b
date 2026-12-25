# Serveur

Il garde la clé PRIM, partage les réponses entre tous les téléphones et respecte la limite de 1 000 demandes par jour. Il ne garde aucune adresse IP : elle sert seulement, en mémoire, à limiter les recherches trop nombreuses.

Mise en service, depuis ce dossier :

1. `npx wrangler login`
2. `npx wrangler deploy`
3. `npx wrangler secret put PRIM_CLE`, puis colle la clé quand elle est demandée. Elle ne s'écrit dans aucun fichier.
4. Copie l'adresse `https://contre-marche-b.….workers.dev` dans `docs/app/config.js`.
