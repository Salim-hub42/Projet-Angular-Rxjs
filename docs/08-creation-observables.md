# Module 8 — [RxJS] Création d'Observables

> Durée estimée : 3–4 h · Widget : le Poste de commandement (exercice, à coder toi-même)

## Ce que tu sauras faire à la fin

- Créer un Observable **sans** `new Observable(...)`, avec la bonne **fonction de création**
- Choisir entre `of` et `from`, et savoir ce que `from` fait d'un tableau, d'une chaîne ou d'une Promise
- Écouter un événement du navigateur avec `fromEvent`, sans fuite
- Produire des valeurs **dans le temps** avec `interval` et `timer`
- Utiliser `EMPTY` et `throwError` pour représenter « rien » et « échec »
- Passer d'un Observable à une Promise (`await`) avec `firstValueFrom` / `lastValueFrom`
- Savoir **où les signals s'arrêtent** : le temps, les événements, la fin d'un flux

| Priorité    | Notions                                                                                   |
| ----------- | ----------------------------------------------------------------------------------------- |
| ★ cœur      | `of`, `from`, `fromEvent`                                                                 |
| ○ courant   | `interval`, `timer`, `EMPTY`, `throwError`, `firstValueFrom` / `lastValueFrom`            |
| · référence | `defer`, `range`, `iif`, `NEVER`                                                          |

Fil rouge des exemples : **la tour de contrôle de l'astroport**, qui gère l'équipage, les quais et les décollages.

> 📌 **Ce que tu sais déjà.** Au module 7, tu as écrit `radio$` et `strike$` **à la main**, avec `new Observable`, `setInterval` et un teardown. C'était pour comprendre la mécanique. **Dans la vraie vie, on ne fait presque jamais ça** : RxJS fournit des fonctions toutes prêtes, qui écrivent la recette, le `complete` et le teardown pour toi. Ce module les passe en revue.

---

## 1. ★ Pourquoi des fonctions de création ?

Souviens-toi du rapport d'état du module 7 :

```ts
// Module 7 : à la main
private readonly statusReport$ = new Observable<string>((subscriber) => {
  subscriber.next('Munitions : OK');
  subscriber.next('Carburant : 60 %');
  subscriber.next('Moral : bon');
  subscriber.complete();
});
```

Avec une **fonction de création**, c'est une seule ligne, et elle fait **exactement** la même chose :

```ts
// Module 8 : avec une fonction de création
private readonly statusReport$ = of('Munitions : OK', 'Carburant : 60 %', 'Moral : bon');
```

Une **fonction de création** est une fonction qui **fabrique un Observable** pour toi. Elle :

- écrit la recette (les `next`) ;
- appelle `complete` au bon moment, quand il y a une fin ;
- écrit le teardown, s'il y a quelque chose à nettoyer (un minuteur, un écouteur).

Tout ce que tu as appris au module 7 reste **vrai** : l'Observable obtenu est **paresseux** (rien ne se passe avant `subscribe`), il respecte le **contrat** (`next`, puis `complete` ou `error`), et il faut penser à la **désinscription** quand il ne finit pas.

> 💡 **Comment reconnaître une fonction de création ?** Elle s'appelle **seule**, en dehors de tout `pipe()`, et elle **renvoie** un Observable : `of(...)`, `from(...)`, `interval(...)`. Un **opérateur** (`map`, `filter`), lui, se met **dans** un `pipe()` et transforme un Observable existant.

### Le tableau à garder sous la main

| Fonction | Ce qu'elle envoie | Fin | Synchrone ? |
| --- | --- | --- | --- |
| `of(a, b, c)` | chaque argument, un par un | `complete` tout de suite | oui |
| `from([a, b, c])` | chaque élément du tableau | `complete` tout de suite | oui |
| `from(promise)` | la valeur de la Promise | `complete` après la valeur | **non** |
| `fromEvent(cible, 'click')` | chaque événement | **jamais** | non |
| `interval(1000)` | 0, 1, 2… toutes les 1 s | **jamais** | non |
| `timer(3000)` | 0, une seule fois, après 3 s | `complete` après | non |
| `timer(0, 1000)` | 0 tout de suite, puis 1, 2… toutes les 1 s | **jamais** | non |
| `EMPTY` | rien | `complete` tout de suite | oui |
| `throwError(() => err)` | rien | `error` tout de suite | oui |

Toutes s'importent depuis `'rxjs'` :

```ts
import { EMPTY, from, fromEvent, interval, of, throwError, timer } from 'rxjs';
```

---

## 2. ★ `of` : des valeurs connues d'avance

### Ce que ça fait

`of` envoie **chacun de ses arguments**, dans l'ordre, puis `complete`. Tout se passe **pendant le `subscribe()`** : c'est synchrone, comme ton `statusReport$`.

```ts
const crew$ = of('Pilote', 'Navigatrice', 'Mécanicien');

console.log('Avant');
crew$.subscribe({
  next: (member) => console.log(member),
  complete: () => console.log('Équipage au complet'),
});
console.log('Après');

// Avant
// Pilote
// Navigatrice
// Mécanicien
// Équipage au complet
// Après
```

En marble, les parenthèses veulent dire « au **même instant** » :

```
of('P', 'N', 'M')  :  (PNM|)
```

