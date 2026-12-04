# Retours sur react-ui 0.4.0 — migration de Workbench (0.2.4 → 0.4.0)

Migration faite le 2026-11-19 sur Workbench (shared-ui, frontend-public, frontend-private).
Ce qui suit vient de ce que la migration a réellement coûté, pas d'une relecture à froid.

## Ce qui marche bien

- **Styles en `:where()` (spécificité nulle)** : tout style inline du projet consommateur gagne,
  sans `!important`. C'est ce qui a permis à Workbench de régler la barre au format téléphone
  et de garder son apparence 0.2 sans fichier CSS.
- **`NavBar` en `children` + `NavBar.Spacer`** : bien plus souple que `brand` / `links` /
  `actions`. Le `NavLink` de react-router s'y branche tel quel (`aria-current`).
- **`usePopup()`** : Workbench a supprimé son propre `PopupMessageProvider` ; le dédoublonnage
  par valeur de chaîne est fourni.
- **`PageStatus`** à emplacements (`icon`, `title`, `description`, `action`) : remplace
  proprement `PageMessage` / `LoadingMessage` / `ErrorMessage`.
- **`Button`** : `color`, `loading`, `width`, `height` évitent des enveloppes côté projet.

## Ce qui a coûté — à corriger

### 1. `interceptFetch` désactivé par défaut (piège silencieux)

En 0.2, `PopupProvider` interceptait `window.fetch` d'office. En 0.4, il faut
`interceptFetch="rest"`, sinon **plus aucune popup d'erreur HTTP** — sans erreur de
compilation ni test rouge.

Pistes : `"rest"` par défaut, ou un `console.warn` en dev quand aucun mode n'est choisi et
qu'aucun `push()` n'a jamais lieu. À défaut, le signaler en tête du guide de migration.

### 2. `--color-danger` / `--color-danger-soft` retirés de `defaultPalette`

La popup 0.2 était rouge (`--color-danger`). En 0.4 le jeton n'existe plus dans le socle :
un projet qui comptait dessus perd la couleur sans rien voir. Workbench les a remis dans sa
propre palette et passe `color="--color-danger"` au `PopupProvider`.

Pistes : garder ces jetons dans `defaultPalette` (une couleur d'erreur est un besoin de base),
ou documenter leur retrait.

### 3. Changements cassants sans guide de migration

Il a fallu comparer les `.d.ts` 0.2.4 / 0.4.0 pour tout retrouver :

| 0.2 | 0.4 |
|---|---|
| `ButtonVariant` : `primary` / `secondary` / `ghost` | `solid` / `outline` / `ghost` |
| `PageMessage`, `LoadingMessage`, `ErrorMessage` | `PageStatus` |
| `NavBar({ brand, links, linkAs, actions, homeTo })`, type `NavLink` | `NavBar({ children, className, style })` + `NavBar.Spacer` |
| `PopupHost({ messages, onDismiss })` | `PopupHost({ boxes, onDismiss(group) })` |
| `ErrorRules.shouldReportResponse` + `describeResponse` | `inspectResponse` (renvoie `string[]`) |
| interception fetch implicite | `interceptFetch` : `false` par défaut |
| `--color-danger`, `--color-danger-soft` dans `defaultPalette` | retirés |
| `useDocumentTitle` dans react-ui | déplacé dans react-hooks (toujours réexporté) |

Pistes : un `CHANGELOG.md` par paquet, avec une section « Migration depuis 0.2 » reprenant ce
tableau ; pour les renommages simples (variantes), un alias déprécié pendant une mineure.

### 4. Styles par défaut un peu trop affirmés

- `NavBar` : padding `0.375rem 0.75rem` et graisse 500 sur **tous** les `a` / `button` directs,
  nom du site compris ; fond sur le lien actif.
- `Button` : `ghost` en couleur primaire (0.2 : `--color-text-muted`) ; effet de survol sur
  toutes les variantes (0.2 : aucun).

Workbench a dû écrire une enveloppe `Button` et des styles de liens pour retrouver un rendu
sobre. Si un deuxième projet fait de même, les défauts sont à adoucir (ex. `ghost` en texte
atténué par défaut, padding opt-in via une classe).

## Côté outillage

- `packages-node` n'est pas un dépôt git : faire un `git init` + commit de l'état actuel avant
  toute modification, pour avoir un historique et un retour arrière.
- Après la mise à jour côté consommateur, le cache de pré-bundling de Vite
  (`node_modules/.vite`) servait encore l'ancienne version (`usePopup` introuvable) : à
  mentionner dans le guide de migration (vider le cache, redémarrer les serveurs Vite).
