import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import DodgeQuiz from '../components/DodgeQuiz';
import ThankYouOverlay from '../components/ThankYouOverlay';
import { config } from '../config';
import { extraConfig } from '../extraConfig';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'DoYouLove'>;

// "Do you love me?": same Yes/No game as "Are you angry with me?".
// When she presses Yes, the "Thank you" GIF appears on top, then RoseIntro opens.
export default function DoYouLoveMeScreen({ navigation }: Props) {
  const q = config.loveQuestion;
  return (
    <DodgeQuiz
      title={q.title}
      yesLabel={q.yes}
      noLabel={q.no}
      cartoonText={q.cartoonText}
      captions={q.teasingCaptions}
      afterYesMs={extraConfig.thankYou.durationMs}
      onYes={() => navigation.replace('RoseIntro')}
      yesOverlay={<ThankYouOverlay />}
    />
  );
}
