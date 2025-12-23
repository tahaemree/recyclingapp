# 🌱 VisiON - Geri Dönüşüm Akıllı Asistan

YOLOv8 yapay zeka modeli ile geri dönüştürülebilir atıkları tanıyan mobil uygulama.

## 📱 Özellikler

- **Yapay Zeka ile Nesne Tespiti**: YOLOv8 modeli ile 6 farklı atık kategorisi
- **Gerçek Zamanlı Analiz**: Kamera ile anında tespit
- **Detaylı Bilgilendirme**: Her atık için geri dönüşüm bilgisi
- **Performans Metrikleri**: Precision, Recall, F1 Score
- **React Native**: Android platformu desteği
- **FastAPI Backend**: Python ile güçlü API

## 🗂️ Atık Kategorileri

| Kategori | Kutu | Açıklama |
|----------|------|----------|
| 🔋 Pil | Tehlikeli Atık | Özel atık kutularına atılmalı |
| 🥤 Cam | Cam | Sonsuz kez geri dönüştürülebilir |
| 🔧 Metal | Metal | Alüminyum ve çelik kutular |
| 🍎 Organik | Organik | Kompost yapılabilir |
| 📄 Kağıt/Karton | Kağıt | 5-7 kez geri dönüştürülebilir |
| ♻️ Plastik | Plastik | PET, HDPE, PP plastikler |

## 🚀 Kurulum

### Gereksinimler

- Node.js 18+
- Python 3.9+
- Android SDK (Android Studio)
- JDK 17

### Backend Kurulumu

```bash
cd backend

# Sanal ortam oluştur
python -m venv venv

# Sanal ortamı aktifleştir
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux

# Bağımlılıkları yükle
pip install -r requirements.txt
```

### Frontend Kurulumu

```bash
# Bağımlılıkları yükle
npm install
```

## 🎯 Kullanım

### 1. Backend'i Başlat

```bash
cd backend
venv\Scripts\activate
python main.py
```

Backend `http://0.0.0.0:8000` adresinde çalışacak.

### 2. Frontend'i Başlat

```bash
# Geliştirme modu
npm start

# Android cihazda çalıştır
npx expo run:android
```

### 3. IP Adresini Yapılandır

`src/services/objectDetection.ts` dosyasında backend IP'nizi ayarlayın:

```typescript
private modelUrl: string = 'http://YOUR_IP:8000/detect/base64';
```

## 📊 Model Detayları

- **Model**: YOLOv8 Custom Trained
- **Confidence Threshold**: 0.6 (%60)
- **IOU Threshold**: 0.5
- **Classes**: 6 (Battery, Glass, Metal, Organic, Paper_Cardboard, Plastic)
- **Input**: RGB Image
- **Output**: Bounding boxes, class labels, confidence scores

## 🔗 API Endpoints

### Health Check
```
GET /health
```

### Object Detection (File Upload)
```
POST /detect
Content-Type: multipart/form-data

file: image file
confidence: float (optional, default: 0.6)
```

### Object Detection (Base64)
```
POST /detect/base64
Content-Type: application/json

{
  "image": "base64_string",
  "confidence": 0.6
}
```

### Response Format
```json
{
  "success": true,
  "detections": [
    {
      "class": "Plastic",
      "confidence": 0.87,
      "bbox": [0.128, 0.114, 0.126, 0.216]
    }
  ],
  "metrics": {
    "precision": 0.87,
    "recall": 0.82,
    "f1Score": 0.84,
    "inferenceTime": 234
  },
  "num_detections": 3
}
```

## 🏗️ Proje Yapısı

```
recyclingapp/
├── app/                    # React Native screens
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── camera.tsx
│   └── result.tsx
├── backend/                # FastAPI backend
│   ├── main.py            # Main API server
│   ├── best.pt            # YOLOv8 model
│   ├── requirements.txt
│   └── venv/
├── src/
│   ├── components/        # React components
│   ├── services/          # API services
│   │   └── objectDetection.ts
│   └── store/             # State management
│       └── useStore.ts
├── android/               # Android native
└── package.json
```

## 🛠️ Teknolojiler

### Frontend
- React Native
- Expo
- TypeScript
- NativeWind (Tailwind CSS)
- Zustand (State Management)
- Expo Camera
- Lucide Icons

### Backend
- Python 3.9+
- FastAPI
- Ultralytics YOLOv8
- PyTorch
- OpenCV
- Pillow

## 📈 Performans

- **Inference Time**: ~200-300ms (CPU)
- **Model Size**: ~6MB
- **Precision**: 0.87
- **Recall**: 0.82
- **F1 Score**: 0.84

## 🔧 Yapılandırma

### Backend Ayarları (`backend/main.py`)

```python
MODEL_PATH = "best.pt"
CONFIDENCE_THRESHOLD = 0.6  # %60 minimum güven
IOU_THRESHOLD = 0.5
```

### Frontend Ayarları (`src/services/objectDetection.ts`)

```typescript
private modelUrl: string = 'http://YOUR_IP:8000/detect/base64';
confidence: 0.6  // %60 minimum güven
```

## 📝 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.

## 👨‍💻 Geliştirici

Taha Emre

---

**Not**: Model dosyası (`best.pt`) projeye dahildir ve kullanıma hazırdır.
