# Registre des tâches — Inventaire Maggy

| ID | Priorité | Tâche | Statut |
|---|---|---|---|
| INV-001 | P1 | Comparer sources Maggy secours et Android, consolider main sans perte | Fusion réalisée ; non-régression à vérifier |
| INV-002 | P1 | Version 17.16 visible et workflow Maggy seul | Affichage, métadonnées et workflow réalisés ; compilation à vérifier |
| INV-003 | P1 | Simplifier ajout objet, photos, localisation, confirmation | Modifications réalisées ; tests à effectuer |
| INV-004 | P1 | Préserver plans, médias binaires, exports, audio, autorisations, navigation | À vérifier |
| INV-005 | P1 | Contrôles anti-Base64, intégrité, non-régression, signature APK | CI réussie ; recette réelle à faire |
| INV-006 | P1 | Compilation et validation sur téléphone | Compilation signée réussie ; validation téléphone à faire |
| INV-007 | P2 | Étudier mise à jour distante sécurisée hors ligne | À faire |
| INV-008 | P3 | Moteur générique, autres profils, création de plans et pièces | Reporté sur décision utilisateur |
| INV-009 | P2 | Actualiser Wiki et registres | En cours |

- INV-010 | P1 | V17.17 : simplification visuelle du formulaire | Code réalisé, recette à faire.
- INV-011 | P1 | Mise à jour intégrée : manifeste de version, téléchargement APK signé, vérification, confirmation Android, conservation des données | À faire.

- INV-012 | P1 | Distribution durable APK : workflow Release brouillon créé ; exécution, visibilité et accès à vérifier. Ne pas publier avant recette.
- INV-013 | P1 | Détection release : prototype JS créé, non activé ; tests, version dynamique, ouverture native et contrôle signature à réaliser.
- INV-014 | P1 | Pont natif version et ouverture navigateur créé ; compilation et tests à vérifier. Installation interne et contrôle certificat restent à faire.
- INV-015 | P1 | Vérification native APK candidate : méthode créée, non raccordée ; tests et téléchargement privé à faire.
- INV-016 | P1 | Téléchargement privé HTTPS et SHA256 : méthode créée ; raccordement, tests et installation à faire.
- INV-017 | P1 | Installateur Android raccordé côté natif ; compilation, FileProvider, activation JS et recette à faire.
- INV-018 | P1 | V17.18 module activé en validation ; CI, tests de bout en bout et publication contrôlée à faire. Indicateur indéterminé (pas de pourcentage).
- INV-019 | P1 | Tests automatisés découverte release ajoutés au workflow ; résultat à vérifier.
- INV-019 : CI découverte réussie (51328533293). INV-018 : compilation/signature réussies, recette téléphone en attente.
- INV-020 | P1 | Bandeau actions V17.19 développé ; CI, rendu tactile et confirmation abandon à valider.
- INV-021 | P1 | Automatisation publication par manifeste explicite réalisée ; première exécution V17.19 à vérifier.
- INV-021 : bloqué HTTP 403 création release (51349670498). Vérifier droits Actions ; ne pas contourner les restrictions.
- INV-021 | Reporté sur décision utilisateur : publication automatique bloquée HTTP 403 malgré droits Contents: write. Revenir aux APK signés manuels. Conserver développements ; prévoir désactivation du contrôle automatique et reprise éventuelle ultérieure.