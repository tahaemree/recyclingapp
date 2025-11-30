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
*   **INSTALL_FAILED_USER_RESTRICTED**: On Xiaomi/Redmi devices, enable **"Install via USB"** in Developer Options. You must have a SIM card inserted and be signed into your Mi Account.

#### Automatic Environment Fix (Windows)

Run the following command to check and automatically fix Android environment variables:

```bash
npm run check-android-env
```

#### Manual Environment Setup (Windows PowerShell)

If the automatic script fails, run these commands manually in PowerShell (replace `<username>` with your actual username):

```powershell
# Set ANDROID_HOME (Adjust path if your SDK is elsewhere)
[System.Environment]::SetEnvironmentVariable('ANDROID_HOME', "C:\Users\<username>\AppData\Local\Android\Sdk", 'User')

# Add platform-tools to PATH
$currentPath = [System.Environment]::GetEnvironmentVariable('PATH', 'User')
$newPath = "$currentPath;C:\Users\<username>\AppData\Local\Android\Sdk\platform-tools"
[System.Environment]::SetEnvironmentVariable('PATH', $newPath, 'User')
```

**Important:** You must close and reopen your terminal (or VS Code) after running these commands.
