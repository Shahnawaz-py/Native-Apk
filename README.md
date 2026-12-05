# My First React Native App

A personal learning project built with **React Native**, **Expo**, **Expo Router**, **TypeScript**, and **NativeWind (Tailwind CSS)**.

Coming from a web/MERN background, this repository is my hands-on sandbox for learning mobile UI primitives, file-based mobile navigation, styling with NativeWind, and testing on a physical device with Expo Go.

---

## Tech Stack

- **Framework:** [Expo](https://expo.dev/) & [React Native](https://reactnative.dev/)
- **Routing:** [Expo Router](https://docs.expo.dev/router/introduction/) (file-based navigation)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [NativeWind v4](https://www.nativewind.dev/) (Tailwind CSS for React Native)
- **Safe Area:** `react-native-safe-area-context`

---

## Project Structure

```text
my-app/
├── src/
│   └── app/
│       ├── _layout.tsx        # Root layout & global CSS import
│       └── index.tsx          # Main home screen
├── assets/                    # App icons and images
├── global.css                 # Tailwind directives
├── babel.config.js            # Babel config with NativeWind preset
├── metro.config.js            # Metro bundler config with NativeWind
├── tailwind.config.js         # Tailwind content paths & theme config
├── tsconfig.json              # TypeScript configuration
└── package.json
```

---

## Learning Goals

- Understanding native components (`View`, `Text`, `TextInput`, `TouchableOpacity`, `SafeAreaView`, `FlatList`) vs. HTML/DOM elements.
- Using **NativeWind** (`className`) and mobile Flexbox layouts (`flexDirection: 'column'` by default).
- Navigating between screens using **Expo Router** (`Stack`, `Tabs`, `useRouter`).
- Connecting a mobile frontend to a Node/Express + MongoDB backend (API requests, loading/error states, and token auth).
- Running and debugging apps on a physical Android device via USB and **Expo Go**.

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Development Server

```bash
npx expo start
```

*(If you update `babel.config.js`, `metro.config.js`, or `tailwind.config.js`, clear the Metro cache with `npx expo start -c`.)*

---

## Running on a Physical Android Phone (USB Cable)

1. Enable **Developer Options** and **USB Debugging** on your Android phone.
2. Connect your phone via USB and verify it is detected:
   ```bash
   adb devices
   ```
3. Forward the Metro bundler port over USB:
   ```bash
   adb reverse tcp:8081 tcp:8081
   ```
4. Start Expo (`npx expo start`) and press **`a`** in the terminal to open the app in **Expo Go**.

---

## Useful Commands

| Command | Description |
| :--- | :--- |
| `npx expo start` | Start the Expo development server |
| `npx expo start -c` | Start Expo and clear the Metro bundler cache |
| `npx tsc --noEmit` | Run TypeScript type-checking |
| `npm run lint` | Run Expo ESLint checks |
| `npm run web` | Preview in the web browser |
