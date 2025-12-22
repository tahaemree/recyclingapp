"""
YOLO modelini PyTorch Mobile formatına çevirme scripti
"""
import torch
from ultralytics import YOLO
import os

def convert_yolo_to_torchscript():
    """
    YOLO modelini TorchScript (.pt) formatına çevirir
    PyTorch Mobile ile uyumlu hale getirir
    """
    print("🚀 YOLO modelini PyTorch Mobile formatına çevirme başlıyor...")
    
    # Model yolları
    model_path = os.path.join(os.path.dirname(__file__), 'best.pt')
    output_path = os.path.join(os.path.dirname(__file__), 'best_mobile.torchscript.pt')
    
    # YOLO modelini yükle
    print(f"📦 Model yükleniyor: {model_path}")
    model = YOLO(model_path)
    
    # Export to TorchScript (PyTorch Mobile için en uygun format)
    print("🔄 TorchScript formatına dönüştürülüyor...")
    try:
        # Ultralytics export fonksiyonunu kullan
        success = model.export(
            format='torchscript',  # PyTorch Mobile formatı
            optimize=True,         # Mobil cihazlar için optimize et
            half=False,            # Float16 yerine Float32 kullan (daha stabil)
            simplify=True,         # Modeli basitleştir
            dynamic=False,         # Statik shape kullan
            imgsz=640              # Input boyutu
        )
        
        # Export edilen dosyayı bul
        exported_file = model_path.replace('.pt', '.torchscript')
        
        if os.path.exists(exported_file):
            # Dosyayı yeniden adlandır
            if os.path.exists(output_path):
                os.remove(output_path)
            os.rename(exported_file, output_path)
            
            file_size = os.path.getsize(output_path) / (1024 * 1024)  # MB
            print(f"✅ Model başarıyla dönüştürüldü!")
            print(f"📁 Çıktı dosyası: {output_path}")
            print(f"📊 Dosya boyutu: {file_size:.2f} MB")
            
            return output_path
        else:
            print(f"❌ Hata: Export edilen dosya bulunamadı: {exported_file}")
            return None
            
    except Exception as e:
        print(f"❌ Hata oluştu: {str(e)}")
        print("\n📋 Alternatif yöntem deneniyor...")
        
        # Alternatif: Manuel TorchScript export
        try:
            # YOLO modelinin torch modelini al
            torch_model = model.model
            torch_model.eval()
            
            # Örnek input oluştur
            dummy_input = torch.randn(1, 3, 640, 640)
            
            # TorchScript'e çevir
            traced_model = torch.jit.trace(torch_model, dummy_input)
            
            # Optimize et
            optimized_model = torch.jit.optimize_for_mobile(traced_model)
            
            # Kaydet
            optimized_model._save_for_lite_interpreter(output_path)
            
            file_size = os.path.getsize(output_path) / (1024 * 1024)
            print(f"✅ Model başarıyla dönüştürüldü (manuel yöntem)!")
            print(f"📁 Çıktı dosyası: {output_path}")
            print(f"📊 Dosya boyutu: {file_size:.2f} MB")
            
            return output_path
            
        except Exception as e2:
            print(f"❌ Alternatif yöntem de başarısız: {str(e2)}")
            return None

def test_mobile_model(model_path):
    """Dönüştürülen modeli test et"""
    print("\n🧪 Model testi başlıyor...")
    
    try:
        # Mobil modeli yükle
        mobile_model = torch.jit.load(model_path)
        mobile_model.eval()
        
        # Test input
        test_input = torch.randn(1, 3, 640, 640)
        
        # Inference
        with torch.no_grad():
            output = mobile_model(test_input)
        
        print("✅ Model testi başarılı!")
        print(f"📊 Output shape: {output.shape if hasattr(output, 'shape') else 'N/A'}")
        
        return True
    except Exception as e:
        print(f"❌ Model testi başarısız: {str(e)}")
        return False

if __name__ == "__main__":
    # Modeli dönüştür
    output_path = convert_yolo_to_torchscript()
    
    if output_path and os.path.exists(output_path):
        # Test et
        test_mobile_model(output_path)
        
        print("\n" + "="*60)
        print("✨ İşlem tamamlandı!")
        print("="*60)
        print(f"\n📱 Mobil model dosyası: {output_path}")
        print("\n📋 Sonraki adımlar:")
        print("1. Bu dosyayı React Native projesine kopyalayın")
        print("2. react-native-pytorch-core kütüphanesini kurun")
        print("3. Model dosyasını assets klasörüne ekleyin")
    else:
        print("\n❌ Model dönüştürme başarısız oldu!")
