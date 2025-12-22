import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Upload, History } from 'lucide-react-native';
import { useStore } from '../src/store/useStore';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
    const router = useRouter();
    const { setImageUri, recentScans } = useStore();

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
            router.push('/result');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#F1F8E9] p-6">
            <View className="mb-8 mt-4">
                <Text className="text-3xl font-bold text-[#2E7D32]">VisiON</Text>
                <Text className="text-gray-600 mt-2">Geri dönüşüm asistanı</Text>
            </View>

            <View className="flex-row justify-between mb-8 gap-4">
                <TouchableOpacity
                    className="flex-1 bg-white p-6 rounded-xl items-center shadow-sm border border-gray-100"
                    onPress={() => router.push('/camera')}
                >
                    <View className="bg-[#E8F5E9] p-4 rounded-full mb-3">
                        <Camera size={32} color="#2E7D32" />
                    </View>
                    <Text className="font-semibold text-gray-800">Fotoğraf Çek</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    className="flex-1 bg-white p-6 rounded-xl items-center shadow-sm border border-gray-100"
                    onPress={pickImage}
                >
                    <View className="bg-[#E8F5E9] p-4 rounded-full mb-3">
                        <Upload size={32} color="#2E7D32" />
                    </View>
                    <Text className="font-semibold text-gray-800">Yükle</Text>
                </TouchableOpacity>
            </View>

            <View className="flex-1">
                <View className="flex-row items-center mb-4">
                    <History size={20} color="#2E7D32" />
                    <Text className="text-xl font-bold text-gray-800 ml-2">Son Taramalar</Text>
                </View>

                <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                    {recentScans.length === 0 ? (
                        <View className="items-center justify-center py-10 opacity-50">
                            <Text className="text-gray-500">Henüz tarama yapılmadı</Text>
                        </View>
                    ) : (
                        recentScans.map((scan, index) => (
                            <View key={index} className="bg-white p-4 rounded-xl mb-3 flex-row items-center shadow-sm">
                                <Image source={{ uri: scan.uri }} className="w-16 h-16 rounded-lg bg-gray-200" />
                                <View className="ml-4 flex-1">
                                    <Text className="font-bold text-lg text-gray-800">
                                        {scan.detections.length > 0
                                            ? `${scan.detections[0].label} ${scan.detections.length > 1 ? `+${scan.detections.length - 1}` : ''}`
                                            : 'Tanımlanamadı'}
                                    </Text>
                                    <Text className="text-gray-500 text-sm">{scan.date}</Text>
                                </View>
                                <View className={`w-4 h-4 rounded-full`} style={{ backgroundColor: scan.detections[0]?.color || '#ccc' }} />
                            </View>
                        ))
                    )}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}
