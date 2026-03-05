const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const { resolver } = config;

config.resolver = {
    ...resolver,
    // Allow Metro to resolve .cjs and .mjs files (needed for CometChat and other packages)
    sourceExts: [...(resolver.sourceExts || []), 'cjs', 'mjs'],
    // Ensure all required asset types are included
    assetExts: [...(resolver.assetExts || []), 'ttf', 'otf', 'png', 'jpg', 'jpeg'],
};

module.exports = config;
