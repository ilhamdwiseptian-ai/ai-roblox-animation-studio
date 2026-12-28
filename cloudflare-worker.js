// Cloudflare Worker: secure proxy for Gemini TTS and public webpage reference extraction.
// Add GEMINI_API_KEY as a Worker Secret. Never put the key in the website.
const MODEL = "gemini-3.8-flash-tts";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json"
};
function json(data, status=200) { return new Response(JSON.stringify(data), { status, headers: cors }); }
function cleanHtml(html) {
  return html
    .replace(/<(script|style|noscript|svg|nav|footer|header|form)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/p>|<\/div>|<\/li>|<\/h[1-6]>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_,n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ").trim();
}
async function readReference(urlText) {
  let url;
  try { url = new URL(urlText); } catch { return json({error:"URL tidak valid."},400); }
  if (!["http:","https:"].includes(url.protocol)) return json({error:"Hanya link HTTP/HTTPS yang didukung."},400);
  if (url.username || url.password || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/i.test(url.hostname))
    return json({error:"Alamat lokal atau privat tidak diizinkan."},400);
  try {
    const upstream = await fetch(url.toString(), {headers:{"User-Agent":"Mozilla/5.0 (compatible; StoryReferenceReader/1.0)","Accept":"text/html,application/xhtml+xml"},redirect:"follow",signal:AbortSignal.timeout(12000)});
    if (!upstream.ok) return json({error:"Situs menolak permintaan atau mengembalikan HTTP "+upstream.status+"."},502);
    const type = upstream.headers.get("content-type") || "";
    if (!type.includes("text/html") && !type.includes("text/plain")) return json({error:"Link harus menuju halaman artikel atau teks publik, bukan file/video langsung."},415);
    const raw = await upstream.text();
    if (raw.length > 1200000) return json({error:"Halaman terlalu besar untuk dibaca."},413);
    const title = (raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1] || url.hostname;
    const text = cleanHtml(raw).slice(0,6500);
    if (text.length < 100) return json({error:"Teks halaman terlalu sedikit. Coba link artikel publik lain."},422);
    return json({title:cleanHtml(title).slice(0,160),text,characters:text.length,source:url.hostname});
  } catch(e) { return json({error:"Halaman tidak dapat diakses: "+(e?.message||"network error")},502); }
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Gunakan POST." }, 405);
    try {
      const body = await request.json();
      if (body.mode === "reference") return await readReference(String(body.url || ""));
      if (body.mode === "shorts-ideas") {
        if (!env.GEMINI_API_KEY) return json({error:"Secret GEMINI_API_KEY belum dipasang di Worker."},500);
        const date=String(body.date||new Date().toISOString().slice(0,10)).slice(0,20);
        const avoid=Array.isArray(body.avoid)?body.avoid.slice(0,20).map(x=>String(x).slice(0,220)): [];
        const prompt="Buat tepat 2 ide YouTube Shorts animasi 3D berbahasa Indonesia untuk tema utama AI, robotika, teknologi masa depan, dan hubungan manusia-AI. Tanggal produksi: "+date+". Kedua ide harus sangat berbeda satu sama lain dan tidak boleh mengulang ide/tema berikut: "+JSON.stringify(avoid)+". Gaya visual mixed: classic blocky Roblox, stylized cartoon, cinematic low-poly, dan cinematic 3D dapat dipadukan secara konsisten. Durasi masing-masing tepat 60 detik. Buat hook yang kuat untuk 3 detik pertama, konflik yang jelas, perkembangan, klimaks, dan ending. Hindari klaim faktual palsu, promosi produk, dan kekerasan grafis. Kembalikan JSON valid saja dengan format {\\"ideas\\":[{\\"title\\":\\"judul singkat\\",\\"theme\\":\\"premis cerita spesifik 1-2 kalimat\\",\\"genre\\":\\"genre\\",\\"hook\\":\\"hook 3 detik\\",\\"visual\\":\\"arah visual mixed 3D\\"},{\\"title\\":...}]}";
        const api=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",temperature:0.85}})});
        const result=await api.json();
        if(!api.ok)return json({error:result.error?.message||"Gemini tidak dapat membuat ide."},api.status);
        const raw=result.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";
        try{const parsed=JSON.parse(raw);if(!Array.isArray(parsed.ideas)||parsed.ideas.length<2)return json({error:"Gemini belum menghasilkan dua ide."},502);return json({ideas:parsed.ideas.slice(0,2),model:"gemini-3.5-flash-lite"});}
        catch(e){return json({error:"Format ide AI tidak valid. Coba lagi."},502);}
      }
      if (body.mode === "sfx-search") {
        const query=String(body.query||"").trim().slice(0,180);
        if(!query)return json({error:"Masukkan kata kunci efek suara."},400);
        const params=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrsearch:"filetype:audio "+query+" (filetype:ogg OR filetype:wav OR filetype:mp3)",gsrnamespace:"6",gsrlimit:"12",prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"320"});
        const response=await fetch("https://commons.wikimedia.org/w/api.php?"+params.toString(),{headers:{"User-Agent":"RobloxAnimationStudio/1.0 (sound-effects search)"}});
        if(!response.ok)return json({error:"Pencarian Wikimedia Commons gagal."},502);
        const data=await response.json(),pages=Object.values(data.query?.pages||{});
        const files=pages.map(p=>{const info=p.imageinfo?.[0]||{},meta=info.extmetadata||{};return {title:String(p.title||"").replace(/^File:/,""),url:info.url||"",thumb:info.thumburl||"",license:String(meta.LicenseShortName?.value||meta.License?.value||"Lisensi tidak diketahui").replace(/<[^>]*>/g,"").slice(0,120),artist:String(meta.Artist?.value||"Tidak dicantumkan").replace(/<[^>]*>/g,"").slice(0,180),description:String(meta.ImageDescription?.value||"").replace(/<[^>]*>/g,"").slice(0,240),page:"https://commons.wikimedia.org/wiki/"+encodeURIComponent(p.title||"").replace(/%3A/g,":")};}).filter(x=>x.url&&/\.(ogg|oga|wav|mp3|flac)(\?|$)/i.test(x.url)&&/public domain|cc0|cc by(?:-sa)?/i.test(x.license)&&!/non.?commercial|no.?derivatives|all rights reserved|unknown/i.test(x.license));
        return json({files:files.slice(0,10),source:"Wikimedia Commons",query});
      }
      if (body.mode === "sfx-download") {
        let target;try{target=new URL(String(body.url||""));}catch{return json({error:"URL audio tidak valid."},400);}
        if(target.hostname!=="upload.wikimedia.org"||!/^https:$/.test(target.protocol)||!/\.(ogg|oga|wav|mp3|flac)$/i.test(target.pathname))return json({error:"Hanya file audio Wikimedia Commons yang diizinkan."},400);
        const audio=await fetch(target.toString(),{headers:{"User-Agent":"RobloxAnimationStudio/1.0"}});
        if(!audio.ok)return json({error:"File audio tidak dapat diunduh."},502);
        const bytes=await audio.arrayBuffer();if(bytes.byteLength>12*1024*1024)return json({error:"File audio melebihi batas 12 MB."},413);
        const data=Array.from(new Uint8Array(bytes),b=>String.fromCharCode(b)).join("");
        return json({audioBase64:btoa(data),mimeType:audio.headers.get("content-type")||"audio/ogg",size:bytes.byteLength});
      }

      if (body.mode === "story") {
        if (!env.GEMINI_API_KEY) return json({error:"Secret GEMINI_API_KEY belum dipasang di Cloudflare Worker."},500);
        const theme=String(body.theme||"").trim().slice(0,700), genre=String(body.genre||"Petualangan").slice(0,100), concept=String(body.concept||"petualangan").slice(0,100), duration=Math.max(15,Math.min(180,Number(body.duration)||60)), cast=String(body.cast||"Dua karakter Roblox dengan identitas visual berbeda.").slice(0,1800), reference=String(body.reference||"").slice(0,3500);
        if(!theme)return json({error:"Masukkan tema cerita."},400);
        const researchInstruction="WAJIB riset internet dengan Google Search grounding untuk tema: "+theme+". Gunakan fakta, istilah, objek, dan proses yang ditemukan untuk membuat cerita. Jangan mengganti tema atau mengarang fakta. Jika riset tidak tersedia, kembalikan error dan jangan menebak.\\n";
        let researchText="Riset web dan storyboard diproses dalam satu permintaan Gemini.",researchSources=[];
        const prompt="Kamu adalah AI Film Director, penulis skenario, storyboard artist, dan animation director khusus animasi Roblox 3D.\n"+
          "Buat cerita orisinal berbahasa Indonesia berdasarkan tema pengguna. Jangan mengganti tema atau menyisipkan tema lain. Genre pilihan: "+genre+". Konsep: "+concept+". Durasi total: "+duration+" detik. Karakter: "+cast+". Referensi tambahan: "+(reference||"Tidak ada")+".\n"+
          researchInstruction+"ATURAN GENRE EDUKASI: Jika genre mengandung Edukasi, Sains, Sejarah, atau Lingkungan, buat video pembelajaran yang akurat, runtut, menarik, dan sesuai usia umum. Narator menjadi guru/pemandu yang menjelaskan fakta singkat; aktor berdialog sebagai murid/penanya atau demonstrator dengan suara berbeda. Setiap scene harus memvisualisasikan tepat hal yang sedang dijelaskan dalam dialog, memakai objek/label/eksperimen/lingkungan relevan. Sertakan pembukaan tujuan belajar, penjelasan bertahap, contoh atau demonstrasi, rangkuman, dan satu pertanyaan/refleksi. Jangan membuat fakta ilmiah atau sejarah palsu; bila tidak yakin, gunakan penjelasan umum yang aman dan tandai ketidakpastian.\n"+
          "ATURAN UTAMA KESETIAAN TEMA (WAJIB): Tema pengguna adalah satu-satunya subjek cerita. Sebelum menulis, identifikasi secara internal 3-6 entitas inti yang eksplisit disebut atau secara langsung tersirat dari tema (misalnya nama tempat, jenis hewan, profesi, produk, aktivitas, fenomena). Jangan pindah ke petualangan generik, superhero, hutan, gunung, atau fantasi kecuali memang diminta. Setiap scene harus menyebut atau memperlihatkan setidaknya satu entitas inti tema dan menjelaskan aksi spesifik yang berkaitan langsung dengannya. Minimal 80% judul, aksi, dialog, dan aset harus relevan langsung dengan tema. Jika tema adalah topik faktual/edukasi, pertahankan fakta dan urutan proses yang benar; jangan menciptakan konflik fiksi yang mengubah inti topik. Jangan menambahkan karakter, lokasi, benda, atau konflik yang tidak relevan. Jika tema sangat singkat, kembangkan hanya dari makna tema tersebut, bukan dari template petualangan.\n"+
          "PENTING: jangan gunakan template cerita generik atau alur yang sama dari permintaan lain. Baca tema secara spesifik dan tentukan tokoh, tujuan, lokasi, konflik, objek penting, serta penyelesaian yang hanya masuk akal untuk tema ini. Sebutkan nama tempat/objek/aktivitas khas tema pada banyak scene. Jangan mengulang dialog generik seperti ayo lanjutkan, kita berhasil, atau kerja sama membuat kita kuat kecuali benar-benar sesuai konteks. Setiap scene harus memajukan plot dengan informasi atau kejadian baru. Buat plot yang berbeda dari cerita petualangan standar. Jika tema berupa topik faktual, buat cerita yang tetap akurat dan relevan.\n"+
          "TENTUKAN SENDIRI jumlah scene yang paling tepat untuk durasi "+duration+" detik. Jangan memaksakan 20 scene. Gunakan sekitar 1 scene per 5-10 detik sebagai panduan: 60 detik biasanya 6-12 scene, 120 detik 10-18 scene, 180 detik 15-25 scene. Jumlah akhir harus mengikuti kompleksitas cerita dan ritme. Pastikan total nilai seconds seluruh scene mendekati durasi video. Buat alur sebab-akibat: pembukaan, tujuan, konflik meningkat, titik balik, klimaks, resolusi. Tiap scene wajib punya lokasi, aksi spesifik, props/lingkungan, kamera, gerakan yang dapat dianimasikan. Variasikan establishing, close-up, tracking, orbit, low-angle, over-shoulder. Jangan mengulang lokasi/aksi/props tanpa alasan. Karakter konsisten, kostum/warna/role berbeda. Gerakan konkret: walk/run/jump/fly/punch/dodge/fall/roll/rescue/point/react/idle; hindari hanya berdiri atau bergoyang. Dialog alami dan sesuai kejadian. Jangan gunakan Gunung Lawu kecuali diminta. Aset harus spesifik dan relevan.\n"+
          "Keluarkan JSON valid saja tanpa markdown: {\"title\":\"...\",\"logline\":\"...\",\"characters\":[{\"name\":\"...\",\"role\":\"...\",\"look\":\"...\",\"color\":\"...\"}],\"scenes\":[{\"title\":\"...\",\"action\":\"...\",\"dialogue\":\"Nama: ...\",\"assets\":[\"...\"],\"camera\":\"...\",\"motion\":\"...\",\"seconds\":3,\"sfx\":\"...\"}]}. Jumlah scene fleksibel sesuai durasi dan total seconds mendekati "+duration+"."; 
        const api=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],tools:[{google_search:{}}],generationConfig:{responseMimeType:"application/json",temperature:0.65}})});
        const result=await api.json();
        if(!api.ok){const msg=String(result.error?.message||"Gemini gagal membuat cerita.");const quota=/quota|rate.?limit|resource.?exhausted|billing|limit:\s*0/i.test(msg);return json({error:quota?"Kuota Gemini API habis atau batas gratis tercapai. Tunggu reset kuota atau aktifkan billing/naikkan limit di Google AI Studio. Riset dan cerita sudah digabung agar lebih hemat.":msg,code:quota?"GEMINI_QUOTA_EXCEEDED":"GEMINI_REQUEST_FAILED",retryable:quota},api.status);}
        const raw=result.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";
        const grounding=result.candidates?.[0]?.groundingMetadata?.groundingChunks||[];researchSources=grounding.map(c=>c.web).filter(x=>x?.uri).slice(0,8).map(x=>({title:String(x.title||x.uri).slice(0,180),url:x.uri}));
        try { const story=JSON.parse(raw); if(!Array.isArray(story.scenes)||story.scenes.length<4)return json({error:"AI belum menghasilkan storyboard yang cukup. Coba lagi."},502); story.scenes=story.scenes.slice(0,30); return json({story,model:"gemini-3.5-flash-lite",researchSummary:researchText,researchSources}); }
        catch(e){return json({error:"Format jawaban AI tidak valid. Coba generate lagi."},502);}
      }
      if (!env.GEMINI_API_KEY) return json({ error: "Secret GEMINI_API_KEY belum dipasang di Cloudflare Worker." }, 500);
      const lines = Array.isArray(body.lines) ? body.lines : [];
      if (!lines.length) return json({ error: "Belum ada dialog/teks untuk dibacakan." }, 400);
      if (lines.length > 40) return json({ error: "Maksimal 40 baris per proses." }, 400);
      const clean = lines.map(x => ({speaker:x.speaker==="Narrator"?"Narrator":"Actor",text:String(x.text||"").trim().slice(0,900),style:String(x.style||"").slice(0,180)})).filter(x=>x.text);
      if (!clean.length) return json({ error: "Teks kosong." }, 400);
      const content = clean.map(x => ({type:"text",text:x.text,annotations:[{type:"speech_metadata",speaker:x.speaker,style:x.style || (x.speaker==="Narrator"?"Natural Indonesian cinematic storyteller, warm expressive voice, clear diction, emotionally nuanced, measured pace.":"Natural Indonesian young adult character, conversational and expressive, lively but believable, clear diction.")}]}));
      const payload = {model:MODEL,input:[{type:"user_input",content}],response_format:{type:"audio"},generation_config:{speech_config:{speakers:[{speaker:"Narrator",voice:"Kore"},{speaker:"Actor",voice:"Puck"}]}}};
      const api = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify(payload)});
      const result = await api.json();
      if (!api.ok) return json({error:result.error?.message||"Gemini TTS gagal. Periksa API key, kuota, dan akses model."},api.status);
      const audio = result.steps?.flatMap(s=>s.type==="model_output"?(s.content||[]):[]).find(item=>item.type==="audio"&&item.data);
      if (!audio?.data) return json({error:"Gemini tidak mengembalikan audio.",status:result.status||null},502);
      return json({audioBase64:audio.data,mimeType:audio.mime_type||"audio/wav",model:MODEL});
    } catch(e) { return json({error:e?.message||"Kesalahan Worker."},500); }
  }
};