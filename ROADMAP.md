# Feuille de route — Inventaire patrimoine

## Référence de recette
APK du commit `3a144dbd0c1ae9599aa99d03a64ce1a77498ea8d`, compilation et audits réussis. Recette réelle encore nécessaire.

## Stabilisation Maggy
- [ ] Vérifier conservation des données après mise à jour, paramètres, retour Android, Lens, autorisations, audio et PDF interactifs avec factures.
- [ ] Tester sauvegarde et restauration intégrales, interruption, récupération du dossier, protections et chiffrement.
- [ ] Corriger les anomalies constatées, actualiser la notice et auditer le code.
- [x] Déverrouillage biométrique abandonné sur décision utilisateur.

## Duplicabilité — critère de finalisation
- [ ] Externaliser identité, propriétaires, bâtiments, niveaux, pièces, plans et coordonnées des zones interactives.
- [ ] Séparer moteur commun, configurations, ressources graphiques et données utilisateurs.
- [ ] Prévoir identifiants Android et stockages indépendants par déclinaison.
- [ ] Vérifier migration et non-régression de Maggy avant toute déclinaison.
- [ ] Centraliser les corrections du moteur commun.

## Livraison
- [ ] Pérenniser la signature Android et la numérotation des versions.
- [ ] Archiver une version stable validée.
- [ ] Décliner pour Bruno puis pour le Domaine de la Jalberterie (corps de logis, grange, pigeonnier, extérieurs, atelier; propriétaires personnel, SCI MJS, SASU à confirmer).

## Règles permanentes
Aucune ressource graphique Base64 ou Data URI intégrée au code. Ressources séparées, chemins relatifs, données utilisateurs distinctes. Contrôles automatisés anti-Base64, intégrité des ressources et non-régression avant livraison. ZIP multifichier privilégié.

## Prochaine consolidation — présentation PDF validée
- [ ] Fiche A4 par objet lorsque le contenu le permet : descriptif aéré à gauche, petit plan de localisation à droite, photographies dans la partie inférieure, mosaïque si plusieurs photos.
- [ ] Pages complémentaires uniquement si nécessaire ; conserver sommaire, pagination, signets, annexes facultatives et liens bidirectionnels.
- [ ] Vérifier aperçu et PDF enregistré, lisibilité, absence de débordement et non-régression des exports.

## Décision validée — formats PDF
- [ ] Catalogue Prestige par défaut, seul modèle détaillé ; remplacer le choix professionnel sans perdre aucun champ ni lien interactif.
- [ ] Répertoire synthétique : plusieurs objets par page, miniatures, classement étage/pièce.
- [ ] Options indépendantes : factures en annexe, plans, récapitulatif par pièce/étage (nombre, total des estimations autorisées, nombre non estimé). Respecter les profils de confidentialité et conserver les exports ZIP et souvenirs audio.
- [ ] Tester les deux formats, les champs autorisés, les annexes, la pagination et les débordements avant livraison.

- [x] Notice intégrée et export de notice actualisés (commit edce048). Validation Android à effectuer.
