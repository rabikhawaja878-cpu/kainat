import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import DodgeQuiz from '../components/DodgeQuiz';
import ThankYouOverlay from '../components/ThankYouOverlay';
import { config } from '../config';
import { extraConfig } from '../extraConfig';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'DoYouLove'>;

// "Do you love me?": Yes and No start side by side in one line.
// "No" runs away when touched. Pressing "Yes" shows the "Thank you" GIF, then RoseIntro opens.
export default function DoYouLoveMeScreen({ navigation }: Props) {
  const q = config.loveQuestion;
  return (
    <DodgeQuiz
      title={q.title}
      yesLabel={q.yes}
      noLabel={q.no}
      dodger="no"
      captions={q.teasingCaptions}
      afterMs={extraConfig.thankYou.durationMs}
      onContinue={() => navigation.replace('RoseIntro')}
      overlay={<ThankYouOverlay />}
    />
  );
}
