import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import DodgeQuiz from '../components/DodgeQuiz';
import { extraConfig } from '../extraConfig';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Angry'>;

// "Are you angry with me?": Yes and No sit side by side, but "No" jumps away when touched.
export default function AngryScreen({ navigation }: Props) {
  const cfg = extraConfig.angry;
  return (
    <DodgeQuiz
      title={cfg.title}
      yesLabel={cfg.yes}
      noLabel={cfg.no}
      cartoonText={cfg.cartoonText}
      captions={cfg.teasingCaptions}
      afterYesMs={cfg.afterYesMs}
      onYes={() => navigation.replace('DoYouLove')}
    />
  );
}
