# Module 7 — [RxJS] Qu'est-ce qu'un Observable ?

> Durée estimée : 3–4 h · Widget : la Radio de l'escouade (exercice, à coder toi-même)

## Ce que tu sauras faire à la fin

- Expliquer ce qu'est un **Observable** : une recette **paresseuse** qui, quand quelqu'un s'abonne, produit 0, 1 ou plusieurs valeurs **dans le temps**
- Créer un Observable **à la main** avec `new Observable(subscriber => { ... })`
- Connaître le **contrat** de l'Observer : des `next`, puis **au plus une** fin : `complete` **ou** `error`
- S'abonner avec `subscribe()`, se désabonner avec `unsubscribe()`, et écrire le **teardown** (le rangement)
- Expliquer ce qu'est une **fuite mémoire**, et la fermer avec le pipe `async`, `takeUntilDestroyed()` ou la complétion naturelle
- Comprendre **unicast**, **cold** et **hot**, **synchrone** et **asynchrone**
- Choisir entre **Observable**, **Promise** et **signal**
- Lire un **diagramme marble**, et comprendre ce que fait `pipe()`

| Priorité    | Notions                                                                                                                                                         |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ★ cœur      | Observable paresseux, `new Observable(...)`, contrat `next` / `error` / `complete`, `subscribe` / `Subscription` / `unsubscribe` / teardown, fuites mémoire et désinscription, diagrammes marble, `pipe()` |
| ○ courant   | unicast, cold vs hot, synchrone vs asynchrone, Observable vs Promise vs signal                                                                                    |
| · référence | `toSignal` (vu en détail au module 19), `Subscription.add()`, `subscriber.closed`, `isObservable()`                                                               |

Fil rouge des exemples : **le radar du vaisseau**, qui détecte des contacts dans l'espace.

> 📌 **Changement de phase.** Jusqu'ici, tout était de l'Angular. On commence **RxJS**, la bibliothèque qui gère les **flux de valeurs dans le temps**. Angular s'en sert partout (HTTP, routeur, formulaires). Ce module est le plus **conceptuel** du parcours : peu d'opérateurs, mais les idées qu'on y pose servent dans **tous** les modules RxJS suivants. Prends le temps de faire les expériences de l'exercice.

---

## 1. ★ Le problème : des valeurs qui arrivent dans le temps

### Une valeur, ou une suite de valeurs ?

Jusqu'ici, tes données étaient **là**, tout de suite : une constante `GEAR_CATALOG`, un signal `items`. Mais beaucoup de choses dans une application **arrivent plus tard**, et parfois **plusieurs fois** :

| Ce qui arrive                       | Combien de valeurs ?           | Quand ?              |
| ----------------------------------- | ------------------------------ | -------------------- |
| la réponse d'une requête HTTP       | **une** (ou une erreur)        | dans 200 ms… ou 5 s  |
| les clics sur un bouton             | **plusieurs**, sans fin connue | quand l'utilisateur veut |
| les lettres tapées dans une recherche | **plusieurs**                | à chaque frappe      |
| un minuteur « toutes les secondes » | **une infinité**               | toutes les 1 000 ms  |
| les messages d'un chat en direct    | **plusieurs**                  | quand le serveur veut |

Un **Observable** est l'outil qui représente **tous ces cas** de la même façon : **une suite de valeurs qui arrivent dans le temps**, et qui peut se **terminer** (bien ou mal).

### Un tableau… mais dans le temps

L'image la plus utile pour commencer :

```
Un tableau :     [ 'Astéroïde', 'Cargo', 'Débris' ]       toutes les valeurs sont là, MAINTENANT

Un Observable :  ──'Astéroïde'────'Cargo'──────'Débris'──|──▶ temps
                   (à 1 s)       (à 2,5 s)     (à 4 s)   (fini)
```

Le tableau, tu le parcours quand tu veux. L'Observable, c'est lui qui **te pousse** les valeurs, **quand elles arrivent**. Toi, tu fournis juste **quoi faire** de chacune.

### Où Angular te donne des Observables

Tu en rencontreras partout en entreprise, même sans les créer toi-même :

| Où                                      | Ce que l'Observable émet                          | Module |
| --------------------------------------- | ------------------------------------------------- | ------ |
| `HttpClient.get()`                      | la réponse du serveur, une fois                   | 10     |
| `Router.events`                         | chaque étape de navigation                        | 9      |
| `ActivatedRoute.paramMap`               | les paramètres de l'URL, à chaque changement      | 9      |
| `FormControl.valueChanges`              | la valeur du champ, à chaque frappe               | 15     |
| NgRx (`store.select`, `actions$`)       | l'état, les actions                               | 20     |

> 💡 **Convention de nommage** : on termine le nom d'une variable Observable par un **`$`** : `radar$`, `clicks$`, `user$`. Ça se lit « radar, le flux ». Ce n'est pas obligatoire pour TypeScript, mais tout le monde le fait : tu sais tout de suite qu'il faut s'abonner pour avoir les valeurs.

---

## 2. ★ Un Observable est une recette paresseuse

### L'analogie : la recette et le plat

Un Observable, ce **n'est pas** les valeurs. C'est la **recette** qui sait les produire.

- Écrire la recette ne fait **rien** cuire.
- Quelqu'un qui **s'abonne**, c'est quelqu'un qui dit « fais-moi ce plat » : la recette **s'exécute**, pour lui.
- Deux personnes s'abonnent ? La recette s'exécute **deux fois**, une par personne (on y revient au § 6).

On dit que l'Observable est **paresseux** (*lazy*) : **rien ne se passe tant que personne ne s'abonne**.

### Créer un Observable à la main

En vrai, tu créeras rarement un Observable à la main : Angular et les fonctions de création (`of`, `fromEvent`, `interval`… au module 8) le font pour toi. Mais l'écrire **une fois** à la main est la meilleure façon de comprendre **comment ça marche dedans**.

```ts
import { Observable } from 'rxjs';

const radar$ = new Observable<string>((subscriber) => {
  // Cette fonction est la RECETTE.
  // Elle s'exécute à CHAQUE subscribe(), pas avant.
  console.log('Radar allumé');

  subscriber.next('Astéroïde');      // j'envoie une valeur
  subscriber.next('Cargo allié');    // j'en envoie une autre
  subscriber.complete();             // j'annonce que c'est fini
});

console.log('Recette écrite');
// À ce stade, la console affiche seulement : « Recette écrite ».
// « Radar allumé » n'apparaît PAS : personne ne s'est abonné.
```

Décortiquons :

