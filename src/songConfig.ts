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
  lines,
  fadeInMs: 700,
  holdMs: 2400,
  fadeOutMs: 700,
  introDelayMs: 800,
  afterLastLineMs: 1500,
  songVolume: 0.9,
  songFadeMs: 1000,
  continueOnClosing: true,
  showMuteButton: true,
  particlesCount: 36,
  background: {
    overlayOpacity: 0.55,
    glowOpacityWithImage: 0.35,
    kenBurns: true,
    slideMs: 6000,
    crossfadeMs: 1200,
  },
};

export default songConfig;
