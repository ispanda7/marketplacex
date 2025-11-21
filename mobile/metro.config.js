// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config')
const path = require('path')

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname)

// Ensure react-native-worklets is resolved correctly
config.resolver = {
  ...config.resolver,
  extraNodeModules: {
    'react-native-worklets': path.resolve(__dirname, 'node_modules/react-native-worklets'),
  },
}

// Add path aliases support (already configured in babel.config.js)
// Metro will use babel's module resolver

// Add custom asset extensions if needed
config.resolver.assetExts.push(
  // Add any additional asset extensions here
  'svg', // If using react-native-svg-transformer
  'webp',
)

// Add source extensions
config.resolver.sourceExts.push(
  // Add any additional source extensions here
  'tsx',
  'ts',
  'jsx',
  'js',
)

// Transformer configuration
config.transformer = {
  ...config.transformer,
  // Enable inline requires for better performance
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
  // If using SVG transformer
  // babelTransformerPath: require.resolve('react-native-svg-transformer'),
}

// Serializer configuration
config.serializer = {
  ...config.serializer,
  // Custom serializer options if needed
}

module.exports = config