### Le piège : `of` avec un tableau

`of` envoie ses **arguments**, pas le contenu d'un tableau. Avec un tableau, tu obtiens **un seul** `next`, qui contient **tout le tableau** :

```ts
const CREW = ['Pilote', 'Navigatrice', 'Mécanicien'];

of(CREW).subscribe((value) => console.log(value));
// ['Pilote', 'Navigatrice', 'Mécanicien']   ← UNE seule valeur : le tableau entier
```

```
of(CREW)  :  (T|)        T = le tableau entier
```

C'est parfois exactement ce qu'on veut (une liste qu'on affiche d'un bloc), et parfois un bug. Pour envoyer les éléments **un par un**, c'est `from` (§ 3).

### Quand l'utiliser en vrai

Tu n'utiliseras presque jamais `of` pour **afficher** des données fixes : une constante ou un signal suffit. `of` sert quand **quelque chose attend un Observable**, et que tu as déjà la valeur sous la main :

- **une valeur de secours** : si la requête échoue, on renvoie `of([])` (une liste vide) à la place. Tu le verras avec `catchError` au module 18 ;
- **un cache** : « si j'ai déjà la donnée, je renvoie `of(donnée)`, sinon je fais la requête HTTP ». Les deux branches renvoient un Observable, donc le code appelant ne voit pas la différence ;
- **les tests** : simuler un service HTTP avec `of(fakeUser)` (module 24).

```ts
// Un service qui renvoie toujours un Observable, même quand il a la réponse en cache
getUser(id: number): Observable<User> {
  const cached = this.cache.get(id);
  if (cached) {
    return of(cached);             // déjà là : on l'enveloppe dans un Observable
  }
  return this.http.get<User>(`/api/users/${id}`);
}
```

---

## 3. ★ `from` : convertir quelque chose qui existe déjà

`from` prend **une** chose qui contient ou promet des valeurs, et la **convertit** en Observable. Ce qu'il fait dépend de ce que tu lui donnes.

### `from` avec un tableau

Chaque élément devient un `next`, puis `complete`. Synchrone, comme `of`.

```ts
const DOCKS = ['Quai A : libre', 'Quai B : occupé', 'Quai C : libre'];

from(DOCKS).subscribe((dock) => console.log(dock));
// Quai A : libre
// Quai B : occupé
// Quai C : libre
```

```
from(DOCKS)  :  (ABC|)
```

### `of` ou `from` ?

| Tu écris | Nombre de `next` | Chaque valeur est… |
| --- | --- | --- |
| `of('a', 'b', 'c')` | 3 | un argument |
| `of(['a', 'b', 'c'])` | **1** | le tableau entier |
| `from(['a', 'b', 'c'])` | 3 | un élément du tableau |

Moyen mnémotechnique : **`of` = « voici des valeurs »**, **`from` = « tire les valeurs de ce truc »**.

### `from` avec une chaîne de caractères : la surprise

Une chaîne se parcourt **lettre par lettre**, comme un tableau de caractères. Donc :

```ts
from('ALPHA').subscribe((value) => console.log(value));
// A
// L
// P
// H
// A
```

Ce n'est presque jamais ce qu'on veut. Pour envoyer la chaîne entière : `of('ALPHA')`.

### `from` avec une Promise

C'est l'usage le plus utile de `from` : **transformer une Promise en Observable**. Une Promise donne **une seule** valeur, donc l'Observable obtenu envoie **un** `next`, puis `complete`. Si la Promise échoue, il envoie `error`.

```ts
// Une fonction qui renvoie une Promise, comme fetch() : la météo arrive après 1 s
function fetchWeather(): Promise<string> {
  console.log('[météo] requête envoyée');
  return new Promise((resolve) => setTimeout(() => resolve('Vents solaires : faibles'), 1000));
}

from(fetchWeather()).subscribe({
  next: (weather) => console.log(weather),
  complete: () => console.log('Bulletin terminé'),
});
// [météo] requête envoyée
// (1 seconde plus tard)
// Vents solaires : faibles
// Bulletin terminé
```

```
from(fetchWeather())  :  ^----------(V|)       une valeur, puis la fin, au même instant
```

Deux choses à savoir :

1. **C'est toujours asynchrone.** Même une Promise déjà résolue donne sa valeur **après** le `subscribe()`, jamais pendant. C'est une règle des Promises (module 7, § 8).
2. **La Promise, elle, n'est pas paresseuse.** Dès que tu appelles `fetchWeather()`, la requête part, **avant** tout `subscribe`. `from(...)` ne fait qu'**écouter** une Promise déjà lancée :

```ts
// La requête part ICI, au moment où la propriété est créée…
private readonly weather$ = from(fetchWeather());

// …même si personne ne s'abonne jamais à weather$.
```

C'est la grosse différence avec un vrai Observable. Si tu veux une Promise qui ne démarre qu'au `subscribe`, il existe `defer` (§ 9).

**Quand l'utiliser en vrai :** quand une bibliothèque te donne une Promise (Firebase, un SDK de paiement, `fetch`, une API du navigateur comme `navigator.clipboard`), et que tu veux la brancher dans une chaîne RxJS. Avec `HttpClient`, tu n'en as pas besoin : il renvoie déjà des Observables.

---

