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

V17.20 — refonte validée 23/12/2026, lots courts en mode instantané, APK manuel. V17.19 installée (capture 17 objets). INV-022 accueil : ajout prioritaire, accès inventaire/plans, PDF et exports, statistiques repliées, catégories mosaïque. INV-023 plans : fixe sur trois niveaux, liste indépendante, séparation ajustable, recherche, filtre avec objets, synchronisation plan/liste, plein écran, commandes compactes, édition menu, noms étages naturels. INV-024 inventaire : recherche fixe, cartes compactes, favoris, liste/mosaïque mémorisées, tri, sélection multiple, valeurs facultatives. INV-025 documents : PDF configurable, export médias/tableaux, sauvegarde/restauration, historique et rappel après audit existant, test progressif en avancé. INV-026 suspendre recherche automatique de release sans supprimer code. INV-027 tests ressources, régression, signature et recette téléphone. Tous à réaliser sauf validation des orientations. Préserver données, plans, ressources et fonctions existantes. Reprise : lire registres, vérifier main, traiter un lot à la fois, compiler V17.20 après intégration.

INV-023 : structure plan/liste, recherche sans accents, filtre occupé, sélection pin vers liste, noms étages réalisés (62eda004, 96f99eec, 820d7c21). Premier toucher pin sélectionne, second ouvre ; ligne ouvre directement. Reste synchronisation inverse, séparation ajustable, plein écran, menu édition, contrôle hauteur réelle et tests. INV-026 : script updater désactivé, source conservée. Version encore 17.19, ne pas distribuer les builds intermédiaires.

INV-023 : compléments commits 7e94e19e, ff5ae660 : curseur hauteur liste (15–45dvh), sélection bidirectionnelle avec chevron ouverture directe, mode agrandi interne (pas fullscreen natif), menu édition et commandes compactes. Tests visuels/tactiles et géométrie à faire ; vérifier hauteur disponible et accès édition. Prochain lot accueil INV-022.

INV-022 : accueil refondu commits 1c2ff3b6, 692729f0. Ajout, inventaire, plans, PDF direct, accès settings exports, catégories deux colonnes, statistiques repliées. Export médias dédié à raccorder lors INV-025 ; vérifier navigation active, rendu, pictogrammes et statistiques. Pas de recette. Prochain lot INV-024 inventaire.

INV-024 : première refonte inventaire commits 034692de, 3d435501. Recherche permanente, bandeau sticky, cartes compactes, valeurs masquées, mosaïque 4:3, tri localStorage ; filtres/favoris/sélection existants conservés. Vérifier hauteur header, navigation, préférence mosaïque existante, option affichage valeurs et appui long encore à traiter. Tests non effectués. Prochain lot documents INV-025.

INV-025 : refonte documents commits 5e84c279, 5fce4c80. Périmètre PDF (tout/étage/pièces/catégories), ZIP documents avec photos originales disponibles et justificatifs sélectionnés, accès accueil raccordés, date dernière sauvegarde enregistrée (pas preuve de présence fichier), sauvegarde progressive déplacée en avancé. Historique, rappel, simplification options PDF et vérification restauration restent à traiter. Tests non effectués. Prochain lot audit intégration et régression INV-027, vérifier tous les points ouverts avant versionnage.

INV-024 finitions commit 5dbdb039 : appui prolongé 650 ms, annulation mouvement >10 px, sélection existante réutilisée ; option valeurs mémorisée, masquée par défaut. Syntaxe scripts inline OK, recherche statique data:image base64 HTML négative. Tests tactiles et contrôle complet ressources CI à faire. INV-025 historique/rappel encore ouverts ; ne pas annoncer validation finale.

INV-025 finitions 07dd63de : historique local des 30 exports natifs vérifiés, partage après vérification présence, rappel interne après 7 jours, PDF personnalisé par défaut sans valeurs, profils conservés. Historique non rétroactif, pas de notification Android. Syntaxe OK. Reste recette, contrôle intégrité ZIP/PDF, audit ressources et compilation. V17.19 toujours version installée de référence.

