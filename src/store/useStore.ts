import { create } from 'zustand';

export interface Detection {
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

interface ScanResult {
    uri: string;
    detections: Detection[];
    date: string;
    metrics: {
        precision: number;
        recall: number;
        f1Score: number;
        inferenceTime: number;
    };
}

interface RecyclingState {
    imageUri: string | null;
    lastScan: ScanResult | null;
    setImageUri: (uri: string | null) => void;
    setLastScan: (scan: ScanResult | null) => void;
    recentScans: ScanResult[];
    addRecentScan: (scan: ScanResult) => void;
}

export const useStore = create<RecyclingState>((set) => ({
    imageUri: null,
    lastScan: null,
    setImageUri: (uri) => set({ imageUri: uri }),
    setLastScan: (scan) => set({ lastScan: scan }),
    recentScans: [],
    addRecentScan: (scan) => set((state) => ({ recentScans: [scan, ...state.recentScans] })),
}));
