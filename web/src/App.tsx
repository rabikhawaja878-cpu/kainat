import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type Screen =
  | 'welcome' | 'beauty' | 'beautyMessage' | 'angry' | 'love'
  | 'rose' | 'title' | 'poem' | 'passkey' | 'unlocked'
  | 'gallery' | 'letter' | 'secret' | 'ready' | 'songIntro' | 'video' | 'closing';

const A = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
const gallery = [
  ['01-drama.jpg', 'Us'],
  ['02-cutee.jpg', 'Cute moments'],
  ['03-psycho.jpg', 'My favourite'],
  ['04-Toxic.jpg', 'Always you'],
  ['05-Mental case.jpg', 'My person'],
  ['06-My type.png', 'My type'],
  ['07-.jpg', 'Together'],
  ['08-.jpg', 'Forever'],
];

function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [chosen, setChosen] = useState(false);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const [letterDone, setLetterDone] = useState(false);
  const [letterText, setLetterText] = useState('');
  const [caption, setCaption] = useState('Nice try 😏');
  const [dodges, setDodges] = useState(0);
  const [yesPos, setYesPos] = useState({ x: 0, y: 0 });
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const bgm = useRef<HTMLAudioElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const letter = 'Dear Kainat,\n\nI do not know how to say everything I feel in a few lines, so I made you this little letter instead. Every word in it comes straight from my heart.\n\nFrom the day you came into my life, everything became softer, brighter and happier. Your smile is the first thing I want to see every morning, and your voice is the last thing I want to hear every night. You turn ordinary days into beautiful memories, and even the hardest days feel easy when you are beside me.\n\nThank you for your patience, for your kindness, and for loving me exactly as I am. Thank you for every laugh, every hug, and every silly little moment we share. With you, I have found a home that is not a place, it is a person.\n\nI promise to hold your hand through every season of life, to make you smile when you are sad, and to love you a little more with every sunrise. No matter how long the road is, I want to walk it with you.\n\nYou are my today, my tomorrow, and my always.\n\nI love you, Kainat. Today, tomorrow, and forever.';

  const go = (next: Screen) => setScreen(next);
  const startMusic = () => {
    if (bgm.current && !['video', 'closing'].includes(screen)) {
      bgm.current.volume = 0.3;
      void bgm.current.play().catch(() => {});
    }
  };

  useEffect(() => {
    if (screen === 'letter') {
      setLetterDone(false);
      setLetterText('');
      let i = 0;
      const timer = window.setInterval(() => {
        i += 2;
        setLetterText(letter.slice(0, i));
        if (i >= letter.length) {
          window.clearInterval(timer);
          setLetterDone(true);
        }
      }, 24);
      return () => window.clearInterval(timer);
    }
  }, [screen]);

  useEffect(() => {
    if (screen === 'video') {
      bgm.current?.pause();
      if (video.current) {
        video.current.currentTime = 0;
        void video.current.play().catch(() => {});
      }
    } else if (screen === 'closing') {
      bgm.current?.pause();
    }
  }, [screen]);

  const unlock = () => {
    if (code === '25062002') {
      setWrong(false);
      go('unlocked');
      window.setTimeout(() => go('gallery'), 1300);
    } else {
      setWrong(true);
      setCode('');
      window.setTimeout(() => setWrong(false), 650);
    }
  };

  const dodge = (which: 'yes' | 'no') => {
    const x = Math.round((Math.random() - 0.5) * 210);
    const y = Math.round((Math.random() - 0.5) * 150);
    which === 'yes' ? setYesPos({ x, y }) : setNoPos({ x, y });
    const lines = ['Nice try 😏', 'The button is shy 🙈', 'Catch me if you can! 💨', 'Wrong answer… try the other one 😌', 'Okay, now you are just being stubborn 😄'];
    setCaption(lines[dodges % lines.length]);
    setDodges(d => d + 1);
  };

  const Button = ({ children, onClick, ghost = false }: { children: ReactNode; onClick: () => void; ghost?: boolean }) =>
    <button className={ghost ? 'button ghost' : 'button'} onClick={() => { startMusic(); onClick(); }}>{children}</button>;

  return (
    <main className={`app ${['secret', 'ready', 'video'].includes(screen) ? 'dark' : ''}`}>
      <audio ref={bgm} src={A('background-music/background.mp3')} loop preload="auto" />
      <div className="ambient"><span>✦</span><span>♡</span><span>✧</span><span>♡</span><span>✦</span></div>

      {screen === 'welcome' && <section className="screen">
        <div className="rose">🌹</div><p className="eyebrow">A LITTLE SOMETHING, MADE WITH LOVE</p>
        <h1>This is for you,<br/><em>Kainat</em></h1>
        <p className="subtitle">I made a little something, just for you 💌</p>
        <Button onClick={() => go('beauty')}>Next <span>→</span></Button>
      </section>}

      {screen === 'beauty' && <section className="screen">
        <p className="eyebrow">ONE VERY EASY QUESTION</p><h1>Who is the most<br/><em>beautiful?</em></h1>
        <p className="subtitle">Tap one 👇</p>
        <div className="beauty-picks">
          <button className="photo-choice" onClick={() => { setChosen(false); go('beautyMessage'); }}><img src={A('beauty/left.jpg')}/><span>Her? 🌸</span></button>
          <button className="photo-choice" onClick={() => { setChosen(true); go('beautyMessage'); }}><img src={A('beauty/right.jpg')}/><span>Or her? 💗</span></button>
        </div>
      </section>}

      {screen === 'beautyMessage' && <section className="screen">
        <img className="feature-gif" src={A('gift/gift.gif')} /><h1 className="script">No, you are the most beautiful 🤭</h1>
        <Button onClick={() => go('angry')}>Continue →</Button>
      </section>}

      {screen === 'angry' && <section className="screen">
        <p className="eyebrow">PLEASE DON'T BE MAD</p><h1>Are you angry<br/><em>with me?</em></h1>
        <p className="subtitle">{caption}</p>
        <div className="quiz"><button className="button" style={{ transform: `translate(${yesPos.x}px,${yesPos.y}px)` }} onPointerEnter={() => dodge('yes')} onClick={() => dodge('yes')}>Yes 🙃</button><Button ghost onClick={() => go('love')}>No 💞</Button></div>
      </section>}

      {screen === 'love' && <section className="screen">
        <p className="eyebrow">BE HONEST WITH ME</p><h1>Do you <em>love me?</em></h1>
        <p className="subtitle">{caption}</p>
        <div className="quiz"><Button onClick={() => go('rose')}>Yes 💖</Button><button className="button ghost" style={{ transform: `translate(${noPos.x}px,${noPos.y}px)` }} onPointerEnter={() => dodge('no')} onClick={() => dodge('no')}>No 🙈</button></div>
      </section>}

      {screen === 'rose' && <section className="screen">
        <div className="rose rain">🌹</div><h1 className="script">A rose for you...</h1><p className="subtitle">Because you make everything bloom.</p>
        <Button onClick={() => go('title')}>Continue →</Button>
      </section>}

      {screen === 'title' && <section className="screen">
        <div className="big-heart">♡</div><h1>From me to <em>you.</em></h1><p className="subtitle">This is how much I love you.</p>
        <Button onClick={() => go('poem')}>Continue →</Button>
      </section>}

      {screen === 'poem' && <section className="screen">
        <p className="eyebrow">A FEW WORDS FROM MY HEART</p><h1 className="script">For you, Kainat</h1>
        <div className="poem"><p>Your <b>smile</b> is my sunrise, your <b>peace</b> is my night,</p><p>With your <b>love</b> I am <b>home</b>, everything feels right.</p></div>
        <Button onClick={() => go('passkey')}>Continue →</Button>
      </section>}

      {screen === 'passkey' && <section className="screen">
        <div className="lock">🔐</div><h1>Enter <em>Passkey</em></h1><p className="subtitle">First, guess the passkey — it is your unique number</p>
        <div className={wrong ? 'dots shake' : 'dots'}>{Array.from({length:8},(_,i)=><i key={i} className={i<code.length?'filled':''}/>)}</div>
        {wrong && <p className="error">Not quite. Hint: day, month, then year 💗</p>}
        <div className="keypad">{['1','2','3','4','5','6','7','8','9','clear','0','del'].map(k=><button key={k} onClick={()=>{if(k==='clear')setCode('');else if(k==='del')setCode(v=>v.slice(0,-1));else {const v=code+k;if(v.length<=8){setCode(v);if(v.length===8)window.setTimeout(()=>{if(v==='25062002'){go('unlocked');window.setTimeout(()=>go('gallery'),1300);}else{setWrong(true);setCode('');window.setTimeout(()=>setWrong(false),650);}},100);}}}}>{k==='clear'?'C':k==='del'?'⌫':k}</button>)}</div>
      </section>}

      {screen === 'unlocked' && <section className="screen"><div className="big-heart">💖</div><h1><em>Unlocked!</em></h1></section>}

      {screen === 'gallery' && <section className="screen wide">
        <p className="eyebrow">LITTLE PIECES OF FOREVER</p><h1>Our <em>Memories</em></h1><div className="gallery">{gallery.map(([file, label])=><figure key={file}><img src={A(`gallery/${encodeURIComponent(file)}`)}/><figcaption>{label}</figcaption></figure>)}</div>
        <Button onClick={() => go('letter')}>💌 Read our letter</Button>
      </section>}

      {screen === 'letter' && <section className="screen wide">
        <p className="eyebrow">A LETTER, JUST FOR YOU</p><h1 className="script">For You</h1><article className="letter" onClick={() => {setLetterText(letter);setLetterDone(true);}}><p>{letterText}</p>{letterDone && <p className="signature">Forever yours ❤</p>}</article>
        <p className="tap-hint">{letterDone ? 'Made with all my love' : 'Tap the letter to finish instantly'}</p>
        {letterDone && <Button onClick={() => go('secret')}>Continue 💗</Button>}
      </section>}

      {screen === 'secret' && <section className="screen dark-screen">
        <img className="character" src={A('song-intro/1.gif')}/><h1>I have a little secret for you...</h1><p className="subtitle">And trust me... only YOU deserve this ✨</p>
        <Button onClick={() => go('ready')}>Open it 🎁</Button>
      </section>}

      {screen === 'ready' && <section className="screen dark-screen">
        <img className="character" src={A('song-intro/2.gif')}/><h1>Are you really ready to know...?</h1>
        <Button onClick={() => go('songIntro')}>Show Me 💞</Button>
      </section>}

      {screen === 'songIntro' && <section className="screen">
        <div className="rose">🌹</div><h1 className="script">This is for you, my haseen girl 💖</h1><p className="subtitle">Turn up the volume 🔊</p>
        <Button onClick={() => go('video')}>Next</Button>
      </section>}

      {screen === 'video' && <section className="video-screen">
        <video ref={video} src={A('video/video.mp4')} playsInline controls onEnded={() => go('closing')} onError={() => go('closing')} />
        <button className="skip-video" onClick={() => go('closing')}>Skip</button>
      </section>}

      {screen === 'closing' && <section className="screen">
        <div className="big-heart pulse">💗</div><h1 className="script">I will always love you</h1><p className="subtitle">From, your forever</p>
        <Button onClick={() => {setCode('');setLetterDone(false);go('welcome');}} ghost>↺ Replay</Button>
      </section>}
    </main>
  );
}

export default App;
