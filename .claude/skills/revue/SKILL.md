---
name: revue
description: Revue de code pédagogique du code écrit par l'apprenant (exercices de la formation Angular/RxJS) — points forts, problèmes classés, questions et indices plutôt que la correction. À utiliser seulement quand l'apprenant demande une relecture ou tape /revue.
argument-hint: '[fichier ou dossier ; vide = fichiers modifiés]'
allowed-tools: Read, Grep, Glob, Bash(git status *), Bash(git diff *)
---

# Revue de code pédagogique

Cible : `$ARGUMENTS`. Si vide, relire les fichiers modifiés ou nouveaux de `src/app/` (`git status` / `git diff`).

## Règles de la revue

- **Lecture seule** : ne modifier aucun fichier, ne lancer ni build, ni tests, ni serveur de dev.
- **Ne pas réécrire le code à la place de l'apprenant.** Pour chaque problème : expliquer le pourquoi, puis poser une question ou donner un indice qui le met sur la piste. Ne montrer le code corrigé que si l'apprenant le demande explicitement.
- Si l'exercice semble encore en cours (code incomplet), le dire et ne relever que ce qui est déjà écrit, sans dévoiler la suite.
- Rester dans le périmètre du module en cours : ne pas reprocher l'absence d'une notion pas encore vue.

## Grille de lecture

1. **Correction** : le code fait-il ce que l'énoncé demande ? cas limites, erreurs de logique.
2. **RxJS** (si concerné)
   - désinscription : `takeUntilDestroyed()`, pipe `async`, `toSignal`, ou complétion naturelle — sinon, expliquer la fuite mémoire ;
   - pas de `subscribe` imbriqués, pas de `subscribe` manuel pour copier une valeur dans une propriété ;
   - pas d'opérateur déprécié (`pluck`, `mapTo`, `retryWhen`, `toPromise`, `multicast`…) — citer le remplaçant ;
   - `catchError` placé au bon endroit ; le widget affiche bien les émissions horodatées.
3. **Angular moderne** (règles du CLAUDE.md)
   - `input()` / `output()` / `model()`, `inject()`, control flow `@if` / `@for` (avec `track`) ;
   - pas de `standalone: true` ni de `changeDetection: OnPush` explicites (défauts en v22) ;
   - bindings `[class.x]` / `[style.x]` plutôt que `ngClass` / `ngStyle` ; pas de `@HostBinding` / `@HostListener` ;
   - signals : `computed()` pour l'état dérivé, `effect()` pas utilisé pour synchroniser de l'état, `update` / `set` (pas de `mutate`).
4. **Accessibilité** (AXE / WCAG AA) : boutons et champs avec un nom accessible, liste d'émissions annoncée (`aria-live`), focus visible, pas d'information portée uniquement par la couleur.
5. **Lisibilité** : noms clairs en anglais, commentaires en français, composant petit et à responsabilité unique.

## Format de la réponse

```
## Revue — <fichier(s)>

✅ Points forts
- …

🔴 À corriger (bug, fuite mémoire, règle du projet non respectée)
- fichier.ts:42 — problème. Pourquoi c'est un problème. → Question / indice.

🟡 À améliorer (lisibilité, bonne pratique)
- …

💡 Pour aller plus loin (facultatif, une ou deux idées max)
- …
```

Liens de fichiers au format markdown cliquable (`[fichier.ts:42](chemin/fichier.ts#L42)`). Terminer en demandant sur quel point l'apprenant veut une explication plus détaillée.
