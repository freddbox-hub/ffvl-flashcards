# Mesure facultative de l'utilisation

## Activation (avant publication)

1. Créer un compte et un site sur https://www.goatcounter.com/signup. Utiliser un site uniquement pour FFVL Flashcards et laisser le tableau de bord privé.
2. Dans `index.html`, remplacer `data-goatcounter=""` par le **code public du site** uniquement (ex. `data-goatcounter="mon-site"`). Ne jamais mettre de mot de passe ni de clé API dans le dépôt. Tant que ce champ est vide, aucune statistique ne part et le contrôle est masqué.
3. Vérifier les réglages de collecte dans GoatCounter : conserver les sessions activées pour dédupliquer les visites, laisser la collecte des pages vues individuelles désactivée, et limiter la conservation et les données au nécessaire. Vérifier les conditions de confidentialité du service et l'information des utilisateurs avant activation.
4. Mettre à jour la révision de `index.html` dans `sw.js` pour diffuser la configuration aux PWA déjà installées.
5. Sur GitHub Pages, accepter la mesure facultative, corriger plusieurs cartes du même niveau et terminer une session. Vérifier les nombres dans le tableau de bord, tester un parcours hors ligne et le retour de connexion, puis décocher et vérifier l'absence de nouveaux événements. Les tests locaux n'envoient rien.

## Lecture du tableau de bord

- `/ffvl-flashcards/` : visites estimées (une requête à l'ouverture du document après accord, déduplication GoatCounter sur une fenêtre de session ; ce n'est pas un nombre exact de personnes distinctes).
- `session-terminee` : une fin de session avec au moins une correction, comptée une seule fois par session de révision.
- `carte-corrigee-vert`, `carte-corrigee-bleu`, `carte-corrigee-marron` et leurs combinaisons : une correction affichée. Une question associée à plusieurs niveaux produit un seul événement combiné. Additionner les sept catégories pour le total de cartes corrigées ; pour un niveau, inclure les combinaisons qui le contiennent. Refaire une correction après effacement des réponses compte comme une nouvelle correction.

Les événements utilisent `e=1` et `ns=1` (paramètre de `count.js` correspondant à `no_session`) pour ne pas dédupliquer des corrections identiques. Les visites gardent la déduplication de GoatCounter. Le script ne télécharge pas de JavaScript tiers.

Les seuls événements émis par l'application sont des noms fixes. Aucun score, réponse, code de carte, historique, favori, URL détaillée ni identifiant personnel n'est transmis. L'envoi n'a lieu qu'après choix explicite, sur le site de production, et respecte DNT/GPC. La file locale est limitée à 500 événements, valables 7 jours, supprimés à la reprise ou au retrait de l'accord. Les événements hors ligne figurent dans les statistiques au jour de réception. La livraison est au mieux : blocages, non-participation, délais, expiration et absence de confirmation de comptage côté serveur peuvent entraîner des écarts. Aucun historique passé ne peut être reconstitué.

## Tests

`node --test tests/stats.test.cjs` (simulateur navigateur, sans trafic réel).

Documentation GoatCounter : https://www.goatcounter.com/help/pixel, https://www.goatcounter.com/help/js, https://www.goatcounter.com/help/privacy, https://www.goatcounter.com/help/sessions.