| Morceau                          | Rôle                                                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| `new Observable<string>(...)`    | crée la recette ; `<string>` = le **type des valeurs** émises                            |
| `(subscriber) => { ... }`        | la **fonction de souscription** : le code qui produit les valeurs                        |
| `subscriber`                     | la « ligne directe » vers celui qui s'est abonné : tu l'appelles pour lui envoyer quelque chose |
| `subscriber.next(valeur)`        | envoie **une valeur**                                                                    |
| `subscriber.complete()`          | annonce : « c'est fini, tout s'est bien passé »                                          |
| `subscriber.error(erreur)`       | annonce : « c'est fini, ça a raté »                                                      |

### S'abonner : `subscribe()`

```ts
radar$.subscribe({
  next: (contact) => console.log('Contact :', contact),
  error: (err: unknown) => console.log('Panne :', err),
  complete: () => console.log('Balayage terminé'),
});

// Console :
// Radar allumé
// Contact : Astéroïde
// Contact : Cargo allié
// Balayage terminé
```

L'objet que tu passes à `subscribe()` s'appelle l'**Observer** (« celui qui observe ») : trois fonctions, une par type d'événement. Elles sont toutes **facultatives** : tu ne mets que celles dont tu as besoin.

Forme courte, quand seul `next` t'intéresse :

```ts
radar$.subscribe((contact) => console.log('Contact :', contact));
```

> ⚠️ **Où est la différence avec une fonction normale ?** Une fonction **retourne une seule** valeur, **tout de suite**, à celui qui l'appelle. Un Observable peut **pousser** 0, 1 ou plusieurs valeurs, **plus tard**, à celui qui s'est abonné. Et il peut **dire quand c'est fini**.

---

## 3. ★ Le contrat de l'Observer : `next`, puis une seule fin

### La règle

Un Observable respecte toujours ce contrat :

```
next*  puis, au plus une fois :  complete  OU  error
```

En clair :

- **zéro, une ou plusieurs** valeurs `next` ;
- puis **éventuellement** une fin : soit `complete` (succès), soit `error` (échec), **jamais les deux** ;
- **après la fin, plus rien** : un `next` envoyé après un `complete` ou un `error` est **ignoré**.

```
✅  --a--b--c--|              3 valeurs, puis complete
✅  --a--b--#                 2 valeurs, puis error
✅  --|                       aucune valeur, complete tout de suite (un Observable vide)
✅  --a--b--c--d--e--...      infini : jamais de fin (un minuteur, les clics)
❌  --a--|--b                 IMPOSSIBLE : b est ignoré, on a déjà complété
❌  --a--#--|                 IMPOSSIBLE : complete est ignoré, l'erreur a déjà terminé
```

