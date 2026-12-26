import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Type, Palette, WandSparkles, Download, Play, Pause, Image, Languages, Layers3, Music2, Settings2, RotateCcw, AlignCenter, Clock3, Brush, Film, ChevronDown, Upload, Plus, MonitorPlay, Mic, MicOff, Smile } from 'lucide-react';

const presets = [
  {name:'Midnight Gold', bg:'#090b12', color:'#e7c778', accent:'#fff0c2', font:'Georgia', effect:'glow'},
  {name:'Emerald Ink', bg:'#071b18', color:'#b7e3c8', accent:'#e6fff0', font:'Georgia', effect:'shadow'},
  {name:'Rose Paper', bg:'#26151e', color:'#ffd4df', accent:'#fff1f5', font:'Georgia', effect:'none'},
  {name:'Royal Blue', bg:'#0b1530', color:'#b9d4ff', accent:'#ffffff', font:'Georgia', effect:'glow'},
  {name:'Ivory Minimal', bg:'#f4efe4', color:'#24201a', accent:'#76664f', font:'Georgia', effect:'none'}
];

export default function App(){
  const canvasRef = useRef(null), recorderRef = useRef(null), chunksRef = useRef([]);
  const [text,setText] = useState('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ');
  const [language,setLanguage] = useState('Arabic');
  const [font,setFont] = useState('Georgia');
  const [size,setSize] = useState(42);
  const [color,setColor] = useState('#e7c778');
  const [bg,setBg] = useState('#090b12');
  const [effect,setEffect] = useState('glow');
  const [animation,setAnimation] = useState('write');
  const [duration,setDuration] = useState(6);
  const [align,setAlign] = useState('center');
  const [activeTab,setActiveTab] = useState('Text');
  const [playing,setPlaying] = useState(false);
  const [progress,setProgress] = useState(0);
  const [exporting,setExporting] = useState(false);
  const [mode,setMode] = useState('Manual');
  const [prompt,setPrompt] = useState('');
  const [scenes,setScenes] = useState([{id:1,label:'Scene 01',text:'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'}]);
  const [activeScene,setActiveScene] = useState(1);
  const [bgImage,setBgImage] = useState(null);
  const [fontUpload,setFontUpload] = useState('');
  const [listening,setListening] = useState(false);
  const [voiceStatus,setVoiceStatus] = useState('Ready to listen');
  const [autoEmoji,setAutoEmoji] = useState(true);
  const [lastTranscript,setLastTranscript] = useState('');
  const rafRef = useRef(null);
  const isRTL = language === 'Arabic';
  const emojiRules = [
    [/(?<![\p{L}])(love|ভালোবাসা|প্রেম|মহব্বত|حب|الحب)(?![\p{L}])/giu,'❤️'],[/(?<![\p{L}])(sad|দুঃখ|কষ্ট|মন খারাপ|حزين|حزن)(?![\p{L}])/giu,'😢'],
    [/(?<![\p{L}])(happy|খুশি|আনন্দ|সুখ|سعيد|فرح)(?![\p{L}])/giu,'😊'],[/(?<![\p{L}])(rain|বৃষ্টি|বৃষ্টির|مطر)(?![\p{L}])/giu,'🌧️'],
    [/(?<![\p{L}])(moon|চাঁদ|চন্দ্র|قمر)(?![\p{L}])/giu,'🌙'],[/(?<![\p{L}])(sun|সূর্য|রোদ|شمس)(?![\p{L}])/giu,'☀️'],
    [/(?<![\p{L}])(star|তারা|নক্ষত্র|نجمة|نجوم)(?![\p{L}])/giu,'⭐'],[/(?<![\p{L}])(heart|হৃদয়|হৃদয়|قلب)(?![\p{L}])/giu,'💖'],
    [/(?<![\p{L}])(flower|ফুল|ফুলের|زهرة|ورد)(?![\p{L}])/giu,'🌸'],[/(?<![\p{L}])(Allah|আল্লাহ|الله)(?![\p{L}])/giu,'🤲'],
    [/(?<![\p{L}])(pray|দোয়া|দোয়া|নামাজ|صلاة|دعاء)(?![\p{L}])/giu,'🤲'],[/(?<![\p{L}])(fire|আগুন|জ্বলছে|نار)(?![\p{L}])/giu,'🔥'],
    [/(?<![\p{L}])(beautiful|সুন্দর|অসাধারণ|جميل)(?![\p{L}])/giu,'✨'],[/(?<![\p{L}])(friend|বন্ধু|বন্ধুত্ব|صديق)(?![\p{L}])/giu,'🫂'],
    [/(?<![\p{L}])(home|বাড়ি|বাড়ি|ঘর|بيت)(?![\p{L}])/giu,'🏡'],[/(?<![\p{L}])(night|রাত|নিশি|ليل)(?![\p{L}])/giu,'🌌']
  ];
  const addSmartEmoji = (value) => { let out=value; emojiRules.forEach(([pattern,emoji])=>{out=out.replace(pattern,(match,offset,whole)=>match.endsWith(emoji)?match:`${match} ${emoji}`);}); return out; };
  const startVoice = () => {
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){setVoiceStatus('Speech recognition is not supported here. Try Chrome.');return;}
    if(listening){setListening(false);setVoiceStatus('Stopped');return;}
    const recognition=new SR(); recognition.lang=language==='Bangla'?'bn-BD':language==='Arabic'?'ar-SA':'en-US'; recognition.interimResults=true; recognition.continuous=false;
    recognition.onstart=()=>{setListening(true);setVoiceStatus('Listening... speak now');};
    recognition.onresult=(event)=>{let transcript='';for(let i=event.resultIndex;i<event.results.length;i++)transcript+=event.results[i][0].transcript;setLastTranscript(transcript);};
    recognition.onerror=(event)=>{setVoiceStatus('Voice error: '+event.error);setListening(false);};
    recognition.onend=()=>{setListening(false);setLastTranscript(prev=>{if(prev){const finalText=autoEmoji?addSmartEmoji(prev):prev;updateSceneText((text?text+' ':'')+finalText);setVoiceStatus('Text added to canvas');}return '';});};
    recognition.start();
  };
  const insertEmoji=(emoji)=>updateSceneText(text+' '+emoji);


  const draw = (time=0, p=0) => {
    const c=canvasRef.current; if(!c) return;
    const ctx=c.getContext('2d'), w=c.width, h=c.height;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=bg; ctx.fillRect(0,0,w,h);
    if(bgImage){ try { ctx.drawImage(bgImage,0,0,w,h); ctx.fillStyle='rgba(0,0,0,.28)'; ctx.fillRect(0,0,w,h); } catch(e){} }
    // subtle decorative frame
    ctx.strokeStyle=color+'55'; ctx.lineWidth=2; ctx.strokeRect(42,42,w-84,h-84);
    ctx.strokeStyle=color+'22'; ctx.lineWidth=1; ctx.strokeRect(54,54,w-108,h-108);
    const reveal = animation==='write' ? Math.max(.02,Math.min(1,p)) : 1;
    const displayText = text;
    ctx.save();
    ctx.direction=isRTL?'rtl':'ltr';
    ctx.textAlign=align;
    ctx.textBaseline='middle';
    ctx.font=`${size*2}px "${font}", serif`;
    ctx.fillStyle=color;
    if(effect==='glow'){ctx.shadowColor=color;ctx.shadowBlur=24;}
    if(effect==='shadow'){ctx.shadowColor='#000';ctx.shadowBlur=16;ctx.shadowOffsetY=8;}
    const x=align==='center'?w/2:(align==='left'?w*.12:w*.88), y=h*.49;
    if(animation==='fade'){ctx.globalAlpha=reveal;}
    if(animation==='slide'){ctx.translate((1-reveal)*w*.35,0);}
    if(animation==='write'){
      // Approximate handwriting reveal using a clipping window; true stroke-order animation is planned for Phase 2.
      ctx.beginPath(); ctx.rect(0,0,w*reveal,h); ctx.clip();
    }
    ctx.fillText(displayText,x,y,w*.82);
    ctx.restore();
    ctx.save(); ctx.globalAlpha=.65; ctx.fillStyle=color; ctx.textAlign='center'; ctx.font='22px Arial';
    ctx.fillText('CALLIGRAPHY MOTION STUDIO',w/2,h*.86); ctx.restore();
    // progress indicator
    ctx.fillStyle=color+'35';ctx.fillRect(70,h-74,w-140,4);
    ctx.fillStyle=color;ctx.fillRect(70,h-74,(w-140)*p,4);
  };

  useEffect(()=>{ draw(0,playing?progress:1); },[text,font,size,color,bg,effect,animation,align,bgImage,progress,playing]);
  useEffect(()=>{
    if(!playing) return;
    let start=performance.now()-progress*duration*1000;
    const tick=(now)=>{const p=Math.min(1,(now-start)/(duration*1000));setProgress(p);draw(now,p);if(p>=1){setPlaying(false);return;}rafRef.current=requestAnimationFrame(tick);};
    rafRef.current=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(rafRef.current);
  },[playing]);
  const play=()=>{if(progress>=1)setProgress(0);setPlaying(v=>!v);};
  const addScene=()=>{const id=Date.now();setScenes(s=>[...s,{id,label:`Scene ${String(s.length+1).padStart(2,'0')}`,text:'New calligraphy scene'}]);setActiveScene(id);setText('New calligraphy scene');setProgress(0);};
  const chooseScene=(s)=>{setActiveScene(s.id);setText(s.text);setProgress(0);setPlaying(false);};
  const updateSceneText=(v)=>{setText(v);setScenes(s=>s.map(x=>x.id===activeScene?{...x,text:v}:x));};
  const uploadBg=(e)=>{const f=e.target.files?.[0];if(!f)return;const img=new window.Image();img.onload=()=>setBgImage(img);img.src=URL.createObjectURL(f);};
  const uploadFont=(e)=>{const f=e.target.files?.[0];if(!f)return;const url=URL.createObjectURL(f);const face=new FontFace(f.name.split('.')[0],`url(${url})`);face.load().then(loaded=>{document.fonts.add(loaded);setFont(f.name.split('.')[0]);setFontUpload(f.name);});};
  const exportVideo=()=>{
    const c=canvasRef.current;if(!c)return;
    if(!window.MediaRecorder || !c.captureStream){alert('Video export is not supported in this browser. Try the latest Chrome.');return;}
    setExporting(true);setPlaying(false);setProgress(0);
    const stream=c.captureStream(30);let mime='video/webm;codecs=vp9';if(!MediaRecorder.isTypeSupported(mime))mime='video/webm';
    const rec=new MediaRecorder(stream,{mimeType:mime});recorderRef.current=rec;chunksRef.current=[];
    rec.ondataavailable=e=>{if(e.data.size)chunksRef.current.push(e.data);};
    rec.onstop=()=>{const blob=new Blob(chunksRef.current,{type:'video/webm'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='calligraphy-motion-studio.webm';a.click();URL.revokeObjectURL(url);setExporting(false);};
    rec.start();const start=performance.now();
    const render=(now)=>{const p=Math.min(1,(now-start)/(duration*1000));draw(now,p);if(p<1)requestAnimationFrame(render);else setTimeout(()=>rec.stop(),250);};
    requestAnimationFrame(render);
  };
  const generateDraft=()=>{if(!prompt.trim())return;setText(prompt.trim());setMode('Manual');setProgress(0);setActiveTab('Text');};
  const tabs=[['Text',Type],['Voice & Emoji',Mic],['Style',Palette],['Motion',WandSparkles],['Background',Image],['Scenes',Layers3]];
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand-mark"><Brush size={19}/></div>
      <div className="brand"><strong>CALLIGRAPHY <span>MOTION</span></strong><small>STUDIO · PHASE 1</small></div>
      <button className="icon-btn" title="Settings"><Settings2 size={19}/></button>
    </header>
    <main>
      <section className="welcome-row">
        <div><div className="eyebrow">CREATIVE WORKSPACE</div><h1>Make words <em>move.</em></h1><p>Arabic · বাংলা · English</p></div>
        <div className="mode-switch"><button className={mode==='Manual'?'selected':''} onClick={()=>setMode('Manual')}>Manual</button><button className={mode==='AI'?'selected':''} onClick={()=>setMode('AI')}><Sparkles size={13}/> AI</button></div>
      </section>
      {mode==='AI'&&<section className="ai-panel"><div className="panel-heading"><Sparkles size={17}/> AI DESIGN ASSISTANT <span className="soon">PHASE 3</span></div><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Describe your calligraphy design... e.g. Golden Arabic calligraphy on a dark emerald background" /><button className="primary-btn" onClick={generateDraft}>Create text draft <Sparkles size={15}/></button><small>Phase 1 creates a text draft from your prompt. AI image and design generation will be connected later.</small></section>}
      <section className="preview-card">
        <div className="preview-head"><div><span className="live-dot"></span> LIVE CANVAS PREVIEW</div><span className="ratio">9:16 · 1080 × 1920</span></div>
        <div className="canvas-wrap"><canvas ref={canvasRef} width="540" height="960" /></div>
        <div className="transport">
          <button className="play-btn" onClick={play}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}</button>
          <div className="transport-info"><div className="transport-label"><span>{playing?'PLAYING':'PREVIEW'}</span><span>{(progress*duration).toFixed(1)}s / {duration}s</span></div><input aria-label="Preview position" type="range" min="0" max="1" step=".01" value={progress} onChange={e=>{setPlaying(false);setProgress(Number(e.target.value));}} /></div>
          <button className="reset-btn" onClick={()=>{setPlaying(false);setProgress(0);draw(0,0);}}><RotateCcw size={16}/></button>
        </div>
      </section>
      <section className="editor-card">
        <nav className="tabs">{tabs.map(([name,Icon])=><button key={name} className={activeTab===name?'active':''} onClick={()=>setActiveTab(name)}><Icon size={16}/><span>{name}</span></button>)}</nav>
        {activeTab==='Text'&&<div className="tab-content">
          <label className="field-label">YOUR CALIGRAPHY TEXT <span>{text.length} characters</span></label>
          <textarea className="main-textarea" value={text} onChange={e=>updateSceneText(e.target.value)} dir={isRTL?'rtl':'auto'} placeholder="Type your text here..." />
          <div className="two-cols"><div><label className="field-label">LANGUAGE</label><select value={language} onChange={e=>setLanguage(e.target.value)}><option>Arabic</option><option>Bangla</option><option>English</option></select></div><div><label className="field-label">ALIGNMENT</label><select value={align} onChange={e=>setAlign(e.target.value)}><option value="center">Center</option><option value="left">Left</option><option value="right">Right</option></select></div></div>
          <label className="field-label">FONT FAMILY</label><select value={font} onChange={e=>setFont(e.target.value)}><option>Georgia</option><option>Times New Roman</option><option>Arial</option><option>Trebuchet MS</option><option>Courier New</option>{fontUpload&&<option value={font}>{fontUpload}</option>}</select>
          <label className="upload-line"><Upload size={15}/> Upload custom font (.ttf / .otf)<input type="file" accept=".ttf,.otf,.woff,.woff2" onChange={uploadFont}/></label>
          <div className="range-head"><label className="field-label">TEXT SIZE</label><b>{size}px</b></div><input type="range" min="18" max="68" value={size} onChange={e=>setSize(Number(e.target.value))}/>
        </div>}
        {activeTab==='Voice & Emoji'&&<div className="tab-content">
          <label className="field-label">SPEECH TO TEXT</label>
          <div className="voice-box"><button className={`mic-button ${listening?'recording':''}`} onClick={startVoice}>{listening?<MicOff size={23}/>:<Mic size={23}/>}</button><div><b>{listening?'Listening to your voice':voiceStatus}</b><small>{language==='Bangla'?'বাংলা':language==='Arabic'?'العربية':'English'} · Browser speech recognition</small></div></div>
          <div className="two-cols"><div><label className="field-label">VOICE LANGUAGE</label><select value={language} onChange={e=>setLanguage(e.target.value)}><option>Bangla</option><option>English</option><option>Arabic</option></select></div><div><label className="field-label">SMART EMOJI</label><select value={autoEmoji?'on':'off'} onChange={e=>setAutoEmoji(e.target.value==='on')}><option value="on">Auto add</option><option value="off">Off</option></select></div></div>
          {lastTranscript&&<div className="transcript-preview"><small>VOICE DETECTED</small><p>{lastTranscript}</p></div>}
          <label className="field-label"><Smile size={14}/> QUICK EMOJI INSERT</label><div className="emoji-grid">{['❤️','💖','😊','😢','🌙','⭐','🌧️','☀️','🌸','🤲','✨','🔥','🫂','🏡','🌌','🕊️','🕌','🌹'].map(e=><button onClick={()=>insertEmoji(e)}>{e}</button>)}</div>
          <small className="hint">Smart Emoji detects common words in Bangla, English and Arabic. It adds matching emojis after recognized words. Recognition availability depends on browser and network support.</small>
        </div>}
        {activeTab==='Style'&&<div className="tab-content"><label className="field-label">QUICK STYLE PRESETS</label><div className="preset-grid">{presets.map(p=><button key={p.name} className="preset" onClick={()=>{setBg(p.bg);setColor(p.color);setFont(p.font);setEffect(p.effect);}}><span style={{background:p.bg,color:p.color}}>Aa</span><small>{p.name}</small></button>)}</div><label className="field-label">TEXT COLOR</label><div className="color-row"><input type="color" value={color} onChange={e=>setColor(e.target.value)}/><code>{color}</code><button onClick={()=>setColor('#e7c778')}>Reset</button></div><label className="field-label">TEXT EFFECT</label><div className="choice-row">{['none','glow','shadow'].map(x=><button className={effect===x?'chosen':''} onClick={()=>setEffect(x)}>{x}</button>)}</div></div>}
        {activeTab==='Motion'&&<div className="tab-content"><label className="field-label">ANIMATION STYLE</label><div className="motion-list">{[['write','Handwriting reveal','Brush'],['fade','Soft fade','Sparkles'],['slide','Elegant slide','Film'],['none','Static text','Type']].map(([v,n,d])=><button className={animation===v?'motion selected-motion':''} onClick={()=>setAnimation(v)}><span className="motion-icon"><WandSparkles size={17}/></span><span><b>{n}</b><small>{d}</small></span><span className="radio">{animation===v?'●':'○'}</span></button>)}</div><div className="range-head"><label className="field-label">SCENE DURATION</label><b>{duration}s</b></div><input type="range" min="3" max="15" value={duration} onChange={e=>setDuration(Number(e.target.value))}/><small className="hint">Handwriting reveal in Phase 1 is a visual reveal approximation. Real letter stroke animation is planned for Phase 2.</small></div>}
        {activeTab==='Background'&&<div className="tab-content"><label className="field-label">BACKGROUND COLOR</label><div className="color-row"><input type="color" value={bg} onChange={e=>setBg(e.target.value)}/><code>{bg}</code></div><div className="swatches">{['#090b12','#071b18','#26151e','#0b1530','#f4efe4','#1b1b1b','#182d48','#392b20'].map(c=><button style={{background:c}} onClick={()=>{setBg(c);setBgImage(null);}} aria-label={`Set background ${c}`}/>)}</div><label className="upload-line"><Upload size={15}/> Upload background image<input type="file" accept="image/*" onChange={uploadBg}/></label><button className="secondary-btn" onClick={()=>setBgImage(null)}>Remove background image</button></div>}
        {activeTab==='Scenes'&&<div className="tab-content"><div className="scene-heading"><label className="field-label">YOUR VIDEO SCENES</label><button className="add-scene" onClick={addScene}><Plus size={15}/> Add scene</button></div>{scenes.map((s,i)=><button className={`scene-row ${activeScene===s.id?'scene-active':''}`} onClick={()=>chooseScene(s)}><span className="scene-number">{String(i+1).padStart(2,'0')}</span><span><b>{s.label}</b><small>{s.text.slice(0,35)}</small></span><ChevronDown size={15}/></button>)}</div>}
      </section>
      <section className="export-panel"><div><div className="export-title"><MonitorPlay size={18}/> READY TO EXPORT?</div><p>Vertical video · {duration} seconds · WebM</p></div><button className="export-btn" onClick={exportVideo} disabled={exporting}>{exporting?'Rendering...':<><Download size={16}/> Export video</>}</button></section>
      <footer><span>CALLIGRAPHY MOTION STUDIO</span><span>PHASE 1 · BETA</span></footer>
    </main>
    <div className="bottom-note"><span className="live-dot"></span> Your work is currently stored in this browser session.</div>
  </div>;
}