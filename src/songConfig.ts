// All settings for the "song lyrics" step live here.
// Every time is in milliseconds, counted from the moment the song starts.

export type SongLine = { text: string; startMs?: number; endMs?: number };

// ---------------------------------------------------------------
// YOUR LYRICS
// ---------------------------------------------------------------
// text       = the line that is shown
// seconds    = how long this line is sung (its length)
// gapBeforeSec (optional) = silence / music-only time BEFORE this line.
//              Leave it out when the lines follow each other directly.
const lyrics: { text: string; seconds: number; gapBeforeSec?: number }[] = [
  { text: 'TU haseen Tara nam haseen ha', seconds: 2.8 },
  { text: 'Tare ishq da jam haseen ha', seconds: 2.5 },
  { text: 'eah ba matlabi zindagi', seconds: 2.7 },
  { text: 'jadu de tary nam haseen ha', seconds: 3.6 },
];

// When does the FIRST line start in the song? (milliseconds)
// Example: the first word is sung at 0:12 -> 12000
const FIRST_LINE_START_MS = 1000;

// Builds startMs / endMs for every line from the lengths above.
function buildLines() {
  let cursor = FIRST_LINE_START_MS;
  return lyrics.map((l) => {
    cursor += Math.round((l.gapBeforeSec ?? 0) * 1000);
    const startMs = cursor;
    const endMs = startMs + Math.round(l.seconds * 1000);
    cursor = endMs;
    const line: SongLine = { text: l.text, startMs, endMs };
    return line;
  });
}

const lines: SongLine[] = buildLines();

export const songConfig = {
  // screen shown after the letter, BEFORE the song starts
  // (the song and the lyrics start when she presses the button)
  intro: {
    text: 'This is for you, my haseen girl 💖',
    subtitle: 'Turn up the volume 🎶', // write '' to hide it
    button: 'Next',
  },

  lines,

  // glow text animation: blur -> sharp (fadeIn), soft pulse, dissolve (fadeOut)
  // Short lines (2.5 s) keep a hold time of about 1.3 s with these values.
  fadeInMs: 600,
  holdMs: 1600, // used only for a line that has no endMs
  fadeOutMs: 600,

  // used only for lines that have no startMs:
  // line i starts at introDelayMs + i * (fadeInMs + holdMs + fadeOutMs)
  introDelayMs: 800,

  // wait after the last line has faded out, then go to the Closing screen
  afterLastLineMs: 3000,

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