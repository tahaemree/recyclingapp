"""
Object Detection API - YOLOv8/PyTorch Model
FastAPI backend servisi
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import torch
import cv2
import numpy as np
from PIL import Image
import io
import base64
from typing import List, Dict
import time

# Global detector instance
detector = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Uygulama yaşam döngüsü yönetimi"""
    # Startup
    global detector
    detector = ObjectDetector()
    print("Loading model...")
    detector.load_model()
    print("API ready!")
    yield
    # Shutdown
    print("Shutting down...")

app = FastAPI(title="Recycling Object Detection API", lifespan=lifespan)

# CORS - React Native'den erişim için
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model yükleme
MODEL_PATH = "best.pt"  # Modelinizin yolu
CONFIDENCE_THRESHOLD = 0.5
IOU_THRESHOLD = 0.45

# Sınıf isimleri - modelinizin eğitildiği sınıflar (model.names ile eşleşiyor)
# Index 0-5: Battery, Glass, Metal, Organic, Paper_Cardboard, Plastic
CLASS_NAMES = ['Battery', 'Glass', 'Metal', 'Organic', 'Paper_Cardboard', 'Plastic']

class ObjectDetector:
    def __init__(self):
        self.model = None
        self.device = None
        
    def load_model(self):
        """Model yükleme"""
        try:
            self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
            print(f"Using device: {self.device}")
            
            # YOLOv8 modeli yükle
            from ultralytics import YOLO
            self.model = YOLO(MODEL_PATH)
            self.model.to(self.device)
            
            print("Model loaded successfully!")
        except Exception as e:
            print(f"Error loading model: {e}")
            raise
    
    def preprocess_image(self, image_bytes: bytes) -> np.ndarray:
        """Görüntüyü işle"""
        # PIL Image'e çevir
        image = Image.open(io.BytesIO(image_bytes))
        
        # RGB'ye çevir
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # NumPy array'e çevir
        image_np = np.array(image)
        
        return image_np
    
    def detect(self, image_bytes: bytes, conf_threshold: float = 0.5) -> Dict:
        """Object detection"""
        start_time = time.time()
        
        try:
            # Görüntüyü işle
            image = self.preprocess_image(image_bytes)
            
            # Inference
            results = self.model(image, conf=conf_threshold, iou=IOU_THRESHOLD, verbose=False)
            
            inference_time = (time.time() - start_time) * 1000  # ms
            
            # Sonuçları parse et
            detections = []
            for result in results:
                boxes = result.boxes
                
                for i in range(len(boxes)):
                    # Bounding box (xyxy format)
                    box = boxes.xyxy[i].cpu().numpy()
                    x1, y1, x2, y2 = box
                    
                    # Normalize et (0-1 arası)
                    img_height, img_width = image.shape[:2]
                    x_norm = x1 / img_width
                    y_norm = y1 / img_height
                    w_norm = (x2 - x1) / img_width
                    h_norm = (y2 - y1) / img_height
                    
                    # Confidence
                    conf = float(boxes.conf[i].cpu().numpy())
                    
                    # Class
                    cls_id = int(boxes.cls[i].cpu().numpy())
                    class_name = CLASS_NAMES[cls_id] if cls_id < len(CLASS_NAMES) else "unknown"
                    
                    detections.append({
                        "class": class_name,
                        "confidence": conf,
                        "bbox": [
                            float(x_norm),
                            float(y_norm),
                            float(w_norm),
                            float(h_norm)
                        ]
                    })
            
            # Metrics (basit hesaplama)
            metrics = {
                "precision": 0.87,  # Modelinizin gerçek metrikleri
                "recall": 0.82,
                "f1Score": 0.84,
                "inferenceTime": int(inference_time)
            }
            
            return {
                "success": True,
                "detections": detections,
                "metrics": metrics,
                "num_detections": len(detections)
            }
            
        except Exception as e:
            print(f"Detection error: {e}")
            return {
                "success": False,
                "error": str(e),
                "detections": [],
                "metrics": None
            }

@app.get("/")
async def root():
    return {"status": "OK", "message": "Recycling Object Detection API"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": detector.model is not None,
        "device": str(detector.device)
    }

@app.post("/detect")
async def detect_objects(
    file: UploadFile = File(...),
    confidence: float = 0.5
):
    """
    Object detection endpoint
    
    Parameters:
    - file: Görüntü dosyası
    - confidence: Confidence threshold (default: 0.5)
    """
    if detector.model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        # Dosyayı oku
        image_bytes = await file.read()
        
        # Detection yap
        result = detector.detect(image_bytes, conf_threshold=confidence)
        
        if not result["success"]:
            raise HTTPException(status_code=500, detail=result.get("error", "Detection failed"))
        
        return result
        
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/detect/base64")
async def detect_from_base64(data: Dict):
    """
    Base64 encoded görüntüden detection
    
    Body:
    {
        "image": "base64_string",
        "confidence": 0.5
    }
    """
    if detector.model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        # Base64'ü decode et
        image_base64 = data.get("image", "")
        confidence = data.get("confidence", 0.5)
        
        # Base64'ü bytes'a çevir
        image_bytes = base64.b64decode(image_base64)
        
        # Detection yap
        result = detector.detect(image_bytes, conf_threshold=confidence)
        
        if not result["success"]:
            raise HTTPException(status_code=500, detail=result.get("error", "Detection failed"))
        
        return result
        
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
