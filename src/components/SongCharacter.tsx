import React, { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { songIntroCharacters } from '../generated/media';
import { songIntroConfig } from '../songIntroConfig';
type Variant = 'bear' | 'cat'; type Props = { characterKey: string; variant: Variant };
function Bear({ size }: { size: number }) { return <Svg width={size} height={size} viewBox="0 0 200 200">
<Ellipse cx={100} cy={170} rx={48} ry={34} fill="#FF4FA3"/><Ellipse cx={58} cy={166} rx={11} ry={20} fill="#E63E90"/><Path d="M138 168 Q160 158 158 130" stroke="#FF4FA3" strokeWidth={16} strokeLinecap="round" fill="none"/>
<Circle cx={100} cy={102} r={52} fill="#E3AD86"/><Path d="M48 98 C46 30 154 30 152 98 C138 78 62 78 48 98 Z" fill="#FF4FA3"/><Circle cx={58} cy={56} r={15} fill="#FF4FA3"/><Circle cx={142} cy={56} r={15} fill="#FF4FA3"/><Circle cx={58} cy={56} r={7} fill="#FFC1DD"/><Circle cx={142} cy={56} r={7} fill="#FFC1DD"/>
<Circle cx={68} cy={120} r={9} fill="#FF8FA3" opacity={0.6}/><Circle cx={132} cy={120} r={9} fill="#FF8FA3" opacity={0.6}/><Ellipse cx={100} cy={124} rx={16} ry={11} fill="#F6DFC8"/><Ellipse cx={100} cy={118} rx={5.5} ry={4} fill="#4A2C2A"/><Circle cx={80} cy={106} r={5} fill="#2B1B1B"/><Circle cx={120} cy={106} r={5} fill="#2B1B1B"/><Circle cx={81.6} cy={104.4} r={1.6} fill="#FFFFFF"/><Circle cx={121.6} cy={104.4} r={1.6} fill="#FFFFFF"/><Path d="M92 128 Q100 135 108 128" stroke="#4A2C2A" strokeWidth={2.5} strokeLinecap="round" fill="none"/><Circle cx={158} cy={120} r={12} fill="#E3AD86"/></Svg>; }
function Cat({ size }: { size: number }) { return <Svg width={size} height={size} viewBox="0 0 200 200">
<Ellipse cx={100} cy={172} rx={44} ry={30} fill="#F1E8FA"/><Path d="M54 74 L56 24 L96 52 Z" fill="#FFFFFF" stroke="#E6D9F5" strokeWidth={3} strokeLinejoin="round"/><Path d="M146 74 L144 24 L104 52 Z" fill="#FFFFFF" stroke="#E6D9F5" strokeWidth={3} strokeLinejoin="round"/><Path d="M64 62 L65 38 L84 52 Z" fill="#FFB3C6"/><Path d="M136 62 L135 38 L116 52 Z" fill="#FFB3C6"/><Circle cx={100} cy={100} r={52} fill="#FFFFFF" stroke="#E6D9F5" strokeWidth={3}/>
<Circle cx={64} cy={116} r={9} fill="#FFB3C6" opacity={0.7}/><Circle cx={136} cy={116} r={9} fill="#FFB3C6" opacity={0.7}/><Circle cx={78} cy={100} r={5} fill="#2B1B1B"/><Circle cx={122} cy={100} r={5} fill="#2B1B1B"/><Circle cx={79.6} cy={98.4} r={1.6} fill="#FFFFFF"/><Circle cx={123.6} cy={98.4} r={1.6} fill="#FFFFFF"/><Path d="M95 110 L105 110 L100 116 Z" fill="#FF8FA3"/><Path d="M100 116 Q94 124 87 119 M100 116 Q106 124 113 119" stroke="#B5524F" strokeWidth={2.4} strokeLinecap="round" fill="none"/><Path d="M46 104 L66 108 M46 116 L66 114 M154 104 L134 108 M154 116 L134 114" stroke="#CBB8E0" strokeWidth={2} strokeLinecap="round"/><Ellipse cx={86} cy={152} rx={13} ry={11} fill="#FFFFFF" stroke="#E6D9F5" strokeWidth={3}/><Ellipse cx={114} cy={152} rx={13} ry={11} fill="#FFFFFF" stroke="#E6D9F5" strokeWidth={3}/><Circle cx={86} cy={154} r={2.4} fill="#FFB3C6"/><Circle cx={114} cy={154} r={2.4} fill="#FFB3C6"/></Svg>; }
function FloatingPlaceholder({ size, variant }: { size: number; variant: Variant }) {
 const v=useSharedValue(0); useEffect(()=>{v.value=withRepeat(withTiming(1,{duration:1250,easing:Easing.inOut(Easing.sin)}),-1,true);return()=>cancelAnimation(v);},[]);
 const style=useAnimatedStyle(()=>({transform:[{translateY:(v.value-0.5)*12}]}));
 return <Animated.View style={[{width:size,height:size},style]}>{variant==='bear'?<Bear size={size}/>:<Cat size={size}/>}</Animated.View>;
}
export default function SongCharacter({ characterKey, variant }: Props) {
 const {width}=useWindowDimensions(); const size=Math.round(Math.min(width*songIntroConfig.characterWidthPercent/100,songIntroConfig.characterMaxWidth)); const source=songIntroCharacters[characterKey.toLowerCase()];
 if(source) return <View style={{width:size,height:size}}><ExpoImage source={source as unknown as number} style={{width:size,height:size}} contentFit="contain" transition={0}/></View>;
 return <FloatingPlaceholder size={size} variant={variant}/>;
}