## 4. ★ `fromEvent` : écouter le navigateur

### Ce que ça fait

`fromEvent(cible, 'nomEvénement')` envoie un `next` **à chaque fois** que l'événement se produit sur la cible. La cible peut être `document`, `window` ou un élément du DOM.

```ts
const keys$ = fromEvent<KeyboardEvent>(document, 'keydown');

keys$.subscribe((event) => console.log('Touche :', event.key));
// (tu appuies sur A)  Touche : a
// (tu appuies sur Échap)  Touche : Escape
```

```
keys$  :  ^----a-----Escape--a--z-------…     jamais de fin
```

Le `<KeyboardEvent>` dit à TypeScript quel **type d'événement** arrive : sans lui, `event.key` serait refusé.

Ce que `fromEvent` écrit pour toi :

| Moment | Ce que fait `fromEvent` |
| --- | --- |
| `subscribe` | `addEventListener('keydown', …)` : il commence à écouter |
| chaque touche | `subscriber.next(event)` |
| fin (désabonnement) | `removeEventListener(…)` dans le **teardown** |

### ⚠️ Il ne finit jamais

L'utilisateur peut appuyer sur une touche dans une heure, ou demain : `fromEvent` n'appelle **jamais** `complete`. Si tu ne te désabonnes pas, l'écouteur reste branché **même après la destruction du composant**. C'est la fuite mémoire du module 7, version événements.

Donc **toujours** avec `takeUntilDestroyed`. Et ici, une bonne nouvelle : si tu t'abonnes **dans le constructeur**, tu es dans le contexte d'injection, et `takeUntilDestroyed()` marche **sans argument** :

```ts
export class ControlTower {
  constructor() {
    fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        filter((event) => event.key === 'Escape'),
        takeUntilDestroyed(),                 // constructeur → pas besoin du destroyRef
      )
      .subscribe(() => this.write('fromEvent', 'Décollage annulé (Échap)'));
  }
}
```

| Où tu t'abonnes | `takeUntilDestroyed(...)` |
| --- | --- |
| dans le **constructeur** ou une propriété | `takeUntilDestroyed()` |
| dans une **méthode** (un clic…) | `takeUntilDestroyed(this.destroyRef)` |

### Dans Angular : `fromEvent` ou `(event)` ?

Pour un événement sur un élément **de ton template**, n'utilise **pas** `fromEvent` : Angular a déjà la liaison d'événement, et il se désabonne tout seul.

```html
<button type="button" (click)="launch()">Décoller</button>
```

Même pour `document` et `window`, Angular sait écouter, avec l'objet `host` du composant (module 5) :

```ts
@Component({
  host: { '(document:keydown.escape)': 'cancelLaunch()' },
})
```

Alors, quand choisir `fromEvent` ? **Quand tu veux traiter les événements comme un flux**, avec des opérateurs :

- ne garder qu'un événement toutes les 200 ms pendant un `scroll` ou un `resize` (`throttleTime`, module 12) ;
- attendre que l'utilisateur arrête de taper (`debounceTime`, module 12) ;
- le **glisser-déposer** : `mousedown`, puis les `mousemove`, jusqu'au `mouseup` (`switchMap` + `takeUntil`, module 13) ;
- combiner un événement avec d'autres flux (module 14).

> 💡 **Zoneless.** Ton application n'a pas zone.js (module 1). Un `subscribe` sur `fromEvent` ne rafraîchit donc **pas** l'écran tout seul : range la valeur dans un **signal** (ici, `write` fait un `update` sur le signal `log`), et Angular redessine.

---

## 5. ○ `interval` et `timer` : le temps qui passe

### `interval(période)`

`interval(1000)` envoie un **compteur** : `0`, puis `1`, puis `2`… toutes les 1000 ms. Le premier `0` n'arrive **qu'au bout d'une période**, pas tout de suite. Et il ne finit **jamais**.

```ts
const beacon$ = interval(1000).pipe(map((n) => `bip n°${n + 1}`));

beacon$.subscribe((bip) => console.log(bip));
// (après 1 s)  bip n°1
// (après 2 s)  bip n°2
// (après 3 s)  bip n°3
// …
```

```
interval(1000)  :  ^---0---1---2---3---4---…      (un - ≈ 250 ms)
```

C'est ton `setInterval` du module 7, avec le `clearInterval` **déjà écrit dans le teardown**. La valeur envoyée est le **numéro du tic**, à partir de 0 : on la transforme presque toujours avec `map`.

### `timer(délai)`

`timer(3000)` attend 3 secondes, envoie **un seul** `0`, puis `complete`. C'est un `setTimeout` en Observable.

```ts
timer(3000)
  .pipe(map(() => 'Décollage !'))
  .subscribe({
    next: (message) => console.log(message),
    complete: () => console.log('Séquence terminée'),
  });
// (après 3 s)  Décollage !
//              Séquence terminée
```

```
timer(3000)  :  ^-----------(0|)
```

### `timer(délai, période)`

Avec deux arguments, `timer` attend le délai, envoie `0`, puis continue **comme un `interval`**. L'usage classique est `timer(0, 5000)` : une première valeur **tout de suite**, puis une toutes les 5 secondes, sans fin.

```
timer(0, 1000)  :  ^0---1---2---3---…      le 0 arrive tout de suite
interval(1000)  :  ^---0---1---2---…       le 0 arrive après 1 s
```

