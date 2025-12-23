import { View, Text, Image, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore, Detection } from '../src/store/useStore';
import { useEffect, useState } from 'react';
import { X, RefreshCw, Info, CheckCircle } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

// Gerçek backend servisini kullan - best.pt modeli ile detection
import { objectDetectionService } from '../src/services/objectDetection';

export default function ResultScreen() {
    const router = useRouter();
    const { imageUri, addRecentScan, setLastScan } = useStore();
    const [analyzing, setAnalyzing] = useState(true);
    const [detections, setDetections] = useState<Detection[]>([]);
    const [metrics, setMetrics] = useState({ precision: 0, recall: 0, f1Score: 0, inferenceTime: 0 });
    const [containerLayout, setContainerLayout] = useState({ width: 0, height: 0 });
    const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
    const [displayLayout, setDisplayLayout] = useState({ width: 0, height: 0, offsetX: 0, offsetY: 0 });

    useEffect(() => {
        if (imageUri) {
            // Görüntü boyutlarını al
            Image.getSize(imageUri, (width, height) => {
                setImageDimensions({ width, height });
            });

            // Gerçek model ile detection yap
            const runDetection = async () => {
                try {
                    setAnalyzing(true);
                    console.log('🔍 Backend API ile gerçek model detection başlatılıyor...');

                    // Backend API üzerinden gerçek model ile detection
                    const result = await objectDetectionService.detectObjects(imageUri);

                    console.log('✅ Detection tamamlandı:', result.detections.length, 'nesne bulundu');

                    // Detections'ı state'e kaydet
                    setDetections(result.detections);
                    setMetrics(result.metrics);
                    setAnalyzing(false);

                    // Sonuçları store'a kaydet
                    const scanResult = {
                        uri: imageUri,
                        detections: result.detections,
                        date: new Date().toLocaleDateString('tr-TR'),
                        metrics: result.metrics
                    };

                    setLastScan(scanResult);
                    addRecentScan(scanResult);
                } catch (error) {
                    console.error('❌ Detection error:', error);
                    setAnalyzing(false);
                    // Hata durumunda kullanıcıya bilgi ver
                    alert('Görüntü analizi sırasında bir hata oluştu.\n\nBackend çalışıyor mu kontrol edin:\nhttp://172.23.122.73:8000/health\n\nHata: ' + (error instanceof Error ? error.message : 'Bilinmeyen hata'));
                }
            };

            runDetection();
        }
    }, [imageUri, addRecentScan, setLastScan]);

    if (!imageUri) {
        return (
            <View className="flex-1 justify-center items-center bg-[#F1F8E9]">
                <Text>Görüntü bulunamadı</Text>
                <TouchableOpacity onPress={() => router.back()} className="mt-4">
                    <Text className="text-[#2E7D32]">Geri Dön</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // resizeMode="contain" için gerçek görüntü boyutlarını ve offset'i hesapla
    useEffect(() => {
        if (containerLayout.width > 0 && containerLayout.height > 0 && imageDimensions.width > 0 && imageDimensions.height > 0) {
            const containerAspectRatio = containerLayout.width / containerLayout.height;
            const imageAspectRatio = imageDimensions.width / imageDimensions.height;

            let scaledWidth, scaledHeight, offsetX, offsetY;

            if (imageAspectRatio > containerAspectRatio) {
                // Görüntü yatay olarak sığdırılır (genişlik sınırlayıcı)
                scaledWidth = containerLayout.width;
                scaledHeight = containerLayout.width / imageAspectRatio;
                offsetX = 0;
                offsetY = (containerLayout.height - scaledHeight) / 2;
            } else {
                // Görüntü dikey olarak sığdırılır (yükseklik sınırlayıcı)
                scaledHeight = containerLayout.height;
                scaledWidth = containerLayout.height * imageAspectRatio;
                offsetX = (containerLayout.width - scaledWidth) / 2;
                offsetY = 0;
            }

            console.log('📐 Display Layout:', {
                container: containerLayout,
                image: imageDimensions,
                scaled: { width: scaledWidth, height: scaledHeight },
                offset: { x: offsetX, y: offsetY },
                containerAR: containerAspectRatio.toFixed(2),
                imageAR: imageAspectRatio.toFixed(2)
            });

            setDisplayLayout({ width: scaledWidth, height: scaledHeight, offsetX, offsetY });
        }
    }, [containerLayout, imageDimensions]);

    return (
        <View className="flex-1 bg-[#F1F8E9]">
            <View
                className="w-full h-1/2 bg-black relative"
                onLayout={(event) => {
                    const { width, height } = event.nativeEvent.layout;
                    setContainerLayout({ width, height });
                }}
            >
                <Image
                    source={{ uri: imageUri }}
                    className="w-full h-full"
                    resizeMode="contain"
                />

                {/* Bounding Boxes Overlay */}
                {!analyzing && displayLayout.width > 0 && detections.map((det) => (
                    <View
                        key={det.id}
                        className="absolute border-2 rounded bg-white/10"
                        style={{
                            left: displayLayout.offsetX + (det.boundingBox.x * displayLayout.width),
                            top: displayLayout.offsetY + (det.boundingBox.y * displayLayout.height),
                            width: det.boundingBox.width * displayLayout.width,
                            height: det.boundingBox.height * displayLayout.height,
                            borderColor: det.color,
                        }}
                    >
                        <View
                            className="px-1 py-0.5 self-start rounded-sm"
                            style={{ backgroundColor: det.color }}
                        >
                            <Text className="text-black text-[10px] font-bold">
                                {det.label} {(det.confidence * 100).toFixed(0)}%
                            </Text>
                        </View>
                    </View>
                ))}
            </View>

            <View className="flex-1 bg-white -mt-6 rounded-t-3xl p-6 shadow-lg">
                {analyzing ? (
                    <View className="items-center justify-center flex-1">
                        <ActivityIndicator size="large" color="#2E7D32" />
                        <Text className="mt-4 text-gray-600 font-medium">Nesneler tespit ediliyor...</Text>
                        <Text className="text-xs text-gray-400 mt-2">Yapay zeka analizi yapılıyor</Text>
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Animated.View entering={FadeInDown.delay(200)} className="pb-10">
                            <View className="flex-row justify-between items-center mb-4">
                                <Text className="text-xl font-bold text-gray-800">Tespit Edilenler ({detections.length})</Text>
                                <View className="bg-green-100 px-3 py-1 rounded-full">
                                    <Text className="text-green-800 text-xs font-bold">F1: {metrics.f1Score.toFixed(2)}</Text>
                                </View>
                            </View>

                            {detections.map((det) => (
                                <View key={det.id} className="bg-gray-50 p-4 rounded-xl mb-4 border border-gray-100">
                                    <View className="flex-row justify-between items-start">
                                        <View>
                                            <Text className="text-lg font-bold text-gray-800">{det.label}</Text>
                                            <Text className="text-sm text-gray-500">{det.material}</Text>
                                        </View>
                                        <View className="items-end">
                                            <View className="flex-row items-center bg-white px-2 py-1 rounded border border-gray-200 mb-1">
                                                <CheckCircle size={12} color="#2E7D32" />
                                                <Text className="text-xs ml-1 font-bold text-gray-700">
                                                    %{(det.confidence * 100).toFixed(1)}
                                                </Text>
                                            </View>
                                            <View style={{ backgroundColor: det.color }} className="px-2 py-1 rounded">
                                                <Text className="text-xs font-bold text-black">{det.bin}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View className="mt-3 bg-blue-50 p-3 rounded-lg flex-row">
                                        <Info size={16} color="#2196F3" className="mt-0.5" />
                                        <Text className="ml-2 text-xs text-gray-600 flex-1 leading-4">
                                            {det.description}
                                        </Text>
                                    </View>
                                </View>
                            ))}

                            <View className="mt-2 p-4 bg-gray-50 rounded-xl border border-gray-200">
                                <Text className="font-bold text-gray-700 mb-2">Model Performansı</Text>
                                <View className="flex-row justify-between mb-3">
                                    <View className="items-center">
                                        <Text className="text-xs text-gray-500">Doğruluk (Precision)</Text>
                                        <Text className="font-bold text-[#2E7D32]">{metrics.precision.toFixed(2)}</Text>
                                    </View>
                                    <View className="items-center">
                                        <Text className="text-xs text-gray-500">Duyarlılık (Recall)</Text>
                                        <Text className="font-bold text-[#2E7D32]">{metrics.recall.toFixed(2)}</Text>
                                    </View>
                                    <View className="items-center">
                                        <Text className="text-xs text-gray-500">F1 Skoru</Text>
                                        <Text className="font-bold text-[#2E7D32]">{metrics.f1Score.toFixed(2)}</Text>
                                    </View>
                                </View>
                                <View className="items-center pt-2 border-t border-gray-200">
                                    <Text className="text-xs text-gray-500">İşlem Süresi</Text>
                                    <Text className="font-bold text-[#2E7D32]">{metrics.inferenceTime}ms</Text>
                                </View>
                            </View>

                            <View className="flex-row gap-4 w-full mt-6">
                                <TouchableOpacity
                                    className="flex-1 bg-gray-100 p-4 rounded-xl items-center flex-row justify-center"
                                    onPress={() => router.push('/')}
                                >
                                    <X color="#666" size={20} />
                                    <Text className="ml-2 font-bold text-gray-600">Kapat</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    className="flex-1 bg-[#2E7D32] p-4 rounded-xl items-center flex-row justify-center"
                                    onPress={() => router.push('/camera')}
                                >
                                    <RefreshCw color="white" size={20} />
                                    <Text className="ml-2 font-bold text-white">Yeni Tara</Text>
                                </TouchableOpacity>
                            </View>
                        </Animated.View>
                    </ScrollView>
                )}
            </View>
        </View>
    );
}
