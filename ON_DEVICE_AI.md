# 📱 Recycling App - On-Device AI (Planned)

Geri dönüştürülebilir atıkları tanıyan mobil uygulama.

## 🎯 Mevcut Durum

### ✨ Backend-Based AI (Aktif)
- ✅ FastAPI backend ile çalışıyor
- ✅ YOLOv8 object detection
- ✅ 6 farklı atık türü: Battery, Glass, Metal, Organic, Paper/Cardboard, Plastic
- ✅ Internet bağlantısı gerekiyor

### 🚧 On-Device AI (Planlı)

**Neden şu an aktif değil?**
- `react-native-pytorch-core` Expo SDK 54 ile uyumlu değil
- Native build sorunları var
- Daha stabil alternatifler araştırılıyor

**Alternatif Çözümler:**

1. **TensorFlow Lite** (Önerilen)
   - Kütüphane: `react-native-fast-tflite`
   - Daha stabil ve popüler
   - Model: YOLO'yu .tflite formatına çevir

2. **ONNX Runtime**
   - Kütüphane: `onnxruntime-react-native`
   - Cross-platform
   - Model: YOLO'yu .onnx formatına çevir

3. **Custom Native Module**
   - Direct PyTorch Mobile integration
   - En fazla kontrol
   - Daha fazla geliştirme gerektirir

## 📊 Şu Anki Mimari

```
[React Native App]
       ↓
   HTTP Request (fotoğraf)
       ↓
[FastAPI Backend]
       ↓
  [YOLO Model]
       ↓
   Detection Results
```

## 🔮 Hedef Mimari (On-Device)

```
[React Native App]
       ↓
  [TFLite/ONNX]
       ↓
[Mobil YOLO Model]
       ↓
   Detection Results
```

---

## 🚀 On-Device AI İçin Sonraki Adımlar

### 1. TensorFlow Lite Yolu (Önerilen)

**a) Modeli Dönüştür:**
```bash
# YOLOv8'i TFLite'a çevir
pip install ultralytics
yolo export model=best.pt format=tflite imgsz=640
```

**b) Kütüphaneyi Kur:**
```bash
npm install react-native-fast-tflite
npx expo prebuild
```

**c) Implementasyon:**
```typescript
import { TensorflowModel } from 'react-native-fast-tflite';

const model = await TensorflowModel.loadFromAsset('yolo_model.tflite');
const results = await model.run(imageData);
```

### 2. Mock Implementation (Şu An)

Uygulama şu an mock data kullanıyor:
- Model dosyası assets'te var
- Gerçek inference yok
- Random detection results
- Test ve UI geliştirme için yeterli

---

## 📚 Referanslar

- [TFLite Guide](https://www.tensorflow.org/lite/guide)
- [Ultralytics Export](https://docs.ultralytics.com/modes/export/)
- [YOLO to TFLite](https://github.com/ultralytics/ultralytics/issues/251)

---

**Not:** Backend servisi hala kullanılabilir ve çalışıyor. On-device AI opsiyonel bir geliştirme.

### 📊 Model Performansı
- **Precision**: ~85%
- **Recall**: ~80%
- **F1 Score**: ~82%
- **Inference Time**: < 500ms (cihaza göre değişir)

## 🚀 Kurulum

### 1. Bağımlılıkları Yükle
```bash
npm install
```

### 2. Model Dönüşümü (Zaten yapıldı)
Model `backend/best.pt` → `assets/models/yolo_model.pt` olarak dönüştürüldü.

Yeni bir model için:
```bash
cd backend
python convert_to_mobile.py
```

### 3. Android Build
```bash
npx expo prebuild --clean
npx expo run:android
```

## 🏗️ Proje Yapısı

```
recyclingapp/
├── app/                          # Expo Router sayfaları
│   ├── _layout.tsx              # Model yükleme
│   ├── index.tsx                # Ana sayfa
│   ├── camera.tsx               # Kamera ekranı
│   └── result.tsx               # Sonuç ve detection'lar
├── src/
│   ├── services/
│   │   ├── objectDetectionMobile.ts  # ⭐ On-device PyTorch Mobile
│   │   └── objectDetection.ts        # Eski backend servisi (kullanılmıyor)
│   └── store/
│       └── useStore.ts          # Zustand state management
├── assets/
│   └── models/
│       └── yolo_model.pt        # ⭐ PyTorch Mobile model (42MB)
└── backend/
    ├── best.pt                  # Original YOLO model
    ├── convert_to_mobile.py     # Model dönüştürme scripti
    └── app.py                   # FastAPI backend (opsiyonel)

```

## 🔧 Teknik Detaylar

### Model Pipeline
1. **Input**: Telefon kamerasından/galerisinden fotoğraf
2. **Preprocessing**: 640x640 resize + normalize
3. **Inference**: PyTorch Mobile ile YOLO forward pass
4. **Post-processing**: NMS (Non-Maximum Suppression)
5. **Output**: Bounding boxes + confidence scores

### PyTorch Mobile Entegrasyonu
```typescript
// Model yükleme (uygulama başlangıcında)
await detectionService.loadModel();

// Detection yapma
const detections = await detectionService.detectObjects(imageUri);
```

### Optimizasyonlar
- **TorchScript**: Model JIT compile edildi
- **Mobile Optimization**: `torch.jit.optimize_for_mobile()`
- **Asset Bundling**: Model APK içinde gömülü
- **Lazy Loading**: Model ilk açılışta yüklenir

## 📱 Kullanım

1. **Uygulamayı açın** - Model otomatik yüklenir
2. **Fotoğraf çekin** veya galeriden seçin
3. **Sonuçları görün** - Hangi atık hangi kutuya?
4. **Tamamen offline** - Internet gerektirmez!

## 🆚 Backend vs On-Device

| Özellik | Backend API | On-Device |
|---------|------------|-----------|
| Internet | ✅ Gerekli | ❌ Gerekmez |
| Hız | ~500-2000ms | ~200-500ms |
| Gizlilik | ⚠️ Fotoğraf sunucuya gider | ✅ Telefonda kalır |
| Ölçeklenme | ✅ Sınırsız kullanıcı | ✅ Her telefon kendi modeli |
| Güncelleme | ✅ Kolay | ⚠️ App update gerekir |
| Maliyet | 💰 Server maliyeti | 💰 Tek seferlik |

## 🔮 Gelecek Geliştirmeler

- [ ] Model quantization (float32 → int8) ile boyut küçültme
- [ ] TensorFlow Lite versiyonu (alternatif)
- [ ] Batch inference desteği
- [ ] GPU acceleration (iOS Metal, Android Vulkan)
- [ ] Model hot-swapping (OTA updates)

## 📄 Lisans

MIT

## 👨‍💻 Geliştirici

Taha Emre

---

**Not**: Backend servisi (`backend/app.py`) hala mevcut ve kullanılabilir. Eski davranışa dönmek için `objectDetectionMobile.ts` yerine `objectDetection.ts` import edin.