C'est la base du **polling** (interroger un serveur à intervalle régulier), que tu construiras au module 13 avec `switchMap`.

### Quand l'utiliser en vrai

| Besoin | Fonction |
| --- | --- |
| une horloge, un compte à rebours, une animation | `interval` |
| faire quelque chose **une fois**, plus tard (masquer un toast après 3 s) | `timer(délai)` |
| rafraîchir des données toutes les N secondes, en commençant tout de suite | `timer(0, N)` |

Et comme `interval` et `timer(délai, période)` ne finissent jamais : **désinscription obligatoire**.

---

## 6. ○ `EMPTY` et `throwError` : « rien » et « échec »

Ces deux-là ne servent presque jamais seuls. Ils existent pour les cas où **il faut renvoyer un Observable**, mais où l'on n'a **rien à envoyer**, ou bien **une erreur**.

### `EMPTY`

`EMPTY` (une constante, sans parenthèses) n'envoie **aucune** valeur et appelle **`complete` tout de suite**.

```ts
EMPTY.subscribe({
  next: () => console.log('jamais appelé'),
  complete: () => console.log('Mission annulée : rien à faire'),
});
// Mission annulée : rien à faire
```

```
EMPTY  :  (|)
```

**Quand l'utiliser en vrai :** dans un `catchError`, pour dire « en cas d'erreur, on ignore et on s'arrête proprement » (module 18). Ou dans un `switchMap`, pour « ne rien faire dans ce cas-là » (module 13).

### `throwError(() => erreur)`

`throwError` n'envoie aucune valeur et appelle **`error` tout de suite**.

```ts
throwError(() => new Error('Moteur n°2 hors service')).subscribe({
  next: () => console.log('jamais appelé'),
  error: (err: Error) => console.log('Échec :', err.message),
  complete: () => console.log('jamais appelé non plus'),
});
// Échec : Moteur n°2 hors service
```

```
throwError(...)  :  #
```

Remarque la **flèche** : on ne donne pas l'erreur, on donne une **fonction qui fabrique l'erreur**. RxJS l'appelle à chaque `subscribe` (paresseux, encore une fois).

**Quand l'utiliser en vrai :** dans un intercepteur HTTP ou un `catchError`, pour **relancer** une erreur après l'avoir notée ou transformée (modules 10 et 18). Et pour simuler une API qui échoue, comme demandé dans ce parcours (« API simulées avec `delay` + `throwError` aléatoire »).

> ### 🏛️ Legacy : ce que tu verras en entreprise
>
> ```ts
> // DÉPRÉCIÉ : l'erreur donnée directement
> throwError(new Error('Moteur en panne'));   // ❌ → throwError(() => new Error('Moteur en panne'))
>
> // ANCIEN : des fonctions au lieu des constantes
> empty();                                    // ❌ → EMPTY
> never();                                    // ❌ → NEVER
>
> // TRÈS ANCIEN (RxJS 5) : méthodes « statiques » sur Observable
> Observable.of(1, 2, 3);                     // ❌ → of(1, 2, 3)
> Observable.fromEvent(document, 'click');    // ❌ → fromEvent(document, 'click')
> import { of } from 'rxjs/observable/of';    // ❌ → import { of } from 'rxjs'
> ```

---

## 7. ○ `firstValueFrom` / `lastValueFrom` : d'un Observable à une Promise

Parfois, on veut **une seule** valeur d'un Observable, et l'attendre avec `await`, comme une Promise. Par exemple dans une méthode `async`, ou pour appeler une bibliothèque qui attend une Promise.

### `firstValueFrom(obs$)`

Renvoie une Promise qui se résout avec la **première** valeur. Dès qu'elle l'a, elle **se désabonne** toute seule : même un `interval` est arrêté proprement.

```ts
protected async requestClearance(): Promise<void> {
  this.write('firstValueFrom', 'demande envoyée…');
  const answer = await firstValueFrom(timer(1000).pipe(map(() => 'Autorisation accordée')));
  this.write('firstValueFrom', answer);
}
```

En entreprise, tu le verras surtout avec `HttpClient`, qui envoie une seule valeur :

```ts
const user = await firstValueFrom(this.http.get<User>('/api/me'));
```

### `lastValueFrom(obs$)`

Renvoie une Promise qui se résout avec la **dernière** valeur, donc **au moment du `complete`**.

```ts
const lastDock = await lastValueFrom(from(DOCKS));
// 'Quai C : libre'
```

### Les deux pièges

| Situation | Ce qui se passe |
| --- | --- |
| l'Observable finit **sans aucune valeur** (`EMPTY`) | la Promise **échoue** avec une `EmptyError` (« no elements in sequence ») |
| `lastValueFrom` sur un Observable **infini** (`interval`, `fromEvent`) | la Promise ne se résout **jamais** : ton `await` attend pour toujours |

Pour le premier piège, tu peux donner une valeur par défaut :

```ts
const value = await firstValueFrom(EMPTY, { defaultValue: 'aucune réponse' });
// 'aucune réponse'
```

Pour le second : n'utilise `lastValueFrom` que sur un Observable qui **finit**.

