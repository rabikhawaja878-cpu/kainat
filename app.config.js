// Reads app.json and automatically adds your icon if you uploaded one
// to assets/icon/  (see assets/icon/README.md).
const fs = require('fs');
const path = require('path');

const ICON_DIR = path.join(__dirname, 'assets', 'icon');
const ADAPTIVE_BACKGROUND = '#FFDCC8';

function has(fileName) {
  try {
    return fs.statSync(path.join(ICON_DIR, fileName)).isFile();
  } catch (err) {
    return false;
  }
}

module.exports = ({ config }) => {
  const result = { ...config };

  ['icon.jpg', 'icon.jpeg', 'icon.webp'].forEach((wrong) => {
    if (has(wrong)) {
      console.warn('[app.config] WARNING: ' + wrong + ' found, but the icon must be a PNG named icon.png');
    }
  });

  if (has('icon.png')) {
    const foreground = has('foreground.png')
      ? './assets/icon/foreground.png'
      : './assets/icon/icon.png';
    result.icon = './assets/icon/icon.png';
    result.android = {
      ...(config.android || {}),
      adaptiveIcon: {
        foregroundImage: foreground,
        backgroundColor: ADAPTIVE_BACKGROUND,
      },
    };
    console.log('[app.config] custom icon found: assets/icon/icon.png');
  } else {
    console.log('[app.config] no assets/icon/icon.png found -> default Expo icon is used');
  }

  return result;
};