(Lis `|` comme « complete » et `#` comme « error » : c'est la notation des diagrammes marble, § 9.)

Preuve par le code :

```ts
const radar$ = new Observable<string>((subscriber) => {
  subscriber.next('Astéroïde');
  subscriber.complete();
  subscriber.next('Débris');   // ignoré : l'Observable est déjà terminé
});

radar$.subscribe({
  next: (contact) => console.log(contact),
  complete: () => console.log('fin'),
});
// Console : Astéroïde, fin. « Débris » n'apparaît jamais.
```

### L'erreur termine le flux

C'est **le** point qui surprendra le plus au module 13 : **une erreur tue l'Observable**. Après un `error`, il n'y a plus aucune valeur, même si la source avait encore des choses à envoyer.

```ts
const radar$ = new Observable<string>((subscriber) => {
  subscriber.next('Astéroïde');
  subscriber.error(new Error('Antenne endommagée'));
  subscriber.next('Débris');   // ignoré
  subscriber.complete();       // ignoré aussi : pas de complete après error
});
```

Et si le code de la recette **lance** une exception (`throw`), RxJS la transforme en `error` :

```ts
const radar$ = new Observable<string>(() => {
  throw new Error('Court-circuit');
});
radar$.subscribe({ error: (err: unknown) => console.log('Reçu :', err) });
// Console : Reçu : Error: Court-circuit
```

> ⚠️ **Une erreur sans callback `error`**. Si tu ne fournis pas de fonction `error` et que l'Observable échoue, RxJS **relance** l'erreur un peu plus tard, en dehors de ton code : tu la vois en rouge dans la console, sans pouvoir la rattraper. Règle d'entreprise : un `subscribe` sur quelque chose qui **peut échouer** (HTTP surtout) doit **traiter l'erreur**, avec un callback `error` ou l'opérateur `catchError` (module 18).

### Les Observables qui ne finissent jamais

Certains Observables **n'appellent jamais** `complete` : les clics, un minuteur, les événements du routeur. Ils émettent **tant que quelqu'un est abonné**. Retiens-le, c'est la cause des fuites mémoire (§ 5) : **un Observable infini ne s'arrête que si on se désabonne**.

---

## 4. ★ `Subscription`, `unsubscribe()` et le teardown

### `subscribe()` te rend un ticket

`subscribe()` retourne un objet **`Subscription`** : c'est le **ticket d'abonnement**. Il ne contient pas les valeurs. Il sert à une seule chose : **résilier** avec `unsubscribe()`.

```ts
import { Subscription } from 'rxjs';

const subscription: Subscription = radar$.subscribe((contact) => console.log(contact));

// Plus tard (par exemple au clic sur « Arrêter ») :
subscription.unsubscribe();
```

Après `unsubscribe()`, tu ne reçois **plus rien**. Et attention :

> ⚠️ **`unsubscribe()` n'appelle PAS `complete`.** Se désabonner, c'est raccrocher : l'Observable ne t'envoie pas « c'est fini », il ne t'envoie plus rien du tout. Si tu as mis du code dans le callback `complete`, il ne s'exécutera pas.

Appeler `unsubscribe()` deux fois, ou sur un abonnement déjà terminé, ne fait **rien** (pas d'erreur).

### Le teardown : ranger derrière soi

Un vrai radar utilise des **ressources** : un minuteur, une connexion, un écouteur d'événement. Quand l'abonnement se termine, il faut les **libérer**. C'est le rôle du **teardown** (« démontage ») : la fonction que **retourne** la recette.

```ts
const radar$ = new Observable<string>((subscriber) => {
  console.log('Radar allumé');
  const contacts = ['Astéroïde', 'Cargo allié', 'Débris'];
  let index = 0;

  // On ouvre une ressource : un minuteur
  const timerId = setInterval(() => {
    subscriber.next(contacts[index]);
    index++;
    if (index === contacts.length) {
      subscriber.complete();
    }
  }, 1000);

  // On retourne le TEARDOWN : comment ranger
  return () => {
    clearInterval(timerId);
    console.log('Radar éteint');
  };
});
```

### Quand le teardown s'exécute-t-il ?

**Une seule fois**, quelle que soit la façon dont l'abonnement se termine :

| Fin de l'abonnement              | Callback appelé chez l'abonné | Teardown exécuté ? |
| -------------------------------- | ----------------------------- | ------------------ |
| la recette appelle `complete()`  | `complete`, **puis** teardown | ✅                 |
| la recette appelle `error()`     | `error`, **puis** teardown    | ✅                 |
| l'abonné appelle `unsubscribe()` | **aucun**                     | ✅                 |

```
Fin par complete :
  recette ──a──b──c──|
  abonné     a  b  c  complete
  teardown               ✔ (juste après complete)

Fin par unsubscribe :
  recette ──a──b──── (le minuteur tourne encore…)
  abonné     a  b  ✂ unsubscribe()
  teardown          ✔ clearInterval : le minuteur s'arrête
```

Sans le `clearInterval` du teardown, le minuteur **continuerait de tourner** après le désabonnement, pour rien, jusqu'au rechargement de la page. C'est exactement ça, une fuite.

---

## 5. ★ Les fuites mémoire, et comment se désinscrire

### Ce qu'est une fuite

Imagine un composant qui s'abonne à un Observable **infini** (un minuteur, toutes les secondes), sans jamais se désabonner :

```ts
export class RadarScreen {
  protected readonly lastContact = signal('—');

  constructor() {
    // ❌ Abonnement sans plan de sortie
    interval(1000).subscribe((n) => this.lastContact.set(`Contact n°${n}`));
  }
}
```

Tu ouvres la page : un abonnement. Tu pars sur l'accueil : Angular **détruit** le composant… mais l'abonnement, lui, **continue**. Le minuteur tourne, et sa fonction garde une référence vers `this` : le composant détruit **ne peut pas être libéré** de la mémoire. Tu reviens sur la page ? Un **deuxième** abonnement s'ajoute. Puis un troisième…

```
Visite 1 :  [RadarScreen #1] ◀── minuteur #1 tourne
Accueil  :  RadarScreen #1 détruit… mais le minuteur #1 tourne encore ⚠
Visite 2 :  [RadarScreen #2] ◀── minuteur #2   (+ le #1, toujours là)
Visite 3 :  [RadarScreen #3] ◀── minuteur #3   (+ #1 + #2)
            → la mémoire grimpe, le processeur travaille pour rien,
              et si le flux déclenche des requêtes HTTP… elles se multiplient.
```

Une **fuite mémoire**, c'est ça : des abonnements « fantômes » qui survivent à leur composant. Ça ne plante pas tout de suite, c'est pour ça que c'est traître : l'application devient **lente** au bout d'une heure d'utilisation, ou envoie des requêtes en double.

> 📌 **La règle d'or** : chaque abonnement doit avoir une **fin prévue**. Soit l'Observable **se termine tout seul**, soit quelqu'un **se désabonne** au bon moment.

### Les 4 façons de ne pas fuir

| Moyen                            | Comment ça marche                                                                  | Quand l'utiliser                                            |
| -------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| **Complétion naturelle**         | l'Observable appelle `complete` tout seul (une requête HTTP : une réponse, puis fin) | requête HTTP déclenchée par un clic, Observable **fini**    |
| **Pipe `async`**                 | le template s'abonne quand il s'affiche, et se désabonne quand il disparaît        | **afficher** les valeurs dans le template                   |
| **`toSignal()`**                 | transforme l'Observable en signal ; désabonnement automatique à la destruction     | utiliser les valeurs dans un `computed` (module 19)         |
| **`takeUntilDestroyed()`**       | un opérateur qui **coupe** le flux quand le composant est détruit                  | un `subscribe` **manuel**, pour une **action** (log, sauvegarde, navigation) |

En entreprise, on préfère dans cet ordre : **`async` ou `toSignal`** (aucun `subscribe` écrit à la main, donc rien à oublier), puis **`takeUntilDestroyed()`** quand on a vraiment besoin d'un `subscribe`.

### Le pipe `async`

Tu l'as déjà utilisé au module 5 avec une Promise. Il fonctionne aussi avec un Observable :

```ts
@Component({
  selector: 'app-radar-screen',
  imports: [AsyncPipe],
  template: `<p>Dernier contact : {{ radar$ | async }}</p>`,
})
export class RadarScreen {
  protected readonly radar$ = interval(1000).pipe(map((n) => `Contact n°${n}`));
}
```

Le pipe `async` :
1. **s'abonne** quand le template s'affiche ;
2. affiche **la dernière valeur** reçue (et `null` tant qu'il n'y en a pas encore) ;
3. **se désabonne** tout seul quand le composant est détruit.

Tu n'écris ni `subscribe` ni `unsubscribe`. Pour afficher un « en attente » au lieu de rien : `{{ (radar$ | async) ?? 'Aucun contact' }}`.

### `takeUntilDestroyed()`

Quand tu dois vraiment écrire un `subscribe` (pour **faire** quelque chose, pas pour afficher), ajoute `takeUntilDestroyed()` dans le `pipe()` :

```ts
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export class RadarScreen {
  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed())   // ✅ coupé à la destruction du composant
      .subscribe((n) => console.log('Contact n°', n));
  }
}
```

À la destruction du composant, `takeUntilDestroyed()` **termine** le flux : ton callback `complete` est appelé, et le teardown de la source s'exécute (le minuteur s'arrête).

⚠️ **Le piège du contexte d'injection** (module 6, NG0203). Sans argument, `takeUntilDestroyed()` fait un `inject(DestroyRef)` en cachette : il ne marche donc **que** dans une propriété ou le constructeur. Dans une **méthode** (un clic, par exemple), tu dois lui donner le `DestroyRef` toi-même :

```ts
export class RadarScreen {
  private readonly destroyRef = inject(DestroyRef);   // ✅ inject() dans une propriété

  protected startScan(): void {
    // Méthode appelée au clic : hors du contexte d'injection
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))       // ✅ on lui passe le DestroyRef
      .subscribe((n) => console.log('Contact n°', n));
  }
}
```

`DestroyRef`, tu le connais depuis le module 4 (`onDestroy`) : c'est le même objet.

### Zoneless : range les valeurs dans un signal

Ton application est **zoneless** (module 1) : Angular ne rafraîchit l'écran que quand **un signal change** (ou qu'un pipe `async` reçoit une valeur). Dans un `subscribe`, si tu copies la valeur dans une **propriété normale**, l'écran ne bougera pas :

