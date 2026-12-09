# Architecture du moteur générique

## Isolation impérative
La branche dev-apk-android est hors périmètre. Référence préservée : 5a1fdf4088ad401cea7153d4a1cd892e183ef733. Aucun merge ni commit vers cette branche dans le cadre de la généralisation.

## Architecture cible
- core/ : moteur commun, sans données personnelles.
- profiles/ : configuration et ressources propres à chaque déclinaison (maggy, bruno, jalberterie, vierge).
- assets/ : ressources communes externes, chemins relatifs.
- scripts/ : assemblage reproductible des profils et compilation Android.
- tests/ : validation des profils, stockage, restauration, ressources et non-régression.

## Migration progressive
Le répertoire core/ est désormais le répertoire web de compilation sur la branche générique. Les chemins relatifs internes sont conservés ; scripts, workflows et tests utilisent core/. Les logos, plans et icônes Maggy sont exclusivement conservés dans profiles/maggy/assets/ ; prepare_profile.py assemble les ressources dans core/ lors de la compilation. L’audit assemble Maggy avant de lancer Chromium. Chaque profil possède une identité Android, une base locale et des sauvegardes distinctes. Aucun média utilisateur dans le dépôt. Aucune image Base64 ou Data URI dans le code source.

## Validation
Vérifier la référence de la branche originale avant et après chaque lot de restructuration. Compiler Maggy et Vierge séparément sur la branche générique, contrôler les ressources et tester les parcours réels avant diffusion.

## Contrôle d’assemblage
Chaque compilation vérifie la liste exacte des plans du profil, l’identité binaire des ressources Maggy et l’absence de ses logos et icônes dans les déclinaisons neutres. Les futurs plans propres à Bruno ou Jalberterie nécessiteront leur assemblage depuis le profil correspondant.

## Configuration source neutre
core/js/profile.js contient uniquement le profil Vierge par défaut. L’assemblage sans argument sélectionne Vierge ; les workflows sélectionnent explicitement Maggy ou le profil de leur matrice. Le fichier source seul n’est pas une distribution prête à déployer : les ressources sont assemblées avant publication.

Le contrôle scripts/check_profiles.py vérifie à chaque push les identités distinctes, les paramètres historiques Maggy et les chemins relatifs des ressources. Aucun accès aux données utilisateurs.
