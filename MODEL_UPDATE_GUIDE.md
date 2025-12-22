# 🔄 YOLO Model Değiştirme Rehberi

Bu rehber, projede kullanılan YOLO modelini yeni bir model ile değiştirmenizi kolaylaştırır.

## 📋 Hızlı Başlangıç

### Otomatik Yöntem (Önerilen)

Tek komutla modelinizi güncelleyin:

```bash
cd backend
python update_model.py path/to/your_new_model.pt
```

**Örnek:**
```bash
python update_model.py best_v2.pt
python update_model.py ../downloads/custom_yolo.pt
```

Script şunları otomatik yapar:
- ✅ Eski modeli yedekler
- ✅ Yeni modeli mobil formata çevirir
- ✅ Assets klasörüne kopyalar
- ✅ Class mappings'i günceller
- ✅ Size CLASS_INFO template'i verir

---

## 🔧 Manuel Yöntem

Eğer script kullanmak istemezseniz, manuel olarak şu adımları izleyin:

### 1️⃣ Yeni Modeli Hazırlayın

Modelinizi `backend/` klasörüne kopyalayın:

```bash
cp your_new_model.pt backend/best.pt
```

### 2️⃣ Mobil Formata Çevirin

```bash
cd backend
python convert_to_mobile.py
```

Bu komut:
- `best.pt` → `best_mobile.torchscript.pt` dönüşümünü yapar
- Modeli PyTorch Mobile için optimize eder

### 3️⃣ Assets'e Kopyalayın

```bash
cp backend/best_mobile.torchscript.pt assets/models/yolo_model.pt
```

### 4️⃣ Class Mappings'i Güncelleyin

[src/services/objectDetectionMobile.ts](../src/services/objectDetectionMobile.ts) dosyasını açın ve güncelleyin:

**a) CLASS_NAMES güncelleme:**

```typescript
const CLASS_NAMES: { [key: number]: string } = {
    0: 'YourClass1',
    1: 'YourClass2',
    2: 'YourClass3',
    // Modelinizin class'larını buraya ekleyin
};
```

**b) CLASS_INFO güncelleme:**

```typescript
const CLASS_INFO: { [key: string]: any } = {
    'YourClass1': {
        name: 'Türkçe İsim',
        bin: 'Hangi Çöp Kutusu',
        color: '#FF5722',  // Hex renk kodu
        material: 'Materyal Türü',
        description: 'Açıklama metni'
    },
    // Diğer class'lar...
};
```

### 5️⃣ Test Edin

```bash
npx expo run:android
```

---

## 📊 Model Gereksinimleri

### Desteklenen Formatlar
- ✅ YOLOv8 (.pt)
- ✅ YOLOv5 (.pt)
- ✅ Custom YOLO models

### Model Özellikleri
- **Input Size**: 640x640 (varsayılan)
- **Task**: Object Detection
- **Format**: PyTorch (.pt)

### Önerilen Model Boyutu
- **Mobil için ideal**: < 50MB
- **Maksimum**: < 100MB
- Daha büyük modeller app boyutunu artırır

---

## 🎯 Yeni Model Eğittiyseniz

Roboflow, Ultralytics veya custom dataset ile yeni model eğittiyseniz:

### 1. Class İsimlerini Kontrol Edin

```python
from ultralytics import YOLO
model = YOLO('your_model.pt')
print(model.names)  # {0: 'class1', 1: 'class2', ...}
```

### 2. Model Performansını Test Edin

```python
results = model.predict('test_image.jpg')
for r in results:
    print(r.boxes.cls)  # Class IDs
    print(r.boxes.conf)  # Confidence scores
```

### 3. Türkçe İsimler ve Açıklamalar Ekleyin

Her class için:
- **name**: Türkçe görünen isim
- **bin**: Hangi geri dönüşüm kutusuna atılacak
- **color**: UI'da gösterilecek renk
- **material**: Materyal türü
- **description**: Kullanıcıya gösterilecek bilgi

---

## 🔍 Sorun Giderme

### Model dönüştürme hatası

```bash
# PyTorch ve Ultralytics'i güncelleyin
pip install --upgrade torch ultralytics
```

### "Model file not found" hatası

```bash
# Assets dosyasını kontrol edin
ls -lh assets/models/yolo_model.pt

# Yoksa tekrar kopyalayın
cp backend/best_mobile.torchscript.pt assets/models/yolo_model.pt
```

### Class sayısı uyuşmazlığı

`objectDetectionMobile.ts` dosyasında:
- `CLASS_NAMES` sayısı = Model class sayısı
- `CLASS_INFO` keys = `CLASS_NAMES` values

### App çalışmıyor

```bash
# Cache temizle ve yeniden build et
npx expo start --clear
npx expo run:android --clean
```

---

## 📝 Örnek: 10 Class'lı Model

Diyelim ki şu class'larla model eğittiniz:
`['bottle', 'can', 'paper', 'cardboard', 'plastic_bag', 'glass', 'metal', 'organic', 'battery', 'electronics']`

### CLASS_NAMES:
```typescript
const CLASS_NAMES: { [key: number]: string } = {
    0: 'bottle',
    1: 'can',
    2: 'paper',
    3: 'cardboard',
    4: 'plastic_bag',
    5: 'glass',
    6: 'metal',
    7: 'organic',
    8: 'battery',
    9: 'electronics'
};
```

### CLASS_INFO:
```typescript
const CLASS_INFO: { [key: string]: any } = {
    'bottle': {
        name: 'Plastik Şişe',
        bin: 'Plastik',
        color: '#2196F3',
        material: 'PET',
        description: 'Plastik şişeler geri dönüştürülebilir'
    },
    'can': {
        name: 'Teneke Kutu',
        bin: 'Metal',
        color: '#9E9E9E',
        material: 'Alüminyum',
        description: 'Metal kutular sonsuz kez geri dönüştürülebilir'
    },
    // ... diğer 8 class
};
```

---

## 🚀 En İyi Pratikler

1. **Her zaman yedek alın**: Script otomatik yapar, manuel yapıyorsanız kopyalayın
2. **Önce test edin**: Yeni modeli önce test görüntülerle deneyin
3. **Class bilgilerini eksiksiz doldurun**: Kullanıcı deneyimi için önemli
4. **Model boyutuna dikkat edin**: Küçük modeller daha hızlı çalışır
5. **Git commit yapın**: Her model değişikliğini kaydedin

---

## 💡 İpuçları

### Model Optimizasyonu

Modeli daha da küçültmek için:

```python
# Quantization (int8)
model.export(format='torchscript', int8=True)

# Half precision (float16) - iOS için
model.export(format='torchscript', half=True)
```

### Birden Fazla Model

Farklı görevler için farklı modeller kullanmak isterseniz:

```typescript
// assets/models/
// - yolo_recycling.pt
// - yolo_food.pt
// - yolo_objects.pt

// Dinamik model seçimi
const modelPath = useRecyclingMode 
    ? require('../../assets/models/yolo_recycling.pt')
    : require('../../assets/models/yolo_objects.pt');
```

---

## 📞 Yardım

Sorun yaşıyorsanız:

1. [MODEL_SETUP.md](MODEL_SETUP.md) dosyasını okuyun
2. [ON_DEVICE_AI.md](ON_DEVICE_AI.md) dökümanına bakın
3. Backend log'larını kontrol edin: `python backend/app.py`
4. GitHub issues açın

---

**✨ Kolay gelsin!**
