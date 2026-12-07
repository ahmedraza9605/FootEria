<img width="504" height="967" alt="image" src="https://github.com/user-attachments/assets/bf4258bb-3117-4491-b0ad-2cd712110048" />
<img width="507" height="812" alt="image" src="https://github.com/user-attachments/assets/379919d3-4f39-464b-85c6-b2668e1bc38e" />
<img width="502" height="848" alt="image" src="https://github.com/user-attachments/assets/24bf50a5-d684-4885-a2e0-aef8e7a653ef" />
<img width="497" height="626" alt="image" src="https://github.com/user-attachments/assets/0b0f7efe-f468-4692-83a2-25413d8fd9e5" />
<img width="490" height="578" alt="image" src="https://github.com/user-attachments/assets/5c4f5a7a-2205-4dc0-a694-93f655a0c616" />
<img width="493" height="561" alt="image" src="https://github.com/user-attachments/assets/7c17b823-17ed-4dad-9c19-271f731c6443" />




# FootEria 👟

A modern fashion shopping application built with **React Native, Expo, TypeScript, and Firebase**. FootEria provides a smooth shopping experience with product browsing, category filtering, favorites, cart management, checkout, and order tracking.

![Expo](https://img.shields.io/badge/Expo-SDK%2057-000020?style=for-the-badge&logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.86-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase)
![Zustand](https://img.shields.io/badge/State-Zustand-443E38?style=for-the-badge)

---

## 📱 About the Project

FootEria is a mobile fashion shopping application designed to make online shopping simple and convenient.

The application focuses on fashion products, including men's leather shoes, men's jackets, and women's jackets. It combines a responsive mobile interface with Firebase services and local storage to provide an organized shopping experience.

## ✨ Features

### 🛍️ Product Catalog
- Browse fashion products.
- Explore products by category.
- Search products by name.
- View detailed product information.
- Display product images, descriptions, prices, and ratings.
- Support for Firestore products and temporary local products.
- Pull-to-refresh functionality.

### ❤️ Wishlist
- Add products to favorites.
- Remove products from favorites.
- Maintain wishlist state across app restarts.
- Instant wishlist updates.

### 🛒 Shopping Cart
- Add and remove products.
- Increase or decrease product quantities.
- Select product sizes.
- Calculate subtotal automatically.
- Calculate delivery charges and total price.
- Persist cart data using AsyncStorage.

### 📦 Checkout & Orders
- Checkout form with input validation.
- Customer and delivery information.
- Firebase Firestore order storage.
- Customer-specific order records.
- Order history.
- Detailed order information.

### 🎨 User Interface
- Modern shopping interface.
- Responsive layouts for different screen sizes.
- Light and dark themes.
- Reusable UI components.
- Loading, error, and empty states.
- Consistent colors and typography.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application framework |
| Expo SDK 57 | Development and build platform |
| TypeScript | Type-safe development |
| Expo Router | File-based navigation |
| Firebase Firestore | Cloud database |
| Zustand | Global state management |
| AsyncStorage | Local data persistence |
| Axios | HTTP networking |
| React Native Reanimated | Animations |
| React Native Safe Area Context | Safe screen layouts |

---

## 🏗️ Project Architecture

The project follows a modular structure to keep application logic, UI components, services, and state management organized.

```text
src/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx
│   │   ├── explore.tsx
│   │   └── _layout.tsx
│   ├── product/
│   ├── order/
│   ├── cart.tsx
│   ├── checkout.tsx
│   ├── favorites.tsx
│   ├── orders.tsx
│   └── _layout.tsx
│
├── components/
│   ├── AppHeader.tsx
│   ├── Button.tsx
│   ├── ProductCard.tsx
│   ├── CartItemRow.tsx
│   ├── CategoryChips.tsx
│   ├── FormField.tsx
│   └── EmptyState.tsx
│
├── hooks/
│   ├── useAppTheme.ts
│   ├── useCustomerOrders.ts
│   └── useProducts.ts
│
├── services/
│   ├── firebase.ts
│   ├── orderService.ts
│   └── productService.ts
│
├── store/
│   ├── cartStore.ts
│   ├── favoritesStore.ts
│   ├── ordersStore.ts
│   ├── productStore.ts
│   └── themeStore.ts
│
├── types/
├── constants/
└── assets/
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 18 or later
- npm
- Git
- Expo Go or Android Studio
- A Firebase project

### 1. Clone the Repository

```bash
git clone https://github.com/hamzaali7006/FootEria.git
```

### 2. Navigate to the Project

```bash
cd FootEria
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a `.env` file in the project root and add your Firebase configuration:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
```

Replace the placeholder values with your Firebase project configuration.

**Important:** Never commit private credentials or sensitive configuration files to GitHub. Keep `.env` excluded through `.gitignore`.

### 5. Start the Application

```bash
npx expo start
```

To run on Android:

```bash
npm run android
```

---

## 🔥 Firebase Integration

FootEria uses Firebase Firestore for cloud-based product and order data.

### Product Collection

The application reads product information from the `products` collection.

Temporary local products can also be used for UI testing without uploading them to Firebase.

### Customer Orders

Orders are stored in Firestore and associated with the customer's Firebase UID.

Customers should only be able to access their own order records through properly configured Firestore security rules.

### Firestore Security

The project includes Firestore security rules in `firestore.rules`.

Before deploying, review and merge the rules with any existing rules in your Firebase project.

To deploy:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project YOUR_FIREBASE_PROJECT_ID
```

Replace `YOUR_FIREBASE_PROJECT_ID` with your actual Firebase project ID.

---

## ⚡ Performance & Code Quality

The application uses several techniques to improve performance:

- React.memo for reusable presentational components.
- useMemo for derived values and filtered product lists.
- useCallback for stable event handlers.
- Optimized FlatList rendering.
- Narrow Zustand selectors to reduce unnecessary re-renders.
- Persistent local state using AsyncStorage.
- Centralized theme management.

---

## 📸 Screenshots

Add your application screenshots inside the `screenshots` folder.

| Screen | Preview |
|---|---|
| Home | `screenshots/home.png` |
| Product Details | `screenshots/product-details.png` |
| Favorites | `screenshots/favorites.png` |
| Shopping Cart | `screenshots/cart.png` |
| Checkout | `screenshots/checkout.png` |
| Orders | `screenshots/orders.png` |
| Dark Mode | `screenshots/dark-mode.png` |

---

## 🔮 Future Improvements

- Complete customer authentication and account management.
- Online payment gateway integration.
- Push notifications for order updates.
- Product reviews and customer ratings.
- Cloud synchronization of wishlist and cart.
- Improved offline support.
- Automated unit and integration testing.

---

## 👨‍💻 Developer

**Hamza Ali**
**Muhammad Ahmed Raza**
GitHub: [@ahmedraza9605](https://github.com/ahmedraza9605)
GitHub: [@hamzaali7006](https://github.com/hamzaali7006)

Project: [FootEria Repository](https://github.com/hamzaali7006/FootEria)

---

## 📄 License

This project is licensed under the MIT License.

See the `LICENSE` file for details.
