"""
🔄 YOLO Model Güncelleme Scripti
Bu script ile yeni YOLO modelinizi kolayca mobil formata çevirip projeye ekleyebilirsiniz.

Kullanım:
    python update_model.py path/to/your/new_model.pt

Örnek:
    python update_model.py custom_yolo_v8.pt
    python update_model.py ../models/best_v2.pt
"""

import torch
from ultralytics import YOLO
import os
import sys
import shutil
from pathlib import Path

# Renk kodları
class Colors:
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BLUE = '\033[94m'
    BOLD = '\033[1m'
    END = '\033[0m'

def print_step(step_num, message):
    """Adım numarası ile mesaj yazdır"""
    print(f"\n{Colors.BOLD}{Colors.BLUE}[{step_num}/5]{Colors.END} {message}")

def print_success(message):
    """Başarı mesajı"""
    print(f"{Colors.GREEN}✅ {message}{Colors.END}")

def print_error(message):
    """Hata mesajı"""
    print(f"{Colors.RED}❌ {message}{Colors.END}")

def print_warning(message):
    """Uyarı mesajı"""
    print(f"{Colors.YELLOW}⚠️  {message}{Colors.END}")

def print_info(message):
    """Bilgi mesajı"""
    print(f"   {message}")

def get_model_info(model_path):
    """Model hakkında bilgi al"""
    try:
        model = YOLO(model_path)
        names = model.names  # Class names dictionary
        num_classes = len(names)
        
        return {
            'num_classes': num_classes,
            'class_names': names,
            'task': model.task,
        }
    except Exception as e:
        print_error(f"Model bilgileri alınamadı: {e}")
        return None

def convert_to_mobile(input_path, output_path):
    """YOLO modelini PyTorch Mobile formatına çevir"""
    try:
        print_info(f"Kaynak: {input_path}")
        print_info(f"Hedef: {output_path}")
        
        # YOLO modelini yükle
        model = YOLO(input_path)
        
        # TorchScript formatına export et
        success = model.export(
            format='torchscript',
            optimize=True,
            half=False,
            simplify=True,
            dynamic=False,
            imgsz=640
        )
        
        # Export edilen dosyayı bul
        exported_file = input_path.replace('.pt', '.torchscript')
        
        if os.path.exists(exported_file):
            # Hedef dizini oluştur
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            
            # Dosyayı kopyala
            shutil.copy2(exported_file, output_path)
            
            # Geçici dosyayı temizle
            if exported_file != output_path:
                os.remove(exported_file)
            
            file_size = os.path.getsize(output_path) / (1024 * 1024)
            print_success(f"Model dönüştürüldü ({file_size:.2f} MB)")
            return True
        else:
            print_error("Export edilen dosya bulunamadı")
            return False
            
    except Exception as e:
        print_error(f"Dönüştürme hatası: {e}")
        return False

