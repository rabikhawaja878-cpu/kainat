// Settings for the newer parts of the app. Change texts, sizes and times here.

export const extraConfig = {
  // Separate screen after she taps a photo on "Who is the most beautiful?"
  // (your GIF from assets/gift + the message)
  beautyMessage: {
    text: 'No, you are the most beautiful 🤭',
    openAfterPickMs: 1800, // time between her tap and this screen (the shake and hearts play first)
    continueLabel: 'Continue →',
    continueDelayMs: 1200, // when the Continue button appears
    autoAdvanceMs: 5000, // goes on by itself after this time (0 = only the button continues)
    gifWidthPercent: 60, // GIF size = min(screenWidth * gifWidthPercent / 100, gifMaxSize)
    gifMaxSize: 260,
    gifDelayMs: 200,
  },

  // Screen "Are you angry with me?"
  // "Yes" runs away when touched. Pressing "No" continues.
  angry: {
    title: 'Are you angry with me?',
    yes: 'Yes',
    no: 'No',
    teasingCaptions: [
      'Hmm, are you sure? 🤨',
      'The Yes button is shy 🙈',
      'Catch me if you can! 💨',
      'You cannot catch me 😜',
      'Maybe try the other one? 😌',
    ],
    afterNoMs: 900, // wait after pressing No, then go to "Do you love me?"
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
