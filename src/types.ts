import type { ImageSourcePropType } from 'react-native';

export type GalleryPhoto = { id: string; source: ImageSourcePropType; caption: string };

export type RootStackParamList = {
  Welcome: undefined;
  Beauty: undefined;
  BeautyMessage: undefined;
  Angry: undefined;
  DoYouLove: undefined;
  RoseIntro: undefined;
  Title: undefined;
  Poem: undefined;
  Passkey: undefined;
  Unlocked: undefined;
  Gallery: undefined;
  Letter: undefined;
  SongSecret: undefined;
  SongReady: undefined;
  SongIntro: undefined;
  Video: undefined;
  Closing: undefined;
};