V17.20 candidat livré : commit source 0990a42d49b6cd4a66aed144c668d935245d9370 ; intégrité 51382600409, audit 51382600543, Android 51382600487 tous success. APK signé par workflow permanent, artefact https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51382600487/artifacts/17683483979 (13078699 octets, expiration 2027-03-23). INV-027 recette téléphone encore ouverte ; installer sans désinstaller V17.19, sauvegarder avant, vérifier données, plans, accueil, inventaire, exports et historique. V17.19 reste référence utilisateur validée.

INV-028 P1 — V17.21 : retour utilisateur V17.20, suppression curseur et plein écran, liste dimensionnée selon menu réel, sélection remontée dans liste sans défilement global. Commits 0bef968c, 473e8a74. Syntaxe JS vérifiée, recette trois étages et CI à confirmer. Conserver V17.20 comme candidat précédent.

INV-029 P1 — V17.22 : refonte Documents et sauvegarde validée utilisateur. Quatre actions principales : PDF, export documents, sauvegarde complète ZIP unique avec enregistrer/partager, restauration guidée avec contrôle et confirmation. Historique sous lien discret dépliable « Retrouver mes précédents exports ». Options avancées fermées par défaut, conserver outils JSON/CSV/Excel/rapports/progressif existants. Pictogramme bouclier avec coche pour sauvegarde, y compris navigation basse, ressource SVG externe relative, sans Base64. Auditer fonctions existantes et contenu ZIP avant intégration. Statut : orientation validée, développement et tests à réaliser.

INV-029 V17.22 : double parcours validé, intégré commits ee307cad, 0eb5c4b7, 6bc8c44c, 6cf6f556. Réutilisation export63, profils et deux présentations existantes, sommaire interactif conservé ; pas de troisième présentation ni désactivation sommaire à ce stade. Sauvegarde ZIP archiveEntries vérifiée via readZip61/validate61 avant enregistrement natif et partage existant ; rapports historiques non inclus dans archive de données. Restauration ZIP accessible directement, formats techniques repliés, bouclier SVG externe. Syntaxe JS OK avant versionnage ; CI et recette téléphone à confirmer. INV-028 corrections plans incluses. Ne pas annoncer validation finale avant tests.

V17.22 — CI réussie sur 90a4c082e5cf626906762a405a4a81cbab0f8c33 : intégrité 51391236386, audit 51391236495, Android 51391236437. Artefact 17687666191, https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51391236437/artifacts/17687666191 ; expiration 23/03/2027. Recette utilisateur INV-028/029 en attente, préserver V17.20. APK non inspecté indépendamment.

INV-030 — Correction utilisateur : disquette dans navigation basse, bouclier conservé carte sauvegarde. SVG externe save-1723.svg, masque CSS currentColor 25px, épaisseur 1.7 identique menu. Commits 3c4e1ee7, 585c8243, c0bc5bea. Intégré source, recette et compilation prochaine version à confirmer.

INV-031 P1 — V17.23 : validation utilisateur de la finition ergonomique générale : accueil compact avec pictogrammes, plans sans espace vide et commandes accessibles, filtres groupés et pied fixe, tri actif avec pictogrammes, catégories vides masquées par défaut (préférence mémorisée, respecter masquage manuel), gestion visibilité par œil, documents compacts, aide thématique actualisée, paramètres compacts et version APK unique. INV-030 disquette déjà intégrée. Préserver fonctions, données, plans et V17.22. Statut : validé utilisateur, réalisation et recette restantes.

INV-031 lot 1 : commit 3d8cb087 : visibleCats1723 filtre activeCats26 selon préférence locale, accueil et mosaïque, suppression valeur/tiret mosaïque, pluriels, scroll initial plans remis à zéro. Syntaxe JS OK. Vérifier rendu plan et persistance préférence ; autres révisions et CI finale restantes.

INV-031 lot 2 : 7aa9909c, 6c203d1b, 8735c436. Tri groupé six options, pictogrammes SVG externes, filtres titres et pied sticky, gestion catégories pictogrammes et yeux en complément des cases existantes, CSS plans. Syntaxe JS OK. Restent segmentation étage et regroupement avancé, contrôle visibilité après échec commit, filtres visibilité gestion catégories, recette visuelle et CI ; accueil/documents/aide/paramètres à traiter.