def update_class_mappings(class_names, service_file):
    """objectDetectionMobile.ts dosyasındaki class mappings'i güncelle"""
    try:
        # Dosyayı oku
        with open(service_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Yeni CLASS_NAMES mapping oluştur
        class_names_lines = ["const CLASS_NAMES: { [key: number]: string } = {"]
        for idx, name in class_names.items():
            class_names_lines.append(f"    {idx}: '{name}',")
        class_names_lines.append("};")
        
        new_class_names = "\n".join(class_names_lines)
        
        # Mevcut CLASS_NAMES'i bul ve değiştir
        import re
        pattern = r'const CLASS_NAMES:.*?\{[^}]*\};'
        
        if re.search(pattern, content, re.DOTALL):
            content = re.sub(pattern, new_class_names, content, flags=re.DOTALL)
            
            # Dosyayı kaydet
            with open(service_file, 'w', encoding='utf-8') as f:
                f.write(content)
            
            print_success(f"Class mappings güncellendi ({len(class_names)} sınıf)")
            return True
        else:
            print_warning("CLASS_NAMES bulunamadı, manuel güncelleme gerekebilir")
            return False
            
    except Exception as e:
        print_error(f"Class mappings güncellenemedi: {e}")
        return False

def generate_class_info_template(class_names):
    """Yeni class'lar için CLASS_INFO template oluştur"""
    print_info("\nYeni class'lar için CLASS_INFO template'i:")
    print_info("(Bunu src/services/objectDetectionMobile.ts dosyasına ekleyin)\n")
    
    colors = ['#F44336', '#4CAF50', '#2196F3', '#FFEB3B', '#9E9E9E', '#8BC34A', 
              '#FF9800', '#E91E63', '#9C27B0', '#00BCD4']
    
    print("const CLASS_INFO: { [key: string]: any } = {")
    for idx, name in class_names.items():
        color = colors[idx % len(colors)]
        print(f"    '{name}': {{")
        print(f"        name: '{name}',")
        print(f"        bin: 'TODO',  // Hangi çöp kutusuna atılacak?")
        print(f"        color: '{color}',")
        print(f"        material: 'TODO',  // Materyal türü")
        print(f"        description: 'TODO'  // Açıklama")
        print(f"    }},")
    print("};")

def main():
    print(f"\n{Colors.BOLD}{'='*60}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.GREEN}🔄 YOLO Model Güncelleme Aracı{Colors.END}")
    print(f"{Colors.BOLD}{'='*60}{Colors.END}\n")
    
    # Komut satırı argümanlarını kontrol et
    if len(sys.argv) < 2:
        print_error("Model dosyası belirtilmedi!")
        print_info("Kullanım: python update_model.py path/to/your_model.pt")
        print_info("Örnek: python update_model.py best_v2.pt")
        sys.exit(1)
    
    input_model = sys.argv[1]
    
    # Dosya kontrolü
    if not os.path.exists(input_model):
        print_error(f"Model dosyası bulunamadı: {input_model}")
        sys.exit(1)
    
    # Proje dizinleri
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(backend_dir)
    assets_dir = os.path.join(project_root, 'assets', 'models')
    service_file = os.path.join(project_root, 'src', 'services', 'objectDetectionMobile.ts')
    
    # ADIM 1: Model bilgilerini al
    print_step(1, "Model bilgileri alınıyor...")
    model_info = get_model_info(input_model)
    
    if not model_info:
        print_error("Model bilgileri alınamadı, devam edilemiyor")
        sys.exit(1)
    
    print_success(f"Model tipi: {model_info['task']}")
    print_success(f"Sınıf sayısı: {model_info['num_classes']}")
    print_info(f"Sınıflar: {', '.join(model_info['class_names'].values())}")
    
    # ADIM 2: Eski modeli yedekle
    print_step(2, "Mevcut model yedekleniyor...")
    backend_model = os.path.join(backend_dir, 'best.pt')
    mobile_model = os.path.join(assets_dir, 'yolo_model.pt')
    
    if os.path.exists(backend_model):
        backup_path = backend_model.replace('.pt', '_backup.pt')
        shutil.copy2(backend_model, backup_path)
        print_success(f"Backend model yedeklendi: {backup_path}")
    
    if os.path.exists(mobile_model):
        backup_path = mobile_model.replace('.pt', '_backup.pt')
        shutil.copy2(mobile_model, backup_path)
        print_success(f"Mobile model yedeklendi: {backup_path}")
    
    # ADIM 3: Yeni modeli kopyala
    print_step(3, "Yeni model backend'e kopyalanıyor...")
    shutil.copy2(input_model, backend_model)
    print_success(f"Model kopyalandı: {backend_model}")
    
    # ADIM 4: Mobil formata çevir
    print_step(4, "Model mobil formata dönüştürülüyor...")
    torchscript_path = os.path.join(backend_dir, 'best_mobile.torchscript.pt')
    
    if convert_to_mobile(backend_model, torchscript_path):
        # Assets klasörüne kopyala
        shutil.copy2(torchscript_path, mobile_model)
        print_success(f"Mobile model güncellendi: {mobile_model}")
    else:
        print_error("Model dönüştürülemedi")
        sys.exit(1)
    
    # ADIM 5: Class mappings'i güncelle
    print_step(5, "Class mappings güncelleniyor...")
    if update_class_mappings(model_info['class_names'], service_file):
        print_success("Servis dosyası güncellendi")
    
    # Template oluştur
    print_warning("\n⚠️  ÖNEMLİ: Class bilgilerini manuel olarak güncellemelisiniz!")
    generate_class_info_template(model_info['class_names'])
    
    # Özet
    print(f"\n{Colors.BOLD}{'='*60}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.GREEN}✅ Model Güncelleme Tamamlandı!{Colors.END}")
    print(f"{Colors.BOLD}{'='*60}{Colors.END}\n")
    
    print_info("Sonraki adımlar:")
    print_info("1. src/services/objectDetectionMobile.ts dosyasında CLASS_INFO'yu güncelleyin")
    print_info("2. Her class için 'bin', 'material', 'description' bilgilerini doldurun")
    print_info("3. Uygulamayı test edin: npx expo run:android")
    print_info("4. Git commit yapın: git add . && git commit -m 'Update YOLO model'")
    
    print(f"\n{Colors.GREEN}🎉 Hazırsınız!{Colors.END}\n")

if __name__ == "__main__":
    main()
