const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// PyTorch model dosyalarını assets olarak ekle
config.resolver.assetExts.push(
    'pt',      // PyTorch model files
    'ptl',     // PyTorch Lite model files
    'bin',     // Binary files
);

module.exports = withNativeWind(config, { input: "./src/global.css" });

