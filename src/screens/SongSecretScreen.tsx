import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GlowBackground from '../components/GlowBackground'; import GradientButton from '../components/GradientButton'; import SongCharacter from '../components/SongCharacter';
import { songIntroConfig } from '../songIntroConfig'; import { fonts } from '../theme'; import type { RootStackParamList } from '../types';
type Props = NativeStackScreenProps<RootStackParamList, 'SongSecret'>;
export default function SongSecretScreen({navigation}:Props) {
 const {width}=useWindowDimensions(); const insets=useSafeAreaInsets(); const t=songIntroConfig.timing; const cfg=songIntroConfig.secret;
 const [canPress,setCanPress]=useState(false); const leaving=useRef(false); const charP=useSharedValue(0),textP=useSharedValue(0),btnP=useSharedValue(0);
 useEffect(()=>{const easing=Easing.out(Easing.cubic);charP.value=withDelay(t.characterDelayMs,withTiming(1,{duration:t.characterMs,easing}));textP.value=withDelay(t.textDelayMs,withTiming(1,{duration:t.textMs,easing}));btnP.value=withDelay(t.buttonDelayMs,withTiming(1,{duration:t.buttonMs,easing}));const id=setTimeout(()=>setCanPress(true),t.buttonDelayMs+t.buttonMs);return()=>clearTimeout(id);},[]);
 const charStyle=useAnimatedStyle(()=>({opacity:charP.value,transform:[{translateY:-50*(1-charP.value)}]}));const textStyle=useAnimatedStyle(()=>({opacity:textP.value,transform:[{translateY:50*(1-textP.value)}]}));const btnStyle=useAnimatedStyle(()=>({opacity:btnP.value,transform:[{scale:0.9+0.1*btnP.value}]}));
 const goNext=()=>{if(!canPress||leaving.current)return;leaving.current=true;navigation.replace('SongReady');}; const titleSize=songIntroConfig.fontSizes.title,subtitleSize=songIntroConfig.fontSizes.subtitle;
 return <View style={styles.root}><StatusBar style="light"/><GlowBackground/><View style={[styles.column,{paddingTop:insets.top,paddingBottom:insets.bottom}]}>
 <Animated.View style={charStyle}><SongCharacter characterKey={cfg.character} variant="bear"/></Animated.View>
 <Animated.View style={[styles.textBlock,textStyle]}><Text style={[styles.title,{maxWidth:width*0.88,fontSize:titleSize,lineHeight:Math.round(titleSize*1.25),color:songIntroConfig.colors.title}]}>{cfg.title}</Text><Text style={[styles.subtitle,{maxWidth:width*0.88,fontSize:subtitleSize,lineHeight:Math.round(subtitleSize*1.3),color:songIntroConfig.colors.subtitle}]}>{cfg.subtitle}</Text></Animated.View>
 <Animated.View pointerEvents={canPress?'auto':'none'} style={btnStyle}><GradientButton label={cfg.button} variant="magenta" onPress={goNext}/></Animated.View></View></View>;
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:'#000000'},column:{flex:1,alignItems:'center',justifyContent:'center',gap:28,paddingHorizontal:24},textBlock:{alignItems:'center',gap:12},title:{fontFamily:fonts.bodyBold,textAlign:'center',textShadowColor:'rgba(255,255,255,0.45)',textShadowOffset:{width:0,height:0},textShadowRadius:10,includeFontPadding:false},subtitle:{fontFamily:fonts.body,textAlign:'center',includeFontPadding:false}});
