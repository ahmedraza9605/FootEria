<<<<<<< HEAD
# ShopEase

![Expo SDK 57](https://img.shields.io/badge/Expo-SDK%2057-000020.svg?style=flat&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.86-61DAFB.svg?style=flat&logo=react&logoColor=20232A)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6.svg?style=flat&logo=typescript&logoColor=white)
![Zustand](https://img.shields.io/badge/State%20Management-Zustand-443E38.svg?style=flat)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat)

A responsive fashion-shopping application built with React Native, Expo, and TypeScript, using Firestore products alongside a local-only temporary fashion catalog.

ShopEase provides product browsing, category filtering, search, favorites, size-aware cart management, validated checkout, Firebase-backed customer orders, and dark mode support.

## Demo

The app covers the full shopping lifecycle: browsing and searching products, managing favorites, selecting sizes, building a cart, completing validated checkout, and reviewing customer orders saved to Firestore.

## Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Technical Decisions](#technical-decisions)
- [Performance](#performance)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [License](#license)

## Features

**Catalog**
- Responsive product listing backed by Firestore and 90 local-only temporary products
- Product details screen with image, description, price, and rating
- Category filtering via horizontally scrollable chips
- Real-time product search, combinable with category filters
- Pull to refresh on the product listing

**Shopping**
- Favorites, with instant, screen-independent state updates
- Shopping cart with add, remove, and quantity management
- Live subtotal, delivery fee, and total calculation derived from cart contents
- Cart persistence across app restarts (AsyncStorage)
- Size-aware product selection, cart lines, and stock limits
- Checkout form with customer and delivery-field validation
- Firestore orders scoped to the logged-in customer's Firebase UID
- Order history and a detailed per-order view

**Application Behavior**
- Explicit loading, error, and empty states on every data-driven screen
- Dark mode with a centralized, WCAG-conscious color system
- Responsive layout across small phones, large phones, and tablets

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | React Native 0.86, React 19 |
| Platform | Expo SDK 57 |
| Language | TypeScript |
| Navigation | Expo Router (file-based routing) |
| State Management | Zustand |
| Persistence | Firestore orders; AsyncStorage-backed Zustand cart, wishlist, and cache |
| Networking | Axios |
| Animation | React Native Reanimated |
| Layout | React Native Safe Area Context |
| Data Source | Firebase Firestore and local temporary products |

## Architecture

The codebase is organized by responsibility rather than by screen, so that navigation, state, data access, and presentation each live in one place and stay independently replaceable.

**Screens (`src/app`)**
File-based routing via Expo Router. Each screen file is responsible for composition and orchestration — reading from stores, wiring up handlers, and laying out reusable components — not for business logic or styling decisions that belong elsewhere.

**Reusable components (`src/components`)**
Presentational components such as `ProductCard`, `CartItemRow`, `AppHeader`, `CategoryChips`, `FormField`, `EmptyState`, and `Button` encapsulate a single piece of UI each. `AppHeader`, for example, takes a data-driven list of actions (icon, handler, label) rather than pre-rendered icon elements, which keeps icon color, size, and touch target consistent across every screen that uses it, instead of duplicating that logic per screen.

**Custom hooks (`src/hooks`)**
`useAppTheme` exposes the active color palette and theme controls to any component. `useProducts` wraps the product store with its data-loading effect, so screens consume a simple `{ products, loading, error, refresh }` shape without knowing how or when fetching happens.

**API service layer (`src/services`)**
Product and order access is isolated behind service modules that map Firestore documents into app types. Screens and stores do not call Firestore directly.

**Global state management (`src/store`)**
Zustand stores are split by domain — `cartStore`, `favoritesStore`, `ordersStore`, `productStore`, `themeStore` — each owning one slice of state and the actions that mutate it. Derived values (cart totals, item counts) are computed from state on read rather than cached alongside it, and components subscribe with narrow selectors (for example, a single `ids.includes(id)` boolean) so a change in one part of the store does not re-render UI that does not depend on it.

**Persistent storage**
Cart, favorites, and theme preference are persisted to AsyncStorage through Zustand's `persist` middleware. Firestore is the source of truth for orders; the local order store provides the in-session cache and is refreshed from the signed-in customer's Firebase account.

**Theme system**
A single palette, defined in `useAppTheme`, provides semantic color tokens — `primary`, `secondary`, `success`, `warning`, `error`, each with a light/dark-aware muted variant for badges and backgrounds, plus `background`, `surface`, `card`, `border`, `textPrimary`, and `textSecondary`. Every screen and component reads from this palette instead of hardcoding colors, which is what makes dark mode a single toggle rather than a per-screen concern.

**Performance optimizations**
See the [Performance](#performance) section below.

## Project Structure

```
src/
├── app/                      # Expo Router screens (file-based routing)
│   ├── (tabs)/
│   │   ├── index.tsx         # Home — product listing, search, categories
│   │   ├── explore.tsx       # Default Expo template tab (unrelated to the shopping flow)
│   │   └── _layout.tsx       # Tab navigator
│   ├── product/[id].tsx      # Product details
│   ├── order/[id].tsx        # Order details
│   ├── cart.tsx              # Shopping cart
│   ├── checkout.tsx          # Checkout form and order placement
│   ├── favorites.tsx         # Saved products
│   ├── orders.tsx            # Order history
│   └── _layout.tsx           # Root layout, theming, splash screen
├── components/               # Reusable, presentational UI components
│   ├── AppHeader.tsx
│   ├── Button.tsx
│   ├── ProductCard.tsx
│   ├── CartItemRow.tsx
│   ├── CategoryChips.tsx
│   ├── FormField.tsx
│   ├── HeroBanner.tsx
│   ├── SectionHeader.tsx
│   └── EmptyState.tsx
├── hooks/                    # Custom hooks
│   ├── useAppTheme.ts        # Theme tokens, spacing/radius scale, dark mode
│   ├── useCustomerOrders.ts  # Signed-in customer order loading
│   └── useProducts.ts        # Product loading hook
├── services/                 # API layer
│   ├── orderService.ts       # Customer-scoped Firestore orders
│   └── productService.ts     # Firestore/local product catalog
├── store/                    # Zustand stores (state + persistence)
│   ├── cartStore.ts
│   ├── favoritesStore.ts
│   ├── ordersStore.ts
│   ├── productStore.ts
│   └── themeStore.ts
├── types/                    # Shared TypeScript types
│   └── product.ts
├── constants/                # App-wide constants
│   └── api.ts                # API base URL
└── assets/                   # Images and static assets
```

## Installation

### Prerequisites

- Node.js 18 or later
- npm
- [Expo Go](https://expo.dev/go) (for running on a physical device) or Android Studio / Xcode (for an emulator or simulator)

### Setup

```bash
git clone <repository-url>
cd ShoppingApp
npm install
npx expo start
```

Running `npx expo start` launches the Metro bundler and prints a QR code together with options to open the app on an emulator, simulator, or physical device.

### Firestore product catalog

The storefront reads the `products` collection without signing in. The 90 temporary products in `src/data/temporaryProducts.ts` stay local and are never uploaded. The included [`firestore.rules`](./firestore.rules) permits public product reads and denies customer product writes.

Signed-in customers can create orders containing their own Firebase UID and read only their own orders. Order updates and deletes are denied. Deploy the included rules before using Firestore checkout in a Firebase project.

To publish the rules, sign in with Firebase CLI and deploy them to the project used by the app:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project <firebase-project-id>
```

Deploying replaces the project's existing Firestore rules. If the project has other collections or apps, merge their existing rules into `firestore.rules` before deploying.

### Running on an Android Emulator

1. Open Android Studio and start an existing Virtual Device from the Device Manager (or create one for a supported API level).
2. With the emulator running, start the project:

   ```bash
   npm run android
   ```

   Alternatively, run `npx expo start` and press `a` in the terminal once the emulator is detected.

### Running on a Physical Device

1. Install [Expo Go](https://expo.dev/go) from the App Store or Google Play.
2. Run `npx expo start`.
3. Scan the QR code printed in the terminal: with the Camera app on iOS, or directly within Expo Go on Android.
4. Ensure the device and the development machine are on the same network.

### Running on iOS Simulator (macOS only)

```bash
npm run ios
```

Requires Xcode with a configured iOS Simulator.

## Technical Decisions

**Why Expo**
Expo provides a managed React Native workflow with a unified build and runtime story across Android, iOS, and web, without requiring native project configuration for the libraries this app depends on. For a project of this scope, that removes a substantial amount of incidental complexity.

**Why TypeScript**
Static typing catches an entire class of bugs — mismatched API shapes, incorrect store access, wrong prop types — at compile time rather than at runtime on a device. It also makes the codebase safer to refactor, which matters once state is shared across several screens.

**Why Zustand**
The app has a handful of independent state domains (cart, favorites, orders, theme, product data) with no need for the middleware ecosystem, boilerplate, or provider nesting that Redux or Context-based solutions would introduce. Zustand's hook-based API and built-in `persist` middleware were a direct fit, and its selector model makes it straightforward to subscribe to a single derived value instead of an entire store slice.

**Why AsyncStorage**
AsyncStorage is the standard, Expo-supported key-value storage for React Native. It is used exclusively as the persistence backend behind Zustand's `persist` middleware, so no screen or component reads or writes to it directly — persistence is a store-level concern, not a UI-level one.

**Why Axios**
Axios offers a small, predictable API surface — a single configured instance with a base URL and centralized error handling — which is all this project's networking needs require. All API calls are routed through one service module, keeping the HTTP client an implementation detail rather than something screens depend on directly.

**Why reusable components**
Decomposing the UI into single-purpose components such as `ProductCard`, `CartItemRow`, and `AppHeader` means a visual or behavioral change is made once and reflected everywhere that component is used, rather than duplicated and drifting across screens. It also lets components like `ProductCard` own their own state concerns — for example, subscribing directly to whether a given product is a favorite — independent of how their parent list is memoized.

**Why a centralized theme**
Defining every color as a semantic token in one place, rather than as hardcoded hex values per screen, is what makes dark mode correct instead of partial. It also guarantees that a color used for a button fill and the text placed on it are chosen as a pair, which keeps contrast consistent by construction rather than by manual per-screen review.

**Why FlatList optimizations**
The product grid renders a non-trivial component per cell — an image, badges, a rating row, and interactive buttons — so the defaults React Native ships with are not necessarily tuned for it. `keyExtractor` is memoized, and `windowSize`, `initialNumToRender`, and `maxToRenderPerBatch` are set explicitly so the list renders in smaller, steadier batches that keep pace with the JavaScript thread during a fast scroll, instead of relying on generic defaults sized for lighter list items.

## Performance

- **`React.memo`** is applied to presentational components (`ProductCard`, `CartItemRow`, `EmptyState`, `HeroBanner`, `SectionHeader`, `CategoryChips`) so a component only re-renders when its own props actually change.
- **FlatList tuning** — the home product grid sets an explicit `windowSize`, `initialNumToRender`, and `maxToRenderPerBatch`, and uses a memoized `keyExtractor`, to keep scrolling smooth given the visual complexity of each card.
- **Memoization** — derived data such as filtered product lists, category lists, and cart totals are computed with `useMemo` keyed on their actual dependencies, and event handlers passed to list items are wrapped in `useCallback` so list rows do not receive a new function reference on every render.
- **Efficient Zustand selectors** — components subscribe to the narrowest slice of state they need (for example, `useFavoritesStore((state) => state.ids.includes(id))`) instead of destructuring an entire store, so a change to one product's favorite status does not re-render unrelated components.
- **Reduced unnecessary re-renders** — derived values (cart subtotal, item count, total) are computed directly from state on read rather than cached as separate store fields, removing an entire category of stale-derived-value bugs and the re-renders needed to keep such a cache in sync.

## Screenshots

### Home

![Home](screenshots/home.png)

### Product Details

![Product Details](screenshots/product-details.png)

### Favorites

![Favorites](screenshots/favorites.png)

### Cart

![Cart](screenshots/cart.png)

### Checkout

![Checkout](screenshots/checkout.png)

### Orders

![Orders](screenshots/orders.png)

### Dark Mode

![Dark Mode](screenshots/dark-mode.png)

## Future Improvements

- User authentication and per-user accounts
- Payment gateway integration for real checkout processing
- Push notifications for order status updates
- Product reviews and ratings submitted by users
- Wishlist synchronization across devices via a backend
- Offline mode with request queuing and background sync
- Unit and integration test coverage for stores, services, and critical UI flows

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.
=======
# FootEria
>>>>>>> 6d657d0fa38a8cbf07263498c766723cae02f44f
