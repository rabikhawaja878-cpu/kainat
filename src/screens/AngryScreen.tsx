import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import DodgeQuiz from '../components/DodgeQuiz';
import { extraConfig } from '../extraConfig';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Angry'>;

// "Are you angry with me?": Yes and No start side by side in one line.
// "Yes" runs away when touched. Pressing "No" continues to "Do you love me?".
export default function AngryScreen({ navigation }: Props) {
  const cfg = extraConfig.angry;
  return (
    <DodgeQuiz
      title={cfg.title}
      yesLabel={cfg.yes}
      noLabel={cfg.no}
      dodger="yes"
      captions={cfg.teasingCaptions}
      afterMs={cfg.afterNoMs}
      onContinue={() => navigation.replace('DoYouLove')}
    />
  );
}
