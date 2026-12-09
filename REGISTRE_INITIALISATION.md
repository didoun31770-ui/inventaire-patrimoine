# Registre évolutif des paramètres d’initialisation

Statut : cahier des charges vivant, non assimilable à une fonctionnalité livrée.
À actualiser à chaque extraction d’un élément spécifique d’un profil.

| Paramètre | Initialisation | Consommateurs | État |
|---|---|---|---|
| Nom du patrimoine | Facultatif ; repli Inventaire patrimonial | En-têtes, PDF, livrets | Profil implémenté ; saisie utilisateur à valider |
| Nom de l’application | Facultatif | Interface ; identité Android compilée distincte | Profil implémenté |
| Logo PNG/JPEG | Facultatif | Interface, PDF, livrets | Ressource de profil ; import local à développer |
| Sous-titre | Facultatif | Documents | À développer |
| Bâtiments | Configurable | Arborescence, filtres, PDF | À valider |
| Niveaux et pièces | Configurable | Navigation, localisation, PDF | À valider |
| Espaces extérieurs | Facultatif | Localisation | À valider |
| Plans par bâtiment et niveau | Facultatif | Navigation, PDF | Import existant ; généralisation à valider |
| Zones de pièces sur plans | Facultatif | Navigation, surbrillance PDF | À valider |
| Propriétaires | Configurable | Attribution, filtres, PDF | Profil existant ; édition à valider |
| Bénéficiaires | Facultatif | Transmission, livrets | À valider |
| Catégories | Valeurs communes modifiables | Classement, filtres | À valider |
| Répertoire de stockage | Nécessaire sur Android | Données et médias | Sélection existante ; isolation à valider |
| Autorisations Android | Selon usage | Caméra, micro, stockage | À valider sur appareil |
| Sauvegarde existante | Facultatif | Restauration, migration | À valider |

## Assistant de première ouverture
1. Choisir nouvel inventaire ou restauration d’une sauvegarde.
2. Identité : nom du patrimoine, nom affiché, logo facultatif.
3. Lieux : bâtiments, niveaux, pièces, espaces extérieurs ; plans facultatifs.
4. Personnes : propriétaires, bénéficiaires facultatifs.
5. Stockage et autorisations nécessaires, puis récapitulatif et ouverture.
Toutes les étapes de personnalisation sont facultatives, sans exception. Un bouton « Commencer directement » permet de quitter l’assistant dès son premier écran ; « Passer » est disponible à chaque étape. Aucun logo, propriétaire, bénéficiaire, bâtiment, niveau, pièce ou plan ne conditionne l’accès à l’inventaire. Les réglages restent accessibles ultérieurement. Seule la disponibilité d’un stockage persistant est une nécessité technique pour enregistrer sur Android ; expliquer cette distinction sans imposer de personnalisation. Les objets sans propriétaire, bénéficiaire ou localisation doivent être enregistrables, avec libellés de repli non désignés. Ne créer aucune attribution fictive. Tester le parcours intégralement ignoré, la création d’un objet minimal, puis l’enrichissement ultérieur sans perte de données. Préserver les données existantes ; ne pas relancer l’assistant pour un profil préconfiguré ou une migration déjà initialisée. Ne pas demander de permissions sans nécessité.

## Contrat de migration
Pour chaque extraction : inscrire le paramètre, sa source de profil, son emplacement utilisateur, ses consommateurs, sa valeur de repli, sa persistance et les tests Maggy/Vierge. Une ligne ne devient validée qu’après vérification fonctionnelle. Les ressources utilisateur restent dans le stockage local, séparées du code et référencées sans images Base64 ni Data URI. Aucun média utilisateur sur GitHub. Les logos importés ne changent pas automatiquement l’identité Android ni l’icône du lanceur. Sans plan, conserver la localisation textuelle. Préserver les modèles PDF, les liens et la mise en page. Ne jamais écraser une personnalisation lors d’une mise à jour.