**Quand l'utiliser en vrai :** quand un code à base de Promises (`async` / `await`) doit lire **une** valeur d'un Observable : une garde de route qui attend une réponse HTTP, un test, une bibliothèque externe. Si tu te retrouves à faire `firstValueFrom` partout pour éviter RxJS, demande-toi plutôt si une **resource** (module 11) n'est pas plus adaptée.

> ### 🏛️ Legacy : ce que tu verras en entreprise
>
> ```ts
> // DÉPRÉCIÉ depuis RxJS 7 (prévu pour disparaître)
> const user = await this.http.get<User>('/api/me').toPromise();   // ❌
>
> // MAINTENANT
> const user = await firstValueFrom(this.http.get<User>('/api/me')); // ✅
> ```
>
> `toPromise()` se comportait **presque** comme `lastValueFrom` : il attendait la fin. Mais sur un Observable vide, il renvoyait `undefined` sans prévenir, alors que `lastValueFrom` échoue clairement avec une `EmptyError`. Choisis `firstValueFrom` quand tu veux juste « la réponse », et `lastValueFrom` quand la **dernière** valeur compte vraiment.

---

## 8. ○ Et les signals ?

Le fil rouge du parcours : pour chaque besoin, savoir choisir entre **signal**, **resource** et **Observable**. Voici où en sont les fonctions de ce module.

| Besoin | Avec RxJS | Avec les signals | Le plus simple ? |
| --- | --- | --- | --- |
| afficher des données fixes | `of(...)`, `from([...])` | une constante, ou `signal([...])` | **signal / constante** |
| renvoyer « la donnée » depuis un service qui fait parfois du HTTP | `of(cache)` ou `http.get(...)` | `httpResource` (module 11) | ça dépend (module 11) |
| attendre une Promise | `from(promise)`, `firstValueFrom` | `resource({ loader })` (module 11) | **resource**, si c'est pour l'afficher |
| réagir à un clic dans le template | `fromEvent` | `(click)="…"` | **`(click)`** |
| traiter des événements comme un flux (debounce, glisser-déposer) | `fromEvent` + opérateurs | impossible seul | **Observable** |
| une horloge, un compte à rebours, du polling | `interval`, `timer` | **rien** : un signal ne connaît pas le temps | **Observable** |
| signaler « c'est fini » ou « ça a échoué » | `complete`, `EMPTY`, `throwError` | rien : un signal a toujours une valeur | **Observable** |

Ce qu'il faut retenir : **un signal ne sait pas ce qu'est le temps, ni la fin d'un flux**. Dès que « quand » ou « combien de fois » compte, c'est le terrain des Observables. Mais pour **afficher** le résultat, on range souvent la valeur dans un signal, ou on utilise `toSignal` :

```ts
// Aperçu du module 19 : une horloge qui devient un signal
protected readonly seconds = toSignal(interval(1000), { initialValue: 0 });
// dans le template : {{ seconds() }}
```

---

## 9. · Référence : à savoir que ça existe

- **`defer(() => obs$)`** : ne fabrique l'Observable **qu'au moment du `subscribe`**, et en fabrique un nouveau à **chaque** abonné. Son usage principal : rendre une Promise **paresseuse**. `from(fetchWeather())` lance la requête tout de suite, alors que `defer(() => from(fetchWeather()))` attend qu'on s'abonne, et relance la requête à chaque abonné.
- **`range(début, nombre)`** : envoie des nombres qui se suivent. `range(1, 3)` envoie 1, 2, 3, puis `complete`. Rare en dehors des exemples et des tests.
- **`iif(() => condition, a$, b$)`** : choisit **au moment du `subscribe`** entre deux Observables. Rarement utile : un simple `if` dans un `switchMap` (module 13) fait la même chose, plus lisiblement.
- **`NEVER`** : n'envoie rien, et ne finit **jamais**. Sert surtout dans les tests, ou pour dire « attends indéfiniment ».

---

## Exemple générique : la tour de contrôle

**Le but :** une seule page, un bouton par fonction de création, et un **journal horodaté** qui affiche tout ce que chaque source envoie. Comme ça, tu **vois** la différence entre `of`, `from`, `interval`, `timer`…

```
ControlTower (un seul composant)
├── « Raccourci clavier : Échap annule le décollage. »
├── [Appel de l'équipage] [État des quais] [Météo spatiale] [Allumer la balise] …
└── Journal :
      10:42:07.120 · of · next : Pilote
      10:42:07.120 · of · next : Navigatrice
      10:42:07.121 · of · next : Mécanicien
      10:42:07.121 · of · complete
      ...
```

### Le composant

