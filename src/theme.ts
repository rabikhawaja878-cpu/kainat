import type { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  gradient: ['#FFF9F3', '#FFEFE2', '#FFDCC8', '#FFD0BC'] as string[],
  text: '#8B1E2D',
  textSoft: '#B04A5A',
  rose: '#E5486B',
  roseLight: '#FF8FA3',
  paper: '#FFFDF6',
  white: '#FFFFFF',
  glass: 'rgba(255,255,255,0.55)',
  glassBorder: 'rgba(255,255,255,0.9)',
  success: '#2E9E5B',
  error: '#D62839',
  shadow: '#8B1E2D',
};

export const fonts = {
  title: 'DancingScript_700Bold',
  body: 'Caveat_400Regular',
  bodyBold: 'Caveat_700Bold',
};

export const shadows: { soft: ViewStyle; card: ViewStyle } = {
  soft: {
    shadowColor: '#8B1E2D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 6,
  },
  card: {
    shadowColor: '#8B1E2D',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 10,
  },
};

export const radius = {
  button: 28,
  card: 22,
};

export const titleText: TextStyle = {
  fontFamily: fonts.title,
  color: colors.text,
  textAlign: 'center',
};
