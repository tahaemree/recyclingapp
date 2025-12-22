# 🎯 Model Değiştirme - Hızlı Referans

## 🚀 Tek Komut

```bash
npm run update-model your_new_model.pt
```

## 📋 Adım Adım (5 Dakika)

### 1. Modeli Hazırla
```bash
# Yeni modelinizi backend klasörüne kopyalayın
cp your_model.pt backend/
```

### 2. Script Çalıştır
```bash
cd backend
python update_model.py your_model.pt
```

### 3. Class Bilgilerini Güncelle
Dosya: `src/services/objectDetectionMobile.ts`

Script size template verecek, kopyalayıp yapıştırın.

### 4. Test Et
```bash
npm run android
```

## ✅ Checklist

- [ ] Yeni model dosyası hazır
- [ ] `update_model.py` çalıştırıldı
- [ ] `CLASS_INFO` güncellendi
- [ ] Uygulama test edildi
- [ ] Git commit yapıldı

## 🔍 Hızlı Sorun Giderme

**Script bulunamadı:**
```bash
python backend/update_model.py your_model.pt
```

**PyTorch hatası:**
```bash
pip install --upgrade torch ultralytics
```

**Model görünmüyor:**
```bash
npx expo start --clear
```

## 💡 Pro Tips

- Yeni modeli önce `best_v2.pt` gibi farklı isimle test edin
- Her zaman backup alın (script otomatik yapar)
- Class sayısı değişirse `CLASS_NAMES` ve `CLASS_INFO` eşleşmeli
- Türkçe karakterlerde sorun varsa sadece İngilizce kullanın

## 📚 Detaylı Bilgi

- [MODEL_UPDATE_GUIDE.md](MODEL_UPDATE_GUIDE.md) - Tam kılavuz
- [ON_DEVICE_AI.md](ON_DEVICE_AI.md) - On-device AI dökümanı
- [MODEL_SETUP.md](MODEL_SETUP.md) - Model kurulum

---

**Son Güncelleme:** Aralık 2025
