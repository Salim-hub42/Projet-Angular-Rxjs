---
name: quiz
description: Quiz de fin de module de la formation Angular/RxJS — 5 questions posées une par une, correction après chaque réponse, score final. À utiliser quand l'apprenant termine la leçon et l'exemple d'un module, ou tape /quiz.
argument-hint: '[numéro du module, ex. 8]'
---

# Quiz de fin de module

Module visé : `$ARGUMENTS`. Si vide, prendre le module en cours indiqué dans la mémoire d'avancement de la formation.

## Préparer (sans rien afficher)

1. Lire la leçon `docs/NN-*.md` du module et le code de l'exemple générique dans `src/app/widgets/NN-*/`.
2. Relire dans le CLAUDE.md la liste des notions du module et leur priorité (★ / ○ / ·).
3. Préparer 5 questions **sur ce qui a été enseigné**, centrées sur les notions ★, en variant les formes :
   - **concept** : expliquer une notion avec ses mots (« que se passe-t-il quand… ? ») ;
   - **lecture de code** : un court extrait, prédire ce qui s'affiche ou dans quel ordre (pour RxJS : dessiner le diagramme marble de sortie) ;
   - **choix** : signal, resource ou Observable ? quel opérateur ? justifier ;
   - **piège** : un extrait contenant une erreur courante (fuite mémoire, opérateur déprécié, `effect` mal utilisé…) à repérer ;
   - **legacy** (si le module en a un encadré) : traduire une ancienne syntaxe en syntaxe moderne.
     Au plus une question à choix multiples ; les autres sont ouvertes.

## Déroulé

- Annoncer : « Quiz module N — 5 questions, une à la fois. »
- Poser **une seule question**, puis **s'arrêter et attendre la réponse**. Ne jamais afficher la question suivante ni la réponse attendue avant que l'apprenant ait répondu.
- Après chaque réponse :
  - verdict : ✅ juste · 🟡 partiellement juste · ❌ à revoir ;
  - ce qui est juste dans sa réponse, puis ce qui manque ou est inexact ;
  - la bonne réponse expliquée simplement (2 à 5 lignes, un mini-exemple de code si utile), avec la section de la leçon à relire ;
  - puis passer à la question suivante.
- Si l'apprenant dit « je ne sais pas » : donner d'abord un indice et lui laisser une seconde chance.

## Fin du quiz

1. Score sur 5 (une 🟡 compte pour 0,5).
2. Liste courte des notions à revoir, avec le lien vers la section de la leçon.
3. Mettre à jour la mémoire d'avancement : quiz du module N fait, score, notions fragiles.
4. Proposer de passer à l'exercice du module — **sans en donner la solution**.

## Règles

- Tout en français ; code en anglais.
- Ne jamais lancer de build ni de tests pendant le quiz.
- Rester bienveillant et précis : le but est d'apprendre, pas de piéger.
