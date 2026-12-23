# Registre de reprise — Inventaire Maggy

## 23 décembre 2026
Décision utilisateur : recentrer sur Maggy, plans existants du château de Savignac-Mona, usage simple. V17.16 cible, main seule branche active à terme. Ne pas supprimer les branches historiques. APK installé déclaré 17.15 (objets de test). Les workflows dev-apk-android, maggy-secours et dev-inventaire-generique portent tous 17.15 ; compilation exacte non identifiée.

## Références historiques
- dev-apk-android : 5a1fdf4088ad401cea7153d4a1cd892e183ef733
- maggy-secours : 772cea4cd87895aacf04d06b9cb1f8aa93e0c994
- dev-inventaire-generique : 3c09aa51a8c43bdf6cdac4f1537ec479f06a6727
- main avant consolidation : 0bc3e727274e6818a614c1b31c370232d805360c

## État
Décisions validées ; consolidation, refonte, compilation et tests non réalisés. Configuration Capacitor webDir maggy. Ne pas présumer de mise à jour distante. Wiki consulté, pas de fiche V17.15 retrouvée.

## Prompt de reprise
Reprendre Inventaire Maggy V17.16 dans didoun31770-ui/inventaire-patrimoine. Lire les deux registres et vérifier GitHub. Consolider main depuis les sources Maggy récentes sans perdre les acquis, conserver les plans et ressources séparées, archiver les profils génériques, simplifier ajout/photo/localisation/enregistrement, afficher version, compiler Maggy seule, vérifier signature, anti-Base64, intégrité et non-régression. Travailler par petits lots en mode instantané. Distinguer tests et validation utilisateur.

## Consolidation du 23 décembre
Fusion PR #1 réussie, commit 37b155f6e9e7d422289b496a5bdaea90f08f1836. Socle retenu dev-apk-android (188 commits), maggy-secours ancêtre de 15 commits ; générique 78 commits ultérieurs reportés. main contient désormais le socle Android. Tests et compilation V17.16 non réalisés.

## Lots 5–6
Commits 2d8a5f02 (bandeau V17.16, titre et paramètres), ed9038a8 (version.json interface 1.67.16, APK cible 17.16), 2745fe12 (accès direct formulaire rapide, libellés, propriété repliée). Contrôle statique anti-images embarquées sur HTML modifié réussi. Workflow encore 17.15 et déclenchement dev-apk-android ; à adapter après refonte. Aucun APK compilé ni test fonctionnel exécuté. Restent photos, bouton unique et confirmation, vérification des acquis.

## Lot 7–8
Commit a8506f51 : commandes photo compactes, galerie après commandes, bouton unique pour nouvel objet, confirmation après commit réussi avec ajout suivant (pièce/catégorie/propriétaire), consultation ou retour. Correction du libellé de l'éditeur de pièce accidentellement touché au lot précédent. Vérifications statiques : champs conservés, bouton unique, ordre photo, confirmation après commit, absence de ressources embarquées détectées dans HTML. Commit e9e1a866 : workflow main, APK 17.16, Maggy seule. Compilation et tests CI à vérifier, pas de validation utilisateur.

## Validation CI V17.16
Commit testé 82f61dd4f2fe2216707d7a6714716d8069d35e61. Intégrité 51324622233, audit Chromium 51324622309, compilation et signature 51324622308 : succès. Artefact https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51324622308/artifacts/17657124815 (expiration 23 mars 2027). Validation téléphone et ergonomie utilisateur encore attendues. APK non inspecté indépendamment du CI.

## V17.17 — retour utilisateur
V17.16 installée et formulaire constaté par capture, ergonomie non définitivement validée. V17.17 : CSS séparé quick-add-1717.css, simplification visuelle et libellés, commits b2b1d431 et b90fd583. Compilation et recette à vérifier. Point de retour V17.16 : 82f61dd4. Mise à jour intégrée APK à développer séparément.