## Isolation hors ligne
Le cache PWA est propre au profil et au périmètre de déploiement. Seuls les plans déclarés par le profil sont précachés. Aucun paramètre supplémentaire à demander à l’utilisateur. Validation hors ligne sur appareil à effectuer.

## Libellés des lieux
Les identifiants internes des niveaux restent stables. Les sélecteurs de pièces et les rapports utilisent le libellé bâtiment · niveau, puis la pièce. Aucun champ supplémentaire à saisir. Vérifier les exports et filtres avec deux bâtiments comportant chacun un RDC, ainsi que les anciens niveaux Maggy.

## Typologie des propriétaires
Les propriétaires personnalisés peuvent être qualifiés de personne physique, personne morale, propriété conjointe ou type non précisé. Les anciens enregistrements sans type restent valides. Le type est facultatif dans l’assistant. Une propriété conjointe est actuellement un libellé de propriétaire, pas une ventilation juridique de quotes-parts. Les bénéficiaires restent distincts. Tests de persistance et de restauration à réaliser.

## Transmission et bénéficiaires
Le registre des destinataires existe déjà dans les données locales (`recipients38`), indépendamment des propriétaires. L’assistant pourra proposer de le préremplir facultativement, sans créer d’attribution automatique. Les identifiants restent stables lors du renommage ; les doublons de noms sont refusés. Les messages et souvenirs restent privés, et la désignation ne vaut pas testament. Les tests de restauration et de confidentialité restent nécessaires.

## Nom du patrimoine personnalisable
Le nom est modifiable dans Réglages → Identité du patrimoine et stocké dans `state.identity.propertyName`. Le nom initial du profil reste le repli. Les en-têtes et les exports reçoivent le nom effectif, sans modifier l’identité Android. Import de logo local et tests de restauration à réaliser séparément.

## Logo : stockage binaire préparatoire
Deux fonctions natives permettent d’enregistrer et relire une image PNG/JPEG par référence et empreinte SHA-256, sans Data URI. Limite provisoire 10 Mo. Le pont Android existant transporte les octets encodés, sans les intégrer au code ni aux métadonnées. Avant activation de l’import, adapter les sauvegardes portables historiques qui hydratent les références en Data URI, et prévoir le stockage PWA. Aucun changement de logo utilisateur n’est encore activé.

Tests automatisés ajoutés au coordinateur d’archives natives : référence du logo dans les métadonnées, présence dans la liste des médias, lecture binaire, refus d’un format invalide, détection d’altération et de fichier manquant. Exécution CI à confirmer. Ce test ne constitue pas encore une restauration ZIP réelle sur Android.

## Import du logo Android
Import PNG/JPEG activé dans Identité du patrimoine sur Android uniquement, avec décodage préalable, stockage par référence, affichage via URL objet et réutilisation dans les PDF modernes et les deux moteurs canvas. Le JSON portable historique est bloqué en présence d’un logo personnalisé avec indication d’utiliser le ZIP natif, pour éviter une conversion Data URI. PWA et tests de bout en bout restent à réaliser.

## Nom affiché de l’application
Champ facultatif dans Identité du patrimoine, conservé dans `state.identity.appName`, avec repli sur le profil. Le bandeau, le titre de page et le rapport HTML utilisent le nom effectif. Le nom du lanceur Android et le manifeste PWA restent des paramètres de compilation, non modifiés par ce réglage. Tests CI et téléphone à confirmer.

## Bâtiments et niveaux : cohérence des noms
Les contrôles de création et de renommage refusent les doublons de bâtiments et les doublons de niveaux dans un même bâtiment (comparaison insensible à la casse). Deux bâtiments peuvent avoir chacun un RDC. Les contrôles de bâtiments supplémentaires sont également accessibles au profil Maggy générique, sans modifier ses niveaux historiques ni ses plans. Les branches de secours restent exclues. Tests fonctionnels à confirmer.

## Plans : stockage binaire préparatoire
Le stockage d’images natif accepte désormais explicitement le dossier Plans, avec les mêmes contrôles PNG/JPEG et SHA-256 que les logos. Tests ajoutés pour la référence par niveau et son inclusion dans l’archive. L’importateur historique et ses consommateurs synchrones ne sont pas encore remplacés ; WebP et PWA restent à traiter. Aucun plan Maggy modifié.

