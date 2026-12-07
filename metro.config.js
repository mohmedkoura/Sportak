const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add ttf and other font extensions to assetExts and ensure sourceExts doesn't include them
config.resolver.assetExts = [...config.resolver.assetExts, 'ttf', 'otf'];

module.exports = config;