INV-031 lot 3 : 97fc91f0, cc1ae80a, 6194c60c : pictogrammes externes accueil/documents, CSS compact, mosaïque accueil 3 colonnes, date sauvegarde raccourcie, suppression double version dans paragraphe paramètres. Syntaxe JS OK. Rendu réel, aide/paramètres, finitions filtres et catégories, tests et versionnage final restent à réaliser.

INV-031 lot 4 : b8a097f2, 50ff0db1, dddf7487 : aide thématique avec SVG externes, recherche pleine largeur, réglages compacts, filtre visibilité catégories et rafraîchissement après commit. Syntaxe JS OK. Restent vérification exacte options tri, segmentation étages, regroupement paramètres et actualisation textes aide, audit des ressources et recette CI avant livraison. Ne pas considérer les maquettes entièrement réalisées.

INV-031 lot 5 : c4ed7cc3, 06b7eb42. Sélecteur étage direct synchronisé via rooms22, six clés tri vérifiées, aide accueil/ajout actualisée. Version 17.23. Paramètres compactés mais regroupement complet en accordéons non réalisé ; aide export/sauvegarde à relire. Qualification CI et recette téléphone nécessaires.

INV-031 qualification V17.23 : source 63fcd029 ; Resource integrity 51401536575, Audit inventaire 51401536512, Android APK test 51401536598 tous success. Artefact 17692435777, 13083022 octets, expiration 2027-03-23, SHA256 archive 0f1bf53d37c402776ca0188b8f569ad53174bcb082bc7e061d67f29ba75d21ee. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51401536598/artifacts/17692435777 . Livraison test utilisateur, pas de validation téléphone ni inspection indépendante APK. Écarts restants accordéons paramètres, aide export/sauvegarde, finitions ergonomiques à vérifier. V17.22 secours.

INV-032 P1 — V17.24 : retour utilisateur V17.23, liste pièces native trop longue. Proposition étage puis pièce validée. Commit 55839d7e : roomPicker1724, roomOptions1724, changeRoomLevel1724, conservation name=room et identifiants, tri français, mémoire étage, présélection pièce existante. Syntaxe JS OK. Tests création/modification, ajout depuis plan, changement étage et sauvegarde à réaliser. Version non livrée.

INV-033 P2 V17.24 : fond blanc splash signalé. Script configure_android.py harmonise thème de lancement Android avec background_color du manifeste #F5ECD8. Logo inchangé. Compilation et vérification visuelle démarrage à froid requises ; correspondance pixel du logo non mesurée.

INV-034 V17.24 : refonte fiche approuvée, commits 6b108847 et 8fc4a942. Trois étapes, catégorie avant localisation, propriétaire encadré, complément dépliable, confirmation retour accueil, continuité saisie. Syntaxe JS OK. INV-032/033/034 à qualifier ensemble, tests CI et téléphone requis. V17.23 secours.

INV-034 qualification : Android run 51404540086 échec assertion room dans test_inventory_1715.cjs ; audit et ressources OK. Correctif 2f4b50a7 conserve assertion champ room via helper et ajoute tests VM filtrage, tri, présélection, mémoire, changement étage. CI à confirmer. INV-035 P2 à examiner : npm install signale 3 vulnérabilités (1 high, 2 critical), ne pas appliquer audit fix --force sans analyse.

V17.24 qualification CI réussie source 3a3a8e8b : audit 51412331462, ressources 51412331402, Android 51412331333 success. Artefact 17696682756, 13083736 octets, expiration 2027-03-23, SHA256 archive 84523d720aacba5f78d647a29f302438ca94f00c5dbbe04ae536b53525aebd58. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51412331333/artifacts/17696682756 . INV-032/033/034 livraison test, recette téléphone en attente. INV-035 ouvert. V17.23 secours.

INV-036 V17.25 consolidation accueil validée pour développement : commits 37f604c2, 1a1e8ec3, d21971f6, 98322959. CSS accueil centralisé, doublons finish retirés, titres compacts, cartes centrées, Toutes, compteur hors catégories affichées, SVG électroménager. Syntaxe JS OK avant CSS. Pictogramme Collections original conservé, harmonisation graphique à vérifier. Recette visuelle et CI à confirmer. Plans et inventaire signalés non conformes V17.24, à consolider séparément. Pas de livraison intermédiaire ni versionnage final.

