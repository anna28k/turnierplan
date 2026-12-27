/* Ton, Ansage, Bildschirm. Zwei Wege:
   App (Capacitor): geplante Mitteilungen mit Gong, kommen auch bei gesperrtem Handy.
   Browser: eine Tonspur über das ganze Turnier mit den Gongs an der richtigen Stelle.
   Sie läuft wie Musik weiter, wenn der Bildschirm aus ist. */
const Geraet=(()=>{
 const cap=self.Capacitor,nativ=!!cap?.isNativePlatform?.(),reg=n=>self.capacitorExports?.registerPlugin(n)??cap.registerPlugin(n);
 const LN=nativ&&reg("LocalNotifications"),TTS=nativ&&reg("TextToSpeech"),KA=nativ&&reg("KeepAwake");
 let audio=null,url="",sig="",lock=null,kette=Promise.resolve(),erlaubt=true,sayT=0;
 const inReihe=f=>kette=kette.then(f).catch(e=>console.warn(e));
 // ----- App
 const kanal=k=>k>2?"rundenende":"wechsel";
 async function vorbereiten(){
  let p=await LN.checkPermissions();if(p.display!="granted")p=await LN.requestPermissions();erlaubt=p.display=="granted";
  if(cap.getPlatform()=="android"){await LN.createChannel({id:"rundenende",name:"Rundenende",importance:5,visibility:1,vibration:true,sound:"gong3.wav"});await LN.createChannel({id:"wechsel",name:"Wechsel und Hinweise",importance:5,visibility:1,vibration:true,sound:"gong1.wav"})}
  return erlaubt}
 async function leeren(){const p=await LN.getPending();if(p.notifications.length)await LN.cancel({notifications:p.notifications.map(n=>({id:n.id}))})}
 const meld=(id,ms,k,title,body)=>({id,title,body,channelId:kanal(k),sound:k>2?"gong3.wav":"gong1.wav",schedule:{at:new Date(ms),allowWhileIdle:true}});
 // ----- Browser: WAV mit 8 kHz, 8 Bit
 const HZ=8000;
 function wav(sek,gongs){const n=Math.ceil(sek*HZ),a=new Uint8Array(44+n).fill(128,44),d=new DataView(a.buffer),w=(o,s)=>[...s].forEach((c,i)=>a[o+i]=c.charCodeAt(0));
  w(0,"RIFF");d.setUint32(4,36+n,true);w(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,HZ,true);d.setUint32(28,HZ,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,"data");d.setUint32(40,n,true);
  for(const[t,k]of gongs)for(let j=0;j<k;j++){const s=Math.round((t+.05+j*.7)*HZ);for(let i=0;i<.68*HZ&&s+i<n;i++){const x=i/HZ,h=Math.min(1,x*200)*Math.exp(-x*5);a[44+s+i]=128+Math.round(118*h*(.62*Math.sin(6.2832*660*x)+.38*Math.sin(6.2832*990*x)))}}
  return URL.createObjectURL(new Blob([a],{type:"audio/wav"}))}
 const spieler=()=>{if(!audio){audio=new Audio();audio.preload="auto"}return audio};
 async function wach(an){try{if(nativ)return await(an?KA.keepAwake():KA.allowSleep());if(an&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request("screen");lock.onrelease=()=>lock=null}if(!an&&lock){await lock.release();lock=null}}catch(e){}}
 return{nativ,
  // ereignisse: [{t:Sekunde,k:Anzahl Gongschläge,titel,text}]
  start(jetzt,ereignisse,ende,steuern){wach(true);
   if(nativ){const t0=Date.now()-jetzt*1000;return inReihe(async()=>{if(!await vorbereiten())return;await leeren();
     const l=ereignisse.filter(e=>e.t>=jetzt-.05).map((e,i)=>meld(i+1,Math.max(Date.now()+400,t0+e.t*1000),e.k,e.titel,e.text));if(l.length)await LN.schedule({notifications:l})})}
   const a=spieler(),neu=JSON.stringify([ende,ereignisse.map(e=>[e.t,e.k])]);
   if(neu!=sig){sig=neu;if(url)URL.revokeObjectURL(url);url=wav(ende+6,ereignisse.map(e=>[e.t,e.k]));a.src=url}
   const los=()=>{try{a.currentTime=jetzt}catch(e){}};if(a.readyState)los();else a.addEventListener("loadedmetadata",los,{once:true});
   try{const m=navigator.mediaSession;m.metadata=new MediaMetadata({title:"Turnier läuft",artist:"Padel, Tischtennis, Darts"});m.setActionHandler("play",()=>steuern(true));m.setActionHandler("pause",()=>steuern(false))}catch(e){}
   return a.play().then(()=>true,()=>false)},
  stop(){wach(false);clearTimeout(sayT);if(nativ){inReihe(leeren);TTS.stop().catch(()=>{})}else{audio?.pause();try{speechSynthesis.cancel()}catch(e){}}},
  ruhe(){wach(false)},
  laeuft:()=>nativ||!!audio&&!audio.paused&&!audio.error,
  abgleich(t){if(!nativ&&audio&&!audio.paused&&audio.readyState&&t<audio.duration-6&&Math.abs(audio.currentTime-t)>.8)audio.currentTime=t},
  wach:()=>wach(true),
  sag(text,ms=0){clearTimeout(sayT);sayT=setTimeout(()=>{if(nativ){TTS.speak({text,lang:"de-DE",rate:cap.getPlatform()=="ios"?1:.95,category:"playback"}).catch(()=>{});return}
   try{const s=speechSynthesis,u=new SpeechSynthesisUtterance(text);s.cancel();u.lang="de-DE";const v=s.getVoices().find(v=>/^de/i.test(v.lang));if(v)u.voice=v;u.rate=.95;s.speak(u)}catch(e){}},ms)},
  // Testgong nach 10 Sekunden, damit man das Handy vorher sperren kann
  test(frei){if(nativ)return inReihe(async()=>{if(await vorbereiten())await LN.schedule({notifications:[meld(900,Date.now()+400,1,"Tontest","Der Ton ist an."),meld(901,Date.now()+10000,3,"Tontest","Gong bei gesperrtem Handy")]})});
   if(!frei)return;const a=spieler();sig="";if(url)URL.revokeObjectURL(url);url=wav(14,[[0,1],[10,3]]);a.src=url;return a.play().catch(()=>false)},
  erlaubt:()=>erlaubt}
})();
