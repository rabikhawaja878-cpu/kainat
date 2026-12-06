export type GradientVariant = 'magenta' | 'red';
export const songIntroConfig = {
  secret: { character: '1', title: 'I have a little secret for you...', subtitle: 'And trust me... only YOU deserve this ✨', button: 'Open it 🎁' },
  ready: { character: '2', title: 'Are you really ready to know...?', button: 'Show Me 💞' },
  characterWidthPercent: 40, characterMaxWidth: 180,
  fontSizes: { title: 32, subtitle: 19, button: 22 },
  colors: { title: '#FFFFFF', subtitle: '#F1E4FF', gradients: { magenta: ['#FF0099', '#9B00FF'] as [string, string], red: ['#FF1F3D', '#FF0090'] as [string, string] } },
  timing: { characterMs: 1000, characterDelayMs: 500, textMs: 800, textDelayMs: 900, buttonMs: 600, buttonDelayMs: 1500 },
};
export default songIntroConfig;
