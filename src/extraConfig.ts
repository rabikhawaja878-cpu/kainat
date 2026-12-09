// Settings for the newer parts of the app. Change texts, sizes and times here.

export const extraConfig = {
  // Screen "Are you angry with me?" (between "Who is the most beautiful?" and "Do you love me?")
  angry: {
    title: 'Are you angry with me?',
    yes: 'Yes',
    no: 'No',
    cartoonText: 'NO!',
    teasingCaptions: [
      'Only YES is allowed here 😛',
      'The No button ran away 💨',
      'Too slow! 😜',
      'Nice try, but no 😏',
      'You are not really angry, are you? 🥺',
    ],
    afterYesMs: 900, // wait after Yes, then go to "Do you love me?"
  },

  // Gift on the "Who is the most beautiful?" screen (appears with the message)
  gift: {
    widthPercent: 30, // size = min(screenWidth * widthPercent / 100, maxSize)
    maxSize: 120,
    delayMs: 500, // delay after the message appears
  },

  // "Thank you" GIF on top of "Do you love me?" after she presses Yes
  thankYou: {
    text: 'Thank you 💖', // write '' if your GIF already has the text written on it
    widthPercent: 70,
    maxSize: 320,
    durationMs: 3200, // how long it stays before the next screen
  },

  // Screen "This is for you, my haseen girl" (shown right before the video)
  intro: {
    text: 'This is for you, my haseen girl 💖',
    subtitle: 'Turn up the volume 🔊', // write '' to hide it
    button: 'Next',
  },

  // The video (assets/video/video.mp4)
  video: {
    fit: 'contain' as 'contain' | 'cover', // 'contain' = whole video, 'cover' = fills the screen (crops)
    volume: 1, // 0 to 1
  },
};

export default extraConfig;