INV-037 V17.25 consolidation Plans : capture V17.24 montre espace vide et commandes invisibles. Commits a4a1c5f2, cefdd697 : CSS plan centralisé, onglets non sticky, commandes non compressibles, pastilles 19px, recherche compacte, liste indépendante. Coordonnées et moteur zoom inchangés. Vérifier rendu réel, chevauchements résiduels, accessibilité tactile, plan entier à zoom 100%, dernière ligne et menu édition. CI/recette non confirmées. Pas de livraison intermédiaire.

Décision utilisateur : livraisons par deux pages maximum, V17.25 limitée à Accueil et Plans (INV-036/037). Recette téléphone avant lot suivant. Inventaire et autres écrans reportés. V17.24 secours. CI et conformité visuelle à confirmer.

V17.25 livraison ciblée Accueil/Plans : source 7fd123087c, CI ressources 51424985092, audit 51424985063, Android 51424985039 tous success. Artefact 17700722836, 13084544 octets, expiration 2027-03-23, SHA256 e7c1bacd6cdfe24cf4aa375ec9e85456899bd1e53d4668048067360d25e5aaaa. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51424985039/artifacts/17700722836 . Validation visuelle utilisateur en attente ; V17.24 secours. Aucun autre écran à modifier avant recette.

23/12/2026 — V17.25 : utilisateur valide explicitement Accueil et Plans sur téléphone. INV-036/037 : développement, CI et validation utilisateur acquis. Prochain lot proposé V17.26 : Inventaire et création objet (compacité, propriétaire, complément et footer). Ne pas modifier Accueil/Plans sans nouvelle demande. Validation détaillée des fonctions non explicitement attestée.

INV-038 V17.26 lot utilisateur validé : inventaire et création objet uniquement. Commits e57ace81, 0ec42531, 8ff185d1. Recherche avant outils, trois boutons, sélecteur explicite, compteur, CSS création ciblé. Syntaxe JS OK. CI et recette visuelle à confirmer. Accueil/Plans V17.25 validés, inchangés. V17.25 secours.

V17.26 INV-038 : CI réussie source f98d6175ead4e74f1761302985d1a13797cb5ba8 ; audit 51426937981, ressources 51426938020, Android 51426938100. Artefact 17702132841, 13086088 octets, expiration 2027-03-23, SHA256 efc3e02bfafdd23e723ffa90e4a44df12aa6dfe468a83a6465f6a6a493829b62. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51426938100/artifacts/17702132841 . Recette utilisateur Inventaire et création objet en attente. V17.25 secours.

INV-039 V17.27 : utilisateur autorise lot consultation objet et documents/sauvegarde. Commits cef7d17b, 9323696d, ac06a4a0. Consultation compacte, identité directe, rubriques vides masquées uniquement en lecture, gestion photos en modification, icônes externes, date après sauvegarde native vérifiée. Syntaxe JS OK. CI, recette visuelle, export PDF et sauvegarde/restauration sur données test à confirmer. V17.26 recette inventaire/création non explicitement confirmée ; V17.25 Accueil/Plans validés. Aucun changement fonctionnel voulu sur ces quatre écrans. V17.26 secours.

V17.27 INV-039 : CI réussie source 2783d679cba5ea6a428c5928953d53da6222463e ; ressources 51428631192, audit 51428631133, Android 51428631180. Artefact 17703106553, 13087841 octets, expiration 2027-03-23, SHA256 1d713d069886961df6525eb832e623eadc6ccb51da43c76a6ec536bf1e51272f. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51428631180/artifacts/17703106553 . Recette visuelle et sauvegarde/restauration réelle en attente. V17.26 secours.

INV-040 V17.28 : utilisateur valide fiche unique directement modifiable, sans mode consultation. Commits 2a118df5, fa747df4, 4c03f0d3. Champs et moteur conservés, identité ouverte, propriétaire et compléments dépliables, photo en tête, favori enregistré avec fiche, garde fermeture, soumission inchangée bloquée (aria-disabled et garde submit). Syntaxe JS OK. CI et recette téléphone à confirmer, notamment changements médias asynchrones, partage et abandon. V17.27 secours ; sauvegarde/restauration V17.27 encore à valider. Aucun autre écran ciblé.

