import { readAsStringAsync } from 'expo-file-system/legacy';

// Model sınıfları - Backend'den gelen class isimleriyle eşleşiyor
// Backend class names: Battery, Glass, Metal, Organic, Paper_Cardboard, Plastic
// Renkler Roboflow dataset annotation colors ile eşleşiyor
export const MODEL_CLASSES = {
    Battery: { name: 'Pil', bin: 'Tehlikeli Atık', color: '#FF8800', material: 'Lityum/Alkalin', description: 'Piller özel atık kutularına atılmalı. Çevreye zararlıdır.' },
    Glass: { name: 'Cam', bin: 'Cam', color: '#00FFFF', material: 'Cam', description: 'Sonsuz kez geri dönüştürülebilir. Enerji tasarrufu sağlar.' },
    Metal: { name: 'Metal', bin: 'Metal', color: '#FF0088', material: 'Alüminyum/Çelik', description: 'Metal kapaklar ayrı toplanmalı. Geri dönüşümde enerji tasarrufu sağlar.' },
    Organic: { name: 'Organik', bin: 'Organik', color: '#8800FF', material: 'Kompost', description: 'Organik atıklar kompost yapılabilir. Toprak için yararlıdır.' },
    Paper_Cardboard: { name: 'Kağıt/Karton', bin: 'Kağıt', color: '#0088FF', material: 'Selüloz', description: 'Kağıt 5-7 kez geri dönüştürülebilir. Ağaç kesimini azaltır.' },
    Plastic: { name: 'Plastik', bin: 'Plastik', color: '#88FF00', material: 'PET Plastik', description: 'Doğaya karışması 400 yıl sürer. Geri dönüştürülerek tekstil ürünü olabilir.' },
} as const;

export interface DetectionResult {
    id: string;
    label: string;
    confidence: number;
    boundingBox: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    color: string;
    bin: string;
    material: string;
    description: string;
}

export interface ModelMetrics {
    precision: number;
    recall: number;
    f1Score: number;
    inferenceTime: number;
}

/**
 * Object detection servisi
 * Modelinizi buraya entegre edin
 */
export class ObjectDetectionService {
    private static instance: ObjectDetectionService;
    private modelLoaded: boolean = false;
    private lastMetrics: ModelMetrics | null = null;
    // Backend API URL - Gerçek backend'e bağlanıyor
    private modelUrl: string = 'http://172.23.122.73:8000/detect/base64';

    private constructor() { }

    static getInstance(): ObjectDetectionService {
        if (!ObjectDetectionService.instance) {
            ObjectDetectionService.instance = new ObjectDetectionService();
        }
        return ObjectDetectionService.instance;
    }

    /**
     * Modeli yükle (ilk kullanımda)
     */
    async loadModel(): Promise<void> {
        if (this.modelLoaded) return;

        try {
            // TODO: Modelinizi buraya yükleyin
            // Örnek: ONNX Runtime, TensorFlow Lite, veya API çağrısı
            console.log('Model yükleniyor...');

            // Simülasyon - gerçek model yükleme kodunuz buraya gelecek
            await new Promise(resolve => setTimeout(resolve, 1000));

            this.modelLoaded = true;
            console.log('Model yüklendi');
        } catch (error) {
            console.error('Model yükleme hatası:', error);
            throw error;
        }
    }

    /**
     * Görüntü üzerinde object detection yap
     * @param imageUri - Analiz edilecek görüntünün URI'si
     * @returns Detection sonuçları ve metrikler
     */
    async detectObjects(imageUri: string): Promise<{
        detections: DetectionResult[];
        metrics: ModelMetrics;
    }> {
        const startTime = Date.now();

        try {
            console.log('🔍 Backend API ile detection yapılıyor...');

            // GERÇEK API çağrısı - Backend'de gerçek model çalışıyor
            const detections = await this.detectViaAPI(imageUri);

            const inferenceTime = Date.now() - startTime;

            // Backend'den gelen gerçek metrikleri kullan
            const metrics: ModelMetrics = this.lastMetrics || {
                precision: 0,
                recall: 0,
                f1Score: 0,
                inferenceTime
            };

            return { detections, metrics };
        } catch (error) {
            console.error('❌ Detection hatası:', error);
            // Hata durumunda exception throw et, mock data kullanma
            throw error;
        }
    }