```ts
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  EMPTY,
  Observable,
  Subscription,
  filter,
  firstValueFrom,
  from,
  fromEvent,
  interval,
  map,
  of,
  throwError,
  timer,
} from 'rxjs';

interface TowerLogEntry {
  id: number;
  time: number;
  source: string;
  text: string;
}

const DOCKS = ['Quai A : libre', 'Quai B : occupé', 'Quai C : libre'];
const BEACON_INTERVAL_MS = 1000;
const LAUNCH_DELAY_MS = 3000;

// Une fonction qui renvoie une Promise, comme fetch() : la météo arrive après 1 s
function fetchWeather(): Promise<string> {
  console.log('[météo] requête envoyée');
  return new Promise((resolve) => setTimeout(() => resolve('Vents solaires : faibles'), 1000));
}

@Component({
  selector: 'app-control-tower',
  imports: [DatePipe],
  templateUrl: './control-tower.html',
})
export class ControlTower {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly log = signal<TowerLogEntry[]>([]);
  protected readonly beaconActive = signal(false);
  private nextLogId = 1;
  private beaconSubscription?: Subscription;

  constructor() {
    // fromEvent : écoute le clavier sur toute la page.
    // Dans le constructeur → contexte d'injection → takeUntilDestroyed() sans argument
    fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        filter((event) => event.key === 'Escape'),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.write('fromEvent', 'Décollage annulé (Échap)'));
  }

  protected rollCall(): void {
    this.watch('of', of('Pilote', 'Navigatrice', 'Mécanicien'));
  }

  protected listDocks(): void {
    this.watch('from', from(DOCKS));
  }

  protected askWeather(): void {
    this.watch('from(Promise)', from(fetchWeather()));
  }

  protected toggleBeacon(): void {
    if (this.beaconSubscription) {
      this.beaconSubscription.unsubscribe();
      this.beaconSubscription = undefined;
      this.beaconActive.set(false);
      this.write('interval', 'balise coupée');
      return;
    }
    const beacon$ = interval(BEACON_INTERVAL_MS).pipe(map((n) => `bip n°${n + 1}`));
    this.beaconSubscription = this.watch('interval', beacon$);
    this.beaconActive.set(true);
  }

  protected scheduleLaunch(): void {
    this.watch('timer', timer(LAUNCH_DELAY_MS).pipe(map(() => 'Décollage !')));
  }

  protected cancelledMission(): void {
    this.watch('EMPTY', EMPTY);
  }

  protected brokenEngine(): void {
    this.watch('throwError', throwError(() => new Error('Moteur n°2 hors service')));
  }

  protected async requestClearance(): Promise<void> {
    this.write('firstValueFrom', 'demande envoyée…');
    const answer = await firstValueFrom(timer(1000).pipe(map(() => 'Autorisation accordée')));
    this.write('firstValueFrom', answer);
  }

  // L'outil commun : s'abonne à n'importe quelle source et écrit tout dans le journal
  private watch<T>(source: string, source$: Observable<T>): Subscription {
    return source$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (value) => this.write(source, `next : ${value}`),
      error: (err: Error) => this.write(source, `error : ${err.message}`),
      complete: () => this.write(source, 'complete'),
    });
  }

  private write(source: string, text: string): void {
    const entry: TowerLogEntry = { id: this.nextLogId++, time: Date.now(), source, text };
    this.log.update((entries) => [...entries, entry]);
  }
}
```

### Le template

```html
<h1>Tour de contrôle</h1>
<p>Raccourci clavier : <kbd>Échap</kbd> annule le décollage.</p>

<button type="button" (click)="rollCall()">Appel de l'équipage</button>
<button type="button" (click)="listDocks()">État des quais</button>
<button type="button" (click)="askWeather()">Météo spatiale</button>
<button type="button" (click)="toggleBeacon()">
  {{ beaconActive() ? 'Couper la balise' : 'Allumer la balise' }}
</button>
<button type="button" (click)="scheduleLaunch()">Décollage dans 3 s</button>
<button type="button" (click)="cancelledMission()">Mission annulée</button>
<button type="button" (click)="brokenEngine()">Moteur en panne</button>
<button type="button" (click)="requestClearance()">Demander l'autorisation</button>

<div role="log" aria-label="Journal de la tour">
  <ol>
    @for (entry of log(); track entry.id) {
      <li>{{ entry.time | date: 'HH:mm:ss.SSS' }} · {{ entry.source }} · {{ entry.text }}</li>
    } @empty {
      <li>Rien à signaler.</li>
    }
  </ol>
</div>
```

### Ce que ça donne

```
10:42:07.120 · of · next : Pilote                     ┐
10:42:07.120 · of · next : Navigatrice                │ synchrone : même milliseconde
10:42:07.121 · of · next : Mécanicien                 │
10:42:07.121 · of · complete                          ┘
10:42:09.004 · from(Promise) · next : Vents solaires : faibles   ← 1 s après le clic
10:42:09.004 · from(Promise) · complete
10:42:11.310 · interval · next : bip n°1              ┐
10:42:12.310 · interval · next : bip n°2              │ un par seconde, sans fin…
10:42:13.311 · interval · next : bip n°3              ┘
10:42:13.900 · interval · balise coupée               ← unsubscribe : pas de complete
10:42:15.002 · EMPTY · complete                       ← rien, puis la fin
10:42:16.115 · throwError · error : Moteur n°2 hors service
10:42:18.420 · fromEvent · Décollage annulé (Échap)
```

### Ce qu'il faut remarquer

