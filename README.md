# 🌱 VisiON - Recycling App

AI-powered recycling assistant with YOLOv8 object detection.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Backend (AI Model)

**Option A - Automated (Windows):**
```bash
start-backend.bat
```

**Option B - Manual:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy ..\best.pt best.pt
python main.py
```

### 3. Configure IP Address

**Automated:**
```bash
configure-ip.bat
```

**Manual:**
Edit `src/services/objectDetection.ts`:
```typescript
private modelUrl: string = 'http://YOUR_IP:8000/detect/base64';
```

### 4. Run App

```bash
npx expo run:android
```

---

## 📋 Prerequisites

### Required

1.  **Node.js**: Version 18 or higher
2.  **Python**: 3.9+ (for backend)
3.  **Android SDK**:
    *   Install Android Studio
    *   Android SDK Platform 35
    *   Set `ANDROID_HOME` environment variable
    *   Add `%ANDROID_HOME%\platform-tools` to PATH
4.  **Java**: JDK 17 or 11

### Optional
- CUDA-enabled GPU (for faster inference)
- Docker (for containerized backend)

---

## 🏗️ Architecture

```
┌─────────────────┐
│  React Native   │  ← Frontend (Expo)
│   (TypeScript)  │
└────────┬────────┘
         │ HTTP/JSON
         ↓
┌─────────────────┐
│   FastAPI       │  ← Backend (Python)
│   (Python)      │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│   YOLOv8 Model  │  ← AI (PyTorch)
│   (best.pt)     │
└─────────────────┘
```

---

## 📂 Project Structure

```
recyclingapp/
├── app/                    # React Native screens
│   ├── index.tsx          # Home screen
│   ├── camera.tsx         # Camera screen
│   └── result.tsx         # Detection results
│
├── src/
│   ├── services/
│   │   └── objectDetection.ts  # AI service
│   └── store/
│       └── useStore.ts         # State management
│
├── backend/
│   ├── main.py            # FastAPI server
│   ├── requirements.txt   # Python deps
│   └── best.pt           # YOLOv8 model
│
├── start-backend.bat      # Backend launcher
├── configure-ip.bat       # IP config helper
└── MODEL_SETUP.md        # Detailed setup guide
```

---

## 🎯 Features

- 📸 **Camera Integration** - Real-time photo capture
- 🤖 **AI Detection** - YOLOv8 object detection
- 🎨 **Visual Results** - Bounding boxes & labels
- 📊 **Metrics** - Precision, Recall, F1 Score
- 🗄️ **History** - Recent scan tracking
- 🌐 **Multi-language** - Turkish UI
- 📱 **On-Device AI** - Works offline without backend (optional)

---

## 🔄 Updating YOLO Model

Want to use a different YOLO model? Super easy!

### Quick Update (Automated)

```bash
npm run update-model path/to/your_new_model.pt
```

This will:
- ✅ Backup old model
- ✅ Convert to mobile format
- ✅ Update class mappings
- ✅ Give you a template for class info

### Detailed Guide

See [MODEL_UPDATE_GUIDE.md](MODEL_UPDATE_GUIDE.md) for:
- Step-by-step instructions
- Manual method
- Troubleshooting
- Best practices

---

## 🔧 Development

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
