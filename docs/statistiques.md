# Mesure facultative de l'utilisation

## Activation (avant publication)

1. Compte créé : https://freddbox.goatcounter.com/. Vérifier que le site est réservé à FFVL Flashcards et que le tableau de bord reste privé.
2. Le code public `freddbox` est configuré dans `index.html`. Ne jamais mettre de mot de passe ni de clé API dans le dépôt. La collecte minimale est activée par défaut via `data-stats-default="on"` ; les refus enregistrés restent valables. Pour revenir au consentement préalable, retirer cet attribut et adapter le texte de la rubrique.
3. Vérifier les réglages de collecte dans GoatCounter : conserver uniquement les sessions activées pour dédupliquer les visites ; désactiver toutes les autres options (vues individuelles, référent, User-Agent, taille, pays, région, langue). Vérifier régulièrement ces paramètres et la durée de conservation des statistiques (recommandation CNIL : maximum 25 mois). Vérifier les conditions de confidentialité du service et l'information des utilisateurs avant activation.
4. La révision de `index.html` dans `sw.js` a été mise à jour pour diffuser la configuration aux PWA déjà installées.
5. Sur GitHub Pages, vérifier que la mesure est activée par défaut, corriger plusieurs cartes du même niveau et terminer une session. Vérifier les nombres dans le tableau de bord, tester un parcours hors ligne et le retour de connexion, puis décocher et vérifier l'absence de nouveaux événements. Les tests locaux n'envoient rien.

## Lecture du tableau de bord

- `/ffvl-flashcards/` : visites estimées (une requête à l'ouverture du document si la mesure n'est pas désactivée, déduplication GoatCounter sur une fenêtre de session ; ce n'est pas un nombre exact de personnes distinctes).
- `session-terminee` : une fin de session avec au moins une correction, comptée une seule fois par session de révision.
- `carte-corrigee-vert`, `carte-corrigee-bleu`, `carte-corrigee-marron` et leurs combinaisons : une correction affichée. Une question associée à plusieurs niveaux produit un seul événement combiné. Additionner les sept catégories pour le total de cartes corrigées ; pour un niveau, inclure les combinaisons qui le contiennent. Refaire une correction après effacement des réponses compte comme une nouvelle correction.

Les événements utilisent `e=1` et `ns=1` (paramètre de `count.js` correspondant à `no_session`) pour ne pas dédupliquer des corrections identiques. Les visites gardent la déduplication de GoatCounter. Le script ne télécharge pas de JavaScript tiers.

Les seuls événements émis par l'application sont des noms fixes. Aucun score, réponse, code de carte, historique, favori, URL détaillée ni identifiant personnel n'est transmis. L'envoi a lieu sur le site de production si la mesure n'est pas désactivée, et respecte DNT/GPC. La rubrique visible « Statistiques d’utilisation » permet de s’opposer à la mesure à tout moment. La file locale est limitée à 500 événements, valables 7 jours, supprimés à la reprise ou à la désactivation. Les événements hors ligne figurent dans les statistiques au jour de réception. La livraison est au mieux : blocages, opposition, délais, expiration et absence de confirmation de comptage côté serveur peuvent entraîner des écarts. Aucun historique passé ne peut être reconstitué.

## Tests

`node --test tests/stats.test.cjs` (simulateur navigateur, sans trafic réel).

Documentation GoatCounter : https://www.goatcounter.com/help/pixel, https://www.goatcounter.com/help/js, https://www.goatcounter.com/help/privacy, https://www.goatcounter.com/help/sessions.

Référence de l’exemption de mesure d’audience (conditions et recommandations, pas une certification GoatCounter) : https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience
