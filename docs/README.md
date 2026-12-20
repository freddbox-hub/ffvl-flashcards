> **Note de mise à jour – 20 décembre 2026 :** ce document conserve le cahier des charges initial. Le suivi des points et l’historique des dix dernières sessions notées ont depuis été ajoutés, sans mode examen. Pour les fonctionnalités actuelles et les crédits/licences du projet source, consulter le [README principal](../README.md) et la [licence MIT de QCM FFVL](../LICENSE-QCMFFVL.txt).

1. PRÉSENTATION DU PROJET
Nom du projet

FFVL Flashcards

Objectif

Créer une application de révision des examens théoriques FFVL basée sur le principe des flashcards (cartes mémoire).

L'application doit permettre aux pilotes de réviser rapidement les questions de la base officielle FFVL sans reproduire le fonctionnement d'un examen.

L'objectif est de favoriser l'apprentissage et la mémorisation grâce à une navigation très simple :

Une question à la fois
Affichage de la correction en un clic
Navigation rapide entre les cartes
Révision ciblée selon différents critères

Le concept est inspiré des applications :

Anki
Quizlet
Duolingo (simplicité d'usage)
2. PUBLIC CIBLE

Utilisateurs FFVL :

Pilotes parapente
Pilotes delta

Préparation :

Brevet Initial
Brevet Pilote
Brevet Pilote Confirmé
3. PRINCIPES DE CONCEPTION

L'application doit privilégier :

la simplicité
la rapidité
la lisibilité
l'utilisation sur smartphone

L'application n'est PAS :

un simulateur d'examen
un système de notation
un outil de suivi de performance
4. FONCTIONNALITÉS EXCLUES

Ne pas développer :

score
chronomètre
classement
compte utilisateur
connexion
statistiques avancées
répétition espacée
mode compétition
génération de certificat

L'application est uniquement destinée à la révision.

5. SOURCE DES DONNÉES
Source officielle

L'application doit utiliser directement la base officielle FFVL :

qcm_ffvl.csv

Le contenu ne doit jamais être codé en dur.

Les questions doivent être téléchargées automatiquement depuis la source officielle.

Synchronisation

Au démarrage :

téléchargement des données si nécessaire
mise en cache locale

Ensuite :

vérification automatique des mises à jour
synchronisation transparente

Objectif :

Toujours disposer des questions les plus récentes.

6. ÉCRAN D'ACCUEIL

L'écran d'accueil doit permettre de paramétrer une session de révision.

Type d'aéronef

Sélection obligatoire :

☑ Parapente

☑ Deltaplane

Par défaut :

☑ Parapente

☐ Deltaplane

Possibilité de sélectionner les deux.

Niveau

Sélection multiple :

☑ Tous

☑ Vert

☑ Bleu

☑ Marron

L'utilisateur peut choisir un ou plusieurs niveaux.

Famille de questions

Liste générée automatiquement à partir de la base de données.

Exemples :

Météorologie
Aérologie
Réglementation
Navigation
Facteurs humains
Pilotage
Matériel

Prévoir :

☑ Toutes les familles

Mode

Choix :

Aléatoire
Favoris
Nombre de cartes

Options :

Illimité
10
20
50
100
7. MODE RÉVISION EXPRESS

Créer un bouton dédié :

🚀 Révision rapide BPC Parapente

Paramètres automatiques :

Parapente
Niveau Marron
Toutes les familles
Questions aléatoires

Ce mode doit permettre de commencer une session en moins de 3 secondes.

8. ÉCRAN DE RÉVISION

Une seule carte visible à la fois.

Informations affichées

Bandeau supérieur :

Type d'aéronef
Niveau
Famille
Numéro de question

Exemple :

🪂 Parapente

🟤 Marron

🌤 Météorologie

Question 17

9. FACE RECTO

Le recto affiche :

Code question
Énoncé
Liste des réponses

Exemple :

Question S81M

Le brevet de pilote confirmé :

○ Réponse A

○ Réponse B

○ Réponse C

○ Réponse D

Boutons :

Voir la correction
Ajouter aux favoris
10. FACE VERSO

Le verso conserve :

le code
la question
les réponses

Les réponses sont colorées :

🟢 Vert

Bonne réponse

🔴 Rouge

Mauvaise réponse

⚪ Gris

Réponse neutre

Aucun score n'est calculé.

11. NAVIGATION

Boutons :

Question précédente
Question suivante
Retour accueil

Navigation fluide.

Aucun rechargement complet de page.

12. FAVORIS

L'utilisateur peut enregistrer une question en favori.

Objectifs :

retrouver facilement les questions difficiles
créer sa propre liste de révision

Conservation :

fermeture de l'application
redémarrage du téléphone
fonctionnement hors ligne
13. FONCTIONNEMENT HORS LIGNE

Après synchronisation :

l'application doit rester totalement fonctionnelle sans connexion internet.

Utiliser :

Service Worker
Cache API
IndexedDB ou LocalStorage
14. INTERFACE UTILISATEUR
Philosophie

Mobile First

Interfaces inspirées de :

Anki
Quizlet
Contraintes
gros boutons
gros textes
très peu de saisie
navigation à une main
excellente lisibilité
Thèmes

Mode clair

Mode sombre automatique

15. DESIGN

Couleurs principales :

Vert :

Bonne réponse

Rouge :

Mauvaise réponse

Gris :

Neutre

Bleu :

Actions principales

Prévoir une animation légère lors du retournement de carte.

Pas d'effets visuels lourds.

16. ARCHITECTURE TECHNIQUE

Framework :

React

Build :

Vite

Langage :

TypeScript

Interface :

Tailwind CSS

Lecture CSV :

PapaParse

PWA :

vite-plugin-pwa

Déploiement :

GitHub Pages

17. STRUCTURE DES DONNÉES

Le système doit analyser automatiquement :

le type d'aéronef
la famille
le niveau
les réponses
les bonnes réponses

Aucune liste codée en dur.

18. ÉVOLUTIONS FUTURES

Prévoir la possibilité d'ajouter :

recherche de texte
statistiques simples
historique des dernières questions vues
questions non révisées
export des favoris
import des favoris
filtres avancés
partage d'une question

Sans modifier l'architecture existante.

19. CRITÈRES DE RÉUSSITE

L'application est validée si :

✅ les questions sont récupérées automatiquement depuis la source officielle

✅ le filtre Parapente / Deltaplane fonctionne

✅ le filtre Niveau fonctionne

✅ le filtre Famille fonctionne

✅ les cartes s'affichent correctement

✅ les réponses correctes apparaissent en vert

✅ les réponses incorrectes apparaissent en rouge

✅ les favoris sont conservés

✅ l'application fonctionne hors ligne

✅ l'application est installable sur Android et iPhone

✅ une session de révision peut démarrer en moins de 3 secondes

OBJECTIF FINAL

Créer l'application la plus simple et la plus rapide possible pour réviser les questions FFVL sous forme de flashcards, avec une expérience proche d'Anki mais sans système de notation, sans complexité et toujours synchronisée avec la base officielle des questions.