V17.28 INV-040 : source 7604e24d573d92dd1572042f6f0b0e619d8bed04 ; Android 51430882813 et ressources 51430882327 success ; audit 51430882399 : in_progress / null. Artefact 17703847625, 13086950 octets, expiration 2027-03-23, SHA256 3ffa90ac2848c3da7e4fa9dfceb086c509943db2d36ad196f408763be96e90d2. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51430882813/artifacts/17703847625 . Recette utilisateur en attente, V17.27 secours.

INV-041 P1 — Validé utilisateur, à réaliser V17.29 : fiche unique compacte, gestion photo superposée, identité compacte, emplacement précis dépliable si vide, propriétaire remonté, résumés vides masqués, chevrons droite, pictogramme monétaire, footer conservé ; correction pictogramme sauvegarde blanc.
INV-042 P1 — Validé utilisateur, à réaliser V17.30 après recette V17.29 : paramètres en lignes avec pictogrammes, valeurs actuelles et sous-menus, version simplifiée ; aide mosaïque compacte, recherche/en-tête fixes, textes actualisés, conserver toutes options et sujets existants. Maquettes illustratives, pas de nouvelles options inventées. V17.28 installée et captures examinées, recette fonctionnelle non complète.

INV-041 V17.29 développé : commits 43b78fb4, 27be5d20, 7699b6a6. Fiche existante compacte, photo toggle superposé, propriétaire remonté, emplacement dépliable, résumés vides masqués, chevrons et monnaie, contraste sauvegarde. Syntaxe JS OK. CI et recette téléphone en attente. V17.28 secours. INV-042 paramètres/aide validés mais reportés V17.30 après recette. Sauvegarde/restauration réelle encore à tester.

V17.29 INV-041 : CI réussie source 6ce969d558c485e456d80c18a84fe3130fd4ebb4 ; ressources 51436784741, Android 51436784889, audit 51436784855. Artefact 17705858294, 13088947 octets, expiration 2027-03-23, SHA256 640472c37b1bb1fc62e5103489ff68b01d6f2d37267223eb61ef48e9f209217f. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51436784889/artifacts/17705858294 . Recette téléphone en attente. V17.28 secours. INV-042 paramètres/aide ensuite.

INV-042 V17.30 développé : commits 559571ca, 74a77e7b. Paramètres lignes groupées, sous-menu thème, boutons existants conservés, aide 19 chapitres, recherche sticky, mosaïque compacte, textes fiche/photos/voix actualisés. Syntaxe JS OK. Valeur actuelle affichée pour thème seulement ; autres valeurs à vérifier/compléter si nécessaire. CI et recette téléphone en attente. V17.29 CI réussie, utilisateur autorise poursuite mais recette détaillée non confirmée. Sauvegarde/restauration réelle à tester.

V17.30 INV-042 : CI réussie source 117aa283cd32384d520a5a7a6417418b681bf0e4 ; ressources 51438525673, audit 51438525609, Android 51438525610. Artefact 17705739157, 13091092 octets, expiration 2027-03-23, SHA256 9bbf2763a0a61a94f6260a65b28d0feaf68e1d306fece1c89bf21392051bf6f4. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51438525610/artifacts/17705739157 . Recette smartphone en attente, V17.29 secours. Vérifier affichage des préférences actuelles et sauvegarde/restauration réelle.

INV-043 P1 V17.31 : demande utilisateur corriger titre/croix masqués dans aide générale et retirer seulement aide contextuelle titre Inventaire. HTML commit 70e806e7, en-tête flex hors contenu scrollable, recherche sticky top 0, exclusion décorateur ciblée. Syntaxe JS OK. CI et recette téléphone en attente. V17.30 secours.

V17.31 INV-043 : CI réussie source bca1191a9f892253c9d568bc0d11fae4ca8a412a ; ressources 51441447459, audit 51441447424, Android 51441447537. Artefact 17709495445, 13091528 octets, expiration 2027-03-23, SHA256 b80f7b6bee68f5f58ab6abe2a3e3163c974d3da702ebf3d3055e2589c651e774. https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51441447537/artifacts/17709495445 . Recette smartphone en attente, V17.30 secours.
