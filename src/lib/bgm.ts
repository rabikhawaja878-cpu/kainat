import { AppState, AppStateStatus } from 'react-native';
import { Audio } from 'expo-av';
import { bgmMusic } from '../generated/media';
import { bgmConfig } from '../bgmConfig';
import { hasSong } from './music';
type Sub = { remove: () => void };
let sound: Audio.Sound | null = null, loadPromise: Promise<boolean> | null = null, loadFailed = false, intent = 0, wantPlaying = false, pausedByApp = false, currentVolume = 0;
let fadeTimer: ReturnType<typeof setInterval> | null = null, fadeResolve: (() => void) | null = null, appStateSub: Sub | null = null;
function setVolume(v:number):void { currentVolume=Math.max(0,Math.min(1,v));const s=sound;if(!s)return;try{s.setVolumeAsync(currentVolume).catch(()=>{});}catch(e){} }
function clearFade():void { if(fadeTimer){clearInterval(fadeTimer);fadeTimer=null;}const r=fadeResolve;fadeResolve=null;if(r)r(); }
function fadeTo(target:number,ms:number):Promise<void>{clearFade();return new Promise<void>(resolve=>{if(!sound||ms<=0){setVolume(target);resolve();return;}const from=currentVolume,started=Date.now();fadeResolve=resolve;fadeTimer=setInterval(()=>{const t=Math.min(1,(Date.now()-started)/ms);setVolume(from+(target-from)*t);if(t>=1)clearFade();},50);});}
function onAppState(next:AppStateStatus):void {const s=sound;if(next==='background'){if(s&&wantPlaying&&!pausedByApp){pausedByApp=true;s.pauseAsync().catch(()=>{});}}else if(next==='active'){const wasPaused=pausedByApp;pausedByApp=false;if(s&&wasPaused&&wantPlaying)s.playAsync().catch(()=>{});}}
function addAppStateListener():void{if(appStateSub)return;try{appStateSub=AppState.addEventListener('change',onAppState) as Sub;}catch(e){appStateSub=null;}}
function ensureLoaded():Promise<boolean>{if(sound)return Promise.resolve(true);if(loadFailed||bgmMusic==null)return Promise.resolve(false);if(!loadPromise){loadPromise=(async()=>{try{await Audio.setAudioModeAsync({playsInSilentModeIOS:true,staysActiveInBackground:false,shouldDuckAndroid:true});const {sound:created}=await Audio.Sound.createAsync(bgmMusic as number,{shouldPlay:false,isLooping:true,volume:0,positionMillis:0});sound=created;currentVolume=0;return true;}catch(e){loadFailed=true;sound=null;return false;}finally{loadPromise=null;}})();}return loadPromise;}
export async function startBgm():Promise<void>{try{if(!bgmConfig.enabled||bgmMusic==null||wantPlaying)return;wantPlaying=true;const my=++intent;const ok=await ensureLoaded(),s=sound;if(!ok||!s){if(my===intent)wantPlaying=false;return;}if(my!==intent||!wantPlaying)return;if(AppState.currentState==='background')pausedByApp=true;else await s.playAsync();addAppStateListener();fadeTo(bgmConfig.volume,bgmConfig.fadeInMs);}catch(e){}}
export async function stopBgm(fadeMs:number=bgmConfig.fadeOutMs):Promise<void>{try{if(!wantPlaying)return;wantPlaying=false;const my=++intent,s=sound;if(!s)return;await fadeTo(0,fadeMs);if(my!==intent)return;await s.pauseAsync();}catch(e){}}
export function syncBgmForRoute(routeName?:string):void{if(!bgmConfig.enabled||bgmMusic==null)return;const quiet=routeName!=null&&bgmConfig.silentScreens.includes(routeName)&&hasSong();if(quiet)stopBgm(bgmConfig.fadeOutMs);else startBgm();}
