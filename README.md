# 🍽️ FoodieClan

A campus food court ordering app built with React + Vite + Firebase + Capacitor (Android).

Students browse the menu, add items to cart, pay via UPI or Card, and track their order status in real time. Chefs see incoming orders and mark them ready with a single tap.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| Backend | Firebase Firestore + Firebase Auth |
| Mobile | Capacitor (Android) |
| Build | Vite |

---

## Features

### Student
- **Menu** — unified view with live search + filter chips (Dose · Chinese · Tiffin)
- **Floating cart button** — shows item count + total, appears only when cart has items
- **Payment** — UPI or Card
- **Live order status** — PENDING → READY updates in real time on the Orders tab
- **Profile** — order history, total spent, sign out

### Chef
- **Incoming Orders** — all PENDING orders
- **Mark Ready** — single tap moves order to the Ready column
- **Ready for Pickup** — complete orders once collected

---

## Getting Started

### 1. Clone & install
```bash
git clone https://github.com/your-username/FoodieClan.git
cd FoodieClan
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Fill in your Firebase project values in `.env`:
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```
> Get these from **Firebase Console → Project Settings → General → Your apps**

### 3. Run locally
```bash
npm run dev
```

### 4. Seed menu data (first time)
1. Download your **service account key** from Firebase Console → Service Accounts
2. Save it as `serviceAccountKey.json` in the project root
3. Run:
```bash
node seed_menu.mjs
```
4. **Delete** `seed_menu.mjs` and `serviceAccountKey.json` after seeding

### 5. Firestore composite index
The order history query requires a composite index:

**Firebase Console → Firestore → Indexes → Composite → Add**
- Collection: `orders`
- Fields: `studentId` (Ascending) · `timestamp` (Descending)

---

## Building for Android

```bash
npm run build
npx cap sync android
npx cap open android
```

---

## Project Structure

```
FoodieClan/
├── components/
│   ├── MenuItemCard.tsx      # Compact menu row card
│   └── ui/                   # Button, Input, etc.
├── pages/
│   ├── StudentDashboard.tsx  # Full student app (menu, cart, payment, profile)
│   ├── ChefDashboard.tsx     # Chef order management
│   └── LoginScreen.tsx       # Auth screen
├── services/
│   ├── firebaseConfig.ts     # Firebase init (reads from .env)
│   ├── orderService.ts       # Place, subscribe, update orders
│   └── menuService.ts        # Fetch menu from Firestore
├── types.ts                  # Shared TypeScript types
├── .env.example              # Environment variable template
└── vite-env.d.ts             # import.meta.env type declarations
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_FIREBASE_API_KEY` | Firebase API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firestore project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |

> ⚠️ Never commit `.env` or `serviceAccountKey.json` — both are gitignored.

---

## License

MIT
