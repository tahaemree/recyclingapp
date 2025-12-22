# Recycling Object Detection Backend

Python FastAPI servisi - YOLOv8 PyTorch modeli ile object detection.

## Kurulum

### 1. Python Sanal Ortam Oluştur

```bash
cd backend
python -m venv venv
```

### 2. Sanal Ortamı Aktive Et

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Bağımlılıkları Yükle

```bash
pip install -r requirements.txt
```

### 4. Modeli Kopyala

`best.pt` modelini backend klasörüne kopyalayın:
```bash
copy ..\best.pt best.pt
```

### 5. Sunucuyu Başlat

```bash
python main.py
```

Veya:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## API Kullanımı

### Health Check
```bash
GET http://localhost:8000/health
```

### Object Detection (File Upload)
```bash
POST http://localhost:8000/detect
Content-Type: multipart/form-data

file: <image_file>
confidence: 0.5 (optional)
```

### Object Detection (Base64)
```bash
POST http://localhost:8000/detect/base64
Content-Type: application/json

{
    "image": "base64_encoded_string",
    "confidence": 0.5
}
```

### Response Format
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

## React Native'den Bağlanma

`src/services/objectDetection.ts` dosyasında:

```typescript
private modelUrl: string = 'http://YOUR_COMPUTER_IP:8000/detect/base64';
```

IP adresinizi bulmak için:
```bash
ipconfig  # Windows
ifconfig  # Linux/Mac
```

## Docker ile Çalıştırma (Opsiyonel)

```bash
docker build -t recycling-api .
docker run -p 8000:8000 recycling-api
```
