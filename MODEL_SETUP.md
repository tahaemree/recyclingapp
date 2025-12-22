# 🔌 Model Entegrasyonu - Kurulum Rehberi

## 📋 Özet

YOLOv8 PyTorch modeliniz (`best.pt`) artık uygulamaya entegre edildi. Model bir Python backend API'si üzerinden çalışacak.

## 🏗️ Mimari

```
React Native App (Frontend)
    ↓ (HTTP Request - Base64 Image)
FastAPI Backend (Python)
    ↓ (PyTorch/YOLOv8 Inference)
best.pt Model
    ↓ (Detections + Metrics)
React Native App (Results UI)
```

## 🚀 Kurulum Adımları

### 1️⃣ Backend Kurulumu

#### Python Ortamı Hazırla

```bash
cd backend

# Virtual environment oluştur
python -m venv venv

# Aktive et (Windows)
venv\Scripts\activate

# Bağımlılıkları yükle
pip install -r requirements.txt
```

#### Model Dosyasını Kopyala

```bash
# best.pt'yi backend klasörüne kopyala
copy ..\best.pt best.pt
```

#### Backend'i Başlat

```bash
python main.py
```

Server `http://0.0.0.0:8000` adresinde çalışacak.

---

### 2️⃣ IP Adresinizi Bulun

Backend'i başlattıktan sonra bilgisayarınızın IP adresini bulun:

**Windows:**
```bash
ipconfig
```

**Mac/Linux:**
```bash
ifconfig
```

Örnek çıktı:
```
IPv4 Address: 192.168.1.100
```

---

### 3️⃣ React Native Yapılandırması

`src/services/objectDetection.ts` dosyasını açın ve IP adresinizi güncelleyin:

```typescript
private modelUrl: string = 'http://192.168.1.100:8000/detect/base64';
//                                 ^^^^^^^^^^^^ BURAYA IP'NİZİ YAZIN
```

---

### 4️⃣ Test Etme

#### Backend Test

Tarayıcıda aç:
```
http://localhost:8000/health
```

Beklenen çıktı:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cuda:0"  // veya "cpu"
}
```

#### React Native Test

1. Metro sunucusunu başlatın:
```bash
npx expo start
```

2. Uygulamayı açın
3. Fotoğraf çekin veya yükleyin
4. Model sonuçlarını görün

---

## 📂 Dosya Yapısı

```
recyclingapp/
├── backend/
│   ├── main.py              # FastAPI server
│   ├── requirements.txt     # Python bağımlılıkları
│   ├── best.pt             # YOLOv8 model (kopyalayın)
│   └── README.md           # Backend dökümanı
│
├── src/
│   └── services/
│       └── objectDetection.ts  # React Native model servisi
│
└── app/
    └── result.tsx          # Sonuç ekranı (model çıktıları)
```

---

## 🔄 API Detayları

### Endpoint: `/detect/base64`

**Request:**
```json
{
  "image": "base64_encoded_image_string",
  "confidence": 0.5
}
```

**Response:**
```json
{
  "success": true,
  "detections": [
    {
      "class": "plastic",
      "confidence": 0.95,
      "bbox": [0.1, 0.2, 0.3, 0.4]
    }
  ],
  "metrics": {
    "precision": 0.87,
    "recall": 0.82,
    "f1Score": 0.84,
    "inferenceTime": 234
  },
  "num_detections": 1
}
```

---

## 🎯 Model Sınıfları

Backend ve frontend'de kullanılan sınıflar:

| Model Class | Türkçe İsim | Kutu      | Renk      |
|-------------|-------------|-----------|-----------|
| `paper`     | Kağıt       | Kağıt     | #2196F3   |
| `metal`     | Metal       | Metal     | #9E9E9E   |
| `glasses`   | Cam         | Cam       | #4CAF50   |
| `plastic`   | Plastik     | Plastik   | #FFEB3B   |
| `battery`   | Pil         | Tehlikeli | #F44336   |
| `organic`   | Organik     | Organik   | #8BC34A   |

---

## 🛠️ Sorun Giderme

### Backend başlamıyor

```bash
# Ultralytics yükleme sorunu varsa
pip install ultralytics --upgrade

# PyTorch GPU desteği (opsiyonel)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
```

### App backend'e bağlanamıyor

1. **Firewall:** Windows Firewall'da 8000 portunu açın
2. **Aynı ağ:** Telefon ve bilgisayar aynı WiFi'de olmalı
3. **IP doğru:** `objectDetection.ts` dosyasında IP'yi kontrol edin

### Model yükleme hatası

```python
# main.py'de model yolunu kontrol edin
MODEL_PATH = "best.pt"  # Dosya backend/ klasöründe olmalı
```

---

## 🚀 Production'a Alma

### Docker ile Deploy

```dockerfile
# Dockerfile oluşturun
FROM python:3.10-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
docker build -t recycling-api .
docker run -p 8000:8000 recycling-api
```

### Cloud Deploy

- **AWS EC2:** Python server + Nginx reverse proxy
- **Google Cloud Run:** Containerized FastAPI
- **Heroku:** `Procfile` ile deploy
- **Railway.app:** One-click deploy

---

## 📊 Performans İyileştirme

### Model Optimizasyonu

```python
# INT8 Quantization (boyut küçültme)
model.export(format='onnx', int8=True)

# TensorRT (NVIDIA GPU)
model.export(format='engine')
```

### Caching

```python
from functools import lru_cache

@lru_cache(maxsize=100)
def cached_detection(image_hash):
    # Aynı görüntü için tekrar inference yapma
    pass
```

---

## 📝 Notlar

- **Mock Mode:** Backend hazır değilse, servis otomatik olarak mock data kullanır
- **Fallback:** API hatası durumunda fallback mekanizması devreye girer
- **Metrics:** Gerçek model metrikleri backend'den gelir

---

## 🤝 Destek

Sorun yaşarsanız:
1. Backend loglarını kontrol edin: `python main.py`
2. React Native loglarını izleyin: Metro terminal
3. Network trafiğini inceleyin: React Native Debugger

---

**✅ Kurulum tamamlandı! Modeliniz artık uygulamada çalışıyor.**
