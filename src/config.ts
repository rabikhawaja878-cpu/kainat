// ALL editable content lives here. Real photos come from assets/gallery (see src/generated/media.ts).
export const config = {
  girlfriendName: 'Kainat',
  passkey: '25062002', // 25/06/2002 (8 digits)

  welcome: {
    title: 'This is for you, Kainat',
    subtitle: 'I made a little something, just for you 💌',
    button: 'Next',
  },

  beauty: {
    title: 'Who is the most beautiful?',
    hint: 'Tap one 👇',
    message: 'No, you are the most beautiful 💖',
    continueLabel: 'Continue →',
    autoAdvanceMs: 3500, // 0 = only the button continues
  },

  loveQuestion: {
    title: 'Do you love me?',
    yes: 'Yes',
    no: 'No',
    cartoonText: 'NO!',
    teasingCaptions: [
      'Nice try 😏',
      'The button is shy, just like you 🙈',
      'Catch me if you can! 💨',
      'Wrong answer… try the other one 😌',
      'Okay, now you are just being stubborn 😄',
    ],
  },

  roseIntro: {
    holdMs: 1200,
  },

  title: {
    line: 'From me to you.',
    subtitle: 'This is how much I love you.',
    hint: 'Tap or swipe up to continue',
  },

  poem: {
    lines: [
      'Your smile is my sunrise, your peace is my night,',
      'With your love I am home, everything feels right.',
    ],
    highlightedWords: [
      { word: 'smile', color: '#FFD166' },
      { word: 'peace', color: '#A8E6CF' },
      { word: 'love', color: '#FF8FA3' },
      { word: 'home', color: '#BDB2FF' },
    ],
    continueLabel: 'Continue →',
  },

  passkeyScreen: {
    title: 'Enter Passkey',
    guessPrompt: 'First, guess the passkey — it is your unique number',
    hint: '8 digits',
  },

  unlocked: {
    text: '✓ Unlocked',
    durationMs: 1500,
  },

  gallery: {
    title: 'Our Memories',
    placeholderCaptions: ['Us', 'Forever', 'Always', 'Smiles', 'Moments', 'Dreams', 'Laughter', 'You & Me'],
    letterButton: '💌 Read our letter',
    showCaptions: true,
    maxPhotos: 40,
    shuffle: false,
    columns: 2,
    usePlaceholdersWhenEmpty: true,
  },

  letter: {
    title: 'For You',
    backButton: '← Back',
    tapHint: 'Tap the letter to finish instantly',
    text:
      'Dear Kainat,\n\n' +
      'I do not know how to say everything I feel in a few lines, so I made you this little letter instead. Every word in it comes straight from my heart.\n\n' +
      'From the day you came into my life, everything became softer, brighter and happier. Your smile is the first thing I want to see every morning, and your voice is the last thing I want to hear every night. You turn ordinary days into beautiful memories, and even the hardest days feel easy when you are beside me.\n\n' +
      'Thank you for your patience, for your kindness, and for loving me exactly as I am. Thank you for every laugh, every hug, and every silly little moment we share. With you, I have found a home that is not a place, it is a person.\n\n' +
      'I promise to hold your hand through every season of life, to make you smile when you are sad, and to love you a little more with every sunrise. No matter how long the road is, I want to walk it with you.\n\n' +
      'You are my today, my tomorrow, and my always.\n\n' +
      'I love you, Kainat. Today, tomorrow, and forever.',
    signature: 'Forever yours ❤',
  },

  closing: {
    line1: 'I will always love you',
    line2: 'From, your forever',
    replayButton: '↺ Replay',
  },

  // Voice (expo-speech) is used ONLY on the passkey screen.
  voice: {
    passkeyWrong1: 'Wrong! Hint: it is your date of birth. Try it!',
    passkeyWrong2: 'Come on, it is your date of birth! Day first, then month, then year.',
  },
};

export default config;