## Distribution durable
Workflow manuel maggy-release.yml créé (9ef2555e), vérifie run main réussi, signature, package, version, SHA256 et crée une Release brouillon. Non exécuté. Publication après recette utilisateur. Vérifier visibilité du dépôt et accès sans compte avant mécanisme client. Mise à jour native et contrôle certificat identique à l'application installée restent à développer.
Dépôt public confirmé. update-check.js créé (3efd83fc), prototype non chargé : compare version, filtre releases officielles, propose téléchargement. À tester et remplacer window.open par ouverture native fiable, version dynamique, contrôle certificat et SHA256, gestion hors connexion et démarrage. Aucun téléchargement ni publication effectués.
V17.17 CI réussie, artefact 17660620291 run 51326696850. Pont MaggyUpdatePlugin créé et enregistré, lecture version native et ouverture navigateur URL officielle. JS adapté, toujours non chargé. Pas de vérification indépendante du certificat avant installation ni téléchargement interne. Tests natifs et activation à faire.
Commit 3467f6a : méthode native privée verifyCandidate compare package, versionName, versionCode croissant et certificats installés. Non appelée à ce stade ; téléchargement privé, SHA256, installation et tests restent nécessaires.
Commit 83ba09a9 : méthode privée downloadVerified, HTTPS avec liste d'hôtes, redirections limitées, cache privé, limite 100 Mio, SHA256 et verifyCandidate, nettoyage en échec. Non raccordée au JS ; source empreinte, exécution hors thread UI, installation Android et tests restent à faire.
Installation native raccordée : installUpdate, thread dédié, autorisation sources inconnues, FileProvider et cache maggy-updates. Compilation/configuration FileProvider à vérifier. JS non activé ; SHA256 issu de release, progression, nettoyage après installation et tests restent à faire.
V17.18 validation : JS raccordé installUpdate avec digest SHA256 asset GitHub obligatoire, permission Android, indicateur indéterminé, contrôle différé 8s si aucun dialogue, commande paramètres. Script chargé, version interface 1.67.18 et APK 17.18. CI et recette non vérifiées. Tester absence de release, hors ligne, autorisation, téléchargement signé, conservation données ; nettoyer cache après installation. Pas de release publiée.
Tests JS de découverte ajoutés scripts/test_maggy_update.cjs (a1e23645), workflow bd8d7eca. 11 scénarios simulés, résultat CI à vérifier. Ne teste pas téléchargement natif ni installation réelle.
V17.18 : compilation Android 51328533293 réussie, tous les steps succès dont test_maggy_update, artefact 17660242445, expiration 2027-03-23. Référence test https://github.com/didoun31770-ui/inventaire-patrimoine/actions/runs/51328533293/artifacts/17660242445 . Installation utilisateur non confirmée. Prochaine étape : recette V17.18 puis publication contrôlée V17.19.
V17.19 : bandeau création Annuler/Enregistrer 1:2, hauteur min 64 CSS px, pictogrammes, Annuler appelle requestClose56. Version interface 1.67.19, APK 17.19. Commits cc9440ee, f61389de, 3fc011d8, 911d8213. Compilation, rendu téléphone, confirmation abandon et publication release à vérifier. V17.18 capture formulaire reçue, recherche mise à jour non confirmée.
Publication automatisée via push ciblé release-maggy.json ; workflow a9aececc, demande V17.19 run 51346883164 publish=true pour recette. Publication effective à vérifier ; dépôt public.
Publication V17.19 : run 51348026083 échec sdkmanager absent ; corrigé 481f1f2f. Run 51349670498 SDK, APK, signature et version validés, création release refusée HTTP 403 Resource not accessible by integration malgré contents: write. Vérifier politiques Actions et permissions du dépôt avant nouvelle tentative.
Décision utilisateur 23/12/2026 : suspendre la publication automatisée et revenir aux APK signés installés par-dessus la version existante. Troisième tentative 51362349493 : Contents: write confirmé, HTTP 403 persistant. Aucun PAT à créer pour le moment. Conserver code updater et workflow pour reprise future ; désactiver le contrôle automatique dans une prochaine version si nécessaire. APK V17.19 validé run 51346883164, artifact 17668541943 ; validation téléphone en attente.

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
