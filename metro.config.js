const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Make sure every media type supported by the media system is bundled as an asset.
['jpg', 'jpeg', 'png', 'webp', 'mp3', 'wav', 'm4a', 'ogg'].forEach((ext) => {
  if (!config.resolver.assetExts.includes(ext)) {
    config.resolver.assetExts.push(ext);
  }
});

module.exports = config;