- **Aucun `new Observable`**, aucun `setInterval`, aucun `addEventListener`, aucun teardown écrit à la main : les fonctions de création s'en chargent.
- **Une seule méthode `watch`** pour toutes les sources, comme ton `listen` du module 7. Le `<T>` veut dire « les valeurs peuvent être de n'importe quel type » : des textes pour `of`, des nombres pour `interval`… TypeScript adapte `T` à chaque appel. `watch` **renvoie** la `Subscription`, pour que `toggleBeacon` puisse couper la balise.
- **Deux façons de passer le `DestroyRef`** : sans argument dans le constructeur (`fromEvent`), avec `this.destroyRef` dans `watch` (appelée au clic).
- **La balise** est la seule source qu'on arrête **à la main** : c'est la seule qui ne finit jamais **et** qu'on veut couper avant de quitter la page.
- **`requestClearance` n'utilise pas `watch`** : `firstValueFrom` s'abonne et se désabonne tout seul, à la première valeur.
- **`fetchWeather()` est appelée au clic**, dans `askWeather()`. Si on l'avait appelée dans une propriété, la requête partirait à la création du composant, même sans clic.

---

## Exercice : le Poste de commandement

> ⚠️ Ne regarde pas de solution : c'est à toi de jouer. Demande-moi des indices si tu bloques. Avance par petits morceaux, et réponds aux questions de chaque étape avant de passer à la suivante.

**Objectif** : le poste de commandement de l'escouade reçoit des informations de **sources très différentes** : l'appel nominal, l'inventaire, les ordres du QG, la patrouille, l'appui-feu, le clavier… Chaque source est créée avec **une fonction de création**, et un **journal horodaté** montre ce que chacune envoie, et comment elle finit.

```
CommandPost (un seul composant)
├── « Raccourci clavier : Échap déclenche le repli général. »
├── [Appel nominal] [Inventaire] [Demander les ordres] [Lancer la patrouille] …
└── Journal :
      14:02:07.120 · of · next : Kira
      14:02:07.120 · of · complete
      14:02:09.341 · from(Promise) · next : Prendre la colline 402
      ...
```

### Consignes

1. **Créer le widget du module** :
   - un dossier `src/app/widgets/08-creation-rxjs/`, avec dedans un composant `command-post` généré par la CLI ;
   - une **route lazy** `08-creation-rxjs`, et une carte pour le module 8 sur la page d'accueil (titre : « Création d'Observables », étiquette : `RxJS`) ;
   - un `<h1>` « Poste de commandement ».

2. **Le journal et l'outil `watch`** :
   - un fichier `command-log.ts` : une interface `CommandLogEntry` avec `id`, `time` (`Date.now()`), `source` (le nom de la fonction de création, par exemple `'of'`) et `text` ;
   - dans le composant : un signal `log`, une méthode privée `write(source, text)`, un bouton « Effacer le journal » ;
   - le journal dans une `<div role="log">` avec un `aria-label`, l'heure au format `'HH:mm:ss.SSS'`, et un `@empty` ;
   - une méthode privée `watch<T>(source: string, source$: Observable<T>): Subscription`, sur le modèle de ton `listen` du module 7 : elle s'abonne avec `takeUntilDestroyed(this.destroyRef)`, écrit `next : …`, `error : …` et `complete` dans le journal, et **renvoie** la `Subscription`.
   - Question : pourquoi `watch` a-t-elle besoin de `this.destroyRef` entre les parenthèses ?

3. **`of` : l'appel nominal** (§ 2) :
   - un bouton « Appel nominal » qui fait `watch('of', of(...))` avec les noms de 4 soldats ;
   - **Avant de cliquer** : dessine le marble. Combien de `next` ? Les lignes ont-elles la même milliseconde ?
   - Expérience : crée une constante `SQUAD` (un tableau des 4 noms), et remplace temporairement par `of(SQUAD)`. Combien de `next` maintenant ? Que contient-il ? Remets la version d'avant.

4. **`from` avec un tableau : l'inventaire** (§ 3) :
   - une constante `SUPPLY_CRATES` : un tableau de 3 objets `{ label: string; quantity: number }` (par exemple « Rations », « Munitions », « Trousses de soin ») ;
   - un bouton « Inventaire » qui envoie chaque caisse avec `from`, transformée en texte avec `map` (par exemple « Munitions : 12 ») ;
   - Question : pourquoi `from` ici, et pas `of` ?
   - Expérience : remplace temporairement par `from('ALPHA')`. Que vois-tu dans le journal ? Pourquoi ?

5. **`from` avec une Promise : les ordres du QG** (§ 3) :
   - **en dehors** de la classe, une fonction `requestOrders(): Promise<string>`, qui fait `console.log('[QG] ordres en préparation')`, puis se résout après 2 s avec « Prendre la colline 402 » ;
   - un bouton « Demander les ordres » qui fait `watch('from(Promise)', from(requestOrders()))` ;
   - **Avant de cliquer** : combien de `next` ? Y a-t-il un `complete` ? Quand ?
   - Expérience : déplace temporairement l'appel dans une **propriété** : `private readonly orders$ = from(requestOrders());`, et fais `watch` sur `this.orders$` au clic. Recharge la page **sans cliquer** : que dit la console ? Compare avec un Observable du module 7. Clique ensuite deux fois : combien de « ordres en préparation » dans la console ? Remets la version d'avant.