```ts
// ❌ Propriété normale : la valeur change, l'écran NON
lastContact = '—';
// ... .subscribe((c) => (this.lastContact = c));

// ✅ Signal : Angular sait qu'il faut rafraîchir
protected readonly lastContact = signal('—');
// ... .subscribe((c) => this.lastContact.set(c));
```

(Et au module 19, tu verras que ce `subscribe` + `set` est lui-même un anti-pattern quand `toSignal` suffit. Pour l'instant, c'est la façon la plus simple de **voir** ce qui se passe.)

> ### 🏛️ Legacy : ce que tu verras en entreprise
>
> ```ts
> // AVANT : un Subject « destroy$ » + takeUntil + ngOnDestroy
> export class RadarComponent implements OnInit, OnDestroy {
>   private destroy$ = new Subject<void>();
>   lastContact: string;
>
>   ngOnInit() {
>     this.radar$.pipe(takeUntil(this.destroy$)).subscribe((c) => (this.lastContact = c));
>   }
>
>   ngOnDestroy() {
>     this.destroy$.next();
>     this.destroy$.complete();
>   }
> }
>
> // AVANT aussi : garder le ticket et résilier à la main
> private sub: Subscription;
> ngOnInit()    { this.sub = this.radar$.subscribe(...); }
> ngOnDestroy() { this.sub.unsubscribe(); }
>
> // AVANT : subscribe avec 3 fonctions séparées (DÉPRÉCIÉ en RxJS 7)
> this.radar$.subscribe(
>   (c) => console.log(c),
>   (err) => console.error(err),
>   () => console.log('fin'),
> );
> ```
>
> ```ts
> // MAINTENANT
> this.radar$.pipe(takeUntilDestroyed()).subscribe(...);   // plus de destroy$ ni de ngOnDestroy
> // ou, encore mieux, pas de subscribe du tout : pipe async / toSignal
>
> this.radar$.subscribe({                                  // un objet Observer
>   next: (c) => console.log(c),
>   error: (err: unknown) => console.error(err),
>   complete: () => console.log('fin'),
> });
> ```
>
> Le motif `destroy$` + `takeUntil` est **partout** dans le code écrit avant Angular 16 : il faut savoir le lire, et savoir que `takeUntilDestroyed()` le remplace. Les autres anti-patterns de désinscription seront traités au module 19.

---

## 6. ○ Unicast, cold et hot

### Chaque abonné a sa propre exécution

Reprends l'analogie de la recette : **chaque** `subscribe()` exécute la recette **une nouvelle fois**, rien que pour cet abonné. On dit que l'Observable est **unicast** (« un seul destinataire par exécution »).

```ts
const radar$ = new Observable<string>((subscriber) => {
  console.log('Radar allumé');
  // ... minuteur qui envoie les contacts toutes les secondes
});

radar$.subscribe((c) => console.log('Écran A :', c));
setTimeout(() => radar$.subscribe((c) => console.log('Écran B :', c)), 2500);

// Console :
// Radar allumé                 ← pour A
// Écran A : Astéroïde          (1 s)
// Écran A : Cargo allié        (2 s)
// Radar allumé                 ← pour B, à 2,5 s : une DEUXIÈME exécution
// Écran A : Débris             (3 s)
// Écran B : Astéroïde          (3,5 s)  ← B repart du DÉBUT
// ...
```

```
A s'abonne à 0 s :    ──Ast──Car──Déb──|
B s'abonne à 2,5 s :              ──Ast──Car──Déb──|
                      deux radars, deux minuteurs, deux teardowns
```

### Cold et hot

| | **Cold** (froid) | **Hot** (chaud) |
| --- | --- | --- |
| Où naissent les valeurs | **dans** la recette : chaque abonné déclenche sa propre production | **en dehors** : elles existent même sans abonné |
| Abonné en retard | repart **du début** | a **raté** ce qui est passé, reçoit la suite |
| Analogie | un film **à la demande** : chacun le lance depuis le début | une chaîne de télé **en direct** : tu prends l'émission en cours |
| Exemples | `new Observable(...)` avec un minuteur dedans, `HttpClient.get()`, `interval()` | les clics de l'utilisateur, un `Subject` (module 17), un WebSocket partagé |

> ⚠️ **Le piège n°1 en entreprise : la requête HTTP en double.** `http.get()` est **cold** : chaque abonnement **envoie une requête**. Si tu écris deux fois `{{ user$ | async }}` dans un template, tu fais **deux** requêtes au serveur. Les solutions (`shareReplay`, ou passer par un signal) seront vues au module 17 et au module 11.

---

## 7. ○ Synchrone ou asynchrone ?

On pense souvent « Observable = asynchrone ». Ce n'est **pas** toujours vrai. Si la recette appelle `next` **directement** (sans minuteur, sans attendre un événement), **tout se passe pendant le `subscribe()`** :

```ts
const status$ = new Observable<string>((subscriber) => {
  subscriber.next('Boucliers : OK');
  subscriber.next('Carburant : 60 %');
  subscriber.complete();
});

console.log('Avant');
status$.subscribe((line) => console.log(line));
console.log('Après');

// Console :
// Avant
// Boucliers : OK
// Carburant : 60 %
// Après             ← tout s'est passé AVANT que subscribe() ne rende la main
```

À l'inverse, avec un `setInterval` dans la recette, `subscribe()` rend la main **tout de suite**, et les valeurs arrivent **plus tard** : « Après » s'affiche **avant** le premier contact.

Ça explique deux choses utiles :
- un Observable **synchrone et fini** est déjà terminé quand `subscribe()` rend la main : son ticket est déjà fermé (`subscription.closed === true`), il n'y a rien à désabonner ;
- **une Promise, elle, est toujours asynchrone** : son `.then()` ne s'exécute jamais pendant l'appel (voir le tableau suivant).

---

## 8. ○ Observable, Promise ou signal ?

### Observable vs Promise

Tu connais les Promises (`async` / `await`, `fetch`). Elles ressemblent aux Observables, avec des différences importantes :