## Plans binaires : raccordement initial Android
Les imports PNG/JPEG natifs utilisent le dossier Plans et des références vérifiées. L’affichage cartographique résout les références en URL objet ; les plans historiques restent lisibles. Le JSON portable est bloqué si un plan binaire est présent. Les PDF synchrones peuvent encore manquer un plan avant la fin du préchargement ; correction et tests nécessaires. WebP et PWA conservent provisoirement le mécanisme historique, à remplacer. Gestion de la durée de vie du cache à finaliser.

## Plans et rapports : résolution avant export
Les deux moteurs canvas attendent la résolution du plan binaire avant dessin ; les rapports HTML attendent les plans concernés après ouverture de leur fenêtre. Une localisation textuelle remplace le cadre graphique si aucun plan n’est défini. Les erreurs de lecture sont signalées dans les rapports HTML. Tests CI et essais de PDF sur téléphone restent nécessaires ; le moteur PDF moderne doit encore être vérifié séparément.

## PDF Prestige : identifiants de niveaux
Le moteur conserve les identifiants uniques pour les regroupements et utilise une table distincte de libellés pour l’affichage. Les fiches détaillées Prestige passent par pdf57, déjà raccordé à la résolution des plans binaires. Test PDF multi-niveaux homonymes ajouté (génération et présence des signets ; contrôle détaillé des destinations à compléter).

## Mémoire des plans Android
Suppression du préchargement systématique à l’accueil : résolution à la demande dans les cartes et exports. Les lectures simultanées d’une même référence sont mutualisées. Les URL objet des plans remplacés ou absents après restauration sont révoquées. Les plans actifs déjà consultés restent en cache pour préserver les fenêtres de rapport ouvertes ; mesure réelle de mémoire et de latence à effectuer.

## Test de restauration combinée
Le test du coordinateur natif couvre maintenant identité personnalisée, deux bâtiments avec niveaux homonymes, pièces, objets, propriétaire personnalisé et plan partagé, avec déduplication par dossier et référence. Le stockage simulé distingue les dossiers. Il vérifie la restitution des métadonnées et la lecture des médias, sans Data URI dans le snapshot. Le ZIP physique et la restauration sur Android restent à valider.

## Assistant facultatif : premier écran
Première implémentation : proposition uniquement à la création d’un profil vierge, après disponibilité du stockage. Démarrage direct ou accès aux réglages existants (identité, lieux, propriétaires, bénéficiaires, sauvegardes). Le choix est persisté ; l’assistant reste accessible depuis la roue crantée. Le nom du patrimoine peut être laissé vide. Il s’agit d’un menu guidé initial, pas encore d’un parcours séquentiel. Tests CI et téléphone à confirmer.

## Démarrage sans personnalisation : contrôles initiaux
Le libellé de localisation vide est neutralisé (« Non renseignée / hors bâtiment »). Tests de la politique de proposition de l’assistant : nouveau Vierge uniquement, pas de réouverture après choix, pas de proposition Maggy ou inventaire existant. Vérification statique du choix de pièce vide. Le test de création réelle d’une fiche minimale via l’interface et sa persistance reste à réaliser.

## Profils Bruno et Jalberterie : identités de compilation
Deux profils indépendants ajoutés, avec identifiants Android, bases locales, répertoires et préfixes d’archives distincts. Propriétaires proposés sans attribution automatique. Graphisme neutre provisoire, aucun plan ni pièce inventés ; arborescence Jalberterie à préconfigurer séparément. Matrice Android étendue aux quatre profils. Aucun transfert de données Maggy.

## Arborescence initiale Jalberterie
Corps de logis, grange, pigeonnier et espaces extérieurs déclarés dans le profil. Un niveau extérieur est proposé ; aucun étage intérieur ni pièce supposée. Les valeurs sont copiées uniquement lors de la création de l’état initial, jamais fusionnées dans une sauvegarde existante. Le sélecteur de dossier affiche le nom du profil. Syntaxe des scripts vérifiée ; tests fonctionnels à confirmer.

