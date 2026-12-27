/* Hybrid local story fallback. This is a deterministic offline planner, not an LLM model.
   Android builds may expose window.AndroidLocalAI.generateStory() to use a bundled native model. */
(function(){
 "use strict";
 const rules=[
  {id:"farm",re:/pupuk|tanam|pertanian|petani|kebun|sawah|ladang|wortel|tomat|jagung|sayur|benih|bibit|kompos/i,place:"kebun percobaan",objects:["tanah","bibit","pupuk","akar tanaman","daun","air","hasil panen"],steps:[
   ["Mengenali kebutuhan tanaman","Aktor memeriksa tanah dan tanaman, lalu menunjukkan bagian yang perlu dirawat.","tanah, tanaman, alat ukur"],
   ["Menyiapkan media tanam","Aktor menggemburkan tanah dan membuat lubang tanam dengan alat kecil.","bedengan, sekop, tanah"],
   ["Memilih bibit","Aktor mengambil bibit sehat dari wadah dan memperlihatkannya ke kamera.","bibit, nampan semai"],
   ["Memberi pupuk","Aktor menakar pupuk, menaburkannya di sekitar tanaman, lalu menutup tipis dengan tanah sesuai petunjuk produk.","pupuk, sendok takar, tanaman"],
   ["Merawat tanaman","Aktor menyiram pangkal tanaman dan memeriksa kelembapan tanah.","penyiram, air, tanaman"],
   ["Mengamati pertumbuhan","Aktor membandingkan daun dan batang, lalu menunjuk perubahan yang terlihat.","tanaman muda, daun, label tahap"],
   ["Memeriksa hasil","Aktor memeriksa tanaman yang siap dipanen dan menunjukkan hasilnya.","sayuran, keranjang panen"],
   ["Rangkuman edukasi","Aktor merangkum fungsi pemupukan dan mengingatkan untuk mengikuti dosis pada label produk.","kemasan pupuk, tanaman sehat"]
  ]},
  {id:"space",re:/antariksa|luar angkasa|planet|roket|astronaut|mars|bulan|tata surya/i,place:"stasiun luar angkasa dan permukaan planet",objects:["roket","astronaut","planet","satelit","kawah"],steps:[
   ["Misi dimulai","Astronaut memeriksa pakaian dan perlengkapan sebelum memasuki roket.","astronaut, roket, panel kontrol"],
   ["Persiapan peluncuran","Astronaut memeriksa indikator dan mengaktifkan prosedur peluncuran.","roket, panel, menara peluncur"],
   ["Meluncur ke orbit","Roket naik menembus atmosfer sementara kamera mengikuti lintasannya.","roket, awan, planet"],
   ["Mengamati planet","Astronaut menunjuk planet dan membaca data pada layar observasi.","planet, jendela observasi, layar"],
   ["Menjelajah permukaan","Astronaut turun, berjalan, dan mengambil sampel batuan.","permukaan planet, batu, alat sampel"],
   ["Menganalisis sampel","Astronaut memasukkan sampel ke alat analisis dan membaca hasilnya.","sampel, laboratorium mini"],
   ["Mengirim temuan","Astronaut mengirim data melalui antena komunikasi.","antena, satelit, layar"],
   ["Misi selesai","Astronaut merangkum temuan dan kembali ke wahana.","wahana, planet"]
  ]},
  {id:"school",re:/edukasi|sekolah|kelas|guru|murid|belajar|sains|laboratorium|eksperimen/i,place:"ruang kelas dan laboratorium",objects:["papan tulis","buku","alat eksperimen","meja praktikum"],steps:[
   ["Pertanyaan pembuka","Guru memperkenalkan pertanyaan utama dan tujuan pembelajaran.","guru, papan tulis"],
   ["Mengenali konsep","Guru menunjukkan objek nyata dan menjelaskan bagian-bagiannya.","model pembelajaran, label"],
   ["Menyiapkan percobaan","Murid menyiapkan alat dan bahan sesuai prosedur keselamatan.","meja praktikum, alat, bahan"],
   ["Melakukan pengamatan","Murid menjalankan percobaan sementara guru mengamati langkahnya.","alat eksperimen, objek pengamatan"],
   ["Mencatat hasil","Murid mencatat perubahan yang benar-benar terlihat.","buku catatan, tabel hasil"],
   ["Membahas temuan","Guru menunjuk hasil pengamatan dan menjelaskan maknanya.","papan tulis, hasil percobaan"],
   ["Menguji pemahaman","Murid menjawab pertanyaan singkat berdasarkan hasil percobaan.","kartu pertanyaan, papan"],
   ["Kesimpulan","Guru dan murid menyimpulkan pelajaran dengan menyebut fakta utama.","papan rangkuman"]
  ]}
 ];
 const generic=[
  ["Pengenalan tema","Tokoh memperkenalkan tujuan dan objek utama cerita.","lokasi utama, objek tema"],
  ["Persiapan","Tokoh memeriksa perlengkapan yang diperlukan.","peralatan, objek tema"],
  ["Langkah pertama","Tokoh mendekati objek utama dan melakukan langkah pertama.","objek tema, alat bantu"],
  ["Demonstrasi","Tokoh memperagakan proses inti dengan gerakan yang terlihat jelas.","objek tema, alat bantu"],
  ["Masalah ditemukan","Tokoh memeriksa hasil dan menunjukkan hal yang perlu diperbaiki.","objek tema, alat pemeriksaan"],
  ["Perbaikan","Tokoh melakukan tindakan koreksi secara bertahap.","alat bantu, objek tema"],
  ["Hasil","Tokoh memperlihatkan perubahan atau hasil yang dicapai.","hasil proses, objek tema"],
  ["Rangkuman","Tokoh menjelaskan kembali poin utama dan penutup.","lokasi utama, objek tema"]
 ];
 function pickRule(theme,genre){return rules.find(r=>r.re.test(theme+" "+genre));}
 function generateStory(input){
  const theme=String(input.theme||"").trim(),genre=String(input.genre||"Edukasi");
  if(!theme)throw new Error("Tema belum diisi.");
  const rule=pickRule(theme,genre),steps=rule?rule.steps:generic;
  const subject=theme.replace(/[.!?]+$/,"");
  const scenes=steps.map((step,i)=>({
   title:step[0],seconds:Math.max(6,Math.round(Number(input.duration||120)/steps.length)),
   action:step[1]+" Fokus hanya pada tema: "+subject+".",
   assets:step[2]+(rule?", "+rule.objects.join(", "):", "+subject),
   dialogue:"NARATOR: "+step[0]+". "+step[1]+"\nAKTOR: Saya akan melakukan langkah ini sesuai tema "+subject+".",
   sfx:rule?.id==="farm"?(i===3?"soft sprinkle soil":i===4?"watering plants":"garden ambience"):rule?.id==="space"?"space ambience":rule?.id==="school"?"classroom ambience":"theme ambience",
   camera:i===0?"wide establishing shot":i%3===0?"medium action shot":i%3===1?"close-up on hands and object":"over-the-shoulder shot",
   motion:/memeriksa|mengamati|menunjukkan|memperkenalkan/.test(step[1])?"walk, stop, point at relevant object, look at object":/menyiapkan|menakar|menaburkan|menyiram|mengambil|memasukkan|mencatat|mengaktifkan|mengirim/.test(step[1])?"approach object, reach with right hand, grasp tool, perform task, return to idle":"walk to object, interact with object, show result",
   visual:"Colorful Roblox-style 3D educational scene; bright saturated colors; clear subject and readable action; no unrelated props."
  }));
  return {title:subject+" — storyboard offline",logline:"Storyboard lokal dibuat dari tema yang dimasukkan. Periksa fakta dan detail sebelum publikasi.",scenes};
 }
 window.LocalStoryboardEngine={generateStory,mode:"offline-template"};
})();