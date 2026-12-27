// Cloudflare Worker: Gemini multi-speaker TTS proxy.
// Add GEMINI_API_KEY as a Worker Secret. Never put the key in the website.
const MODEL = "gemini-2.5-flash-preview-tts";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json"
};
function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: cors });
}
function wavHeader(dataLength, sampleRate=24000, channels=1, bits=16) {
  const b = new ArrayBuffer(44), v = new DataView(b);
  const put = (o,s) => { for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); };
  put(0,"RIFF"); v.setUint32(4,36+dataLength,true); put(8,"WAVE");
  put(12,"fmt "); v.setUint32(16,16,true); v.setUint16(20,1,true);
  v.setUint16(22,channels,true); v.setUint32(24,sampleRate,true);
  v.setUint32(28,sampleRate*channels*bits/8,true);
  v.setUint16(32,channels*bits/8,true); v.setUint16(34,bits,true);
  put(36,"data"); v.setUint32(40,dataLength,true);
  return new Uint8Array(b);
}
function decode64(s) {
  const raw=atob(s), out=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++) out[i]=raw.charCodeAt(i);
  return out;
}
export default {
 async fetch(request, env) {
  if(request.method==="OPTIONS") return new Response(null,{headers:cors});
  if(request.method!=="POST") return json({error:"Gunakan POST."},405);
  if(!env.GEMINI_API_KEY) return json({error:"Secret GEMINI_API_KEY belum dipasang di Cloudflare Worker."},500);
  try {
   const body=await request.json();
   const lines=Array.isArray(body.lines)?body.lines:[];
   if(!lines.length) return json({error:"Belum ada dialog/teks untuk dibacakan."},400);
   if(lines.length>40) return json({error:"Maksimal 40 baris per proses."},400);
   const clean=lines.map(x=>({
    speaker:x.speaker==="Narrator"?"Narrator":"Actor",
    text:String(x.text||"").trim().slice(0,900),
    style:String(x.style||"").slice(0,180)
   })).filter(x=>x.text);
   if(!clean.length) return json({error:"Teks kosong."},400);
   const parts=clean.map(x=>({
    text:x.text,
    speechMetadata:{
     speaker:x.speaker,
     style:x.style|| (x.speaker==="Narrator"
      ?"Natural Indonesian cinematic storyteller, warm expressive voice, clear diction, emotionally nuanced, measured pace."
      :"Natural Indonesian young adult actor, conversational expressive acting, lively but believable, clear diction.")
    }
   }));
   const payload={
    contents:[{role:"user",parts}],
    generationConfig:{
     responseModalities:["AUDIO"],
     speechConfig:{
      languageCode:"id-ID",
      multiSpeakerVoiceConfig:{
       speakerVoiceConfigs:[
        {speaker:"Narrator",voiceConfig:{prebuiltVoiceConfig:{voiceName:"Kore"}}},
        {speaker:"Actor",voiceConfig:{prebuiltVoiceConfig:{voiceName:"Puck"}}}
       ]
      }
     }
    }
   };
   const api=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+MODEL+":generateContent",{
    method:"POST",
    headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},
    body:JSON.stringify(payload)
   });
   const result=await api.json();
   if(!api.ok) return json({error:result.error?.message||"Gemini TTS gagal. Periksa API key, billing, dan akses model."},api.status);
   const audio=result.candidates?.[0]?.content?.parts?.find(p=>p.inlineData?.data)?.inlineData;
   if(!audio?.data) return json({error:"Gemini tidak mengembalikan data audio.",details:result.promptFeedback||null},502);
   const bytes=decode64(audio.data);
   const isWav=bytes.length>12&&String.fromCharCode(...bytes.slice(0,4))==="RIFF";
   const wav=isWav?bytes:(()=>{const h=wavHeader(bytes.length);const out=new Uint8Array(h.length+bytes.length);out.set(h);out.set(bytes,h.length);return out;})();
   let binary="";for(let i=0;i<wav.length;i+=0x8000)binary+=String.fromCharCode(...wav.subarray(i,Math.min(i+0x8000,wav.length)));
   return json({audioBase64:btoa(binary),mimeType:"audio/wav",model:MODEL,bytes:wav.length});
  } catch(e) {
   return json({error:e?.message||"Kesalahan Worker."},500);
  }
 }
};