## Isolation des restaurations natives
Refus des archives ZIP d’un autre profil avant toute restauration de média ; contrôle également à l’ouverture du dossier. Les anciennes sauvegardes sans identifiant restent admissibles uniquement pour Maggy, pour préserver la compatibilité historique. Tests de refus sans écriture ajoutés. Import JSON et migration explicite à traiter séparément.

## Préférences locales et import JSON
Le chemin actif applyRestore61 contrôlait déjà profileId pour JSON, ZIP portable et archives chiffrées ; protection conservée. Clé PIN isolée par profil (clé Maggy inchangée), propriétaire par défaut isolé avec lecture historique Maggy uniquement, nom de sauvegarde JSON historique corrigé. Contrôle syntaxique réussi ; tests CI à confirmer.

## Libellés des exports et du stockage
Les noms des exports génériques et PDF, le texte LISEZ-MOI et les messages de sélection de dossier et d’enregistrement utilisent désormais le profil actif. Les références historiques nécessaires à la compatibilité sont conservées. Syntaxe des scripts vérifiée ; CI à confirmer.

## Reprise de la personnalisation
Le tableau de bord Vierge propose un accès facultatif à l’assistant tant que le nom personnalisé du patrimoine n’est pas renseigné. La fermeture de l’assistant retire immédiatement son dialogue avant d’ouvrir la rubrique choisie. Aucun objet existant n’est modifié. Contrôle syntaxique réussi.

Audit Chromium étendu : création d’un objet minimal, reprise de l’assistant, modification du nom du patrimoine et de l’application, rechargement et comparaison intégrale de la fiche existante. Résultat CI à confirmer.

## Cohérence des pièces et plans
La création ou modification d’une pièce refuse un doublon de nom dans le même niveau (comparaison normalisée), sans modifier les pièces existantes. Les noms identiques dans des niveaux distincts restent autorisés. Le bouton de plan détecte aussi les références binaires non chargées en mémoire. Syntaxe vérifiée ; tests fonctionnels à confirmer.

Audit Chromium : création de deux bâtiments avec RDC homonymes, création d’une pièce dans la grange, affectation d’un objet existant via sa fiche et vérification après rechargement. Résultat CI à confirmer.

Audit Chromium étendu à l’ajout tardif d’un propriétaire et d’un bénéficiaire distincts, à leur affectation sur un objet déjà localisé et au contrôle de persistance après redémarrage. CI à confirmer.

Les nouveaux plans Android PNG/JPEG/WebP sont vérifiés par décodage image puis enregistrés en fichiers binaires séparés avec empreinte SHA-256. Le logo reste PNG/JPEG. Le chemin PWA historique reste à migrer ; aucun nouveau fichier image encodé dans le code source.

Tests natifs simulés : signature WebP, référence et extension, relecture octet par octet, refus WebP hors Plans, rejet de signature invalide, coexistence d’un plan remplacé et d’un plan PNG inchangé dans deux niveaux. Les octets de test ne constituent pas une image décodable complète ; le décodage réel reste à tester sur appareil.

Optimisation automatique des plans importés : côté maximal 2048 px, WebP qualité 0,88 si redimensionnement ou poids supérieur à 400 Kio ; conservation du fichier déjà adapté ou plus léger à dimensions égales. Pas de modification du fichier source. Stockage Android binaire ; PWA historique à migrer. Tests navigateur et lisibilité à confirmer.

Audit Chromium : génération de deux images de test via canvas (640×480 et 4096×2048), vérification de conservation sans recompression de la petite et conversion WebP 2048×1024 de la grande. Contrôle du décodage du résultat. Exécution CI à confirmer.

Assemblage des plans propres aux profils non Maggy : copie exclusive des ressources déclarées dans planFiles depuis profiles/<id>/assets/plans, vérification des chemins et des octets, déduplication du cache hors ligne. Les fichiers Jalberterie restent à intégrer.
