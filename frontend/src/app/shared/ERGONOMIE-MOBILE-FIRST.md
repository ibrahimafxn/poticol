# Ergonomie Mobile-First — Boutons Navigation

## 📱 Principes Fondamentaux

Cette application suit les standards iOS/Android pour l'ergonomie mobile:

- **Min 44×44 px** pour chaque zone tactile
- **Padding généreux** (0.5–0.8 rem) pour accès au pouce
- **Espacement min 0.6 rem** entre éléments interactifs
- **Feedback tactile** cohérent (opacity 0.78, scale 0.97)
- **Contraste WCAG AAA** pour accessibilité

---

## 🎯 Composants Navigation

### 1. NavButton — Bouton retour/suivant unifié

Remplace tous les `<button class="np-appbar__back">` ou `<button class="notif-pager">`.

**Installation:**
```typescript
import { NavButtonComponent } from '@app/shared/nav-button/nav-button.component';

@Component({
  imports: [NavButtonComponent],
})
```

**Utilisation:**

```html
<!-- Bouton retour simple -->
<app-nav-button
  variant="back"
  (clicked)="goBack()" />

<!-- Bouton retour avec label personnalisé -->
<app-nav-button
  variant="back"
  label="Retour aux présences"
  (clicked)="goBack()" />

<!-- Pagination: Précédent -->
<app-nav-button
  variant="prev"
  [disabled]="page === 1"
  (clicked)="prevPage()"
  ariaLabel="Page précédente" />

<!-- Pagination: Suivant -->
<app-nav-button
  variant="next"
  [disabled]="page >= totalPages"
  (clicked)="nextPage()"
  ariaLabel="Page suivante" />

<!-- Bouton avec label seulement -->
<app-nav-button
  variant="label"
  label="Envoyer"
  (clicked)="submit()" />
```

**Propriétés:**

| Prop | Type | Défaut | Description |
|------|------|--------|-------------|
| `variant` | 'back' \| 'next' \| 'prev' \| 'label' | 'back' | Type de bouton |
| `label` | string | '' | Texte affichable |
| `size` | 'sm' \| 'md' \| 'lg' | 'md' | Taille du bouton |
| `disabled` | boolean | false | État désactivé |
| `ariaLabel` | string | auto | Libellé ARIA |
| `title` | string | '' | Infobulle HTML |
| `(clicked)` | EventEmitter | — | Événement clic |

**Variantes de taille:**
- `sm`: 40×40 px (listes compactes)
- `md`: 44×44 px (standard)
- `lg`: 48×48 px (formulaires principaux)

---

### 2. PaginationV2 — Pagination responsive mobile-first

Remplace `.pagination` et `.notif-pagination`.

**Installation:**
```typescript
import { PaginationV2Component } from '@app/shared/pagination-v2/pagination-v2.component';

@Component({
  imports: [PaginationV2Component],
})
```

**Utilisation:**

```html
<!-- Pagination basique -->
<app-pagination-v2
  [total]="totalItems"
  [page]="currentPage()"
  [pageSize]="itemsPerPage"
  (pageChange)="onPageChange($event)" />

<!-- Pagination sans numéros de pages (mobile compact) -->
<app-pagination-v2
  [total]="100"
  [page]="page()"
  [pageSize]="20"
  [showPageNumbers]="false"
  [showInfo]="true"
  (pageChange)="page.set($event)" />

<!-- Pagination complète -->
<app-pagination-v2
  [total]="total()"
  [page]="page()"
  [pageSize]="pageSize"
  [showPageNumbers]="true"
  [showInfo]="true"
  (pageChange)="page.set($event)" />
```

**Propriétés:**

| Prop | Type | Défaut | Description |
|------|------|--------|-------------|
| `total` | number | 0 | Nombre total d'éléments |
| `page` | number | 1 | Page actuelle (1-indexed) |
| `pageSize` | number | 10 | Éléments par page |
| `showPageNumbers` | boolean | true | Afficher numéros (caché mobile) |
| `showInfo` | boolean | true | Afficher "X–Y de Z" |
| `(pageChange)` | EventEmitter<number> | — | Changement de page |

**Comportement responsive:**
- **Mobile (< 768px):** Numéros masqués, affiche "P / N"
- **Tablet (768–1023px):** Numéros visibles, layout horizontal
- **Desktop (≥ 1024px):** Layout optimal, espacement généreux

---

## 🏗️ Architecture: Appbars Existantes

Les appbars existantes (`.np-appbar__back`) **restent compatibles** et respektent déjà les standards ergonomie.

**Avant (legacy):**
```html
<button type="button" class="np-appbar__back" (click)="goBack()">Retour</button>
```

**Après (recommandé):**
```html
<app-nav-button variant="back" (clicked)="goBack()" />
```

Les deux fonctionnent, mais les nouvelles pages doivent utiliser `app-nav-button`.

---

## 📐 Grille de Breakpoints

```scss
// Variables définies dans native.scss
--ios-tap: 44px;  // Min touche tactile
--ios-radius-md: 12px;
--ios-ease: cubic-bezier(.4, 0, .2, 1);  // Easing smooth
```

**Responsive:**
```scss
// Mobile compacte: < 375px
// Mobile standard: 375–599px
// Tablet: 600–1023px
// Desktop: ≥ 1024px
```

---

## ✅ Checklist Ergonomie Mobile-First

Avant de merger une page avec navigation:

- [ ] Tous les boutons min 44×44 px
- [ ] Espacement min 0.6 rem entre boutons
- [ ] Feedback :active visible (opacity, scale)
- [ ] Couleurs contrastées WCAG AAA
- [ ] Tests sur écrans < 375px (compact)
- [ ] Pagination cachée si < 768px (afficher "P / N")
- [ ] Pas de texte bouton > 12 rem
- [ ] Appbar sticky reste accessible au scroll
- [ ] Responsive: mobile → tablet → desktop

---

## 🎨 Customisation Dark Mode & High Contrast

Tous les composants supportent:

```scss
html.dark { /* Couleurs sombres */ }
html.contrast { /* Mode contraste élevé */ }
```

Les couleurs s'adaptent automatiquement via CSS variables.

---

## 🐛 Dépannage Commun

**Bouton pas au bon endroit?**
→ Vérifier `justify-self: start|center|end` dans appbar

**Pagination trop compacte?**
→ `showPageNumbers="false"` sur mobile, `true` sur tablet+

**Feedback tactile absent?**
→ Assurer `.nav-btn:active { transform: scale(0.97); }`

**Couleur bouton invisible?**
→ Vérifier `var(--ios-blue)` en mode dark/contrast

---

## 📚 Références

- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/ios)
- [Material Design 3](https://m3.material.io/)
- [WCAG 2.1 - Accessibility](https://www.w3.org/WAI/WCAG21/quickref/)
- [Web Content Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/target-size)

---

**Dernier update:** 24 mai 2026
**Versions:** Angular 17+, RxJS 7+
