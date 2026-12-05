import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';

type Props = {
  text: string;
  speed?: number; // ms per character
  finishNow?: boolean; // set to true to show the whole text instantly
  onProgress?: (count: number) => void;
  onDone?: () => void;
  style?: StyleProp<TextStyle>;
};

export default function Typewriter({ text, speed = 34, finishNow = false, onProgress, onDone, style }: Props) {
  const chars = useMemo(() => Array.from(text), [text]);
  const [count, setCount] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (finishNow) setCount(chars.length);
  }, [finishNow, chars.length]);

  useEffect(() => {
    if (count >= chars.length) return;
    const prev = count > 0 ? chars[count - 1] : '';
    let delay = count === 0 ? 400 : speed;
    if (prev === ',' || prev === ';') delay = 280;
    else if (prev === '.' || prev === '!' || prev === '?' || prev === '…') delay = 440;
    else if (prev === '\n') delay = 200;
    const id = setTimeout(() => setCount((c) => Math.min(c + 1, chars.length)), delay);
    return () => clearTimeout(id);
  }, [count, chars, speed]);

  useEffect(() => {
    onProgress?.(count);
    if (chars.length > 0 && count >= chars.length && !doneRef.current) {
      doneRef.current = true;
      onDone?.();
    }
  }, [count, chars.length]);

  return <Text style={style}>{chars.slice(0, count).join('')}</Text>;
}