| | **Promise** | **Observable** |
| --- | --- | --- |
| Nombre de valeurs | **une** seule | **0, 1 ou plusieurs** |
| Démarrage | **immédiat** (*eager*), à la création, même sans `.then()` | **à l'abonnement** (*lazy*) |
| Annulable ? | non (le travail continue même si plus personne n'attend) | **oui** : `unsubscribe()` exécute le teardown |
| Synchrone possible ? | non, `.then()` est toujours asynchrone | oui (§ 7) |
| Plusieurs consommateurs | partagent **le même** résultat | chacun sa propre exécution (cold) |
| Opérateurs | `then`, `catch`, `finally` | des dizaines : `map`, `filter`, `debounceTime`, `switchMap`, `retry`… |

```ts
const promise = new Promise<string>((resolve) => {
  console.log('Promise démarrée');   // s'affiche TOUT DE SUITE, même sans .then()
  resolve('Astéroïde');
});

const radar$ = new Observable<string>((subscriber) => {
  console.log('Observable démarré'); // ne s'affiche QUE si quelqu'un s'abonne
  subscriber.next('Astéroïde');
  subscriber.complete();
});
```

Pour passer d'un Observable à une Promise (par exemple pour faire un `await`), on utilise `firstValueFrom()` / `lastValueFrom()` (module 8). L'ancienne méthode `toPromise()` est **dépréciée** : `firstValueFrom()` la remplace.

### Observable vs signal

C'est **le fil rouge** du parcours : savoir choisir. Ils répondent à deux questions différentes.

| | **Signal** | **Observable** |
| --- | --- | --- |
| Ce que ça représente | une **valeur courante** (« l'état, maintenant ») | des **événements dans le temps** (« ce qui se passe ») |
| A-t-il toujours une valeur ? | **oui**, on la lit quand on veut : `count()` | **non** : peut n'avoir encore rien émis |
| Qui décide quand on lit ? | le consommateur **tire** la valeur (*pull*) | la source **pousse** les valeurs (*push*) |
| Fin, erreur | non : un signal ne « se termine » pas | oui : `complete`, `error` |
| Deux fois la même valeur | **ignorée** : `set('A')` puis `set('A')` ne prévient personne | **deux émissions** : deux clics sur le même bouton = deux événements |
| Le temps (attendre, annuler, combiner, réessayer) | très limité | **son point fort** : `debounceTime`, `switchMap`, `retry`… |
| Désinscription | automatique | **à gérer** (§ 5) |

```
Signal  (l'état du radar, maintenant) :
  activeScans :   0 ─────── 1 ─────── 2 ────── 1 ─────── 0
                  on peut le lire à tout moment : « combien de balayages, là ? »

Observable (ce qui se passe) :
  contacts$   :   ──Ast─────Car────Car────Déb──|
                  « Car » deux fois = deux détections, deux événements
```

La règle pratique pour commencer :
- **« Combien d'objets dans le sac ? »**, **« quel est le filtre choisi ? »** : c'est un **état** → **signal**.
- **« L'utilisateur vient de cliquer »**, **« le serveur a répondu »**, **« une seconde s'est écoulée »** : c'est un **événement** → **Observable**.
- Les deux se **parlent** très bien : un Observable peut alimenter un signal (pipe `async`, `toSignal`), et un signal peut devenir un Observable (`toObservable`, module 19).

Le livrable du module 19, `docs/grille-de-decision.md`, complétera ce tableau avec `resource`.

---

## 9. ★ Lire un diagramme marble

Les diagrammes **marble** (« billes ») sont **la** façon de dessiner un Observable. Tu en verras dans toute la documentation RxJS, et dans chaque leçon RxJS de ce parcours. Le temps s'écoule **de gauche à droite**.

| Symbole | Signification |
| --- | --- |
| `-` | un instant qui passe (rien n'est émis) |
| `a`, `b`, `1`… | une **valeur** émise (`next`) |
| `\|` | **complete** : fin normale |
| `#` | **error** : fin en erreur |
| `^` | le moment où **l'abonnement** commence |
| `!` | le moment où l'on **se désabonne** |
| `(ab)` | plusieurs valeurs émises **au même instant** (synchrone) |

Exemples à lire :

```
--a--b--c--|        trois valeurs espacées, puis fin normale
--a--b--#           deux valeurs, puis une erreur : c n'arrivera jamais
(abc|)              trois valeurs et la fin, tout de suite (synchrone, comme status$ au § 7)
-----------         jamais rien, jamais de fin (un Observable qui « attend »)
--0--1--2--3--4-…   infini (un minuteur)
^--a--b--!          abonnement, deux valeurs, désabonnement : c n'est jamais reçu
```

Le radar du fil rouge, avec un contact par seconde (un `-` ≈ 250 ms) :

```
radar$ :  ^---A---C---D---X---S|
          A = Astéroïde, C = Cargo allié, D = Débris,
          X = Chasseur inconnu, S = Station orbitale
```

Exercice de lecture : `^--a--b--c--d--!` puis le teardown. Combien de valeurs reçues ? Le callback `complete` est-il appelé ? (Réponses : 4 ; non, c'est un désabonnement, § 4.)

---

## 10. ★ Anatomie de `pipe()`

### Un opérateur transforme un Observable en un autre

Un **opérateur** est une fonction qui prend un Observable et **en fabrique un nouveau**, transformé. On les branche avec `pipe()`, comme des tuyaux bout à bout :

```ts
import { filter, map } from 'rxjs';

const radar$ = new Observable<string>(/* ... envoie 'RAS', 'Cargo', 'RAS', 'Débris' ... */);

const threats$ = radar$.pipe(
  filter((contact) => contact !== 'RAS'),          // ne laisse passer que les vrais contacts
  map((contact) => `⚠ ${contact.toUpperCase()}`), // transforme chaque contact
);

threats$.subscribe((alert) => console.log(alert));
// ⚠ CARGO
// ⚠ DÉBRIS
```

En marble, chaque opérateur se dessine sous la source :

```
radar$          : --R--C--R--D--|          (R = 'RAS', C = 'Cargo', D = 'Débris')

filter(c => c !== 'RAS')
                : -----C-----D--|          les R sont retenus, le reste passe

map(c => '⚠ ' + c.toUpperCase())
                : -----c'----d'-|          c' = '⚠ CARGO', d' = '⚠ DÉBRIS'
```

`map` et `filter` font exactement ce que font `Array.map` et `Array.filter`… mais **sur des valeurs qui arrivent dans le temps**. Tu les verras en détail aux modules 12 et 13.

### Trois choses à retenir sur `pipe()`

1. **`pipe()` ne s'abonne pas.** Il retourne une **nouvelle recette**, tout aussi paresseuse. Écrire `threats$ = radar$.pipe(...)` n'allume pas le radar. C'est le `subscribe()` (ou le pipe `async`) sur `threats$` qui démarre **toute la chaîne**.
2. **`pipe()` ne modifie pas la source.** `radar$` est inchangé : quelqu'un qui s'abonne directement à `radar$` reçoit toujours les « RAS ».
3. **L'ordre compte.** Les valeurs traversent les opérateurs **de haut en bas**. Ici, inverser `filter` et `map` casserait tout : après le `map`, aucune valeur ne vaut plus `'RAS'` (elles valent `'⚠ RAS'`).

```
            subscribe()
                │  (démarre la chaîne, de bas en haut)
                ▼
radar$ ──▶ filter ──▶ map ──▶ abonné
        (les valeurs descendent, de haut en bas)
```

`takeUntilDestroyed()` (§ 5) est **lui aussi un opérateur** : c'est pour ça qu'il se place dans `pipe()`. En général, on le met **en dernier**, juste avant le `subscribe()`, pour qu'il coupe toute la chaîne.

> ### 🏛️ Legacy : ce que tu verras en entreprise
>
> ```ts
> // TRÈS ANCIEN (RxJS 5) : opérateurs « chaînés » directement sur l'Observable
> radar$.filter((c) => c !== 'RAS').map((c) => c.toUpperCase());
>
> // ANCIEN (RxJS 6 à 7.1) : imports depuis 'rxjs/operators'
> import { filter, map } from 'rxjs/operators';
>
> // Opérateurs DÉPRÉCIÉS de la famille de map
> radar$.pipe(pluck('name'));     // ❌ → map((contact) => contact.name)
> clicks$.pipe(mapTo('clic'));    // ❌ → map(() => 'clic')
> ```
>
> ```ts
> // MAINTENANT (RxJS 7.2+) : tout s'importe depuis 'rxjs', et tout passe par pipe()
> import { filter, map } from 'rxjs';
> ```

---

## 11. · Référence : à savoir que ça existe

- **`toSignal(obs$, { initialValue })`** : transforme un Observable en signal, avec désabonnement automatique. Vu en détail au module 19 ; tu peux déjà le reconnaître.
- **`subscription.add(autreSubscription)`** : regroupe plusieurs tickets, pour tout résilier d'un coup avec un seul `unsubscribe()`.
- **`subscriber.closed`** : dans une recette, vaut `true` si l'abonné est parti. Utile dans une boucle longue pour s'arrêter tôt.
- **`isObservable(x)`** : teste si une valeur est un Observable (rare, dans du code générique).
- **`finalize(() => ...)`** : un opérateur qui exécute du code à la fin, quelle qu'elle soit (complete, error ou unsubscribe). Vu au module 18.

---

## Exemple générique : le radar du vaisseau

Un composant qui lance des **balayages radar**. Chaque balayage est un abonnement à `radar$`, une recette écrite à la main qui envoie un contact par seconde, puis se termine. Un **journal horodaté** affiche tout ce qui se passe : abonnements, valeurs, fins, teardowns. Un compteur affiche le nombre de balayages actifs.

```
┌ Radar du vaisseau ──────────────────────────────────────┐
│ Balayages actifs : 1                                     │
│ [Lancer un balayage] [Tout arrêter] [Effacer le journal] │
│                                                          │
│  +1,2 s  subscribe  Balayage n°1 lancé                   │
│  +2,2 s  next       n°1 : Astéroïde                      │
│  +3,2 s  next       n°1 : Cargo allié                    │
│  ...                                                     │
└──────────────────────────────────────────────────────────┘
```

### Le composant

```ts
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { Observable, Subscription } from 'rxjs';

type LogKind = 'subscribe' | 'next' | 'error' | 'complete' | 'teardown';

interface LogEntry {
  id: number;
  elapsedMs: number;
  kind: LogKind;
  text: string;
}

const CONTACTS = ['Astéroïde', 'Cargo allié', 'Débris', 'Chasseur inconnu', 'Station orbitale'];
const SCAN_INTERVAL_MS = 1000;

@Component({
  selector: 'app-ship-radar',
  imports: [DecimalPipe],
  templateUrl: './ship-radar.html',
})
export class ShipRadar {
  private readonly destroyRef = inject(DestroyRef);
  private readonly openedAt = Date.now();
  private nextLogId = 1;
  private nextScanId = 1;
  private subscriptions: Subscription[] = [];

  protected readonly log = signal<LogEntry[]>([]);
  protected readonly activeScans = signal(0);

  // ① La recette : rien ne se passe tant que personne ne s'abonne.
  private readonly radar$ = new Observable<string>((subscriber) => {
    this.activeScans.update((count) => count + 1);
    let index = 0;

    const timerId = setInterval(() => {
      subscriber.next(CONTACTS[index]);
      index++;
      if (index === CONTACTS.length) {
        subscriber.complete();
      }
    }, SCAN_INTERVAL_MS);

    // ② Le teardown : exécuté UNE fois, quelle que soit la fin.
    return () => {
      clearInterval(timerId);
      this.activeScans.update((count) => count - 1);
      this.addLog('teardown', 'Radar éteint');
    };
  });

  protected startScan(): void {
    const scanId = this.nextScanId++;
    this.addLog('subscribe', `Balayage n°${scanId} lancé`);

    // ③ L'abonnement : c'est LUI qui démarre la recette.
    const subscription = this.radar$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (contact) => this.addLog('next', `n°${scanId} : ${contact}`),
      error: (err: unknown) => this.addLog('error', `n°${scanId} : ${String(err)}`),
      complete: () => this.addLog('complete', `n°${scanId} terminé`),
    });
    this.subscriptions.push(subscription);
  }

  protected stopAll(): void {
    for (const subscription of this.subscriptions) {
      subscription.unsubscribe();
    }
    this.subscriptions = [];
  }

  protected clearLog(): void {
    this.log.set([]);
  }

  private addLog(kind: LogKind, text: string): void {
    const entry: LogEntry = {
      id: this.nextLogId++,
      elapsedMs: Date.now() - this.openedAt,
      kind,
      text,
    };
    this.log.update((entries) => [...entries, entry]);
  }
}
```

### Le template

```html
<section class="radar" aria-labelledby="radar-title">
  <h2 id="radar-title">Radar du vaisseau</h2>

  <p>Balayages actifs : <strong>{{ activeScans() }}</strong></p>

  <div class="radar__actions">
    <button type="button" (click)="startScan()">Lancer un balayage</button>
    <button type="button" (click)="stopAll()" [disabled]="activeScans() === 0">
      Tout arrêter
    </button>
    <button type="button" (click)="clearLog()">Effacer le journal</button>
  </div>

  <div role="log" aria-label="Journal du radar">
    <ol class="log">
      @for (entry of log(); track entry.id) {
        <li class="log__entry" [class]="'log__entry--' + entry.kind">
          <span class="log__time">+{{ entry.elapsedMs / 1000 | number: '1.1-1' }} s</span>
          <span class="log__kind">{{ entry.kind }}</span>
          {{ entry.text }}
        </li>
      } @empty {
        <li>Aucune émission pour l'instant.</li>
      }
    </ol>
  </div>
</section>
```

### Ce que ça donne

Un clic sur « Lancer un balayage », puis on attend :

```
+1,2 s  subscribe  Balayage n°1 lancé
+2,2 s  next       n°1 : Astéroïde
+3,2 s  next       n°1 : Cargo allié
+4,2 s  next       n°1 : Débris
+5,2 s  next       n°1 : Chasseur inconnu
+6,2 s  next       n°1 : Station orbitale
+6,2 s  complete   n°1 terminé            ← la recette a appelé complete()
+6,2 s  teardown   Radar éteint           ← puis le teardown, juste après
```

Deux balayages, puis « Tout arrêter » au bout de 2 secondes :

```
+10,0 s  subscribe  Balayage n°2 lancé
+10,5 s  subscribe  Balayage n°3 lancé
+11,0 s  next       n°2 : Astéroïde
+11,5 s  next       n°3 : Astéroïde       ← n°3 repart du début : unicast
+12,0 s  next       n°2 : Cargo allié
+12,3 s  teardown   Radar éteint          ← unsubscribe() : PAS de complete
+12,3 s  teardown   Radar éteint
```

### Ce qu'il faut remarquer

- **La recette s'exécute une fois par abonnement.** Le compteur `activeScans` est incrémenté **au début de la recette** et décrémenté **dans le teardown** : il compte donc exactement les exécutions en cours, sans que `startScan()` ou `stopAll()` aient à s'en occuper.
- **Chaque balayage a son propre minuteur** (unicast, cold) : le n°3 reçoit « Astéroïde » même si le n°2 l'a déjà reçu.
- **`complete` n'apparaît qu'en fin naturelle.** Après `unsubscribe()`, seul le teardown laisse une trace.
- **Aucune fuite** : `takeUntilDestroyed(this.destroyRef)` coupe les balayages si on quitte la page. On lui passe `this.destroyRef` parce que `startScan()` est une méthode appelée au clic, hors du contexte d'injection.
- **Le journal est un signal** (zoneless : sinon, rien ne s'afficherait). La liste des tickets `subscriptions`, elle, n'est **pas** affichée : un simple tableau suffit.
- **Accessibilité** : `role="log"` dit aux lecteurs d'écran que la zone reçoit de nouvelles lignes au fil du temps, et qu'il faut les annoncer poliment. Il est sur une `<div>` autour du `<ol>`, car une liste ne peut pas prendre ce rôle (AXE le refuserait).

---

## Exercice : la Radio de l'escouade

> ⚠️ Ne regarde pas de solution : c'est à toi de jouer. Demande-moi des indices si tu bloques. Avance par petits morceaux, et réponds aux questions de chaque étape avant de passer à la suivante.

**Objectif** : l'escouade reçoit des **messages radio** pendant une mission. Tu écris la radio **à la main** (`new Observable`), tu branches et débranches des **récepteurs** (des abonnements), et un **journal horodaté** affiche tout ce qui se passe. Chaque étape est une **expérience** : tu prédis, tu cliques, tu regardes le journal et la console, tu expliques.

```
SquadRadio (un seul composant)
├── « Récepteurs actifs : 2 »
├── [Brancher un récepteur] [Tout débrancher] [Rapport d'état] …  ☐ Brouillage
└── Journal :
      14:02:07.120  subscribe  Récepteur n°1 branché
      14:02:08.622  next       n°1 : Escouade Alpha en position
      ...
```

### Consignes

1. **Créer le widget du module** :
   - un dossier `src/app/widgets/07-observable/`, avec dedans un composant `squad-radio` généré par la CLI ;
   - une **route lazy** `07-observable`, et une carte pour le module 7 sur la page d'accueil (titre : « Qu'est-ce qu'un Observable ? », étiquette : `RxJS`) ;
   - un `<h1>` « Radio de l'escouade ».

2. **Le journal** (comme dans l'exemple, mais avec l'heure exacte) :
   - un fichier `radio-log.ts` : un type `RadioEventKind` (`'subscribe' | 'next' | 'error' | 'complete' | 'teardown' | 'info'`), et une interface `RadioLogEntry` avec `id`, `time` (un nombre : `Date.now()`), `kind` et `text` ;
   - dans le composant : un signal `log` (la liste des entrées) et une méthode privée `addLog(kind, text)` ;
   - affiche le journal avec `@for` dans une `<div role="log">` (avec un `aria-label`), l'heure avec le pipe `date` au format `'HH:mm:ss.SSS'` (les millisecondes : tu en auras besoin à l'étape 8), et un message si le journal est vide (`@empty`) ;
   - un bouton « Effacer le journal ».
   - Pour tester l'affichage, appelle une fois `this.addLog('info', 'Radio prête')` dans le constructeur.

3. **La radio : un Observable écrit à la main** (§ 2 à 4) :
   - une constante `RADIO_MESSAGES` : 6 messages, dont **deux** valent exactement `'RAS'` (« rien à signaler ») ;
   - une constante `MESSAGE_INTERVAL_MS` = 1500 ;
   - une propriété privée `radio$` : un `new Observable<string>` qui envoie un message toutes les 1,5 s avec `setInterval`, appelle `complete()` après le dernier, et retourne un **teardown** qui arrête le minuteur ;
   - ajoute `console.log('[radio] émetteur allumé')` au **début** de la recette, `console.log('[radio] envoi :', message)` à chaque envoi, et `console.log('[radio] émetteur éteint')` dans le teardown. Garde-les jusqu'à la fin de l'exercice.
   - Question : ouvre la page et la console (F12). Que vois-tu ? Pourquoi ?

4. **Brancher un récepteur** (§ 2 à 4) :
   - un bouton « Brancher un récepteur » qui appelle une méthode `connectReceiver()` ;
   - chaque récepteur a un **numéro** (n°1, n°2…) ; la méthode ajoute `subscribe` au journal, puis s'abonne à `radio$` avec un **objet Observer** : `next` et `complete` écrivent dans le journal (avec le numéro du récepteur) ;
   - un signal `activeReceivers`, affiché « Récepteurs actifs : N ». Comme dans l'exemple : il augmente au **début de la recette** et diminue dans le **teardown** ; le teardown écrit aussi `teardown` dans le journal.
   - Questions : dans quel ordre apparaissent `complete` et `teardown` ? Pourquoi le compteur est-il mis à jour **dans** l'Observable, et pas dans `connectReceiver()` ?

5. **Débrancher** (§ 4) :
   - garde les tickets (`Subscription`) dans un tableau privé ;
   - un bouton « Tout débrancher », qui se désabonne de tous, **désactivé** quand aucun récepteur n'est actif ;
   - Expérience : branche un récepteur, et débranche-le après 2 messages. Que vois-tu dans le journal ? Le callback `complete` a-t-il été appelé ? Le minuteur s'est-il arrêté (regarde la console) ?
   - Question : que se passerait-il si tu oubliais le `clearInterval` dans le teardown ? Essaie (puis remets-le).

6. **Unicast : chaque récepteur a sa radio** (§ 6) :
   - pas de code : une expérience. Branche le récepteur n°1, attends 3 secondes, branche le n°2.
   - Questions : le n°2 reçoit-il les messages que le n°1 avait déjà reçus ? Combien de fois vois-tu « émetteur allumé » dans la console ? `radio$` est-il **cold** ou **hot** ?
   - Question : si `radio$` était une requête HTTP (`http.get(...)`), que se passerait-il côté serveur avec deux récepteurs ?

7. **Le brouillage : quand ça rate** (§ 3) :
   - une case à cocher « Brouillage » (avec son `<label>`), liée à un signal `jammed` ;
   - dans la recette : au moment d'envoyer le **3ᵉ** message, si `jammed()` est vrai, appelle `subscriber.error(...)` avec une erreur « Brouillage sur la fréquence » au lieu d'envoyer le message ;
   - ajoute un callback `error` à l'Observer de l'étape 4 : il écrit le message de l'erreur dans le journal.
   - Expérience : coche « Brouillage », branche un récepteur. Après l'erreur, vois-tu un `complete` ? Un `teardown` ? Le compteur revient-il à 0 ?
   - Expérience : juste après ton `subscriber.error(...)`, ajoute temporairement `subscriber.next('Message fantôme')`. Apparaît-il dans le journal ? Quelle règle du § 3 le montre ? (Retire-le ensuite.)

8. **Synchrone ou asynchrone ?** (§ 7) :
   - une deuxième propriété privée `statusReport$` : un `new Observable<string>` qui envoie **directement** (sans minuteur) 3 lignes (« Munitions : OK », « Carburant : 60 % », « Moral : bon »), puis `complete()` ;
   - un bouton « Rapport d'état » : sa méthode écrit `info` « Avant subscribe » dans le journal, s'abonne à `statusReport$` (chaque ligne en `next`, et `complete`), puis écrit `info` « Après subscribe ».
   - **Avant de cliquer**, écris ta prédiction : dans quel ordre vont apparaître les 6 lignes ? Puis clique et compare. Regarde aussi les millisecondes.
   - Question : faut-il se désabonner de `statusReport$` ? Pourquoi ?

9. **`pipe()` : un récepteur filtré** (§ 10) :
   - une propriété privée `filteredRadio$` : `radio$` avec un `pipe()` qui **retire** les messages `'RAS'` (`filter`), puis met les autres **en majuscules** (`map`) ;
   - un bouton « Brancher un récepteur filtré », qui fait comme `connectReceiver()` mais sur `filteredRadio$` (évite de recopier : ta méthode peut prendre l'Observable en paramètre) ;
   - Questions : au chargement de la page, la déclaration de `filteredRadio$` allume-t-elle l'émetteur (regarde la console) ? Un récepteur normal branché en même temps reçoit-il toujours les « RAS » ? Que se passerait-il si tu inversais `filter` et `map` ?
   - Dessine en marble ce que reçoit le récepteur filtré, sous le marble de `radio$`.

10. **La fuite mémoire, puis sa réparation** (§ 5) :
    - Expérience : branche un récepteur, puis **quitte la page** tout de suite (retour à l'accueil). Regarde la console pendant 10 secondes. Que se passe-t-il ? Pourquoi est-ce une fuite ?
    - Répare : ajoute `takeUntilDestroyed(...)` dans le `pipe()` de **chaque** abonnement manuel. Indice : relis le piège du contexte d'injection au § 5 (tu t'abonnes dans une méthode).
    - Recommence l'expérience : que vois-tu dans la console, et à quel moment ?
    - Question : `statusReport$` a-t-il besoin de `takeUntilDestroyed` ? Pourquoi ?

11. **Le pipe `async` : l'abonné invisible** (§ 5) :
    - affiche « Dernier message : … » sous le compteur, avec `radio$` et le pipe `async` (rends `radio$` accessible au template). Avant le premier message, affiche « Silence radio » ;
    - Expérience : recharge la page **sans rien cliquer**. Que vaut « Récepteurs actifs » ? Que dit la console ? Pourquoi aucune ligne `subscribe` dans le journal ?
    - Quitte la page : l'émetteur s'éteint-il (console) ? Qui s'est désabonné ?
    - **Question de synthèse** : dans ton composant, `activeReceivers` est un **signal** et `radio$` un **Observable**. Pourquoi ce choix pour chacun ? Pourrais-tu remplacer `radio$` par un signal ? Que perdrais-tu (pense aux deux « RAS » identiques, et à la fin de transmission) ?

### Critères de réussite

- [ ] La carte du module 7 sur l'accueil mène à la radio, sans erreur dans la console
- [ ] `radio$` et `statusReport$` sont écrits avec `new Observable(...)`, et `radio$` a un teardown qui arrête son minuteur
- [ ] Chaque événement (`subscribe`, `next`, `error`, `complete`, `teardown`) apparaît dans le journal, avec l'heure à la milliseconde
- [ ] Le compteur de récepteurs actifs est juste dans tous les cas : fin normale, erreur, débranchement, départ de la page
- [ ] Les `subscribe` utilisent un **objet Observer** (pas trois fonctions séparées)
- [ ] Aucune fuite : en quittant la page, la console affiche « émetteur éteint » pour chaque récepteur encore branché
- [ ] Le journal est dans une zone `role="log"` nommée, la case « Brouillage » a un `<label>`, et tous les boutons marchent au clavier
- [ ] Tu sais répondre aux questions de chaque étape, en particulier : paresseux, `complete` vs `unsubscribe`, cold, synchrone, et signal vs Observable
- [ ] `npm test` et `npm run build` passent

### Bonus (facultatif)

- **Débrancher un seul récepteur** : affiche la liste des récepteurs actifs, avec un bouton « Débrancher le n°X » pour chacun. Indice : il te faut maintenant **un signal** avec les récepteurs (numéro + ticket), puisqu'ils sont affichés.
- **`toSignal`** (aperçu du module 19) : remplace le pipe `async` de l'étape 11 par `toSignal(this.radio$, { initialValue: 'Silence radio' })`. Le compteur se comporte-t-il de la même façon ? Quand l'abonnement commence-t-il ?
- **Un intervalle irrégulier** : au lieu de `setInterval`, envoie chaque message après un délai **aléatoire** entre 0,5 et 3 s, avec des `setTimeout` en chaîne. Que doit maintenant faire le teardown ?