    /**
     * REST API üzerinden detection (Backend'de model varsa)
     */
    private async detectViaAPI(imageUri: string): Promise<DetectionResult[]> {
        try {
            // Görüntüyü base64'e çevir
            const base64 = await readAsStringAsync(imageUri, {
                encoding: 'base64',
            });

            // API'ye gönder
            const response = await fetch(this.modelUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: base64,
                    // Model parametreleri - backend ile senkronize
                    confidence: 0.6,  // Sadece %60 ve üzeri güvenilir sonuçlar
                }),
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            // API response'u DetectionResult formatına çevir
            const detections = this.parseAPIResponse(data);

            // Backend'den gelen gerçek metrikleri kaydet
            if (data.metrics) {
                this.lastMetrics = {
                    precision: data.metrics.precision || 0,
                    recall: data.metrics.recall || 0,
                    f1Score: data.metrics.f1Score || 0,
                    inferenceTime: data.metrics.inferenceTime || 0
                };
                console.log('📊 Backend gerçek metrikleri:', this.lastMetrics);
            }

            return detections;
        } catch (error) {
            console.error('API detection hatası:', error);
            throw error;
        }
    }

    /**
     * API response'unu parse et
     */
    private parseAPIResponse(apiData: any): DetectionResult[] {
        // Backend API response format:
        // {
        //   success: true,
        //   detections: [
        //     { class: 'Battery', confidence: 0.95, bbox: [x, y, w, h] }
        //   ],
        //   metrics: { precision, recall, f1Score, inferenceTime }
        // }

        if (!apiData.detections || !Array.isArray(apiData.detections)) {
            console.warn('⚠️ No detections array in API response');
            return [];
        }

        console.log(`📦 Parsing ${apiData.detections.length} detections from API`);

        return apiData.detections.map((det: any, index: number) => {
            // Class name'i normalize et (Battery, Glass, Metal, etc.)
            const classKey = det.class as keyof typeof MODEL_CLASSES;
            const classInfo = MODEL_CLASSES[classKey];
            
            if (!classInfo) {
                console.warn(`⚠️ Unknown class: ${det.class}, using Plastic as fallback`);
            }
            
            const finalClassInfo = classInfo || MODEL_CLASSES.Plastic;

            const result = {
                id: `${index}-${Date.now()}`,
                label: finalClassInfo.name,
                confidence: det.confidence,
                boundingBox: {
                    x: det.bbox[0],
                    y: det.bbox[1],
                    width: det.bbox[2],
                    height: det.bbox[3],
                },
                color: finalClassInfo.color,
                bin: finalClassInfo.bin,
                material: finalClassInfo.material,
                description: finalClassInfo.description,
            };
            
            console.log(`  ✓ ${result.label}: ${(result.confidence * 100).toFixed(1)}%`);
            return result;
        });
    }

    /**
     * Mock detection (test için)
     */
    private async mockDetection(imageUri: string): Promise<DetectionResult[]> {
        // Simülasyon gecikmesi
        await new Promise(resolve => setTimeout(resolve, 1500));

        const numDetections = Math.floor(Math.random() * 2) + 1;
        const detections: DetectionResult[] = [];
        const classKeys = Object.keys(MODEL_CLASSES) as (keyof typeof MODEL_CLASSES)[];

        for (let i = 0; i < numDetections; i++) {
            const randomClass = classKeys[Math.floor(Math.random() * classKeys.length)];
            const classInfo = MODEL_CLASSES[randomClass];

            const width = 0.3 + Math.random() * 0.2;
            const height = 0.3 + Math.random() * 0.3;
            const x = Math.random() * (1 - width);
            const y = Math.random() * (1 - height);

            detections.push({
                id: `mock-${i}-${Date.now()}-${Math.random()}`,
                label: classInfo.name,
                confidence: 0.75 + Math.random() * 0.24,
                boundingBox: { x, y, width, height },
                color: classInfo.color,
                bin: classInfo.bin,
                material: classInfo.material,
                description: classInfo.description,
            });
        }

        return detections;
    }
}

// Singleton instance export
export const objectDetectionService = ObjectDetectionService.getInstance();