6. **`interval` : la patrouille** (§ 5) :
   - une constante `PATROL_INTERVAL_MS` = 1000 ;
   - un bouton qui **lance** la patrouille, puis la **rappelle** au clic suivant : `interval` + `map` pour afficher « Point de contrôle n°1 », « n°2 »… ;
   - garde la `Subscription` renvoyée par `watch` pour pouvoir la couper, et un signal `patrolActive` pour le texte du bouton (« Lancer la patrouille » / « Rappeler la patrouille ») ;
   - Questions : après le clic, combien de temps avant le premier point ? Quelle valeur envoie `interval` la première fois (avant ton `map`) ? Vois-tu un jour un `complete` ? Quand tu rappelles la patrouille, que fait le teardown d'`interval` ?

7. **`timer` : l'appui-feu** (§ 5) :
   - un bouton « Appui-feu dans 3 s » : `timer` + `map` → « Impact sur la cible » ;
   - **Avant de cliquer** : dessine le marble. Combien de `next` ? Y a-t-il un `complete` ?
   - Question : compare avec ta « Frappe d'artillerie » du module 7. Qu'est-ce que `timer` écrit à ta place ?
   - Question : dessine le marble de `timer(0, 2000)`. En quoi est-il différent d'`interval(2000)` ?

8. **`fromEvent` : le repli général** (§ 4) :
   - dans le **constructeur** : écoute `keydown` sur `document`, ne garde que la touche `Escape` (`filter`), et écris « Repli général ! » dans le journal ; ajoute aussi un `console.log('[clavier] Échap')` dans le `subscribe` ;
   - affiche le raccourci sur la page, avec une balise `<kbd>` ;
   - Question : pourquoi `takeUntilDestroyed()` marche ici **sans** argument ?
   - Expérience : quitte la page (Précédent), puis appuie sur Échap. Que dit la console ? Puis retire temporairement `takeUntilDestroyed()`, recommence (entre et sors de la page **deux fois**), et appuie sur Échap : combien de lignes dans la console ? Pourquoi ? Remets-le.
   - Question : ici, l'objet `host` du composant (§ 4) aurait suffi. Dans quel cas `fromEvent` devient-il vraiment utile ?

9. **`EMPTY` et `throwError` : rien, ou l'échec** (§ 6) :
   - un bouton « Mission annulée » : `watch` sur `EMPTY` ;
   - un bouton « Mission sabotée » : `watch` sur `throwError(...)` avec une erreur « Sabotage détecté » ;
   - **Avant de cliquer** : pour chacun, quelles lignes vont apparaître dans le journal ? Dessine les deux marbles.

10. **`firstValueFrom` et `lastValueFrom` : attendre une réponse** (§ 7) :
    - un bouton « Confirmer le déploiement » : une méthode `async` qui écrit « Demande envoyée », attend la réponse avec `await firstValueFrom(...)` d'un `timer` de 1,5 s transformé en « Feu vert », puis l'écrit dans le journal ;
    - un bouton « Dernière caisse » : avec `lastValueFrom`, récupère la **dernière** caisse de `SUPPLY_CRATES` (passe par `from` + `map`), et écris-la dans le journal ;
    - Expérience : dans une méthode `async`, essaie `await firstValueFrom(EMPTY)` dans un `try` / `catch`, et écris le message de l'erreur dans le journal. Que dit-il ? Puis essaie avec `{ defaultValue: 'Aucune réponse' }`.
    - Question : que se passerait-il avec `await lastValueFrom(interval(1000))` ? Et avec `await firstValueFrom(interval(1000))` ?
    - **Question de synthèse** : reprends chaque bouton de ton poste. Pour lequel un **signal** suffirait-il, sans RxJS ? Pour lequel est-ce impossible ? Pourquoi ?

### Critères de réussite

- [ ] La carte du module 8 sur l'accueil mène au poste de commandement, sans erreur dans la console
- [ ] Aucun `new Observable`, aucun `setInterval` / `setTimeout` (sauf dans `requestOrders`), aucun `addEventListener` : seulement des fonctions de création
- [ ] Une seule méthode `watch` sert à toutes les sources, avec un objet Observer et `takeUntilDestroyed`
- [ ] Le journal montre, pour chaque source, ses `next` et sa fin (`complete` ou `error`), avec l'heure à la milliseconde
- [ ] La patrouille se lance et se rappelle, et s'arrête aussi quand on quitte la page
- [ ] Aucune fuite : après avoir quitté la page, Échap n'écrit plus rien dans la console
- [ ] Le journal est dans une zone `role="log"` nommée, le raccourci clavier est affiché, et tous les boutons marchent au clavier
- [ ] Tu sais dire, pour chaque fonction : combien de valeurs, quelle fin, synchrone ou non, et s'il faut se désabonner
- [ ] `npm test` et `npm run build` passent

### Bonus (facultatif)

- **`defer`** (§ 9) : rends les ordres du QG paresseux avec `defer(() => from(requestOrders()))` dans une propriété. Recharge sans cliquer : la console affiche-t-elle « ordres en préparation » ? Et à chaque clic ?
- **Une horloge en signal** (aperçu du module 19) : affiche « Heure de mission : N s » avec `toSignal(interval(1000), { initialValue: 0 })`. Qui s'abonne ? Qui se désabonne ?
- **La radio, version module 8** : réécris le `radio$` du module 7 **sans** `new Observable`, avec `interval`, `map` et `take(6)` (aperçu du module 12 : `take(n)` garde les n premières valeurs, puis `complete`). Combien de lignes as-tu économisées ? Qu'est-ce qui a disparu ?
