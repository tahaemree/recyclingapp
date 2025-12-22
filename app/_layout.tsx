import 'react-native-gesture-handler';
import { LogBox } from 'react-native';

// Suppress console warnings - MUST be before any other imports
const originalWarn = console.warn;
const originalError = console.error;

console.warn = (...args) => {
    const message = args[0]?.toString() || '';
    if (
        message.includes('SafeAreaView has been deprecated') ||
        message.includes('Method readAsStringAsync imported from "expo-file-system" is deprecated')
    ) {
        return;
    }
    originalWarn(...args);
};

console.error = (...args) => {
    const message = args[0]?.toString() || '';
    if (
        message.includes('SafeAreaView has been deprecated') ||
        message.includes('Method readAsStringAsync imported from "expo-file-system" is deprecated')
    ) {
        return;
    }
    originalError(...args);
};

// Ignore specific warnings
LogBox.ignoreLogs([
    'SafeAreaView has been deprecated',
    'Method readAsStringAsync',
    'expo-file-system',
    'Ignoring DevTools app debug target',
    'Route "./result.tsx" is missing the required default export',
    'The <CameraView> component does not support children',
    'Text strings must be rendered within a <Text> component',
    '[Layout children]: Too many screens defined',
    '[Worklets] Mismatch between JavaScript part and native part',
    'WorkletsError'
]);

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Text, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';
import "../src/global.css";
import { detectionService } from '../src/services/objectDetectionMobile';

export default function Layout() {
    const [modelLoading, setModelLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        // Modeli yükle
        const loadModel = async () => {
            try {
                console.log('🚀 Uygulama başlatılıyor, model yükleniyor...');
                await detectionService.loadModel();
                console.log('✅ Model hazır!');
                setModelLoading(false);
            } catch (error) {
                console.error('❌ Model yükleme hatası:', error);
                setLoadError(error instanceof Error ? error.message : 'Model yüklenemedi');
                setModelLoading(false);
            }
        };

        loadModel();
    }, []);

    // Model yüklenirken loading screen göster
    if (modelLoading) {
        return (
            <View className="flex-1 bg-[#F1F8E9] items-center justify-center">
                <ActivityIndicator size="large" color="#4CAF50" />
                <Text className="mt-4 text-lg text-gray-700">Model yükleniyor...</Text>
                <Text className="mt-2 text-sm text-gray-500">İlk açılışta biraz zaman alabilir</Text>
            </View>
        );
    }

    // Hata varsa göster
    if (loadError) {
        return (
            <View className="flex-1 bg-[#F1F8E9] items-center justify-center px-6">
                <Text className="text-xl font-bold text-red-600 mb-4">❌ Hata</Text>
                <Text className="text-center text-gray-700">{loadError}</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-[#F1F8E9]">
            <StatusBar style="dark" backgroundColor="#F1F8E9" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F1F8E9' } }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="camera" />
                <Stack.Screen name="result" options={{ presentation: 'modal' }} />
            </Stack>
        </View>
    );
}
