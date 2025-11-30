# Recycling App

## Setup Instructions

This project uses Expo with Prebuild (Bare Workflow).

### Prerequisites

1.  **Node.js**: Version 18 or higher.
2.  **Android SDK**:
    *   Install Android Studio.
    *   Install Android SDK Platform 35.
    *   Set `ANDROID_HOME` environment variable to your SDK location (e.g., `C:\Users\YourUser\AppData\Local\Android\Sdk`).
    *   Add `%ANDROID_HOME%\platform-tools` to your PATH.
3.  **Java**: JDK 17 or 11 is recommended for React Native.

### Installation

```bash
npm install
```

### Running on Android

To generate the native Android project (if missing):

```bash
npx expo prebuild
```

To run the app:

```bash
npx expo run:android
```

### Running on Web

```bash
npx expo start --web
```

### Troubleshooting

*   **SDK Location Not Found**: Ensure `ANDROID_HOME` is set correctly.
*   **adb not found**: Ensure `platform-tools` is in your PATH.
