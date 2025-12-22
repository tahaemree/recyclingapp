import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../src/store/useStore';
import { X, Zap, ZapOff, RotateCcw } from 'lucide-react-native';

export default function CameraScreen() {
    const [facing, setFacing] = useState<'back' | 'front'>('back');
    const [permission, requestPermission] = useCameraPermissions();
    const [flash, setFlash] = useState<boolean>(false);
    const cameraRef = useRef<CameraView>(null);
    const router = useRouter();
    const { setImageUri } = useStore();

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        return (
            <View className="flex-1 justify-center items-center bg-[#F1F8E9] p-6">
                <Text className="text-center text-lg mb-4 text-gray-800">Kamerayı kullanmak için izniniz gerekiyor</Text>
                <TouchableOpacity
                    onPress={requestPermission}
                    className="bg-[#2E7D32] px-6 py-3 rounded-xl"
                >
                    <Text className="text-white font-bold">İzin Ver</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const toggleCameraFacing = () => {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    };

    const toggleFlash = () => {
        setFlash(current => !current);
    };

    const takePicture = async () => {
        if (cameraRef.current) {
            try {
                const photo = await cameraRef.current.takePictureAsync({
                    quality: 1,
                });
                if (photo) {
                    setImageUri(photo.uri);
                    router.push('/result');
                }
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing={facing}
                enableTorch={flash}
                ref={cameraRef}
            />
            <View style={styles.overlay}>
                <View style={styles.topBar}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.iconButton}
                    >
                        <X color="white" size={24} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={toggleFlash}
                        style={styles.iconButton}
                    >
                        {flash ? <Zap color="#FFEB3B" size={24} /> : <ZapOff color="white" size={24} />}
                    </TouchableOpacity>
                </View>

                <View style={styles.bottomBar}>
                    <View style={styles.spacer} />

                    <TouchableOpacity
                        onPress={takePicture}
                        style={styles.captureButton}
                    >
                        <View style={styles.captureButtonInner} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={toggleCameraFacing}
                        style={styles.flipButton}
                    >
                        <RotateCcw color="white" size={24} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    camera: {
        flex: 1,
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        flex: 1,
        justifyContent: 'space-between',
        padding: 24,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 48,
    },
    bottomBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },
    iconButton: {
        width: 40,
        height: 40,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    spacer: {
        width: 48,
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 4,
        borderColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
    },
    captureButtonInner: {
        width: 64,
        height: 64,
        backgroundColor: 'white',
        borderRadius: 32,
    },
    flipButton: {
        width: 48,
        height: 48,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
