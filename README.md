## Smart Tracker Mobile (Frontend)

React Native (Expo) app for Smart Tracker.

### Prerequisites

- Node.js + npm
- Expo prerequisites for Android/iOS (`expo run:*` uses native builds)
- Backend running (see `../server/README.md`)

### Environment variables

Create `mobile/.env` (or copy from `.env.example`):

cp .env.example .env

For Android emulator use:

EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8080

### Install

cd mobile
npm install

### Run

- **Android**:

npm run android

- **iOS**:

npm run ios

- **Metro (dev server)**:

npm start

### Notes

- **Auth token** is stored in MMKV; if token exists, the app routes to Home on launch.
- Offline mode:
  - last fetched tasks/habits are cached locally
  - create/update/delete works offline and is synced back when internet returns

