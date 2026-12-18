# Table de traçabilité

Une ligne par notion. Cocher ✅ quand la notion est pratiquée dans un widget (★ et ○ doivent toutes l'être à la fin du parcours).

Légende : ★ cœur · ○ courant · · référence

## Module 1 — [Angular] Architecture et outillage

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ✅ | Angular CLI (`ng new`, `ng generate`, `ng serve`, `ng build`, `ng test`) | ★ | Coquille | — | Tous les jours : générer composants et services, lancer le serveur de dev, les tests et le build |
| ✅ | Structure d'un projet | ★ | Coquille | `src/`, `src/app/home/home-lab/` | Pour se repérer en arrivant sur un projet existant |
| ✅ | `main.ts` → `bootstrapApplication` → `app.config.ts` | ★ | Coquille | `src/main.ts`, `src/app/app.config.ts` | Quand on active une fonctionnalité globale (`provideHttpClient`, `provideRouter`…) ou qu'on débogue un écran blanc |
| ✅ | Composant racine | ★ | Coquille | `src/app/app.ts` | Pour la mise en page commune : en-tête, navigation, `<router-outlet />` |
| ✅ | `angular.json` | ○ | Coquille | `angular.json` | Pour ajuster les budgets, les configurations de build ou les styles globaux |
| ✅ | Standalone vs NgModule | ○ | Coquille | `src/app/app.ts` | Pour écrire du standalone, et savoir lire les `NgModule` des projets anciens |
| ✅ | Zoneless | ○ | Coquille | `package.json` (pas de zone.js) | Toujours : l'état affiché passe par des signals |
| — | Angular DevTools | · | — | — | Pour inspecter les composants et les signals quand l'affichage n'est pas celui attendu |
| — | MCP Angular | · | — | `.vscode/mcp.json` | Pour qu'un assistant IA propose du code Angular à jour |

## Module 2 — [Angular] Composants et templates

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ✅ | Anatomie d'un `@Component` (`selector`, `template` / `templateUrl`, `styles`, `imports`) | ★ | Tableau des missions | `widgets/02-composants-templates/mission-board/mission-board.ts` | À chaque composant : déclarer sa balise et ce que son template utilise |
| ✅ | Interpolation `{{ }}` | ★ | Tableau des missions | `mission-board.html` | Pour afficher n'importe quelle donnée sous forme de texte |
| ✅ | Property binding `[prop]` | ★ | Tableau des missions | `mission-board.html` | Pour piloter une propriété d'un élément : `[disabled]`, `[src]`, inputs des composants enfants |
| ✅ | Event binding `(event)`, `$event`, `<form (submit)>` | ★ | Tableau des missions | `mission-board.html` | Pour réagir aux clics, à la saisie, au clavier |
| ✅ | `[class.x]` / `[style.x]` / `[attr.x]` | ★ | Tableau des missions | `mission-board.html` | États visuels (sélectionné, erreur), valeurs calculées (largeur, couleur), attributs `aria-*` |
| ✅ | `@if` / `@else if` / `@else` | ★ | Tableau des missions | `mission-board.html` | Chargement, erreur, liste vide, droits d'accès |
| ✅ | `@for` (`track`, `$odd`, `@empty`) | ★ | Tableau des missions | `mission-board.html` | Toute liste : tableaux, menus, résultats de recherche |
| ✅ | `@switch` / `@case` / `@default` | ★ | Tableau des missions | `mission-board.html` | Afficher selon un statut ou un type (commande, rôle, étape) |
| ✅ | Variables de template `#ref` | ○ | Tableau des missions | `mission-board.html` | Lire un champ ou donner le focus sans passer par la classe |
| ✅ | `@let` | ○ | Tableau des missions | `mission-board.html` | Éviter de répéter une expression dans le template |
| ✅ | Encapsulation des styles (`:host`, `ViewEncapsulation`) | ○ | Tableau des missions | `mission-board.scss` | Toujours : styles limités au composant, thème partagé par variables CSS |
| — | Membres privés dans les templates (v22.2) | · | — | — | En lisant du code récent qui n'utilise plus `protected` |

## Module 3 — [Angular] Signals

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ✅ | `signal` (`set`, `update`) | ★ | Poste de ravitaillement | `widgets/03-signals/supply-depot/supply-depot.ts` | Pour tout état local affiché : il prévient Angular quand il change |
| ✅ | `computed` | ★ | Poste de ravitaillement | `supply-depot.ts` | Pour toute valeur qui se déduit d'autres valeurs : totaux, filtres, états « valide / vide / plein » |
| ✅ | Lecture des signals dans le template | ★ | Poste de ravitaillement | `supply-depot.html` | Toujours : `valeur()` dans le template abonne automatiquement le composant |
| ✅ | `effect` (et quand NE PAS l'utiliser) | ★ | Poste de ravitaillement | `supply-depot.ts` | Pour synchroniser un signal avec l'extérieur (localStorage, journal, DOM, bibliothèque tierce) ; jamais pour calculer de l'état |
| ✅ | `linkedSignal` | ○ | Poste de ravitaillement (bonus : choix du véhicule) | `supply-depot.ts` | Pour une valeur dérivée qui doit rester modifiable : sélection dans une liste, valeur par défaut réinitialisée |
| ✅ | `untracked` | ○ | Exemple de la leçon (armurerie) | `docs/03-signals.md` | Dans un `effect`, pour lire un signal « pour information » sans qu'il relance l'effet |
| ✅ | `asReadonly()` | ○ | Paquetage de l'escouade (module 6) | `widgets/06-services-di/loadout-store.ts` | Pour exposer un état en lecture seule et forcer les modifications à passer par des méthodes (services, stores) |
| — | `equal` personnalisé | · | — | — | Quand un signal reçoit souvent un nouvel objet identique et que les recalculs coûtent cher |

## Module 4 — [Angular] Communication entre composants

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ✅ | Utiliser un composant enfant (`imports`, `selector`) | ★ | Registre de l'escouade | `widgets/04-communication/squad-roster/` | Dès qu'un écran devient long : un composant = une responsabilité |
| ✅ | `input()` (requis, valeur par défaut) | ★ | Registre de l'escouade, Lecteur de musique (révision) | `soldier-card/`, `tests/track-card/` | Pour qu'un parent donne une donnée à afficher à un enfant |
| ✅ | `input()` avec `transform` (`booleanAttribute`, fonction maison) | ★ | Registre de l'escouade, Lecteur de musique (révision) | `soldier-card/`, `tests/track-card/` (`rank`) | Pour les options booléennes écrites comme un attribut HTML (`compact`, `disabled`…), ou convertir une valeur reçue |
| ✅ | `input()` avec `alias` | ★ | Lecteur de musique (révision) | `tests/track-card/` (`isCurrent` / `current`) | Rarement : garder un nom public stable en renommant l'intérieur |
| ✅ | `output()` | ★ | Registre de l'escouade, Lecteur de musique (révision) | `soldier-card/`, `tests/track-card/` | Pour qu'un enfant signale une action ; le parent, propriétaire des données, décide |
| ✅ | `model()` et `[( )]` | ★ | Registre de l'escouade, Lecteur de musique (révision) | `role-filter/`, `tests/volume-control/` | Pour un composant de saisie réutilisable (filtre, curseur, interrupteur) |
| ✅ | `<ng-content>` (et `select`, contenu par défaut) | ★ | Registre de l'escouade | `hud-panel/` | Pour les composants « coquilles » : panneaux, cartes, fenêtres modales |
| ✅ | Cycle de vie (`ngOnInit`, `DestroyRef` ; `ngOnDestroy` en version classique) | ★ | Registre de l'escouade | `mission-timer/` | Pour agir une fois avec les inputs, et nettoyer minuteurs, écouteurs et abonnements |
| ⬜ | `viewChild()` / `viewChildren()` / `contentChild()` | ○ | Bonus du registre non fait ; à pratiquer au module 5 ou 15 (focus d'un champ) | `docs/04-communication-composants.md` | Pour toucher au DOM depuis la classe : focus, défilement, mesure |
| ⬜ | `afterNextRender` / `afterEveryRender` | ○ | Vu en leçon ; à pratiquer avec une bibliothèque tierce ou une mesure du DOM | `docs/04-communication-composants.md` | Pour brancher une bibliothèque tierce ou mesurer un élément une fois affiché |
| ⬜ | `ngOnChanges` (et ses remplaçants) | ○ | Vu en leçon ; à reconnaître dans le code legacy (module 19) | `docs/04-communication-composants.md` | En lisant du code existant ; en neuf, `computed` ou `linkedSignal` à partir de l'input |
| — | `ng-template` + `ngTemplateOutlet` | · | — | — | Pour une liste réutilisable dont le parent décide comment dessiner chaque ligne |
| — | Composants dynamiques (`ViewContainerRef`) | · | — | — | Pour une modale ou un tableau de bord dont le contenu n'est connu qu'à l'exécution |

## Module 5 — [Angular] Directives et pipes

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ✅ | Directive d'attribut custom (objet `host`, `input()`, signal interne) | ★ | Armurerie de l'escouade | `widgets/05-directives-pipes/rarity.ts` (`RarityGlow`, `[appRarity]`) | Pour un comportement réutilisable sur n'importe quel élément : lueur, focus automatique, info-bulle |
| ✅ | Pipes natifs `date`, `currency`, `number`, `percent`, `titlecase` (et la locale `fr-FR`) | ★ | Armurerie de l'escouade | `widgets/05-directives-pipes/`, `app.config.ts` | Partout où l'on affiche une date, un prix ou un nombre à un utilisateur |
| ✅ | Pipe `keyvalue` | ★ | Armurerie de l'escouade | `widgets/05-directives-pipes/` | Pour parcourir un objet (dictionnaire de caractéristiques, de réglages) avec `@for` |
| ✅ | Pipe `json` | ★ | Armurerie de l'escouade | `widgets/05-directives-pipes/` | Pour déboguer une donnée dans le template pendant le développement |
| ✅ | Pipe `async` (Promise ; Observable à partir du module 7) | ★ | Armurerie de l'escouade | `widgets/05-directives-pipes/` | Pour afficher une valeur qui arrive plus tard, avec désabonnement automatique |
| ✅ | Pipe custom (avec et sans paramètre, logique dans une fonction exportée) | ★ | Armurerie de l'escouade, Registre de l'escouade | `rarity-label-pipe`, `discounted-price-pipe`, `04-communication/role-label-pipe` | Pour une mise en forme réutilisée dans plusieurs composants : libellés, unités, durées |
| ⬜ | Pipes purs vs impurs | ○ | Armurerie de l'escouade (bonus) | `widgets/05-directives-pipes/` | Pour comprendre pourquoi un affichage ne se met pas à jour après une mutation, et éviter les pipes coûteux |
| ⬜ | `hostDirectives` (composition) | ○ | Armurerie de l'escouade (bonus) | `widgets/05-directives-pipes/` | Pour donner le même comportement à plusieurs composants sans le recopier (bibliothèques de composants) |
| — | Directive structurelle custom | · | — | — | Presque jamais en neuf depuis `@if` / `@for` ; à savoir lire dans du code ancien et certaines bibliothèques |

## Module 6 — [Angular] Services et injection de dépendances

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ✅ | `@Service()` et `@Injectable({ providedIn: 'root' })` | ★ | Paquetage de l'escouade | `widgets/06-services-di/loadout-store.ts` | Pour tout ce qui n'est pas de l'affichage : état partagé, appels HTTP, règles métier |
| ✅ | `inject()` (dans un composant, dans un service) | ★ | Paquetage de l'escouade | `gear-catalog`, `loadout-bag`, `loadout-summary` | Chaque fois qu'une classe a besoin d'un service : jamais de `new`, jamais de constructeur |
| ✅ | Service à état partagé via signals (état privé, `asReadonly`, `computed`, méthodes) | ★ | Paquetage de l'escouade | `loadout-store.ts` | Pour partager un état entre composants éloignés : panier, utilisateur connecté, préférences, filtres |
| ✅ | `InjectionToken` + `useValue` (configuration) | ○ | Paquetage de l'escouade | `loadout-config.ts`, `app.routes.ts` | Pour une configuration (URL d'API, limites, options) qu'on veut changer par route, par environnement ou en test |
| ⬜ | Providers `useClass`, `useFactory`, `useExisting` | ○ | Paquetage de l'escouade (bonus `useClass`) ; exemple de la leçon | `docs/06-services-injection-dependances.md` | Pour remplacer une implémentation (fausse en test, variante) ou calculer une valeur au démarrage |
| ✅ | Injecteurs hiérarchiques (`providers` d'un composant, d'une route) | ○ | Paquetage de l'escouade (un paquetage par soldat) | `soldier-loadout.ts`, `app.routes.ts` | Pour donner une instance séparée à chaque exemplaire d'un composant (formulaire, onglet, éditeur) |
| ✅ | Contexte d'injection (NG0203) | ○ | Module 5 (test de la directive) ; leçon | `docs/06-services-injection-dependances.md` | Pour comprendre où `inject()` est permis : propriétés, constructeur, fabriques, `runInInjectionContext` |
| — | Options `optional` / `self` / `skipSelf` de `inject()` | · | — | — | Pour une dépendance facultative, ou dans une bibliothèque de composants imbriqués |
| — | `injectAsync` (services chargés à la demande) | · | Paquetage de l'escouade (bonus) | — | Pour un service lourd et rarement utilisé (export PDF, éditeur riche), téléchargé seulement au besoin |
| — | Options `factory` / `autoProvided` de `@Service()` | · | Paquetage de l'escouade (`autoProvided: false`) | `loadout-store.ts` | Pour choisir l'implémentation à la création, ou fournir un service seulement à une partie de l'app |

## Module 7 — [RxJS] Qu'est-ce qu'un Observable ?

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ✅ | Observable paresseux, `new Observable(subscriber => …)` | ★ | Radio de l'escouade | `widgets/07-observable-rxjs/` | Pour envelopper une source qui n'en fournit pas (API à callbacks, WebSocket maison) ; sinon, pour comprendre ce que font `of`, `interval`, `HttpClient` |
| ✅ | Contrat de l'Observer (`next` / `error` / `complete`, objet Observer) | ★ | Radio de l'escouade | `squad-radio.ts` | À chaque `subscribe` : traiter l'erreur d'une requête, savoir qu'une erreur termine le flux |
| ✅ | `subscribe()` → `Subscription`, `unsubscribe()`, teardown | ★ | Radio de l'escouade | `squad-radio.ts` | Pour annuler une opération en cours et libérer ses ressources (minuteur, écouteur, connexion) |
| ✅ | Fuites mémoire et désinscription (complétion naturelle, pipe `async`, `takeUntilDestroyed`) | ★ | Radio de l'escouade | `squad-radio.ts`, `squad-radio.html` | Chaque fois qu'on s'abonne dans un composant : prévoir la fin de l'abonnement |
| ✅ | Lire un diagramme marble | ★ | Poste de commandement (étape 3) | `docs/07-qu-est-ce-qu-un-observable.md` | Pour comprendre la doc d'un opérateur et raisonner sur un flux avant de le coder |
| ✅ | Anatomie de `pipe()` (opérateurs `filter`, `map`) | ★ | Radio de l'escouade | `squad-radio.ts` | Pour transformer un flux sans toucher à la source : toute chaîne RxJS passe par là |
| ✅ | Unicast, cold vs hot | ○ | Radio de l'escouade (étape 6) | `squad-radio.ts` | Pour éviter les requêtes HTTP en double (deux `async` sur le même `http.get`) |
| ✅ | Synchrone vs asynchrone | ○ | Radio de l'escouade (étape 8) | `squad-radio.ts` | Pour prévoir l'ordre d'exécution et savoir quand un abonnement est déjà terminé |
| ✅ | Observable vs Promise vs signal | ○ | Radio de l'escouade (étape 11) | `docs/07-qu-est-ce-qu-un-observable.md` | Pour choisir : état courant → signal, événements dans le temps → Observable, une seule valeur à attendre → Promise |
| — | `toSignal` (aperçu) | · | Radio de l'escouade (bonus) | — | Pour utiliser un Observable dans un `computed` ou un template sans `subscribe` (module 19) |
| — | `Subscription.add()`, `subscriber.closed`, `isObservable()` | · | — | — | Pour regrouper des tickets, ou arrêter tôt une recette longue |

## Module 8 — [RxJS] Création d'Observables

| ✓ | Notion | Priorité | Widget | Fichier | Quand l'utiliser en vrai |
| --- | --- | --- | --- | --- | --- |
| ⬜ | `of` | ★ | Poste de commandement (étape 3) | `widgets/08-creation-rxjs/` | Pour renvoyer une valeur déjà connue là où un Observable est attendu : cache, valeur de secours, faux service dans un test |
| ⬜ | `from` (tableau, Promise) | ★ | Poste de commandement (étapes 4 et 5) | `command-post.ts` | Pour brancher une Promise (SDK, `fetch`, API du navigateur) dans une chaîne RxJS |
| ⬜ | `fromEvent` | ★ | Poste de commandement (étape 8) | `command-post.ts` | Pour traiter des événements du navigateur comme un flux (scroll, resize, glisser-déposer) ; sinon, `(event)` ou `host` |
| ⬜ | `interval`, `timer` | ○ | Poste de commandement (étapes 6 et 7) | `command-post.ts` | Horloge, compte à rebours, action différée, polling avec `timer(0, N)` |
| ⬜ | `EMPTY`, `throwError` | ○ | Poste de commandement (étape 9) | `command-post.ts` | Dans `catchError` / `switchMap` : « ne rien faire » ou relancer une erreur ; simuler une API qui échoue |
| ⬜ | `firstValueFrom` / `lastValueFrom` | ○ | Poste de commandement (étape 10) | `command-post.ts` | Pour lire une valeur d'un Observable avec `await` (garde, test, bibliothèque à Promises) ; remplace `toPromise()` |
| — | `defer`, `range`, `iif`, `NEVER` | · | Poste de commandement (bonus `defer`) | — | `defer` : rendre une Promise paresseuse ; les autres : tests et cas rares |
