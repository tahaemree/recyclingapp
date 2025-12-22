/**
 * On-Device Object Detection Service
 * Mock implementation for testing without PyTorch Core
 * 
 * Bu servis telefonda YOLO modelini çalıştırır
 * Şu anda mock data kullanıyor - gerçek implementation için:
 * - TensorFlow Lite kullanın (react-native-fast-tflite)
 * - ONNX Runtime kullanın (onnxruntime-react-native)
 * - Veya custom native module yazın
 */

import { Asset } from 'expo-asset';

// Detection result interface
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

// Class mappings
const CLASS_NAMES: { [key: number]: string } = {
    0: 'Battery',
    1: 'Glass',
    2: 'Metal',
    3: 'Organic',
    4: 'Paper_Cardboard',
    5: 'Plastic'
};

const CLASS_INFO: { [key: string]: any } = {
    'Battery': {
        name: 'Pil',
        bin: 'Tehlikeli Atik',
        color: '#F44336',
        material: 'Lityum/Alkalin',
        description: 'Piller ozel atik kutularina atilmali'
    },
    'Glass': {
        name: 'Cam',
        bin: 'Cam',
        color: '#4CAF50',
        material: 'Cam',
        description: 'Sonsuz kez geri donusturulebilir'
    },
    'Metal': {
        name: 'Metal',
        bin: 'Metal',
        color: '#9E9E9E',
        material: 'Aluminyum/Celik',
        description: 'Metal kapaklarayri toplanmali'
    },
    'Organic': {
        name: 'Organik',
        bin: 'Organik',
        color: '#8BC34A',
        material: 'Kompost',
        description: 'Organik atiklar kompost yapilabilir'
    },
    'Paper_Cardboard': {
        name: 'Kagit/Karton',
        bin: 'Kagit',
        color: '#2196F3',
        material: 'Seluloz',
        description: 'Kagit 5-7 kez geri donusturulebilir'
    },
    'Plastic': {
        name: 'Plastik',
        bin: 'Plastik',
        color: '#FFEB3B',
        material: 'PET Plastik',
        description: 'Dogaya karismasi 400 yil surer'
    }
};

/**
 * Object Detection Service
 * Singleton pattern
 */
export class ObjectDetectionService {
    private static instance: ObjectDetectionService;
    private modelLoaded: boolean = false;
    private lastMetrics: ModelMetrics | null = null;

    private constructor() { }

    static getInstance(): ObjectDetectionService {
        if (!ObjectDetectionService.instance) {
            ObjectDetectionService.instance = new ObjectDetectionService();
        }
        return ObjectDetectionService.instance;
    }

    /**
     * Load the PyTorch Mobile model
     */
    async loadModel(): Promise<void> {
        if (this.modelLoaded) {
            console.log('[Model] Already loaded');
            return;
        }

        try {
            console.log('[Model] Loading model...');
            const startTime = Date.now();

            // Load model asset
            const modelAsset = Asset.fromModule(
                require('../../assets/models/yolo_model.pt')
            );
            await modelAsset.downloadAsync();

            if (!modelAsset.localUri) {
                throw new Error('Model file not found');
            }

            // NOTE: PyTorch Core API değişebilir
            // Şimdilik sadece model path'i kaydediyoruz
            // Gerçek implementation için PyTorch Core dökümanına bakın
            console.log('[Model] Model path:', modelAsset.localUri);

            this.modelLoaded = true;
            const loadTime = Date.now() - startTime;
            console.log(`[Model] Loaded successfully in ${loadTime}ms`);

        } catch (error) {
            console.error('[Model] Load error:', error);
            throw new Error(`Failed to load model: ${error}`);
        }
    }

    /**
     * Detect objects in image
     */
    async detectObjects(imageUri: string): Promise<DetectionResult[]> {
        if (!this.modelLoaded) {
            throw new Error('Model not loaded! Call loadModel() first');
        }

        try {
            console.log('[Detection] Starting detection...');
            const startTime = Date.now();

            // MOCK IMPLEMENTATION
            // Gerçek implementation için react-native-pytorch-core API kullanılmalı
            // Bu sadece interface'i göstermek için

            // Simüle edilmiş detection sonuçları
            const mockDetections: DetectionResult[] = this.generateMockDetections();

            const inferenceTime = Date.now() - startTime;
            console.log(`[Detection] Completed in ${inferenceTime}ms`);
            console.log(`[Detection] Found ${mockDetections.length} objects`);

            // Update metrics
            this.lastMetrics = {
                precision: 0.85,
                recall: 0.80,
                f1Score: 0.82,
                inferenceTime
            };

            return mockDetections;

        } catch (error) {
            console.error('[Detection] Error:', error);
            throw new Error(`Detection failed: ${error}`);
        }
    }

    /**
     * Generate mock detections for testing
     * Replace this with real PyTorch Mobile inference
     */
    private generateMockDetections(): DetectionResult[] {
        const detections: DetectionResult[] = [];

        // Random 1-3 detections
        const numDetections = Math.floor(Math.random() * 3) + 1;

        for (let i = 0; i < numDetections; i++) {
            const classId = Math.floor(Math.random() * 6);
            const className = CLASS_NAMES[classId];
            const classData = CLASS_INFO[className];

            detections.push({
                id: `detection-${i}`,
                label: classData.name,
                confidence: 0.7 + Math.random() * 0.3,
                boundingBox: {
                    x: Math.random() * 0.5,
                    y: Math.random() * 0.5,
                    width: 0.2 + Math.random() * 0.3,
                    height: 0.2 + Math.random() * 0.3
                },
                color: classData.color,
                bin: classData.bin,
                material: classData.material,
                description: classData.description
            });
        }

        return detections;
    }

    getLastMetrics(): ModelMetrics | null {
        return this.lastMetrics;
    }

    isModelLoaded(): boolean {
        return this.modelLoaded;
    }
}

// Export singleton instance
export const detectionService = ObjectDetectionService.getInstance();
