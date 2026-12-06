// All settings for the "song lyrics" step live here.
// Every time is in milliseconds, counted from the moment the song starts.

export type SongLine = { text: string; startMs?: number; endMs?: number };

// Sample lines (original Roman Urdu). Replace them with your own text.
// startMs = when the line starts to appear (match it to your song).
// endMs   = optional. If missing, the line stays until
//           startMs + fadeInMs + holdMs + fadeOutMs,
//           but never longer than the next line's startMs.
// Tip: keep at least 3-4 seconds between two lines.
const lines: SongLine[] = [
  { text: 'Tum ho to har raat roshan hai', startMs: 1000 },
  { text: 'Teri muskurahat meri subah hai', startMs: 5000 },
  { text: 'Har dhadkan mein tera naam hai', startMs: 9000 },
  { text: 'Tere saath ghar jaisa lagta hai', startMs: 13000 },
  { text: 'Main hamesha tera hoon', startMs: 17000 },
];

export const songConfig = {
  // screen shown after the letter, BEFORE the song starts
  // (the song and the lyrics start when she presses the button)
  intro: {
    text: 'This is for you, my haseen girl 💖',
    subtitle: 'Turn up the volume 🎶', // write '' to hide it
    button: 'Next',
  },

  lines,

  // glow text timing
  fadeInMs: 700,
  holdMs: 2400,
  fadeOutMs: 700,

  // used only for lines that have no startMs:
  // line i starts at introDelayMs + i * (fadeInMs + holdMs + fadeOutMs)
  introDelayMs: 800,

  // wait after the last line has faded out, then go to the Closing screen
  afterLastLineMs: 1500,

  // song volume (0 to 1) and fade time
  songVolume: 0.9,
  songFadeMs: 1000,

  // true = the song keeps playing on the Closing screen until it ends
  continueOnClosing: true,

  // little speaker button (top right)
  showMuteButton: true,

  // number of floating glow particles
  particlesCount: 36,

  // background (images are shown ONLY during this step)
  background: {
    overlayOpacity: 0.55, // dark layer above the photos so the text stays readable
    glowOpacityWithImage: 0.35, // purple/pink glow strength when a photo is shown
    kenBurns: true, // slow zoom on the photo
    slideMs: 6000, // time per photo (only when there are several)
    crossfadeMs: 1200, // fade time between photos
  },
};

export default songConfig;
