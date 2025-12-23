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
    'The <CameraView> component does not support children',
    'Text strings must be rendered within a <Text> component',
    '[Layout children]: Too many screens defined',
    '[Worklets] Mismatch between JavaScript part and native part',
    'WorkletsError',
    'ONNX Runtime',
    'Cannot read property',
    'install'
]);

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import "../src/global.css";

function RootLayout() {

    return (
        <View className="flex-1 bg-[#F1F8E9]">
            <StatusBar style="dark" backgroundColor="#F1F8E9" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F1F8E9' } }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="camera" />
                <Stack.Screen
                    name="result"
                    options={{
                        presentation: 'modal',
                        animation: 'slide_from_bottom'
                    }}
                />
            </Stack>
        </View>
    );
}

export default RootLayout;
