const $=id=>document.getElementById(id);let referenceNotes="";let scenes=[],characters=[],duration=180,editing=-1,raf=null,recording=false;const canvas=$("preview"),ctx=canvas.getContext("2d");
const beats=["Pembukaan lokasi","Tokoh utama diperkenalkan","Sahabat datang","Tujuan ditemukan","Tanda bahaya","Keputusan diambil","Perjalanan dimulai","Rintangan pertama","Dialog penting","Petunjuk baru","Konflik muncul","Ketegangan meningkat","Kesalahpahaman","Titik terendah","Keberanian muncul","Puncak cerita","Penyelesaian konflik","Dampak keputusan","Penutup emosional","Ajakan episode berikutnya"];
const actions=["Kamera memperlihatkan lokasi utama dan suasana cerita.","Perkenalkan tokoh utama melalui aktivitas sederhana.","Sahabat masuk ke frame dan menyapa tokoh utama.","Kedua tokoh menemukan tujuan atau petunjuk baru.","Suasana berubah; ada tanda bahaya di sekitar mereka.","Tokoh utama memutuskan untuk mencari tahu.","Kamera mengikuti kedua tokoh berjalan menuju lokasi berikutnya.","Mereka menghadapi rintangan yang menguji keberanian.","Kedua tokoh berbicara dan menyampaikan kekhawatiran.","Mereka menemukan petunjuk yang mengubah arah cerita.","Masalah utama muncul dan menghalangi tujuan mereka.","Kamera mendekat pada ekspresi tegang karakter.","Terjadi perbedaan pendapat di antara para sahabat.","Rencana gagal dan tokoh utama hampir menyerah.","Tokoh utama mengingat alasan ia memulai perjalanan.","Konflik mencapai titik paling menegangkan.","Para tokoh bekerja sama menyelesaikan masalah.","Keadaan berubah setelah keputusan penting.","Tampilkan momen akhir yang emosional dan memuaskan.","Tampilkan penutup singkat untuk mengundang episode berikutnya."];
function goTab(id){document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===id));}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>goTab(b.dataset.tab));

const CONCEPT={
 story:{name:"Cerita petualangan",visual:"cinematic adventure, expressive character acting, tracking camera, wide establishing shots",voice:"warm cinematic Indonesian narrator, youthful natural character acting, emotional and clear",beats:["Pembukaan dunia","Tokoh utama","Pertemuan","Tujuan ditemukan","Tanda bahaya","Keputusan","Perjalanan","Rintangan","Dialog penting","Petunjuk","Konflik","Ketegangan","Perselisihan","Titik terendah","Keberanian","Klimaks","Kerja sama","Penyelesaian","Momen emosional","Penutup"],verbs:["Perlihatkan lokasi dengan wide shot.","Kenalkan tokoh melalui aktivitas.","Tokoh kedua masuk dan menyapa.","Mereka menemukan tujuan.","Munculkan tanda bahaya.","Tokoh mengambil keputusan.","Kamera mengikuti perjalanan.","Tokoh menghadapi rintangan.","Dua tokoh berdialog.","Mereka menemukan petunjuk.","Masalah utama muncul.","Kamera mendekat ke ekspresi tegang.","Tokoh berbeda pendapat.","Rencana gagal.","Tokoh bangkit kembali.","Adegan klimaks dengan kamera dinamis.","Tokoh bekerja sama.","Konflik selesai.","Tampilkan reaksi lega.","Akhiri dengan panorama."],dialog:["Narator: Semuanya bermula dari petualangan baru.","Tokoh utama: Aku belum pernah melihat tempat ini.","Sahabat: Aku akan menemanimu.","Tokoh utama: Lihat, ada petunjuk!","Sahabat: Sepertinya ada bahaya.","Tokoh utama: Kita harus mencari tahu.","Sahabat: Ayo lanjutkan perjalanan.","Tokoh utama: Bagaimana kita melewati ini?","Sahabat: Kita cari jalan bersama.","Tokoh utama: Aku menemukan sesuatu!","Sahabat: Ada masalah besar.","Tokoh utama: Aku mulai khawatir.","Sahabat: Kita harus saling percaya.","Tokoh utama: Rencana kita gagal.","Sahabat: Jangan menyerah.","Tokoh utama: Sekarang kita lakukan bersama!","Sahabat: Kita berhasil!","Tokoh utama: Kerja sama membuat kita kuat.","Sahabat: Aku tak akan melupakan ini.","Narator: Petualangan ini baru permulaan."]},
 selling:{name:"Konten jualan",visual:"bright Roblox 3D product commercial, clean studio light, hero product shot, smooth orbit, detail close-ups",voice:"confident friendly Indonesian advertising presenter, energetic persuasive delivery, clear benefits and upbeat call to action",beats:["Hook produk","Masalah konsumen","Produk diperkenalkan","Tampilan unggulan","Detail produk","Manfaat utama","Cara penggunaan","Demonstrasi","Solusi terlihat","Keunggulan","Contoh pemakaian","Reaksi pengguna","Penawaran","Jawab keraguan","Cara pemesanan","Ajakan mencoba","Produk digunakan","Hasil akhir","Rangkuman manfaat","Call to action"],verbs:["Buka dengan hero shot produk.","Peragakan masalah calon pembeli.","Presenter memperkenalkan produk.","Kamera orbit menampilkan produk.","Close-up detail produk.","Visualisasikan manfaat utama.","Peragakan cara penggunaan.","Tunjukkan demonstrasi produk.","Perlihatkan solusi yang ditawarkan.","Sorot keunggulan produk.","Tampilkan contoh penggunaan.","Karakter memberi reaksi wajar.","Tampilkan penawaran jika datanya tersedia.","Presenter menjawab keraguan.","Tampilkan cara pemesanan.","Presenter mengajak mencoba.","Perlihatkan produk sedang digunakan.","Tampilkan hasil secara realistis.","Rangkum manfaat produk.","Akhiri dengan product hero shot."],dialog:["Presenter: Cari solusi praktis untuk kebutuhanmu?","Presenter: Pernah mengalami masalah seperti ini?","Presenter: Kenalkan produk pilihan hari ini.","Presenter: Lihat desain dan tampilannya!","Presenter: Perhatikan detailnya.","Presenter: Ini manfaat yang bisa kamu dapatkan.","Presenter: Cara pakainya sangat mudah.","Presenter: Mari kita coba bersama.","Presenter: Satu produk, solusi lebih praktis.","Presenter: Inilah keunggulannya.","Pengguna: Aku bisa memakainya setiap hari.","Pengguna: Ini membantu aktivitasku.","Presenter: Cek penawaran yang tersedia.","Presenter: Pilih sesuai kebutuhanmu.","Presenter: Informasi pemesanan ada di deskripsi.","Presenter: Yuk, cari tahu lebih lanjut!","Pengguna: Mudah digunakan.","Narator: Kenali manfaatnya sebelum membeli.","Presenter: Terima kasih sudah menonton.","Presenter: Hubungi penjual untuk detail." ]},
 farm:{name:"Pertanian & peternakan",visual:"Roblox 3D educational farm simulation, rural fields, crop growth time-lapse, animal care, natural sunlight, aerial field shots",voice:"friendly knowledgeable Indonesian farm educator, calm informative narrator, caring cheerful farmer character",beats:["Mengenal lahan","Persiapan lahan","Memilih bibit","Penanaman","Penyiraman","Perawatan","Nutrisi tanaman","Cegah hama","Kandang ternak","Pemberian pakan","Kesehatan ternak","Kebersihan kandang","Pertumbuhan","Pemeriksaan","Panen","Pengolahan hasil","Penyimpanan","Distribusi","Perhitungan usaha","Kesimpulan"],verbs:["Tampilkan lahan dari aerial view.","Petani memeriksa tanah.","Pilih bibit atau ternak sehat.","Karakter menanam bibit.","Siram tanaman secukupnya.","Peragakan perawatan tanaman.","Tampilkan pemupukan sesuai kebutuhan.","Periksa dan cegah hama.","Perkenalkan kandang yang bersih.","Peternak memberi pakan dan air.","Periksa kesehatan hewan.","Bersihkan kandang.","Gunakan time-lapse pertumbuhan.","Petani memeriksa hasil.","Tampilkan proses panen.","Olah hasil secara higienis.","Simpan hasil dengan benar.","Hasil dibawa ke pasar.","Hitung biaya dan hasil usaha.","Akhiri dengan rangkuman edukasi."],dialog:["Narator: Mari belajar dunia pertanian.","Petani: Kita mulai dengan memeriksa lahan.","Petani: Pilih bibit yang sehat.","Petani: Tanam dengan jarak yang tepat.","Petani: Pastikan air cukup.","Petani: Rawat tanaman secara rutin.","Petani: Berikan nutrisi sesuai kebutuhan.","Petani: Cegah hama sejak dini.","Peternak: Kandang harus aman dan bersih.","Peternak: Sediakan pakan dan air.","Peternak: Perhatikan kesehatan ternak.","Peternak: Jaga kebersihan kandang.","Narator: Perawatan baik membantu pertumbuhan.","Petani: Mari periksa hasilnya.","Petani: Saatnya panen.","Petani: Tangani hasil dengan higienis.","Petani: Simpan di tempat sesuai.","Narator: Hasil siap didistribusikan.","Petani: Catat biaya dan hasil usaha.","Narator: Ketekunan menghasilkan usaha yang baik."]},
 fantasy:{name:"Cerita fantasy",visual:"epic Roblox 3D fantasy kingdom, magical particles, glowing portals, mythical creatures, dramatic volumetric lighting",voice:"deep magical Indonesian fantasy narrator, theatrical delivery, heroic youthful voice and mysterious ancient character",beats:["Kerajaan ajaib","Pahlawan terpilih","Panggilan takdir","Artefak misterius","Kekuatan bangkit","Perjalanan dimulai","Penjaga gerbang","Ujian pertama","Sekutu baru","Rahasia kuno","Musuh muncul","Sihir terlarang","Pengkhianatan","Kekuatan hilang","Harapan terakhir","Pertarungan besar","Kekuatan sejati","Kutukan dipatahkan","Kerajaan selamat","Legenda baru"],verbs:["Reveal kerajaan dengan sweeping camera.","Kenalkan pahlawan dan kostumnya.","Cahaya ajaib memanggil pahlawan.","Pahlawan menemukan artefak bercahaya.","Energi sihir mengelilingi tokoh.","Pahlawan melintasi dunia magis.","Penjaga menghadang gerbang.","Pahlawan melewati ujian.","Sekutu muncul dengan partikel ajaib.","Simbol kuno mengungkap rahasia.","Musuh muncul secara dramatis.","Sihir mengubah lingkungan.","Tampilkan pengkhianatan.","Pahlawan kehilangan kekuatan.","Sekutu memberi harapan.","Pertarungan dengan kamera dinamis.","Pahlawan menemukan kekuatan sejati.","Kutukan pecah menjadi cahaya.","Kerajaan kembali damai.","Akhiri dengan panorama kerajaan."],dialog:["Narator: Di kerajaan tersembunyi, takdir bergerak.","Pahlawan: Mengapa cahaya itu memanggilku?","Penjaga: Hanya orang terpilih dapat membuka gerbang.","Pahlawan: Artefak ini menyimpan kekuatan.","Penyihir: Kekuatanmu telah bangkit.","Pahlawan: Aku harus menemukan sumber sihir.","Penjaga: Buktikan keberanianmu.","Pahlawan: Aku tidak akan menyerah!","Sekutu: Aku akan membantumu.","Penyihir: Rahasia kuno telah terungkap.","Musuh: Kalian tak akan mengalahkanku!","Pahlawan: Sihir ini terlalu kuat!","Sekutu: Hati-hati, dia mengkhianati kita!","Pahlawan: Kekuatanku menghilang.","Sekutu: Harapan belum hilang.","Pahlawan: Saatnya mengakhiri semuanya!","Pahlawan: Kekuatan sejati berasal dari keberanian.","Penyihir: Kutukan itu telah hancur!","Rakyat: Kerajaan kita selamat!","Narator: Legenda baru pun lahir."]},
 horror:{name:"Cerita horror",visual:"atmospheric Roblox 3D horror, eerie fog, low-key lighting, flashlight POV, silhouettes, slow dolly, non-graphic suspense",voice:"low intimate Indonesian horror narrator, slow controlled whisper-like delivery, nervous youthful character voice, restrained reactions",beats:["Lokasi terlarang","Peringatan warga","Tokoh datang","Suasana ganjil","Suara misterius","Jejak ditemukan","Pintu terbuka","Bayangan bergerak","Teman menghilang","Pesan rahasia","Sosok terlihat","Pengejaran","Persembunyian","Rahasia terungkap","Jalan tertutup","Keberanian terakhir","Pengungkapan","Melarikan diri","Fajar tiba","Akhir menggantung"],verbs:["Buka lokasi sunyi berkabut.","Tampilkan papan peringatan.","Karakter masuk dengan senter.","Lampu berkedip dan suasana ganjil.","Karakter mendengar suara jauh.","Kamera mengikuti jejak misterius.","Pintu tua terbuka perlahan.","Bayangan melintas di belakang tokoh.","Karakter sadar temannya hilang.","Temukan pesan misterius.","Sosok samar terlihat sekilas.","Karakter berlari, kamera mengikuti.","Karakter bersembunyi dan menahan napas.","Petunjuk mengungkap misteri.","Pintu keluar tertutup.","Tokoh mengumpulkan keberanian.","Ungkap misteri tanpa kekerasan grafis.","Karakter berhasil keluar.","Cahaya pagi menggantikan gelap.","Akhiri dengan petunjuk misteri belum selesai."],dialog:["Narator: Tak ada yang berani masuk setelah malam.","Warga: Jangan buka pintu di ujung lorong.","Tokoh: Kita lihat sebentar lalu pulang.","Tokoh: Kenapa lampunya berkedip?","Tokoh: Kamu dengar suara itu?","Tokoh: Ada jejak kaki di sini.","Tokoh: Pintu ini terbuka sendiri.","Tokoh: Bayangan siapa itu?","Tokoh: Temanku, kamu di mana?","Tokoh: Ada tulisan aneh di dinding.","Tokoh: Aku melihat sesuatu!","Tokoh: Cepat, ada yang mengikuti!","Tokoh: Jangan bersuara. Dia di luar.","Narator: Rahasia tempat itu mulai terungkap.","Tokoh: Pintu keluar terkunci!","Tokoh: Aku harus tetap tenang.","Narator: Sosok itu menyimpan rahasia mengejutkan.","Tokoh: Ayo keluar sekarang!","Narator: Matahari terbit, rasa takut tertinggal.","Narator: Bayangan itu terlihat lagi dari jendela."]},
 comedy:{name:"Cerita komedi",visual:"colorful Roblox 3D slapstick comedy, exaggerated readable poses, snappy cuts, playful camera, funny reaction closeups",voice:"bright playful Indonesian comedy narrator, lively distinct character voices, expressive humorous timing",beats:["Pembuka lucu","Karakter kocak","Ide aneh","Rencana dimulai","Kesalahan pertama","Kejutan","Salah paham","Kekacauan","Reaksi lucu","Percobaan kedua","Masalah baru","Kejar-kejaran","Jebakan lucu","Hampir berhasil","Kejutan besar","Puncak kekacauan","Solusi","Semua tertawa","Pelajaran ringan","Penutup lucu"],verbs:["Buka situasi sehari-hari yang lucu.","Kenalkan karakter lewat ekspresi kocak.","Karakter mendapat ide aneh.","Karakter menjalankan rencana.","Kesalahan kecil memicu kejadian lucu.","Munculkan kejutan tak terduga.","Dua karakter salah paham.","Properti bergerak membuat kekacauan ringan.","Tampilkan close-up reaksi lucu.","Karakter mencoba lagi.","Percobaan menambah masalah.","Adegan kejar-kejaran cepat.","Karakter terkena jebakan slapstick aman.","Mereka mengira berhasil.","Muncul kejutan lebih besar.","Kekacauan mencapai puncak.","Solusi sederhana menyelesaikan masalah.","Semua tertawa bersama.","Sampaikan pelajaran ringan.","Akhiri dengan punchline visual."],dialog:["Narator: Hari ini mereka punya rencana aneh.","Bimo: Aku punya ide paling hebat!","Doni: Biasanya pasti ada masalah.","Bimo: Kita mulai sekarang!","Doni: Kenapa semuanya bergerak?","Bimo: Itu bagian dari rencana... mungkin.","Doni: Kamu salah membaca petunjuk!","Bimo: Kenapa jadi berantakan?","Doni: Lihat wajahmu! Hahaha!","Bimo: Percobaan kedua pasti berhasil.","Doni: Kok tambah kacau?","Bimo: Kejar benda itu!","Doni: Awas ada jebakan!","Bimo: Hampir berhasil!","Doni: Kejutan, ada satu lagi!","Bimo: Ini kekacauan terbesar!","Doni: Coba cara sederhana.","Bimo: Wah, ternyata berhasil!","Doni: Lain kali baca petunjuk dulu.","Narator: Mereka pulang dengan ide yang lebih aneh."]}
};

function conceptDialogue(id,i,theme){
 const product=theme.trim()||"produk ini";
 const scripts={
 story:["Narator: Hari ini kita memulai petualangan baru tentang "+product+".","Raka: Akhirnya kita sampai di sini. Apa yang paling menarik menurutmu?","Dimas: Mari kita amati lingkungan sekitar dan cari tahu lebih banyak.","Raka: Lihat! Ada sesuatu yang menarik di dekat "+product+".","Dimas: Ini mungkin petunjuk pertama. Kita periksa bersama.","Raka: Ayo dekati lokasi itu dan lihat apa yang terjadi.","Dimas: Dari sini ada jalan menuju tempat berikutnya.","Raka: Ada rintangan di depan. Kita harus menemukan cara melewatinya.","Dimas: Aku menemukan benda yang bisa membantu kita.","Raka: Petunjuk ini sepertinya berhubungan dengan "+product+".","Dimas: Sekarang tujuan kita lebih jelas. Ayo lanjutkan.","Raka: Situasinya berubah. Kita perlu menyesuaikan rencana.","Dimas: Jangan terburu-buru. Kita pikirkan langkah yang tepat.","Raka: Tadi aku hampir salah mengambil keputusan.","Dimas: Tidak apa-apa. Kita bisa menyelesaikannya bersama.","Raka: Lihat! Kita akhirnya menemukan jawaban yang dicari.","Dimas: Semua petunjuk ternyata saling berhubungan.","Raka: Pengalaman ini membuatku memahami "+product+" lebih baik.","Dimas: Benar. Rasa ingin tahu dan kerja sama membawa kita sampai di sini.","Narator: Kisah tentang "+product+" selesai, tetapi masih banyak hal untuk dijelajahi."],
 selling:["Presenter: Pernah mencari cara yang lebih praktis untuk kebutuhan sehari-hari?","Presenter: Banyak orang ingin solusi yang mudah digunakan dan sesuai kebutuhan.","Presenter: Hari ini kita mengenal "+product+".","Presenter: Mari lihat bentuk dan bagian-bagian produknya dari dekat.","Presenter: Perhatikan detail yang terlihat pada produk ini.","Presenter: Fitur yang tersedia dapat membantu sesuai fungsi yang dijelaskan penjual.","Presenter: Sekarang kita tunjukkan cara penggunaan berdasarkan petunjuk produk.","Presenter: Gunakan produk sesuai panduan dan kebutuhan.","Presenter: Dengan cara pakai yang tepat, manfaat produk lebih mudah dirasakan.","Presenter: Pilih fitur yang benar-benar kamu perlukan.","Pengguna: Saya akan mencoba menggunakannya sesuai petunjuk.","Pengguna: Tampilannya mudah saya pahami.","Presenter: Untuk harga dan promo, periksa informasi resmi dari penjual.","Presenter: Pastikan ukuran, varian, dan spesifikasinya cocok sebelum membeli.","Presenter: Detail pemesanan tersedia di halaman penjual.","Presenter: Jika masih ada pertanyaan, tanyakan kepada penjual.","Pengguna: Sekarang saya sudah memahami cara menggunakannya.","Narator: Kenali spesifikasi dan manfaat sebelum menentukan pilihan.","Presenter: Terima kasih sudah menyimak ulasan singkat ini.","Presenter: Periksa detail produk dan pilih sesuai kebutuhanmu."],
 farm:["Narator: Pagi hari di sebuah desa, Pak Budi memulai kegiatan di kebun dan kandang.","Petani: Sebelum menanam, kita periksa kelembapan tanah dan bersihkan gulma.","Petani: Benih yang sehat membantu tanaman tumbuh lebih baik.","Petani: Buat lubang tanam dengan jarak yang sesuai, lalu tutup perlahan.","Petani: Siram secukupnya agar tanah lembap, tidak tergenang.","Petani: Setiap pagi kita periksa daun dan pertumbuhan tanaman.","Petani: Kompos matang dapat membantu menambah bahan organik tanah.","Petani: Jika ada gejala hama, kenali dulu penyebabnya sebelum memilih penanganan.","Peternak: Sekarang kita periksa kandang sapi. Lantai harus kering dan tidak licin.","Peternak: Berikan pakan sesuai jenis dan kebutuhan ternak, serta sediakan air bersih.","Peternak: Amati nafsu makan dan perilaku hewan setiap hari.","Peternak: Bersihkan tempat pakan dan kotoran agar kandang tetap sehat.","Narator: Beberapa minggu berlalu, tanaman tumbuh dan ternak tetap terawat.","Petani: Kita cek kematangan hasil sebelum menentukan waktu panen.","Petani: Panen dilakukan hati-hati agar hasil tidak rusak.","Petani: Pisahkan hasil yang baik dan tangani dengan bersih.","Petani: Simpan hasil di tempat kering dan sesuai jenis komoditas.","Narator: Setelah dicatat, hasil kebun dan ternak siap dipasarkan.","Petani: Catatan biaya, pakan, dan hasil panen membantu menghitung usaha.","Narator: Kebun dan peternakan yang baik membutuhkan perawatan rutin dan pencatatan."],
 fantasy:["Narator: Di Kerajaan Arunika, sebuah kristal penjaga mulai kehilangan cahayanya.","Lira: Cahaya menara meredup. Jika kristal padam, gerbang pelindung akan terbuka.","Evan: Perpustakaan tua menyimpan peta menuju sumber kristal. Kita harus mencarinya.","Lira: Aku menemukan peta. Tanda bintang menunjukkan jalan ke Hutan Bisik.","Evan: Ambil lentera ini. Hutan itu berubah bentuk setelah matahari terbenam.","Penjaga: Untuk melewati gerbang, kalian harus menjawab teka-teki penjaga.","Lira: Simbol di pintu sama dengan simbol pada peta. Coba putar kristalnya.","Evan: Berhasil! Gerbangnya terbuka, tapi kita harus tetap waspada.","Mira: Aku penjaga hutan. Aku tahu jalan menuju mata air sihir.","Lira: Mengapa kristal kerajaan bisa kehilangan kekuatannya?","Mira: Ada bayangan yang mencuri air dari mata air itu.","Evan: Kita tidak boleh menyerang sembarangan. Cari sumber bayangannya dulu.","Mira: Peta ini menunjukkan lorong rahasia di bawah menara.","Lira: Sihirku melemah. Aku tak bisa membuka lorong sendirian.","Evan: Kita gunakan tiga rune yang tadi kita kumpulkan.","Lira: Rune menyala! Sekarang kita bisa mengembalikan air ke mata air.","Mira: Kristal kembali bersinar karena keseimbangan sihir pulih.","Evan: Gerbang pelindung tertutup kembali. Kerajaan aman.","Lira: Kita berhasil karena saling percaya dan menggunakan petunjuk dengan benar.","Narator: Sejak hari itu, ketiganya menjaga keseimbangan sihir Kerajaan Arunika."],
 horror:["Narator: Rani dan Bima mendapat tugas mengambil kotak arsip dari sekolah lama sebelum gedung direnovasi.","Rani: Penjaga bilang ruang arsip ada di lantai dua. Kita ambil kotaknya lalu langsung pulang.","Bima: Aku bawa senter. Tapi kenapa pintu depan dibiarkan terbuka?","Rani: Mungkin petugas lupa menguncinya. Ayo kita nyalakan lampu lorong.","Bima: Lampu tidak menyala. Aku mendengar bunyi dari ruang musik.","Rani: Jangan berpencar. Kita periksa dari pintu, jangan masuk kalau tidak aman.","Bima: Ada jejak debu menuju tangga belakang.","Rani: Pintu ruang musik bergerak sendiri. Anginnya mungkin datang dari jendela.","Bima: Rani? Tadi kamu di belakangku. Sekarang kamu di mana?","Rani: Aku di dekat tangga! Ada catatan di lantai bertuliskan nomor ruang arsip.","Bima: Aku melihat bayangan di kaca, tapi tidak ada siapa-siapa saat kutoleh.","Rani: Kita jangan berlari membabi buta. Ikuti tanda nomor ruang di catatan.","Bima: Aku menemukan ruang penjaga. Kita bisa berlindung dan menghubungi petugas.","Rani: Buku catatan ini menjelaskan suara tadi berasal dari speaker tua yang rusak.","Bima: Tapi kenapa pintu ruang musik bisa terbuka? Jendelanya ternyata belum tertutup rapat.","Rani: Kita matikan sakelar utama dan ambil kotak arsip bersama.","Bima: Kotaknya sudah ada. Sekarang kita keluar lewat pintu samping.","Rani: Ternyata ada penjelasan untuk sebagian kejadian, tetapi suara tadi masih misterius.","Bima: Syukurlah kita tetap bersama dan tidak mengambil risiko.","Narator: Saat mereka pergi, lampu ruang musik menyala sekali lagi di gedung yang kosong."],
 comedy:["Narator: Pagi itu, Aldi dan Beni berjanji membantu Bu Sari menyiapkan bazar desa.","Aldi: Aku bertugas membawa meja. Kamu siapkan papan nama, ya.","Beni: Tenang, aku sudah membuat papan nama paling besar di desa.","Aldi: Itu bukan papan nama, itu pintu lemari yang kamu cat!","Beni: Bisa dipakai juga. Tinggal kita berdirikan.","Aldi: Jangan dulu! Catnya masih basah dan menempel di tanganmu.","Beni: Waduh, sekarang tanganku berwarna biru semua.","Aldi: Cuci dulu. Aku akan memasang meja dengan benar.","Beni: Aku sudah selesai! Kenapa papan namanya terbalik?","Aldi: Karena tulisan harus menghadap pengunjung, bukan ke tembok.","Beni: Baik, aku putar. Eh, mejanya ikut bergeser!","Aldi: Pegang sisi sana. Jangan sampai kue-kue jatuh.","Beni: Aman! Tapi kenapa aku berdiri di dalam gulungan dekorasi?","Aldi: Diam sebentar, aku lepaskan pitanya.","Beni: Sekarang bazarnya siap. Tinggal pasang papan nama yang benar.","Aldi: Satu, dua, tiga... nah, akhirnya berdiri juga!","Beni: Ternyata kerja sama lebih cepat daripada ide-ide hebatku.","Aldi: Dan lain kali, jangan pakai pintu lemari untuk papan nama.","Beni: Setuju. Tapi pintunya boleh kita jadikan meja cadangan?","Narator: Bazar berjalan lancar, meski pintu lemari tetap jadi bahan tertawaan."]
 };
 return (scripts[id]||scripts.story)[i]||"Narator: Mari lanjutkan ke adegan berikutnya.";
}

function currentConcept(){return CONCEPT[$("concept")?.value||"story"]||CONCEPT.story;}
function refreshConcept(){const c=currentConcept();$("conceptGuide").innerHTML="<b>Director otomatis: "+c.name+"</b><br>Visual: "+c.visual+".<br>Pengisi suara: "+c.voice+".";}
$("concept")?.addEventListener("change",refreshConcept);refreshConcept();

const ASSET_CATALOG={
 mountain:{label:"Gunung & pendakian",items:[["⛰️","Gunung"],["🌲","Pohon pinus"],["🪨","Batu besar"],["⛺","Tenda"],["🎒","Ransel"],["🧭","Kompas"],["🔦","Senter"],["🔥","Api unggun"],["🌫️","Kabut"],["🪵","Kayu"]]},
 forest:{label:"Hutan & alam",items:[["🌳","Pohon"],["🍄","Jamur"],["🌿","Semak"],["🪺","Sarang"],["🦋","Kupu-kupu"],["🐿️","Tupai"],["🌉","Jembatan kayu"],["💧","Air terjun"]]},
 city:{label:"Kota",items:[["🏢","Gedung"],["🚦","Lampu lalu lintas"],["🚗","Mobil"],["🚌","Bus"],["🏪","Toko"],["🚏","Halte"],["💡","Lampu jalan"]]},
 beach:{label:"Pantai & laut",items:[["🏖️","Payung pantai"],["🌊","Ombak"],["⛵","Perahu"],["🐚","Kerang"],["🪸","Karang"],["🗿","Batu pantai"]]},
 school:{label:"Sekolah",items:[["🏫","Gedung sekolah"],["📚","Buku"],["🪑","Meja kursi"],["🎒","Tas sekolah"],["🛎️","Bel"],["🏀","Bola basket"]]},
 space:{label:"Luar angkasa",items:[["🚀","Roket"],["🪐","Planet"],["🌙","Bulan"],["⭐","Bintang"],["🛸","UFO"],["🛰️","Satelit"]]},
 farm:{label:"Pertanian & peternakan",items:[["🐄","Sapi"],["🐑","Domba"],["🐔","Ayam"],["🐐","Kambing"],["🐖","Babi"],["🐎","Kuda"],["🦆","Bebek"],["🐕","Anjing penjaga"],["🚜","Traktor"],["🏚️","Kandang"],["🌾","Jerami"],["🥣","Tempat pakan"],["🌱","Tanaman"],["🚧","Pagar"]] },
 fantasy:{label:"Fantasi & misteri",items:[["🏰","Kastil"],["🗝️","Kunci misterius"],["📜","Peta kuno"],["💎","Kristal"],["🕯️","Lilin"],["✨","Partikel ajaib"],["🚪","Pintu rahasia"]]}
};
function analyzeTheme(theme){
 const t=String(theme||"").toLowerCase(),keys=[];
 const tests=[
 ["mountain",/gunung|mendaki|lawu|puncak|pendaki|bukit/],
 ["farm",/tani|pertanian|peternak|ternak|sapi|kambing|ayam|domba|kuda|kebun|sawah|ladang|panen|farm|wortel|tomat|jagung|sayuran|benih|bibit|menyemai|menanam/],
 ["forest",/hutan|pohon|rimba|alam|hewan|dinosaurus|satwa|taman|kebun binatang/],
 ["city",/kota|gedung|jalan|mall|urban|mobil|lalu lintas|apartemen/],
 ["beach",/pantai|laut|samudra|kapal|pulau|ikan|bawah laut|nelayan/],
 ["school",/sekolah|kelas|guru|murid|kampus|universitas/],
 ["space",/antariksa|planet|luar angkasa|roket|alien|astronaut|mars/],
 ["fantasy",/misteri|rahasia|sihir|ajaib|fantasi|kastil|hantu|naga|kerajaan/],
 ["home",/rumah|interior|keluarga|dapur|kamar/],
 ["food",/restoran|makanan|memasak|chef|kafe|bakery/],
 ["hospital",/rumah sakit|dokter|medis|klinik/],
 ["sports",/olahraga|sepak bola|basket|stadion|balapan/]
 ];
 tests.forEach(([k,re])=>{if(re.test(t))keys.push(k)});
 // Scene environment follows the user's theme, not the story-writing concept.

 return keys;
}

let selectedAssets=[];
async function renderAssets(){
 const keys=analyzeTheme($("theme").value),theme=$("theme").value.trim();
 selectedAssets=keys.flatMap(k=>(ASSET_CATALOG[k]?.items||[]).map(x=>({category:ASSET_CATALOG[k].label,emoji:x[0],name:x[1]})));
 const summary=$("themeAnalysis"),grid=$("assetLibrary");
 if(summary)summary.innerHTML="<b>Tema aktif:</b> "+(theme||"Belum diisi")+"<br><span class='muted'>"+(keys.length?keys.map(k=>ASSET_CATALOG[k]?.label||({home:"Rumah & interior",food:"Makanan & restoran",hospital:"Rumah sakit",sports:"Olahraga"}[k]||k)).join(" · "):"Tema khusus · AI mencari aset berdasarkan kata kunci")+" </span>";
 if(grid)grid.innerHTML='<div class="asset-category">Memuat katalog model 3D sesuai tema…</div>';
 try{
  const rows=await storyCatalog();
  const relevant=selectStoryModels(rows,theme+" "+keys.join(" "));
  const picks=relevant.slice(0,12);
  if(summary)summary.innerHTML="<b>Tema aktif:</b> "+theme+"<br><span class='muted'>AI menemukan "+picks.length+" model GLB yang relevan dari katalog CC0.</span>";
  if(grid)grid.innerHTML=picks.map(m=>'<div class="asset-category online-asset-card"><img loading="lazy" src="https://cdn.jsdelivr.net/gh/Touhid-HZ/shooter-asset-library@main/'+m.preview+'" alt="'+m.name+'"><b>'+m.name.replace(/[-_]/g," ")+'</b><small>'+m.category+' · CC0 · GLB</small></div>').join("")||'<div class="asset-category">Belum ada model yang cocok. Coba tulis tema lebih spesifik.</div>';
 }catch(e){
  if(grid)grid.innerHTML=keys.map(k=>'<div class="asset-category"><b>'+ASSET_CATALOG[k].label+'</b><div class="asset-items">'+ASSET_CATALOG[k].items.map(x=>'<span>'+x[0]+' '+x[1]+'</span>').join("")+'</div></div>').join("")||'<div class="asset-category">Katalog online belum bisa dimuat.</div>';
 }
}
function chooseSceneAssets(i){if(!selectedAssets.length)renderAssets();let count=Math.min(selectedAssets.length,7+(i%4));let pool=selectedAssets.slice();if($("concept")?.value==="farm")pool=pool.filter(a=>/Sapi|Domba|Ayam|Kambing|Bebek|Kandang|Traktor|Tanaman|Jerami|Pakan/.test(a.name));if(!pool.length)pool=selectedAssets;return Array.from({length:Math.min(count,pool.length)},(_,n)=>pool[(i*5+n*2)%pool.length]).map(a=>a.emoji+" "+a.name).join(", ");}
let audioCtx=null,activeOsc=[];
function audioContext(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!audioCtx)audioCtx=new AC();if(audioCtx.state==="suspended")audioCtx.resume();return audioCtx;}
function tone(freq,start,dur,type="sine",gain=.08,slide=0){let a=audioContext();if(!a)return;let o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,start);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),start+dur);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(gain*+$("sfxVolume").value/100,start+.025);g.gain.exponentialRampToValueAtTime(.0001,start+dur);o.connect(g);g.connect(a.destination);o.start(start);o.stop(start+dur+.03);activeOsc.push(o);}
function noise(start,dur,gain=.04,filter=900){let a=audioContext();if(!a)return;let b=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;let s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type="lowpass";f.frequency.value=filter;g.gain.setValueAtTime(gain*+$("sfxVolume").value/100,start);g.gain.exponentialRampToValueAtTime(.0001,start+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(start);s.stop(start+dur);activeOsc.push(s);}
function playSfx(kind){
 if(!$("sfxEnabled").checked)return;let a=audioContext();if(!a)return;let t=a.currentTime;
 if(kind==="wind"){noise(t,1.8,.11,500);tone(95,t,.9,"sine",.025,-25);}
 else if(kind==="footsteps"){for(let i=0;i<4;i++){noise(t+i*.24,.09,.16,180);tone(75,t+i*.24,.08,"sine",.06,-25);}}
 else if(kind==="magic"){tone(660,t,.35,"sine",.1,500);tone(990,t+.12,.5,"sine",.07,350);tone(1320,t+.25,.65,"sine",.05,200);}
 else if(kind==="impact"){noise(t,.28,.25,450);tone(65,t,.25,"triangle",.14,-35);}
 else if(kind==="whoosh"){noise(t,.5,.2,1600);tone(220,t,.42,"sawtooth",.025,400);}
 else if(kind==="birds"){tone(1700,t,.12,"sine",.045,450);tone(2100,t+.18,.14,"sine",.04,-500);tone(1850,t+.42,.12,"sine",.04,350);}
 else if(kind==="suspense"){tone(110,t,1.1,"triangle",.06,-18);tone(116,t+.35,.8,"sine",.04,-10);}
 else if(kind==="chime"){tone(880,t,.4,"sine",.07,220);tone(1320,t+.08,.5,"sine",.04,100);}
 else if(kind==="bell"){tone(1046,t,.65,"sine",.09,-500);tone(1568,t+.04,.48,"sine",.045,-700);}
 else if(kind==="page"){noise(t,.22,.1,2600);tone(420,t+.04,.12,"triangle",.025,-180);}
}
function stopSfx(){activeOsc.forEach(o=>{try{o.stop()}catch(e){}});activeOsc=[];}

let sceneAmbience=[];
function stopSceneAmbience(){sceneAmbience.forEach(n=>{try{n.stop?.();n.disconnect?.()}catch(e){}});sceneAmbience=[];}
function startSceneAmbience(s){stopSceneAmbience();if(!$("sfxEnabled")?.checked)return;const a=audioContext();if(!a)return;const q=((s?.title||"")+" "+(s?.action||"")+" "+$("theme").value).toLowerCase(),buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.3;const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=buf;src.loop=true;f.type="lowpass";f.frequency.value=/air|angin|gunung|hutan|kabut/.test(q)?550:/sungai|pantai|laut|air/.test(q)?1100:360;g.gain.value=(+$("sfxVolume").value/100)*.06;src.connect(f);f.connect(g);g.connect(a.destination);src.start();sceneAmbience.push(src,f,g);if(/hutan|gunung|desa|pagi|kebun|sawah/.test(q)){for(let j=0;j<3;j++)tone(1700+j*190,a.currentTime+1+j*.5,.12,"sine",.02,220);}if(/malam|misteri|gelap|hantu/.test(q))tone(80,a.currentTime,.8,"sine",.025,-10);}

function sfxForScene(s){let q=(s.title+" "+s.action+" "+s.assets+" "+$("theme").value+" "+$("genre").value).toLowerCase();if(/kelas|sekolah|belajar|guru|murid|pelajaran|edukasi|sains|eksperimen|laboratorium/.test(q))return /eksperimen|laboratorium|teknologi/.test(q)?"chime":"bell";if(/halaman|buku|membaca|menulis|catatan/.test(q))return "page";if(/puncak|serang|jatuh|tabrak|ledak|konflik/.test(q))return "impact";if(/rahasia|petunjuk|ajaib|menemukan|misteri/.test(q))return "magic";if(/perjalanan|berjalan|pendakian|rintangan/.test(q))return "footsteps";if(/bahaya|tegang|ancaman|gelap/.test(q))return "suspense";if(/penutup|selesai|dampak/.test(q))return "chime";if(/hutan|burung|kebun|sawah|hewan|alam/.test(q))return "birds";if(/laut|pantai|ombak|sungai/.test(q))return "wind";return "chime";}
function charDescription(){return characters.map(c=>c.name+" ("+c.role+"): "+c.look).join(". ");}
$("generate").onclick=()=>{
 const theme=$("theme").value.trim();if(!theme)return alert("Isi tema, produk, atau ide utama.");
 duration=+$("duration").value;const conceptId=$("concept").value,c=currentConcept(),hero=/superhero|super hero|pahlawan|hero|superman|batman|spiderman|spider-man|iron man|avenger|penyelamat|penjahat|villain/i.test(theme);
 const heroBeats=["Kota dalam bahaya","Pahlawan diperkenalkan","Sinyal darurat","Musuh menyerang","Warga terancam","Kekuatan muncul","Pengejaran dimulai","Serangan pertama","Pahlawan terdesak","Sekutu datang","Rencana penyelamatan","Pertarungan di udara","Serangan balasan","Musuh menguasai kota","Pahlawan bangkit","Pertarungan terakhir","Musuh dikalahkan","Warga diselamatkan","Kota kembali aman","Janji sang pahlawan"];
 const heroActions=["Establishing shot kota modern, sirene menyala dan warga berlarian.","Perkenalkan pahlawan dengan kostum unik, emblem dan pose heroik.","Pahlawan menerima panggilan darurat dari pusat kota.","Penjahat muncul dengan kendaraan atau robot raksasa dan merusak jalan.","Pahlawan melihat warga terjebak lalu berlari menolong mereka.","Energi kekuatan menyala di tangan dan kostum pahlawan.","Pahlawan berlari melintasi gedung, kamera tracking cepat.","Pahlawan menghindari serangan musuh dan membalas dengan gerakan akrobatik.","Pahlawan terpental, jatuh berguling lalu bangkit dengan susah payah.","Rekan pahlawan datang membantu dari sisi lain jalan.","Keduanya menyusun strategi dan menunjuk target musuh.","Pahlawan melompat dari atap dan menghindari proyektil energi.","Rekan mengalihkan perhatian sementara pahlawan menyerang dari belakang.","Musuh mengaktifkan robot besar dan membuat listrik kota padam.","Pahlawan mengingat alasan melindungi kota lalu berdiri tegak.","Duel klimaks dengan dodge, punch, jump dan impact pose yang jelas.","Pahlawan menghancurkan sumber tenaga robot; musuh menyerah.","Pahlawan mengevakuasi warga dan membantu yang terluka.","Warga bersorak saat lampu kota menyala kembali.","Pahlawan berdiri di atas gedung, kamera orbit dan fade out."];
 const heroDialog=["Narator: Malam itu, kota mendadak berada dalam bahaya.","Raka: Aku harus memakai kostumku. Ada yang membutuhkan bantuan!","Operator: Raka, serangan terjadi di pusat kota. Cepat ke sana!","Villain: Kota ini akan menjadi milikku!","Warga: Tolong! Kami terjebak di sini!","Raka: Kekuatan ini harus kupakai untuk melindungi mereka!","Raka: Aku datang! Jangan sampai kehilangan jejaknya!","Villain: Rasakan serangan robot penjagaku!","Raka: Serangannya terlalu kuat... tapi aku belum kalah!","Dina: Raka! Aku datang untuk membantumu!","Dina: Kita harus menghentikan sumber tenaga robot itu.","Raka: Alihkan perhatiannya, aku akan menyerang dari atas!","Dina: Sekarang! Kesempatan kita terbuka!","Villain: Kalian tidak akan bisa menghentikanku!","Raka: Aku tidak akan membiarkan kota ini hancur!","Raka: Ini waktunya mengakhiri semuanya!","Villain: Tidak! Robotku... kekuatannya habis!","Dina: Semua warga sudah aman. Kita berhasil!","Warga: Terima kasih, para pahlawan!","Narator: Seorang pahlawan bukan yang terkuat, tetapi yang berani melindungi."];
 const beats=hero?heroBeats:c.beats,verbs=hero?heroActions:c.verbs;
 renderAssets();const cast=charDescription()||"Two distinct Roblox heroes with different costumes, colors and silhouettes";
 scenes=beats.map((title,i)=>({n:i+1,title,seconds:duration/20,concept:hero?"superhero":conceptId,action:(hero?heroActions[i]:verbs[i])+" Semua visual wajib sesuai tema pengguna: "+theme+". "+(referenceNotes?"Inspirasi referensi (olah ulang, bukan salin): "+referenceNotes+". ":"")+"Animasi karakter harus memperlihatkan aksi tubuh yang terbaca, perpindahan posisi, reaksi dan pose akhir; hindari hanya bergoyang di tempat.",assets:chooseSceneAssets(i),sfx:hero?(i%4===0?"impact":i%3===0?"suspense":"whoosh"):conceptId==="horror"?(i%3===0?"suspense":"wind"):conceptId==="fantasy"?(i%3===0?"magic":"whoosh"):conceptId==="selling"?"chime":conceptId==="farm"?"birds":sfxForScene({title,action:verbs[i]}),dialogue:hero?heroDialog[i]:conceptDialogue(conceptId,i,theme),voiceStyle:c.voice,visualStyle:hero?"Roblox 3D superhero action, distinct hero and villain costumes, modern city, dynamic chase, combat choreography, cinematic camera":c.visual,prompt:"Roblox 3D "+(hero?"superhero action film":c.name)+". TOPIK UTAMA WAJIB: "+theme+". Scene "+(i+1)+": "+title+". "+(hero?heroActions[i]:verbs[i])+" Character consistency: "+cast+". Every scene must use relevant locations, props, costumes and actions. Vertical 9:16, cinematic lighting, no text, no watermark."}));
 timelineSelectedScene=0;renderScenes();draw(0);$("sceneCount").textContent="20 scene · "+duration+" detik · "+(hero?"Superhero action":c.name);$("projectStatus").textContent=(hero?"Cerita superhero":"Konsep "+c.name)+" dibuat berdasarkan tema yang kamu masukkan."+(referenceNotes?" Dengan inspirasi referensi.":"");goTab("scenes");
};

$("generateSmart")?.addEventListener("click",async()=>{
 const theme=$("theme").value.trim(),endpoint=$("voiceWorkerUrl")?.value.trim(),btn=$("generateSmart"),status=$("aiDirectorStatus")||$("projectStatus");
 if(!theme){status.textContent="⚠️ Isi tema cerita terlebih dahulu.";return;}
 btn.disabled=true;btn.textContent="⏳ Hybrid AI sedang bekerja…";
 // Clear previous storyboard and its cached scene voices before generating a new project.
 if(typeof generatedSceneAudio!=="undefined"){generatedSceneAudio.forEach(url=>{if(url)URL.revokeObjectURL(url)});generatedSceneAudio=[];}
 scenes=[];timelineSelectedScene=0;renderScenes();draw(0);
 $("sceneCount").textContent="Menunggu cerita baru…";
 status.textContent="Tema baru: "+theme+". Mencoba Cloud AI; jika tidak tersedia, beralih ke Local AI di perangkat…";
 try{
  const request={mode:"story",theme,genre:$("genre").value,concept:$("concept").value,duration:Number($("duration").value),cast:charDescription(),reference:referenceNotes};
  let data=null,engine="Local Story Engine";
  if(endpoint&&/^https:\/\/.+workers\.dev\/?$/i.test(endpoint)){
   try{const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(request)});const cloud=await res.json();if(!res.ok||!cloud.story)throw new Error(cloud.error||"Cloud AI tidak tersedia.");data=cloud;engine="Gemini Cloud + Google Search";}
   catch(cloudError){status.textContent="Cloud AI tidak tersedia ("+String(cloudError.message||cloudError).slice(0,150)+"). Beralih ke Local AI…";}
  }
  if(!data&&window.AndroidLocalAI&&typeof window.AndroidLocalAI.generateStory==="function"){
   try{const local=await window.AndroidLocalAI.generateStory(JSON.stringify(request));data=typeof local==="string"?JSON.parse(local):local;engine="Bundled Android AI Model";}
   catch(nativeError){console.warn("Bundled Android model unavailable:",nativeError);}
  }
  if(!data&&window.LocalStoryboardEngine){data={story:window.LocalStoryboardEngine.generateStory(request),researchSummary:"Mode offline: storyboard dibuat oleh Local Story Engine. Riset web tidak tersedia tanpa internet."};engine="Local Offline Engine";}
  if(!data||!data.story)throw new Error("Cloud AI dan Local AI tidak tersedia. Periksa apakah local-ai.js berhasil dimuat.");
  const story=data.story;
  const researchPanel=$("researchPanel"),researchSummary=$("researchSummary"),researchSources=$("researchSources");
  if(researchPanel){researchPanel.classList.remove("hidden");if(researchSummary)researchSummary.textContent=data.researchSummary||"Riset web tidak mengembalikan ringkasan.";if(researchSources){researchSources.replaceChildren();(data.researchSources||[]).forEach(src=>{const link=document.createElement("a");link.href=src.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=src.title||src.url;researchSources.appendChild(link);});}}
  const items=story.scenes.slice(0,30),total=items.length;duration=Number($("duration").value);const rawSceneSeconds=items.map(x=>Math.max(1,Number(x.seconds)||duration/total));const rawSecondsTotal=rawSceneSeconds.reduce((a,b)=>a+b,0);
  scenes=items.map((x,i)=>({n:i+1,title:String(x.title||("Scene "+(i+1))),seconds:rawSceneSeconds[i]*duration/rawSecondsTotal,concept:$("concept").value,action:String(x.action||"")+ " Kamera: "+String(x.camera||"cinematic medium shot")+". Gerakan: "+String(x.motion||"natural character acting")+". Lokasi dan aset harus sesuai tema: "+theme+".",assets:Array.isArray(x.assets)?x.assets.join(", "):String(x.assets||""),sfx:String(x.sfx||"wind"),dialogue:String(x.dialogue||""),voiceStyle:currentConcept().voice,visualStyle:"Roblox 3D story-specific cinematic animation",prompt:"Roblox 3D animation. Tema: "+theme+". Scene "+(i+1)+": "+String(x.title||"")+". Aksi: "+String(x.action||"")+". Kamera: "+String(x.camera||"")+". Gerakan: "+String(x.motion||"")+". Aset: "+(Array.isArray(x.assets)?x.assets.join(", "):String(x.assets||""))+". Jaga konsistensi karakter: "+charDescription()+". No unrelated environment, no text, no watermark."}));
  timelineSelectedScene=0;renderScenes();draw(0);$("sceneCount").textContent=total+" scene · "+duration+" detik · AI Director";status.textContent="✓ "+(story.title||"Storyboard selesai")+". "+(story.logline||"Cerita berhasil dibuat.")+" Mesin: "+engine+". "+(engine==="Local Offline Engine"?"Mode offline aktif; riset internet tidak dilakukan.":"")+" Buka tab Scene editor untuk melihat hasil.";goTab("scenes");renderAssets();
 }catch(e){status.textContent="❌ Hybrid AI: "+(e.message||"Terjadi kesalahan")+". Local Story Engine juga tidak tersedia.";}
 finally{btn.disabled=false;btn.textContent="🧠 Buat dengan Hybrid AI";}
});
$("readReference")?.addEventListener("click",async()=>{
 const url=$("referenceUrl").value.trim(),endpoint=$("voiceWorkerUrl")?.value.trim();
 if(!/^https?:\/\//i.test(url))return alert("Masukkan link halaman web yang valid.");
 if(!endpoint||!/^https:\/\/.+workers\.dev\/?$/i.test(endpoint))return alert("Isi alamat Cloudflare Worker di tab Preview & Audio terlebih dahulu.");
 const btn=$("readReference"),status=$("referenceStatus"),box=$("referenceSummary");
 btn.disabled=true;btn.textContent="⏳ Membaca halaman…";status.textContent="Mengambil teks halaman publik. Tunggu…";
 try{
  const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"reference",url})});
  const data=await res.json();if(!res.ok)throw new Error(data.error||"Gagal membaca halaman.");
  referenceNotes=String(data.text||"").slice(0,6500);
  if(!referenceNotes)throw new Error("Tidak ditemukan teks yang bisa dibaca pada halaman tersebut.");
  box.classList.remove("hidden");box.textContent="Referensi berhasil dibaca: "+(data.title||url)+"\n\n"+referenceNotes.slice(0,1200)+(referenceNotes.length>1200?"…":"");
  status.textContent="Berhasil membaca "+(data.characters||referenceNotes.length)+" karakter. Poin referensi akan dipakai saat membuat cerita.";
  if(!$("theme").value.trim())$("theme").value=data.title||"Cerita terinspirasi referensi";
 }catch(e){status.textContent="Tidak dapat membaca: "+e.message+" Beberapa situs memblokir akses otomatis atau memerlukan login.";}
 finally{btn.disabled=false;btn.textContent="📖 Baca referensi";}
});
$("clearReference")?.addEventListener("click",()=>{referenceNotes="";$("referenceUrl").value="";$("referenceSummary").classList.add("hidden");$("referenceStatus").textContent="Referensi dihapus.";});


let timelineSelectedScene=0;
function sceneStartAt(index){let total=0;for(let i=0;i<index&&i<scenes.length;i++)total+=Math.max(1,Number(scenes[i].seconds)||duration/Math.max(1,scenes.length));return total;}
function sceneTotalDuration(){return scenes.reduce((sum,s)=>sum+Math.max(1,Number(s.seconds)||duration/Math.max(1,scenes.length)),0)||duration;}
function sceneIndexAt(seconds){let elapsed=0;for(let i=0;i<scenes.length;i++){elapsed+=Math.max(1,Number(scenes[i].seconds)||duration/Math.max(1,scenes.length));if(seconds<elapsed)return i;}return Math.max(0,scenes.length-1);}
function clockText(seconds){const n=Math.max(0,Math.floor(seconds));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
function updateDialogueMonitor(index){const s=scenes[index];if(!s)return;const parsed=parseDialogue(s.dialogue||"");$("timelineSceneLabel").textContent="SCENE "+String(index+1).padStart(2,"0")+" / "+scenes.length;$("dialogueSpeaker").textContent=parsed.kind==="narrator"?"NARATOR":"DIALOG";$("timelineDialogue").textContent=parsed.text||"Belum ada dialog.";$("timelineAction").textContent=s.action||"";const who=$("subtitleSpeaker"),sub=$("subtitleText");if(who)who.textContent=parsed.kind==="narrator"?"NARATOR":"AKTOR";if(sub)sub.textContent=parsed.text||" ";}
function renderDirectorTimeline(){const track=$("timelineTrack");if(!track)return;if(!scenes.length){track.innerHTML='<div class="timeline-empty">Generate cerita untuk membuat timeline.</div>';return;}const total=sceneTotalDuration();$("timelineSeek").max=total;$("timelineEnd").textContent=clockText(total);track.innerHTML=scenes.map((s,i)=>'<button type="button" class="timeline-segment '+(i===timelineSelectedScene?'active':'')+'" data-timeline-scene="'+i+'"><b>SC '+String(i+1).padStart(2,"0")+'</b><span>'+String(s.title||"Scene").replace(/[<>]/g,"")+'</span></button>').join("");track.querySelectorAll("[data-timeline-scene]").forEach(btn=>btn.addEventListener("click",()=>selectTimelineScene(Number(btn.dataset.timelineScene),true)));updateDialogueMonitor(Math.min(timelineSelectedScene,scenes.length-1));}
function selectTimelineScene(index,preview){if(!scenes.length)return;timelineSelectedScene=Math.max(0,Math.min(scenes.length-1,index));const start=sceneStartAt(timelineSelectedScene);$("timelineSeek").value=start;$("timelineClock").textContent=clockText(start);renderDirectorTimeline();if(preview){stop();speechRun++;if("speechSynthesis"in window)speechSynthesis.cancel();goTab("render");setupPreview3D();makePreviewScene(timelineSelectedScene);renderPreview3D(start,timelineSelectedScene);speakSceneAt(timelineSelectedScene);$("timelineHint").textContent="Preview scene "+(timelineSelectedScene+1)+" · dialog dimulai.";}}
$("timelineSeek")?.addEventListener("input",e=>{if(!scenes.length)return;const t=Number(e.target.value),idx=sceneIndexAt(t);timelineSelectedScene=idx;$("timelineClock").textContent=clockText(t);updateDialogueMonitor(idx);$("timelineTrack")?.querySelectorAll(".timeline-segment").forEach((el,i)=>el.classList.toggle("active",i===idx));stop();speechRun++;if("speechSynthesis"in window)speechSynthesis.cancel();goTab("render");setupPreview3D();makePreviewScene(idx);renderPreview3D(t,idx);$("timelineHint").textContent="Posisi "+clockText(t)+" · Scene "+(idx+1);});
$("timelinePrev")?.addEventListener("click",()=>selectTimelineScene(timelineSelectedScene-1,true));
$("timelineNext")?.addEventListener("click",()=>selectTimelineScene(timelineSelectedScene+1,true));
$("timelinePlay")?.addEventListener("click",()=>{
 if(!scenes.length)return;
 stop();speechRun++;if("speechSynthesis"in window)speechSynthesis.cancel();
 goTab("render");setupPreview3D();const idx=timelineSelectedScene,start=sceneStartAt(idx),length=Math.max(1,Number(scenes[idx].seconds)||duration/scenes.length);
 makePreviewScene(idx);speakSceneAt(idx);playSfx(scenes[idx].sfx);startSceneAmbience(scenes[idx]);previewMixerLast=0;
 const began=performance.now();
 const frame=now=>{const local=Math.min(length,(now-began)/1000),absolute=start+local;renderPreview3D(absolute,idx);updateTimelinePlayback(absolute,idx);if(local<length)raf=requestAnimationFrame(frame);else{raf=null;stopSfx();}};
 raf=requestAnimationFrame(frame);
 $("timelineHint").textContent="Memutar scene "+(idx+1)+" bersama dialog.";
});
function updateTimelinePlayback(t,index){timelineSelectedScene=index;$("timelineSeek").value=t;$("timelineClock").textContent=clockText(t);updateDialogueMonitor(index);$("timelineTrack")?.querySelectorAll(".timeline-segment").forEach((el,i)=>el.classList.toggle("active",i===index));}
function renderScenes(){$("sceneList").innerHTML=scenes.length?scenes.map((s,i)=>'<div class="scene-card '+(i===timelineSelectedScene?"selected-scene":"")+'"><strong>Scene '+s.n+' · '+s.title+' · '+s.seconds+' detik</strong><p class="scene-visual">'+s.action+'</p><p class="scene-dialogue"><b>Dialog:</b> '+s.dialogue+'</p><button class="secondary" data-preview-scene="'+i+'">▶ Preview</button><button class="secondary" data-edit="'+i+'">Edit scene</button><button class="secondary" data-copy="'+i+'">Salin prompt</button></div>').join(""):'<div class="empty">Buat cerita terlebih dahulu.</div>';document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editScene(+b.dataset.edit));document.querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>copyText(scenes[+b.dataset.copy].prompt));document.querySelectorAll("[data-preview-scene]").forEach(b=>b.onclick=()=>selectTimelineScene(+b.dataset.previewScene,true));renderDirectorTimeline();}
function editScene(i){editing=i;let s=scenes[i];$("editTitle").textContent="Edit Scene "+s.n;$("editName").value=s.title;$("editAction").value=s.action;$("editDialogue").value=s.dialogue;$("editPrompt").value=s.prompt;$("editor").classList.remove("hidden");}
$("saveScene").onclick=()=>{if(editing<0)return;let s=scenes[editing];s.title=$("editName").value;s.action=$("editAction").value;s.dialogue=$("editDialogue").value;s.prompt=$("editPrompt").value;renderScenes();$("editor").classList.add("hidden");draw(0);selectTimelineScene(editing,false);};
$("closeEditor").onclick=()=>$("editor").classList.add("hidden");
let pendingImage="";$("charImage").onchange=e=>{let f=e.target.files[0];if(!f)return;let reader=new FileReader();reader.onload=()=>{pendingImage=reader.result;$("charPreview").src=pendingImage;$("charPreview").classList.remove("hidden")};reader.readAsDataURL(f)};
$("addCharacter").onclick=()=>{let name=$("charName").value.trim(),look=$("charLook").value.trim();if(!name||!look)return alert("Isi nama dan deskripsi karakter.");characters.push({name,role:$("charRole").value,look,image:pendingImage});pendingImage="";$("charImage").value="";$("charPreview").classList.add("hidden");renderCharacters();$("projectStatus").textContent="Karakter tersimpan dan akan ditambahkan ke prompt scene berikutnya."};
function renderCharacters(){$("characterList").innerHTML=characters.map((c,i)=>'<div class="char-card">'+(c.image?'<img src="'+c.image+'" alt="">':'<div class="thumb">🧍</div>')+'<div><b>'+c.name+'</b><div class="muted">'+c.role+'</div><div class="muted">'+c.look+'</div><button class="secondary" data-remove="'+i+'">Hapus</button></div></div>').join("");document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{characters.splice(+b.dataset.remove,1);renderCharacters()});}
$("copyPrompts").onclick=()=>{if(!scenes.length)return alert("Generate scene dulu.");copyText(scenes.map(s=>"SCENE "+s.n+" - "+s.title+"\n"+s.prompt+"\nDialog: "+s.dialogue).join("\n\n"))};
async function copyText(t){try{await navigator.clipboard.writeText(t);alert("Teks berhasil disalin.")}catch(e){prompt("Salin teks berikut:",t)}}
function projectData(){return {theme:$("theme").value,genre:$("genre").value,duration,characters,scenes,selectedAssets};}
$("save").onclick=()=>{try{localStorage.setItem("robloxStudioV2",JSON.stringify(projectData()));$("projectStatus").textContent="Proyek tersimpan di perangkat ini."}catch(e){alert("Penyimpanan penuh. Hapus gambar referensi besar atau simpan lebih sedikit karakter.")}};
$("load").onclick=()=>{try{let p=JSON.parse(localStorage.getItem("robloxStudioV2"));if(!p)return alert("Belum ada proyek tersimpan.");$("theme").value=p.theme;$("genre").value=p.genre;$("duration").value=p.duration;duration=p.duration;characters=p.characters||[];scenes=p.scenes||[];renderCharacters();renderScenes();$("sceneCount").textContent=scenes.length+" scene · "+duration+" detik";draw(0);alert("Proyek berhasil dimuat.")}catch(e){alert("Gagal memuat proyek.")}};
$("exportJson").onclick=()=>{let blob=new Blob([JSON.stringify(projectData(),null,2)],{type:"application/json"});download(blob,"roblox-storyboard.json")};
function download(blob,name){let a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function draw(t=0){
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 const count=Math.max(1,scenes.length),idx=scenes.length?Math.min(count-1,Math.floor((t%duration)/(duration/count))):0;
 const s=scenes[idx]||{title:"GENERATE STORY",action:"Buat cerita untuk memulai",dialogue:""};
 const local=(t%(duration/count))/(duration/count);
 const text=(s.title+" "+s.action+" "+$("theme").value).toLowerCase();
 const night=/malam|gelap|misteri|rahasia|bahaya|kabut/.test(text),water=/pantai|laut|air|sungai/.test(text),city=/kota|gedung|sekolah/.test(text);
 const sky=ctx.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,night?"#111b3c":water?"#5c9ec0":city?"#87a9c8":"#4e82ad");
 sky.addColorStop(.68,night?"#48506c":water?"#b1cbd0":"#d7a58e");sky.addColorStop(1,"#24334a");
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 // Sun / moon and distant landscape
 ctx.fillStyle=night?"#e8e5cf":"#ffe2a0";ctx.beginPath();ctx.arc(night?285:72,night?125:145,night?24:34,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=night?"#26344c":"#526c78";ctx.beginPath();ctx.moveTo(0,390);ctx.lineTo(65,255);ctx.lineTo(125,350);ctx.lineTo(220,205);ctx.lineTo(315,370);ctx.lineTo(360,275);ctx.lineTo(360,470);ctx.lineTo(0,470);ctx.fill();
 ctx.fillStyle=water?"#397f9b":night?"#172c35":"#294b3b";ctx.fillRect(0,430,w,210);
 if(water){ctx.fillStyle="#76b9c4";for(let i=0;i<6;i++){ctx.fillRect((i*73+(t*24)%73)-30,475+i*22,48,3);}}
 else if(city){for(let i=0;i<5;i++){ctx.fillStyle="#43566b";ctx.fillRect(i*78,340-(i%2)*45,55,100+(i%2)*45);ctx.fillStyle="#e9d99a";ctx.fillRect(i*78+12,355-(i%2)*45,9,13);ctx.fillRect(i*78+32,355-(i%2)*45,9,13);}}
 else {for(let i=0;i<7;i++){let x=i*62-12;ctx.fillStyle="#674b39";ctx.fillRect(x+15,390,10,65);ctx.fillStyle=night?"#214b49":"#34745a";ctx.beginPath();ctx.moveTo(x,405);ctx.lineTo(x+20,335-(i%3)*18);ctx.lineTo(x+42,405);ctx.fill();}}
 // Scene-specific props
 if(/tenda|camp|istirahat|berkemah/.test(text)){ctx.fillStyle="#d18b4c";ctx.beginPath();ctx.moveTo(235,430);ctx.lineTo(290,345);ctx.lineTo(345,430);ctx.fill();ctx.fillStyle="#26364c";ctx.fillRect(285,390,7,40);}
 if(/api unggun|api|hangat/.test(text)){ctx.fillStyle="#f28a32";ctx.beginPath();ctx.moveTo(75,435);ctx.lineTo(92,385);ctx.lineTo(110,435);ctx.fill();ctx.fillStyle="#ffd45c";ctx.fillRect(89,415,8,18);}
 if(/kabut|misteri|rahasia|menemukan|petunjuk/.test(text)){ctx.fillStyle="rgba(230,239,245,.22)";for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse((i*105+(t*9)%105)-25,300+i*42,95,22,0,0,Math.PI*2);ctx.fill();}}
 // Two blocky Roblox actors; their positions and poses vary by scene.
 const move=Math.sin(t*2.2)*18,step=Math.sin(local*Math.PI*2)*13;
 function actor(x,shirt,offset,turn){
  const bob=Math.abs(Math.sin(t*7+offset))*4,px=x+move*(offset?-.45:1)+step*(offset?-.5:1);
  ctx.fillStyle="#182238";ctx.fillRect(px-16,510+bob,14,70);ctx.fillRect(px+3,510+bob,14,70);
  ctx.fillStyle="#202a3c";ctx.fillRect(px-17,575+bob,15,8);ctx.fillRect(px+3,575+bob,15,8);
  ctx.fillStyle=shirt;ctx.fillRect(px-25,435+bob,50,76);
  ctx.fillStyle="#e9b88d";ctx.fillRect(px-22,378+bob,44,48);
  ctx.fillStyle=offset?"#3a2c25":"#151d31";ctx.fillRect(px-23,370+bob,46,13);
  ctx.fillStyle="#111827";ctx.fillRect(px-12,397+bob,5,6);ctx.fillRect(px+8,397+bob,5,6);
  ctx.fillStyle=shirt;ctx.fillRect(px+(turn?22:-31),443+bob,10,48);
 }
 const positions=[145,235];
 actor(positions[0], "#20a5a1",0,idx%2===0);actor(positions[1],"#e0a13b",1,idx%3===0);
 // Cinematic title and readable scene information
 ctx.fillStyle="rgba(9,17,31,.68)";ctx.fillRect(12,24,336,100);
 ctx.fillStyle="#ffffff";ctx.textAlign="center";ctx.font="bold 17px system-ui";
 ctx.fillText("SCENE "+String(idx+1).padStart(2,"0")+" / "+count,180,52);
 ctx.font="bold 16px system-ui";ctx.fillText(s.title.slice(0,34),180,79);
 ctx.font="12px system-ui";ctx.fillStyle="#dce7f5";ctx.fillText("ROBLOX STORY ANIMATIC",180,103);
 ctx.fillStyle="rgba(9,17,31,.72)";ctx.fillRect(12,600,336,28);
 ctx.font="11px system-ui";ctx.fillStyle="#fff";ctx.fillText((s.dialogue||s.action||"").replace(/^(Narator|Tokoh utama|Sahabat|Raka|Dina):\s*/i,"").slice(0,48),180,619);
}
function stop(){if(raf)cancelAnimationFrame(raf);raf=null;if("speechSynthesis"in window)speechSynthesis.cancel();}
let syncSpeechEnabled=true;
let generatedSceneAudio=[],activeSceneAudio=null;
function speakSceneAt(index){
 const line=parseDialogue(scenes[index]?.dialogue||"");
 if(activeSceneAudio){activeSceneAudio.pause();activeSceneAudio.currentTime=0;activeSceneAudio=null;}
 if(generatedSceneAudio[index]){
  if("speechSynthesis"in window)speechSynthesis.cancel();
  activeSceneAudio=new Audio(generatedSceneAudio[index]);activeSceneAudio.play().catch(()=>{});return;
 }
 if(!syncSpeechEnabled||!("speechSynthesis"in window))return;
 speechSynthesis.cancel();if(!line.text)return;
 const utter=new SpeechSynthesisUtterance(line.text);const nv=chosenVoice("narratorVoice",null),av=chosenVoice("actorVoice",nv);
 utter.lang="id-ID";utter.voice=line.kind==="narrator"?nv:(av||nv);
 utter.rate=Number($("speechRate")?.value||.96);utter.pitch=line.kind==="narrator"?.94:1.04;
 speechSynthesis.speak(utter);
}
function animateSceneInteraction(t,index){
 const s=scenes[index]||{},text=(s.title+" "+s.action+" "+(s.assets||"")+" "+(s.dialogue||"")).toLowerCase(),actors=preview3D.actors;if(!actors.length)return;
 const len=Math.max(1,Number(s.seconds)||duration/Math.max(1,scenes.length)),phase=Math.max(0,Math.min(1,(t-sceneStartAt(index))/len));
 const run=/lari|berlari|mengejar|melarikan/.test(text),walk=/berjalan|perjalanan|menuju|menyeberang|mendekat/.test(text),jump=/melompat|loncat|terbang/.test(text),fight=/bertarung|menyerang|memukul|duel|menghindar/.test(text),plant=/memilih benih|pilih benih|menanam|menabur|menyemai|bibit|benih|menanamkan/.test(text),water=/menyiram|menyirami|mengairi/.test(text),harvest=/memanen|panen|memetik|mengumpulkan hasil/.test(text),work=plant||water||harvest||/memeriksa|pengecekan|mengecek|mengambil|memberi pakan|memperbaiki|membersihkan|memupuk|menggali/.test(text),talk=/berbicara|berdialog|menjelaskan|menyapa|bertemu/.test(text),rescue=/menolong|menyelamatkan|mengangkat|evakuasi/.test(text);
 actors.forEach((actor,i)=>{
  const side=i===0?-1:1,base=i===0?-1.7:1.7,cycle=t*(run?10:walk?6:2.2)+i*Math.PI;
  const stride=Math.sin(cycle),bob=Math.abs(Math.sin(cycle*1.0))*(run?.12:walk?.055:.025);
  let x=base,z=i===0?.7:-.7,y=0;
  if(run||walk){x+=side*(phase-.5)*(run?4.4:2.2);z+=Math.sin(cycle*.5)*.18;}
  if(jump)y=Math.max(0,Math.sin(phase*Math.PI)*1.65);
  if(fight){x+=side*(.3+Math.sin(t*5+i)*.22);z+=Math.cos(t*7+i)*.28;}
  if(rescue&&i===0){x=-.55+phase*.55;z=.1;}
  actor.position.set(x,y+bob,z);actor.rotation.y=(i===0?-.12:.12)+(talk?Math.sin(t*1.8+i)*.14:Math.sin(t*1.2+i)*.06);
  const L=actor.userData.limbs;if(L&&actor.userData.isProceduralAvatar){
   const leg=run?stride*1.05:walk?stride*.65:0;L.leftLeg.rotation.x=leg;L.rightLeg.rotation.x=-leg;
   L.leftArm.rotation.x=run?-stride*.9:walk?-stride*.45:talk?-.75+Math.sin(t*3+i)*.16:plant?-.9+Math.sin(t*3.2+i)*.16:water?-.65+Math.sin(t*4+i)*.28:harvest?-.95+Math.sin(t*3.6+i)*.22:work?-.85+Math.sin(t*4)*.22:Math.sin(t*1.4+i)*.035;
   L.rightArm.rotation.x=run?stride*.9:walk?stride*.45:talk?-.45+Math.sin(t*2.5+i)*.22:plant?-1.25+Math.sin(t*3.2+i+1)*.18:water?-1.4+Math.sin(t*4+i+1)*.3:harvest?-1.5+Math.sin(t*3.6+i+1)*.24:work?-1.2+Math.sin(t*4+1)*.28:Math.sin(t*1.3+i)*.04;
   L.leftArm.rotation.z=fight?-.25:0;L.rightArm.rotation.z=fight?-.45:0;
   if(fight){L.rightArm.rotation.x=-1.8*Math.max(0,Math.sin(t*7));L.leftArm.rotation.x=-.8;}
   if(jump){L.leftArm.rotation.x=-2.2;L.rightArm.rotation.x=-2.2;}
   if(rescue){L.leftArm.rotation.x=-1.1;L.rightArm.rotation.x=-1.35;}
   if(/menunjuk|menemukan|menunjukkan/.test(text))L.rightArm.rotation.x=-1.55+Math.sin(t*2)*.12;
   if(/merayakan|bersorak|berhasil/.test(text)){L.leftArm.rotation.x=-2.5;L.rightArm.rotation.x=-2.5;}
   if(L.torso)L.torso.rotation.x=run?-.12:(plant||water||harvest)?(.18+Math.sin(t*3+i)*.05):work?.08:Math.sin(t*1.4+i)*.025;
   if((plant||water||harvest)&&L.head)L.head.rotation.x=.16+Math.sin(t*2.5+i)*.08;
   if(L.head)L.head.rotation.y=Math.sin(t*1.1+i)*.12;
  }
 });
 const cam=preview3D.camera,orbit=t*.22;
 let targetX=0,targetY=1.25,targetZ=0,dist=4.8,height=3.1;
 if(run||fight){dist=4.7;height=2.9;targetX=Math.sin(t*.8)*.2;}
 else if(jump){dist=5.0;height=3.6;targetY=1.5;}
 else if(talk){dist=4.6;height=2.8;targetY=1.35;}
 else if(index%3===0){dist=5.2;height=3.3;}
 else if(index%3===1){dist=4.8;height=3.0;}
 const desired=new THREE.Vector3(targetX+Math.sin(orbit)*dist*.62,height,targetZ+Math.cos(orbit)*dist);
 cam.position.lerp(desired,.045);cam.lookAt(targetX,targetY,targetZ);
 preview3D.ambient?.forEach(item=>{if(item.type==="tree")item.object.rotation.z=Math.sin(t*.8+item.phase)*.025;if(item.type==="firelight")item.object.intensity=1.6+Math.sin(t*11)*.55;if(item.type==="particles")item.object.rotation.y=t*.025;if(item.type==="beetle"){item.object.position.x+=Math.sin(t*1.7+item.phase)*.002;item.object.rotation.y=Math.sin(t*2+item.phase)*.35;}if(item.type==="rain")item.object.position.y=-((t*5)%3);if(item.type==="beetle"){item.object.position.x+=Math.sin(t*1.8+item.phase)*.002;item.object.position.y=.96+Math.sin(t*5+item.phase)*.08;item.object.rotation.y=t*.9+item.phase;}});
}
$("play").onclick=()=>{
 if(!scenes.length)return alert("Generate scene dulu.");
 if(!window.THREE)return alert("Three.js belum termuat. Periksa koneksi lalu refresh.");
 goTab("render");stop();speechRun++;if("speechSynthesis"in window)speechSynthesis.cancel();
 if(!setupPreview3D())return;
 const host=$("scene3dPreview");if(host.clientWidth===0){setTimeout(()=>$("play").click(),250);return;}
 const start=performance.now();let last=-1;
 const frame=now=>{
  const t=(now-start)/1000,index=sceneIndexAt(t);
  if(index!==last){last=index;makePreviewScene(index);playSfx(scenes[index].sfx);speakSceneAt(index);}
  renderPreview3D(t,index);updateTimelinePlayback(t,index);
  $("progressBar").style.width=Math.min(100,t/sceneTotalDuration()*100)+"%";
  $("timeLabel").textContent=fmt(Math.min(t,sceneTotalDuration()))+" / "+fmt(sceneTotalDuration());
  if(t<sceneTotalDuration())raf=requestAnimationFrame(frame);
  else{raf=null;stopSfx();if("speechSynthesis"in window)speechSynthesis.cancel();$("scene3dCaption").textContent="Preview 3D dan dialog selesai. Tekan Putar preview untuk mengulang.";}
 };
 raf=requestAnimationFrame(frame);
};
$("stop").onclick=()=>{stop();stopSfx();draw(0);$("progressBar").style.width="0%";$("timeLabel").textContent="00:00 / "+fmt(duration)};
$("testSfx").onclick=()=>playSfx("magic");$("stopSfx").onclick=stopSfx;$("theme").addEventListener("input",renderAssets);renderAssets();
function fmt(t){return String(Math.floor(t/60)).padStart(2,"0")+":"+String(Math.floor(t%60)).padStart(2,"0")}

// Voice director: separate narrator and actor delivery using installed Indonesian voices.
let availableVoices=[];
function refreshVoices(){
 if(!("speechSynthesis" in window)){ $("voiceStatus").textContent="Browser ini tidak mendukung pembacaan suara.";return; }
 availableVoices=speechSynthesis.getVoices();
 const idVoices=availableVoices.filter(v=>/^id(-|$)/i.test(v.lang));
 ["narratorVoice","actorVoice"].forEach((id,index)=>{
  const el=$(id);if(!el)return;const previous=el.value;
  el.innerHTML='<option value="auto">Suara Indonesia '+(index===0?'terbaik':'berbeda')+' otomatis</option>';
  idVoices.forEach(v=>{const o=document.createElement("option");o.value=v.name;o.textContent=v.name+" · "+v.lang;el.appendChild(o)});
  if([...el.options].some(o=>o.value===previous))el.value=previous;
 });
 $("voiceStatus").textContent=idVoices.length
  ? idVoices.length+" suara Bahasa Indonesia ditemukan di perangkat. Pilih suara yang terdengar paling alami."
  : "Belum ada suara Bahasa Indonesia terdeteksi. Pasang/aktifkan Indonesian Text-to-Speech di pengaturan Android.";
}
if("speechSynthesis" in window){refreshVoices();speechSynthesis.onvoiceschanged=refreshVoices;}
function chosenVoice(id,avoid){
 const selected=$(id)?.value;
 if(selected&&selected!=="auto")return availableVoices.find(v=>v.name===selected)||null;
 const idVoices=availableVoices.filter(v=>/^id(-|$)/i.test(v.lang));
 return idVoices.find(v=>v!==avoid&&(/natural|enhanced|premium|google/i.test(v.name)))||idVoices.find(v=>v!==avoid)||null;
}
function speakLine(text,kind){
 return new Promise(resolve=>{
  const u=new SpeechSynthesisUtterance(String(text||"").replace(/^(Narator|Raka|Dina|Tokoh utama|Sahabat)\s*:\s*/i,"").trim());
  const narrator=kind==="narrator",style=$("narratorStyle")?.value||"story";
  const nVoice=chosenVoice("narratorVoice",null),aVoice=chosenVoice("actorVoice",nVoice);
  u.lang="id-ID";u.voice=narrator?nVoice:aVoice||nVoice;
  u.rate=narrator?Number($("speechRate")?.value||.96):Math.min(1.04,Number($("speechRate")?.value||.96)+.02);
  u.pitch=narrator?(style==="dramatic"?.88:style==="warm"?.98:.93):1.04;
  u.volume=1;u.onend=resolve;u.onerror=resolve;speechSynthesis.speak(u);
 });
}
function parseDialogue(line){
 const m=String(line||"").match(/^([^:]{1,24}):\s*(.*)$/);
 if(!m)return {kind:"actor",text:line};
 return {kind:/narator/i.test(m[1])?"narrator":"actor",text:m[2]};
}
let speechRun=0;
async function playFullVoice(){
 if(!scenes.length)return alert("Buat cerita terlebih dahulu.");
 if(!("speechSynthesis"in window))return alert("Text-to-speech tidak tersedia di browser ini.");
 speechSynthesis.cancel();const run=++speechRun;
 $("voiceStatus").textContent="Narasi dan dialog sedang diputar…";
 for(const scene of scenes){
  if(run!==speechRun)break;
  const line=parseDialogue(scene.dialogue);
  if(line.text)await speakLine(line.text,line.kind);
 }
 if(run===speechRun)$("voiceStatus").textContent="Narasi dan dialog selesai diputar.";
}
$("speak").onclick=()=>{const p=$("aiVoicePlayer");if(p&&p.src){p.play();return;}playFullVoice();};
$("stopSpeech").onclick=()=>{speechRun++;speechSynthesis.cancel();$("voiceStatus").textContent="Suara dihentikan.";};
$("testNarrator").onclick=()=>{speechSynthesis.cancel();speakLine("Di balik kabut Gunung Lawu, sebuah rahasia menunggu untuk ditemukan.","narrator");};
$("testActor").onclick=()=>{speechSynthesis.cancel();speakLine("Ayo, kita cari tahu apa yang ada di balik kabut itu!","actor");};

$("exportVideo").onclick=()=>{if(!scenes.length)return alert("Generate scene dulu.");if(!canvas.captureStream||!window.MediaRecorder)return alert("Browser belum mendukung rekaman canvas. Gunakan Chrome terbaru.");stop();let stream=canvas.captureStream(24),mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm",rec;try{rec=new MediaRecorder(stream,{mimeType:mime})}catch(e){return alert("Perekam tidak tersedia.")}let chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{download(new Blob(chunks,{type:"video/webm"}),"roblox-animatic.webm");$("projectStatus").textContent="Video WebM berhasil dibuat. Konversi ke MP4 melalui editor video Android.";};rec.start();let start=performance.now();function frame(now){let t=(now-start)/1000;draw(Math.min(t,duration));$("progressBar").style.width=Math.min(100,t/duration*100)+"%";$("timeLabel").textContent=fmt(Math.min(t,duration))+" / "+fmt(duration);if(t<duration)requestAnimationFrame(frame);else rec.stop()}requestAnimationFrame(frame)};
// Procedural Roblox-style 3D asset library and scene builder.
const THREE_ASSETS=[
 {id:"pine",name:"Pohon pinus",cat:"Nature",emoji:"🌲"},{id:"oak",name:"Pohon rindang",cat:"Nature",emoji:"🌳"},{id:"rock",name:"Batu",cat:"Nature",emoji:"🪨"},{id:"bush",name:"Semak",cat:"Nature",emoji:"🌿"},
 {id:"tent",name:"Tenda",cat:"Props",emoji:"⛺"},{id:"campfire",name:"Api unggun",cat:"Props",emoji:"🔥"},{id:"backpack",name:"Ransel",cat:"Props",emoji:"🎒"},{id:"sign",name:"Papan petunjuk",cat:"Props",emoji:"🪧"},
 {id:"house",name:"Rumah",cat:"Building",emoji:"🏠"},{id:"tower",name:"Menara",cat:"Building",emoji:"🗼"},{id:"car",name:"Mobil",cat:"Vehicle",emoji:"🚙"},{id:"npc",name:"NPC blocky",cat:"Character",emoji:"🧍"},
 {id:"cloud",name:"Awan",cat:"Environment",emoji:"☁️"},{id:"mountain",name:"Gunung",cat:"Environment",emoji:"⛰️"},{id:"crystal",name:"Kristal",cat:"Fantasy",emoji:"💎"},{id:"portal",name:"Portal",cat:"Fantasy",emoji:"🌀"},
 {id:"cow",name:"Sapi",cat:"Farm animals",emoji:"🐄"},{id:"sheep",name:"Domba",cat:"Farm animals",emoji:"🐑"},{id:"chicken",name:"Ayam",cat:"Farm animals",emoji:"🐔"},{id:"rooster",name:"Ayam jantan",cat:"Farm animals",emoji:"🐓"},{id:"goat",name:"Kambing",cat:"Farm animals",emoji:"🐐"},{id:"pig",name:"Babi",cat:"Farm animals",emoji:"🐖"},{id:"horse",name:"Kuda",cat:"Farm animals",emoji:"🐎"},{id:"duck",name:"Bebek",cat:"Farm animals",emoji:"🦆"},{id:"dog",name:"Anjing penjaga",cat:"Farm animals",emoji:"🐕"},{id:"cat",name:"Kucing",cat:"Farm animals",emoji:"🐈"},
 {id:"barn",name:"Kandang ternak",cat:"Farm buildings",emoji:"🏚️"},{id:"fence",name:"Pagar kayu",cat:"Farm props",emoji:"🚧"},{id:"hay",name:"Tumpukan jerami",cat:"Farm props",emoji:"🌾"},{id:"trough",name:"Tempat pakan",cat:"Farm props",emoji:"🥣"},{id:"tractor",name:"Traktor",cat:"Farm vehicles",emoji:"🚜"},{id:"crop",name:"Petak tanaman",cat:"Farm props",emoji:"🌱"},{id:"windmill",name:"Kincir angin",cat:"Farm buildings",emoji:"🌬️"}
];
let threeScene,threeCamera,threeRenderer,threeRoot,threeReady=false,threeDrag=null,threeAngle=.45,threeModels=[];
function mat(color,rough=.9){return new THREE.MeshStandardMaterial({color,roughness:rough});}
function block(parent,x,y,z,sx,sy,sz,color){let m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function tree(parent,x,z,pine=true){let g=new THREE.Group();g.position.set(x,0,z);block(g,0,.65,0,.32,1.3,.32,0x765039);if(pine){for(let i=0;i<3;i++){let m=new THREE.Mesh(new THREE.ConeGeometry(1.0-i*.17,1.55,5),mat(0x246b50));m.position.y=1.65+i*.65;m.castShadow=true;g.add(m)}}else{let m=new THREE.Mesh(new THREE.IcosahedronGeometry(.95,1),mat(0x347c4b));m.position.y=2.2;g.add(m)}parent.add(g);}
function rock(parent,x,z,scale=1){let m=new THREE.Mesh(new THREE.DodecahedronGeometry(.65*scale,0),mat(0x737d88));m.position.set(x,.35*scale,z);m.scale.set(1,.8,1.15);m.castShadow=true;parent.add(m);}
function robloxPerson(parent,x,z,shirt=0x20a5a1,role='hero'){
 const g=new THREE.Group();g.position.set(x,0,z);g.name="robloxAvatar";g.userData.isProceduralAvatar=true;
 const skin=0xe9b88d,dark=0x20243a,shoe=0x171d2b;
 const head=new THREE.Group();head.name="head";head.position.set(0,1.78,0);g.add(head);
 // Classic Roblox proportions with layered, readable facial and hair details.
 block(head,0,0,0,.78,.82,.5,skin);
 block(head,-.16,.06,.265,.075,.09,.035,0x101827);block(head,.16,.06,.265,.075,.09,.035,0x101827);
 block(head,-.16,.105,.292,.025,.025,.015,0xffffff);block(head,.16,.105,.292,.025,.025,.015,0xffffff);
 block(head,0,-.17,.27,.18,.035,.025,0x984d4d);
 block(head,0,.43,0,.84,.12,.54,0x34251f);
 for(let h=-1;h<=1;h++)block(head,h*.22,.34,.16,.22,.2,.26,0x34251f);
 block(head,-.41,-.02,0,.1,.18,.22,skin);block(head,.41,-.02,0,.1,.18,.22,skin);
 if(role==="hero"){
  block(head,0,.0,.3,.82,.2,.1,0x263b68);
  block(head,0,.03,.36,.12,.07,.035,0xf6d365);
 }else if(role==="villain"){
  block(head,0,.03,.3,.82,.15,.1,0x3a174c);
  block(head,-.28,.49,0,.2,.28,.25,0x7d334f);block(head,.28,.49,0,.2,.28,.25,0x7d334f);
 }else{
  block(head,0,.45,0,.84,.12,.54,0x202b42);
 }
 const torso=new THREE.Group();torso.name="torso";torso.position.set(0,1.02,0);g.add(torso);
 block(torso,0,0,0,.92,1.08,.54,shirt);
 // Collar, jacket seams, belt and role emblem add visual depth.
 block(torso,0,.48,.02,.36,.12,.56,0xe8e8e8);
 block(torso,0,-.39,.29,.88,.1,.06,0x252b38);
 block(torso,-.38,.05,.29,.055,.68,.045,0xd7dce5);
 block(torso,.38,.05,.29,.055,.68,.045,0xd7dce5);
 block(torso,0,.13,.31,.25,.25,.07,role==="villain"?0xc64b65:0xf6d365);
 for(let q of [-.25,.25])block(torso,q,-.2,.32,.07,.07,.04,0x20243a);
 if(role==="hero")block(g,0,1.1,-.36,.98,1.28,.13,0xb52b3b);
 if(role==="farmer"){block(torso,0,-.12,.3,.58,.58,.08,0x344c35);block(torso,0,-.42,.34,.64,.09,.06,0xd2b36b);block(head,0,.48,0,.98,.16,.68,0xb58a43);block(head,0,.56,0,.62,.08,.48,0xd7b66c);}
 if(role==="villain"){block(torso,0,.08,-.3,.95,.22,.12,0x29233d);block(head,0,-.31,.28,.3,.09,.08,0x7c2b42);}
 const limbs={head,torso};
 limbs.leftLeg=new THREE.Group();limbs.leftLeg.name="leftLeg";limbs.leftLeg.position.set(-.25,.62,0);g.add(limbs.leftLeg);
 block(limbs.leftLeg,0,-.31,0,.3,.64,.36,0x26364e);
 block(limbs.leftLeg,0,-.63,.08,.34,.18,.48,shoe);
 block(limbs.leftLeg,0,-.26,.19,.31,.08,.035,0x52627a);
 limbs.rightLeg=new THREE.Group();limbs.rightLeg.name="rightLeg";limbs.rightLeg.position.set(.25,.62,0);g.add(limbs.rightLeg);
 block(limbs.rightLeg,0,-.31,0,.3,.64,.36,0x26364e);
 block(limbs.rightLeg,0,-.63,.08,.34,.18,.48,shoe);
 block(limbs.rightLeg,0,-.26,.19,.31,.08,.035,0x52627a);
 limbs.leftArm=new THREE.Group();limbs.leftArm.name="leftArm";limbs.leftArm.position.set(-.6,1.43,0);g.add(limbs.leftArm);
 block(limbs.leftArm,0,-.46,0,.28,.94,.31,shirt);
 block(limbs.leftArm,0,-.91,.015,.29,.2,.32,skin);
 block(limbs.leftArm,0,-.12,.17,.3,.2,.34,role==="villain"?0x7c2b42:0xd9dfe8);
 limbs.rightArm=new THREE.Group();limbs.rightArm.name="rightArm";limbs.rightArm.position.set(.6,1.43,0);g.add(limbs.rightArm);
 block(limbs.rightArm,0,-.46,0,.28,.94,.31,shirt);
 block(limbs.rightArm,0,-.91,.015,.29,.2,.32,skin);
 block(limbs.rightArm,0,-.12,.17,.3,.2,.34,role==="villain"?0x7c2b42:0xd9dfe8);
 const mixer=new THREE.AnimationMixer(g),tracks=(name,values,duration)=>new THREE.NumberKeyframeTrack(name,[0,duration*.25,duration*.5,duration*.75,duration],values);
 const clip=(name,duration,entries)=>new THREE.AnimationClip(name,duration,entries.map(([path,values])=>tracks(path,values,duration)));
 const walk=[0,.72,0,-.72,0],run=[0,1.12,0,-1.12,0],armWalk=[0,-.55,0,.55,0],armRun=[0,-.9,0,.9,0],still=[0,.04,0,-.04,0];
 const clips=[
  clip("Idle",2,[["torso.rotation[z]",[0,.025,0,-.025,0]],["head.rotation[y]",[0,.035,0,-.035,0]],["leftArm.rotation[x]",still],["rightArm.rotation[x]",still]]),
  clip("Walk",.9,[["leftLeg.rotation[x]",walk],["rightLeg.rotation[x]",walk.map(v=>-v)],["leftArm.rotation[x]",armWalk],["rightArm.rotation[x]",armWalk.map(v=>-v)],["torso.rotation[z]",[0,.035,0,-.035,0]]]),
  clip("Run",.55,[["leftLeg.rotation[x]",run],["rightLeg.rotation[x]",run.map(v=>-v)],["leftArm.rotation[x]",armRun],["rightArm.rotation[x]",armRun.map(v=>-v)],["torso.rotation[x]",[-.08,-.14,-.08,-.02,-.08]]]),
  clip("Talk",1.1,[["rightArm.rotation[x]",[-.8,-1.05,-.72,-1.05,-.8]],["leftArm.rotation[x]",[.08,.15,.08,.15,.08]],["head.rotation[y]",[0,.12,0,-.12,0]]]),
  clip("Wave",.8,[["rightArm.rotation[x]",[-2.1,-2.45,-1.8,-2.45,-2.1]],["rightArm.rotation[z]",[0,.18,-.18,.18,0]],["head.rotation[y]",[0,.12,0,-.12,0]]]),
  clip("Work",1.0,[["rightArm.rotation[x]",[-1.1,-.65,-1.1,-.65,-1.1]],["leftArm.rotation[x]",[-.35,-.15,-.35,-.15,-.35]],["torso.rotation[x]",[.08,.18,.08,.18,.08]]]),
  clip("Jump",.7,[["leftLeg.rotation[x]",[-.35,-.65,-.35,.15,-.35]],["rightLeg.rotation[x]",[.35,.65,.35,-.15,.35]],["leftArm.rotation[x]",[-1.6,-2,-1.6,-1.2,-1.6]],["rightArm.rotation[x]",[-1.6,-2,-1.6,-1.2,-1.6]]])
 ];
 g.userData.limbs=limbs;g.userData.mixer=mixer;g.userData.clips=clips;g.userData.activeClip="Idle";
 mixer.clipAction(clips[0]).play();parent.add(g);return g;
}
function playAvatarAction(actor,sceneText){
 if(!actor?.userData?.mixer)return;
 const text=String(sceneText||"").toLowerCase(),clips=actor.userData.clips||[];
 const pattern=/lari|mengejar|melarikan|berlari/.test(text)?/run/i:/melompat|loncat/.test(text)?/jump/i:/menanam|menyiram|memeriksa|mengambil|memanen|memberi pakan|memungut|bekerja|membersihkan|menggali|memperbaiki/.test(text)?/push|work|point/i:/menunjuk|menjelaskan|menerangkan|memperlihatkan|menunjukkan/.test(text)?/point|wave/i:/melambai|menyapa|melambaikan|berbicara|menjelaskan|berdialog|bertemu|mengajak|menyerahkan|membantu/.test(text)?/wave|cheer/i:/berjalan|perjalanan|menuju|pergi|berangkat|menyeberang/.test(text)?/walk/i:/idle|stand/i;
 const next=clips.find(c=>pattern.test(c.name))||clips[0];if(actor.userData.activeClip===next.name)return;
 actor.userData.mixer.stopAllAction();const action=actor.userData.mixer.clipAction(next);action.reset().fadeIn(.18).play();actor.userData.activeClip=next.name;
}
function addAsset(id,parent,x,z){let g=new THREE.Group();g.position.set(x,0,z);switch(id){
case"cow":case"sheep":case"chicken":case"rooster":case"goat":case"pig":case"horse":case"duck":case"dog":case"cat":{
 const cfg={cow:[0xf1eee0,1.15,.7,.55],sheep:[0xe8e5dc,.9,.75,.6],chicken:[0xf0d9a2,.55,.45,.4],rooster:[0xb94e35,.6,.48,.4],goat:[0xd8c7a4,.85,.65,.48],pig:[0xe7a0a4,.8,.65,.5],horse:[0x986746,1.35,.65,.48],duck:[0xf0d15a,.5,.42,.38],dog:[0xb88658,.65,.48,.42],cat:[0x777b85,.55,.43,.38]}[id];
 const [fur,bodyY,bw,bh]=cfg;block(g,0,bodyY,0,bw*1.7,bh*1.3,bh,fur);
 block(g,bw*.7,bodyY+.22,0,bw*.55,bh*.65,bh*.8,fur);
 for(let lx of [-bw*.55,bw*.55])for(let lz of [-.18,.18])block(g,lx,.22,lz,.13,.42,.13,fur);
 if(id==="cow"){for(let q of [[-.3,.12],[.28,-.1]]){let spot=block(g,q[0],bodyY+.1,q[1],.28,.24,.05,0x343434)}}
 if(id==="chicken"||id==="rooster"){block(g,bw*.75,bodyY+.58,0,.18,.12,.16,0xe0a02f);block(g,.1,bodyY+.78,0,.12,.2,.12,0xc94738)}
 if(id==="horse"){block(g,-.35,bodyY+.55,0,.18,.65,.2,0x4b3024);block(g,.83,bodyY+.3,0,.18,.45,.18,fur)}
 if(id==="duck"){block(g,bw*.78,bodyY+.35,0,.2,.1,.18,0xe18b2c)}
 g.userData.kind="animal";g.userData.animal=id;parent.add(g);return;
}
case"barn":block(g,0,1,0,3.4,2,2.8,0xb65d4a);{let roof=new THREE.Mesh(new THREE.ConeGeometry(2.5,1.5,4),mat(0x553b38));roof.rotation.y=Math.PI/4;roof.position.y=2.65;g.add(roof)}break;
case"fence":for(let x=-1;x<=1;x+=1){block(g,x,.65,0,.12,1.3,.12,0x9b7048)}block(g,0,.95,0,2.2,.13,.14,0xb78a5b);block(g,0,.4,0,2.2,.13,.14,0xb78a5b);break;
case"hay":{let h=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.75,8),mat(0xd6ad51));h.rotation.z=Math.PI/2;h.position.y=.4;g.add(h);break;}
case"trough":block(g,0,.35,0,1.5,.5,.7,0x896344);block(g,0,.62,0,1.3,.08,.55,0x4b8dbe);break;
case"tractor":block(g,0,.7,0,1.7,.6,1,0x4e9a4d);block(g,.35,1.15,-.1,.8,.55,.8,0x8fc4d8);for(let x of [-.55,.65])for(let z of [-.55,.55]){let w=new THREE.Mesh(new THREE.CylinderGeometry(x<0?.42:.25,x<0?.42:.25,.18,10),mat(0x252525));w.rotation.z=Math.PI/2;w.position.set(x,.3,z);g.add(w)}break;
case"crop":for(let n=0;n<5;n++){let stem=block(g,(n-2)*.28,.45,0,.07,.9,.07,0x438d48);block(g,(n-2)*.28,.8,.18,.24,.12,.35,0x70b94f)}break;
case"windmill":block(g,0,1.4,0,.35,2.8,.35,0xe5ddc9);for(let n=0;n<4;n++){let blade=block(g,0,2.5,0,.2,1.4,.14,0xf3e9d6);blade.rotation.z=n*Math.PI/2}break;
case"pine":tree(parent,x,z,true);return;case"oak":tree(parent,x,z,false);return;case"rock":rock(parent,x,z,1);return;case"bush":{let m=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,1),mat(0x39824b));m.position.set(x,.45,z);parent.add(m);return;}
case"mountain":{let m=new THREE.Mesh(new THREE.ConeGeometry(3.5,5,5),mat(0x536b7b));m.position.set(x,2.5,z);m.castShadow=true;parent.add(m);let cap=new THREE.Mesh(new THREE.ConeGeometry(1.2,1.5,5),mat(0xdce8ee));cap.position.set(x,4.35,z);parent.add(cap);return;}
case"tent":{block(g,0,.65,0,2,1.3,1.6,0x3f8d72);let roof=new THREE.Mesh(new THREE.ConeGeometry(1.35,1.5,4),mat(0x2f6f5b));roof.rotation.y=Math.PI/4;roof.scale.set(1,1,1.1);roof.position.y=1.25;g.add(roof);block(g,0,.42,.82,.55,.85,.08,0x15243a);break;}
case"campfire":{for(let i=0;i<4;i++){let m=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,.95,6),mat(0x795038));m.rotation.z=Math.PI/2;m.rotation.y=i*.8;m.position.y=.18;g.add(m)}let flame=new THREE.Mesh(new THREE.ConeGeometry(.32,.9,6),new THREE.MeshBasicMaterial({color:0xff8a24}));flame.position.y=.72;g.add(flame);break;}
case"backpack":block(g,0,.65,0,.75,1,.42,0xb45d35);break;
case"sign":block(g,0,1.15,0,1.5,.65,.16,0x98683d);block(g,0,.55,0,.13,1.1,.13,0x68472d);break;
case"house":g.scale.setScalar(.68);block(g,0,.85,0,2.2,1.7,1.8,0xd6a66d);{let roof=new THREE.Mesh(new THREE.ConeGeometry(1.65,1.2,4),mat(0x884b42));roof.rotation.y=Math.PI/4;roof.position.y=2.25;g.add(roof)}block(g,0,.55,.92,.48,1,.08,0x573e31);break;
case"tower":block(g,0,1.3,0,.8,2.6,.8,0x9ba9b7);block(g,0,2.8,0,1.3,.25,1.3,0x536b7b);break;
case"car":block(g,0,.55,0,2.2,.65,1.15,0x3978cf);block(g,0,1.05,-.05,1.15,.55,.95,0x9ed4e8);for(let xx of [-.7,.7])for(let zz of [-.62,.62]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.13,12),mat(0x20242b));w.rotation.z=Math.PI/2;w.position.set(xx,.25,zz);g.add(w)}break;
case"npc":robloxPerson(parent,x,z,0xe0a13b);return;
case"crystal":{let m=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),new THREE.MeshStandardMaterial({color:0x62d5e8,metalness:.25,roughness:.2,emissive:0x123c55}));m.position.y=1;g.add(m);break;}
case"portal":{let ring=new THREE.Mesh(new THREE.TorusGeometry(.85,.15,8,24),new THREE.MeshStandardMaterial({color:0x9b6bff,emissive:0x432080}));ring.position.y=1.2;g.add(ring);break;}
case"cloud":{for(let i=0;i<4;i++){let m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),mat(0xe9f0fa));m.position.set((i-1.5)*.55,3+Math.sin(i)*.15,0);g.add(m)}break;}
}parent.add(g);}
function init3D(){if(threeReady)return true;if(!window.THREE||!$("threeStage"))return false;const stage=$("threeStage");threeScene=new THREE.Scene();threeScene.background=new THREE.Color(0x8db5d4);threeScene.fog=new THREE.Fog(0x8db5d4,18,42);threeCamera=new THREE.PerspectiveCamera(45,stage.clientWidth/430,.1,100);threeCamera.position.set(10,9,13);threeRenderer=new THREE.WebGLRenderer({antialias:true,alpha:false});threeRenderer.setPixelRatio(Math.min(devicePixelRatio,1.7));threeRenderer.setSize(stage.clientWidth,430);threeRenderer.shadowMap.enabled=true;threeRenderer.shadowMap.type=THREE.PCFSoftShadowMap;stage.innerHTML="";stage.appendChild(threeRenderer.domElement);threeScene.add(new THREE.HemisphereLight(0xe8f5ff,0x4a5948,1.2));let sun=new THREE.DirectionalLight(0xfff1d6,1.5);sun.position.set(7,13,8);sun.castShadow=true;threeScene.add(sun);threeRoot=new THREE.Group();threeScene.add(threeRoot);let ground=new THREE.Mesh(new THREE.PlaneGeometry(40,40),mat(0x557b55));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;threeRoot.add(ground);robloxPerson(threeRoot,0,0);addAsset("mountain",threeRoot,-7,-5);addAsset("pine",threeRoot,-5,3);addAsset("pine",threeRoot,5,-3);addAsset("rock",threeRoot,3,3);threeReady=true;let down=null;threeRenderer.domElement.addEventListener("pointerdown",e=>{down={x:e.clientX,angle:threeAngle};threeRenderer.domElement.setPointerCapture(e.pointerId)});threeRenderer.domElement.addEventListener("pointermove",e=>{if(down){threeAngle=down.angle+(e.clientX-down.x)*.008;threeCamera.position.x=Math.sin(threeAngle)*16;threeCamera.position.z=Math.cos(threeAngle)*16;threeCamera.lookAt(0,1,0)}});threeRenderer.domElement.addEventListener("pointerup",()=>down=null);function loop(){requestAnimationFrame(loop);threeRenderer.render(threeScene,threeCamera)}loop();window.addEventListener("resize",()=>{if(!threeRenderer)return;let w=stage.clientWidth;threeCamera.aspect=w/430;threeCamera.updateProjectionMatrix();threeRenderer.setSize(w,430)});return true;}
async function build3D(){
 if(!init3D()){setTimeout(build3D,400);return}
 while(threeRoot.children.length>1){const o=threeRoot.children[1];threeRoot.remove(o)}
 const theme=$("theme").value.trim(),keys=analyzeTheme(theme);
 const storyText=scenes.map(x=>[x.title,x.action,x.assets,x.dialogue].join(" ")).join(" ");
 const text=(theme+" "+storyText).toLowerCase();
 const ids=[];
 const add=(...names)=>names.forEach(n=>{if(!ids.includes(n))ids.push(n)});
 if(/gunung|mountain|lawu|pendakian|puncak|kawah|vulkan/.test(text))add("mountain","pine","rock","tent","backpack","sign","cloud");
 if(/hutan|forest|pohon|rimba|satwa/.test(text))add("oak","pine","bush","rock","campfire");
 if(/kota|gedung|jalan|urban|apartemen/.test(text))add("house","tower","car","sign");
 if(/pantai|laut|sungai|danau|air terjun|kapal/.test(text))add("rock","cloud","pine","boat");
 if(/sekolah|kelas|kampus|murid|guru/.test(text))add("house","sign","backpack");
 if(/antariksa|planet|roket|alien|astronaut|mars|luar angkasa/.test(text))add("rocket","portal","crystal","cloud");
 if(/sihir|ajaib|fantasi|kastil|naga|kerajaan|penyihir/.test(text))add("crystal","portal","tower","rock");
 if(/sapi|kambing|ayam|domba|ternak|peternak|kandang|panen|sawah|ladang|pertanian/.test(text))add("barn","fence","hay","trough","tractor","crop","windmill","cow","sheep","chicken","goat","horse","duck");
 if(/rumah sakit|dokter|medis|klinik|pasien/.test(text))add("house","sign","car");
 if(/sepak bola|basket|stadion|olahraga|balapan/.test(text))add("car","sign","house");
 if(/rumah|keluarga|dapur|kamar|interior/.test(text))add("house","sign");
 if(/restoran|makanan|memasak|chef|kafe|bakery/.test(text))add("house","sign","table","food");
 if(!ids.length)add("house","oak","pine","sign","backpack","rock");
 const positions=[[-6,-4],[-4,4],[4,-4],[6,4],[-7,1],[7,-1],[-2,-6],[2,6],[0,-5],[0,5],[ -5,-1],[5,1]];
 ids.slice(0,12).forEach((id,i)=>{const p=positions[i%positions.length];try{addAsset(id,threeRoot,p[0],p[1])}catch(e){}});
 robloxPerson(threeRoot,-1.15,0,0x2367d1,"hero");
 robloxPerson(threeRoot,1.15,.8,0xe09a38,"partner");
 $("asset3dSummary").textContent="Menyusun dunia untuk tema: "+(theme||"tema umum")+". Mengambil properti spesifik dari cerita dan model 3D online…";
 render3DCatalog();
 try{
  const rows=await storyCatalog();
  const query=theme+" "+storyText;
  const models=selectStoryModels(rows,query).slice(0,adaptiveAssetLimit());
  const totalEl=$("renderModelCount");if(totalEl)totalEl.textContent="0 / "+models.length;const catalogEl=$("renderCatalogState");if(catalogEl)catalogEl.textContent="Aset dipilih";renderProgress(25,"Mengunduh aset 3D…","Memuat model yang sesuai tema; aset yang sudah tersimpan di cache akan lebih cepat.");
  const spots=[[-4.5,-3.5],[4.5,-3.5],[-4.5,3.5],[4.5,3.5],[0,-5],[0,5],[-6,0],[6,0]];
  let loaded=0;
  for(let i=0;i<models.length;i++){
   try{
    const source=await loadStoryGLB(models[i]),obj=source.clone(true);
    obj.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;if(n.material)n.material=n.material.clone()}});
    const box=new THREE.Box3().setFromObject(obj),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    const scale=2.8/(Math.max(size.x,size.y,size.z)||1);obj.scale.setScalar(scale);
    const p=spots[i];obj.position.set(p[0]-center.x*scale,-box.min.y*scale,p[1]-center.z*scale);
    obj.userData.sourceAsset=models[i].name;threeRoot.add(obj);loaded++;
   }catch(e){}
  }
  $("asset3dSummary").textContent="Dunia 3D tema “"+theme+"” selesai. "+ids.length+" properti tematik + "+loaded+" model GLB online berhasil dimuat.";
 }catch(e){
  $("asset3dSummary").textContent="Dunia 3D tema “"+theme+"” dibuat dengan "+ids.length+" properti tematik. Katalog GLB online gagal dimuat; periksa koneksi internet.";
 }
}
async function render3DCatalog(){
 const el=$("asset3dCatalog");if(!el)return;
 el.innerHTML='<div class="asset-category">Mengambil katalog aset 3D publik…</div>';
 try{
  const rows=await storyCatalog(),picks=selectStoryModels(rows,$("theme").value||"").slice(0,24);
  el.innerHTML=picks.map((m,i)=>'<div class="asset-category online-asset-card"><img loading="lazy" src="'+STORY_ASSET_BASE+m.preview+'" alt="'+String(m.name).replace(/["<>]/g,"")+'"><b>'+String(m.name).replace(/[-_]/g," ")+'</b><small>'+m.category+' · '+m.license+' · GLB</small><button class="secondary" data-online3d="'+i+'">Unduh & tambahkan</button></div>').join("")||'<div class="asset-category">Belum ada model cocok untuk tema ini.</div>';
  el.querySelectorAll("[data-online3d]").forEach(btn=>btn.onclick=async()=>{
   const m=picks[Number(btn.dataset.online3d)];if(!m||!init3D())return;
   btn.disabled=true;btn.textContent="Mengunduh…";
   try{const source=await loadStoryGLB(m),obj=source.clone(true);obj.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});
    const box=new THREE.Box3().setFromObject(obj),size=box.getSize(new THREE.Vector3());obj.scale.setScalar(3.1/(Math.max(size.x,size.y,size.z)||1));
    const fitted=new THREE.Box3().setFromObject(obj),count=threeRoot.children.length;
    obj.position.set(((count%5)-2)*2.5,-fitted.min.y,(Math.floor(count/5)%3-1)*2.5);threeRoot.add(obj);
    $("asset3dSummary").textContent="Model CC0 diunduh dan ditambahkan: "+m.name+". Tersimpan di cache perangkat.";btn.textContent="✓ Ditambahkan";
   }catch(err){btn.disabled=false;btn.textContent="Coba lagi";$("asset3dSummary").textContent="Unduhan gagal. Coba model lain atau periksa koneksi.";}
  });
 }catch(err){el.innerHTML=THREE_ASSETS.map(a=>'<div class="asset-category"><b>'+a.emoji+' '+a.name+'</b><div class="muted">'+a.cat+'</div><button class="secondary" data-add3d="'+a.id+'">Tambah ke dunia</button></div>').join("");el.querySelectorAll("[data-add3d]").forEach(b=>b.onclick=()=>{if(!init3D())return;let n=threeRoot.children.length;addAsset(b.dataset.add3d,threeRoot,((n%5)-2)*2.4,(Math.floor(n/5)%3-1)*2.5);});}
}
$("build3d")?.addEventListener("click",build3D);$("reset3d")?.addEventListener("click",()=>{threeAngle=.45;if(threeCamera){threeCamera.position.set(10,9,13);threeCamera.lookAt(0,1,0)}});$("modelUpload")?.addEventListener("change",e=>{let f=e.target.files[0];if(!f)return;if(!window.THREE||!THREE.GLTFLoader)return alert("Loader GLTF belum tersedia. Coba refresh Chrome.");let url=URL.createObjectURL(f),loader=new THREE.GLTFLoader();loader.load(url,g=>{if(!init3D())return;g.scene.scale.setScalar(1.5);g.scene.position.set(0,0,2);threeRoot.add(g.scene);$("asset3dSummary").textContent="Model 3D berhasil dimuat sementara: "+f.name;URL.revokeObjectURL(url)},undefined,err=>{alert("Model gagal dimuat. Pastikan file GLB/GLTF valid.");URL.revokeObjectURL(url)})});
draw(0);
// Gemini neural voice generation via a secured Cloudflare Worker.
let generatedAiVoiceUrl="";
const voiceUrlInput=$("voiceWorkerUrl");
if(voiceUrlInput){
 const savedWorkerUrl=localStorage.getItem("geminiVoiceWorkerUrl");
 if(savedWorkerUrl)voiceUrlInput.value=savedWorkerUrl;
 else if(!voiceUrlInput.value.trim())voiceUrlInput.value="https://roblox-animation-studio-api.ilhamdwiseptian.workers.dev";
 voiceUrlInput.addEventListener("change",()=>localStorage.setItem("geminiVoiceWorkerUrl",voiceUrlInput.value.trim()));
}
$("generateAiVoice")?.addEventListener("click",async()=>{
 if(!scenes.length)return alert("Buat cerita terlebih dahulu.");
 const endpoint=$("voiceWorkerUrl").value.trim();
 if(!/^https:\/\/.+workers\.dev\/?$/i.test(endpoint))return alert("Masukkan alamat Cloudflare Worker.");
 const btn=$("generateAiVoice"),status=$("aiVoiceStatus");
 btn.disabled=true;btn.textContent="⏳ Membuat suara per scene…";status.textContent="Gemini TTS membuat audio terpisah untuk setiap adegan. Narator dan aktor memakai suara berbeda.";
 generatedSceneAudio.forEach(url=>URL.revokeObjectURL(url));generatedSceneAudio=[];
 try{
  for(let i=0;i<scenes.length;i++){
   const scene=scenes[i],line=parseDialogue(scene.dialogue||"");if(!line.text){generatedSceneAudio[i]="";continue;}
   status.textContent="Gemini TTS: scene "+(i+1)+" / "+scenes.length+"…";
   const narrator=line.kind==="narrator";
   const tone=/bahaya|tegang|rahasia|misteri|gelap|konflik/.test(scene.title+" "+scene.action)?"dramatic cinematic delivery":/edukasi|sains|belajar|sejarah|pelajaran/.test(scene.title+" "+scene.action+" "+$("genre").value)?"clear educational presenter, warm and articulate, measured pace":"natural expressive Indonesian character acting";
   const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lines:[{speaker:narrator?"Narrator":"Actor",text:line.text,style:(scene.voiceStyle||currentConcept().voice)+"; "+tone}]})});
   const result=await response.json();if(!response.ok)throw new Error("Scene "+(i+1)+": "+(result.error||"Gemini TTS gagal."));
   const raw=atob(result.audioBase64),bytes=new Uint8Array(raw.length);for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
   generatedSceneAudio[i]=URL.createObjectURL(new Blob([bytes],{type:result.mimeType||"audio/wav"}));
  }
  status.textContent="✓ Suara Gemini TTS selesai untuk "+generatedSceneAudio.filter(Boolean).length+" scene. Saat preview berpindah scene, audio yang sesuai ikut diputar.";
  const player=$("aiVoicePlayer");player.style.display="none";
  const downloadBtn=$("downloadAiVoice");downloadBtn.style.display="inline-flex";downloadBtn.onclick=()=>{
   const list=generatedSceneAudio.map((url,i)=>"Scene "+(i+1)+": "+(url?"Audio tersimpan di sesi aplikasi":"Tidak ada dialog")).join("\n");
   alert("Audio per scene siap diputar di Preview. Gunakan tombol Preview untuk mendengarkan secara sinkron.");
  };
 }catch(err){status.textContent="Gagal: "+err.message;alert("Gemini Voice: "+err.message);}
 finally{btn.disabled=false;btn.textContent="✨ Generate suara AI per scene";}
});
// Search and download licensed sound effects from Wikimedia Commons.
$("searchOnlineSfx")?.addEventListener("click",async()=>{
 const endpoint=$("voiceWorkerUrl")?.value.trim(),btn=$("searchOnlineSfx"),status=$("onlineSfxStatus"),box=$("onlineSfxResults");
 if(!scenes.length)return alert("Buat cerita terlebih dahulu agar AI dapat memilih SFX sesuai adegan.");
 if(!endpoint)return alert("Alamat Cloudflare Worker belum tersedia.");
 btn.disabled=true;btn.textContent="⏳ AI memilih dan mencari SFX…";box.replaceChildren();status.textContent="Menganalisis kebutuhan suara berdasarkan tema dan adegan…";
 try{
  const chosen=scenes.slice(0,8),queries=[...new Set(chosen.map(scene=>{
   const q=(scene.title+" "+scene.action+" "+scene.assets+" "+scene.sfx+" "+$("theme").value).toLowerCase();
   if(/sekolah|kelas|guru|belajar|buku|edukasi|sains|eksperimen/.test(q))return "school bell classroom laboratory sound";
   if(/hutan|burung|hewan|alam|kebun|sawah|gunung/.test(q))return "forest birds nature ambience";
   if(/laut|pantai|ombak|sungai|air terjun/.test(q))return "ocean waves water ambience";
   if(/kota|mobil|kendaraan|jalan|kereta/.test(q))return "city traffic vehicle sound";
   if(/misteri|hantu|gelap|tegang/.test(q))return "cinematic suspense sound effect";
   if(/aksi|berlari|jatuh|serang|ledak/.test(q))return "cinematic whoosh impact sound effect";
   if(/musik|pesta|perayaan/.test(q))return "celebration chime crowd sound";
   return (scene.sfx||"ambient")+" "+scene.title+" sound effect";
  }))].slice(0,4);
  let all=[];
  for(let i=0;i<queries.length;i++){
   status.textContent="Mencari SFX "+(i+1)+"/"+queries.length+": "+queries[i];
   const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"sfx-search",query:queries[i]})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Pencarian audio gagal.");
   all.push(...(data.files||[]).map(file=>({...file,query:queries[i]})));
  }
  const unique=[...new Map(all.map(f=>[f.url,f])).values()].slice(0,16);
  if(!unique.length){status.textContent="Tidak ditemukan file audio yang cocok. Coba tema atau adegan yang lebih spesifik.";return;}
  unique.forEach(file=>{
   const card=document.createElement("article");card.className="online-sfx-card";
   const title=document.createElement("b");title.textContent=file.title;
   const info=document.createElement("p");info.textContent="Lisensi: "+file.license+" · "+file.artist;
   const source=document.createElement("a");source.href=file.page;source.target="_blank";source.rel="noopener noreferrer";source.textContent="Lihat sumber & atribusi";
   const audio=document.createElement("audio");audio.controls=true;audio.preload="none";audio.src=file.url;
   const download=document.createElement("button");download.type="button";download.className="secondary";download.textContent="⬇ Unduh SFX";
   download.addEventListener("click",async()=>{
    download.disabled=true;download.textContent="Mengunduh…";
    try{
     const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"sfx-download",url:file.url})});
     const data=await response.json();if(!response.ok)throw new Error(data.error||"Unduhan gagal.");
     const raw=atob(data.audioBase64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
     const blob=new Blob([bytes],{type:data.mimeType||"audio/ogg"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=file.title.replace(/[^a-z0-9._-]/gi,"_");a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
     download.textContent="✓ Diunduh";
    }catch(e){alert(e.message);download.textContent="⬇ Unduh SFX";}finally{download.disabled=false;}
   });
   card.append(title,info,audio,source,download);box.appendChild(card);
  });
  status.textContent="Ditemukan "+unique.length+" file audio dari Wikimedia Commons. Putar untuk preview; periksa lisensi dan atribusi di sumber sebelum digunakan.";
 }catch(e){status.textContent="Gagal mencari SFX: "+e.message;}
 finally{btn.disabled=false;btn.textContent="🔎 Cari SFX sesuai semua scene";}
});

$("stopAiVoice")?.addEventListener("click",()=>{const p=$("aiVoicePlayer");if(p)p.pause();if(activeSceneAudio){activeSceneAudio.pause();activeSceneAudio.currentTime=0;}speechRun++;if("speechSynthesis"in window)speechSynthesis.cancel();});


// Integrated real-time 3D storyboard preview (mobile-friendly procedural Roblox scene).
let preview3D={renderer:null,scene:null,camera:null,root:null,actors:[],ready:false,lastIndex:-1};
// Imported rigged characters are kept between scene changes.
let importedPreviewCharacters=[null,null], importedPreviewMixers=[];
function loadPreviewCharacter(file,index){
 if(!file)return;
 if(!window.THREE||!THREE.GLTFLoader)return alert("GLTF Loader belum siap. Refresh halaman.");
 const status=$("previewActor"+(index?"B":"A")+"Status");
 status.textContent="Memuat model dan animasi…";
 const url=URL.createObjectURL(file),loader=new THREE.GLTFLoader();
 loader.load(url,gltf=>{
  URL.revokeObjectURL(url);
  const model=gltf.scene;
  model.scale.setScalar(1.35);
  model.position.set(index?1.4:-1.4,0,index?1.3:1.0);
  model.userData.isImportedCharacter=true;
  model.userData.clips=gltf.animations||[];
  model.userData.mixer=new THREE.AnimationMixer(model);
  if(preview3D.ready){
   const previous=importedPreviewCharacters[index];
   if(previous&&previous.parent)previous.parent.remove(previous);
   preview3D.root.add(model);
  }
  importedPreviewCharacters[index]=model;
  if(!gltf.animations?.length)status.textContent="Model dimuat · tidak ada animation clips";
  else status.textContent="Siap · "+gltf.animations.length+" animasi: "+gltf.animations.map(a=>a.name).slice(0,5).join(", ");
  $("rigStatus").textContent="Model rigged "+(index?"B":"A")+" berhasil dimuat. "+(importedPreviewCharacters.every(Boolean)?"Dua pemeran siap.":"Impor pemeran lainnya untuk hasil terbaik.");
  if(preview3D.ready){makePreviewScene(Math.max(0,preview3D.lastIndex));}
 },undefined,error=>{
  URL.revokeObjectURL(url);status.textContent="Gagal memuat model. Pastikan file GLB/GLTF valid.";
  console.error(error);
 });
}
$("previewActorA")?.addEventListener("change",e=>loadPreviewCharacter(e.target.files?.[0],0));
$("previewActorB")?.addEventListener("change",e=>loadPreviewCharacter(e.target.files?.[0],1));
function directImportedAnimation(sceneText){
 const text=sceneText.toLowerCase();
 importedPreviewCharacters.forEach(model=>{
  if(!model?.userData?.mixer)return;
  const clips=model.userData.clips||[];
  if(!clips.length)return;
  const pattern=/lari|mengejar|berlari/.test(text)?/run|jog|sprint/i:/berjalan|perjalanan|menuju|menanam|menyiram|memanen/.test(text)?/walk|move/i:/melambai|menyapa|memperkenalkan/.test(text)?/wave|greet/i:/berbicara|menjelaskan|berdialog/.test(text)?/talk|speak|gesture/i:/duduk|istirahat/.test(text)?/sit|idle/i:/idle|stand|breath/i;
  const clip=clips.find(c=>pattern.test(c.name))||clips[0];
  model.userData.mixer.stopAllAction();
  const action=model.userData.mixer.clipAction(clip);action.reset().fadeIn(.2).play();
 });
}
function setupPreview3D(){
 const host=$("scene3dPreview");if(!host||!window.THREE)return false;
 if(preview3D.ready)return true;
 const w=Math.max(280,host.clientWidth||360),h=Math.max(320,host.clientHeight||480);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x8aa6c4);
 scene.fog=new THREE.FogExp2(0x8aa6c4,.009);
 const camera=new THREE.PerspectiveCamera(43,w/h,.1,180);camera.position.set(9,7,12);camera.lookAt(0,1,0);
 const mem=navigator.deviceMemory||4,cores=navigator.hardwareConcurrency||4,adaptiveLow=mem<=4||cores<=4;
 const renderer=new THREE.WebGLRenderer({antialias:!adaptiveLow,alpha:false,powerPreference:"high-performance"});
 const adaptiveRatio=Math.min(window.devicePixelRatio||1,adaptiveLow?1.35:2);renderer.setPixelRatio(adaptiveRatio);renderer.setSize(w,h);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 if("outputEncoding" in renderer)renderer.outputEncoding=THREE.sRGBEncoding;
 if("toneMapping" in renderer){renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;}
 host.innerHTML="";host.appendChild(renderer.domElement);
 const hemi=new THREE.HemisphereLight(0xdcecff,0x34402e,1.15);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffe3b1,2.25);sun.position.set(-8,16,9);sun.castShadow=true;
 sun.shadow.mapSize.set(adaptiveLow?1024:2048,adaptiveLow?1024:2048);sun.shadow.camera.left=-22;sun.shadow.camera.right=22;sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;sun.shadow.bias=-.00025;scene.add(sun);
 const fill=new THREE.DirectionalLight(0x9bbdff,.55);fill.position.set(8,7,-8);scene.add(fill);
 const root=new THREE.Group();scene.add(root);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x506d50,roughness:1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;root.add(floor);
 preview3D={renderer,scene,camera,root,actors:[],ready:true,lastIndex:-1,sun,hemi,fill,clock:new THREE.Clock(),particles:null,ambient:[]};
 const resize=()=>{if(!preview3D.ready)return;const ww=Math.max(280,host.clientWidth),hh=Math.max(320,host.clientHeight);camera.aspect=ww/hh;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(ww,hh)};
 if(window.ResizeObserver){new ResizeObserver(resize).observe(host)}else window.addEventListener("resize",resize);
 return true;
}
function clearPreviewWorld(){
 const root=preview3D.root;if(!root)return;
 for(let i=root.children.length-1;i>=1;i--){
  const o=root.children[i];if(o.userData?.isImportedCharacter&&!o.userData?.isRiggedCatalogCharacter)continue;
  root.remove(o);o.traverse?.(n=>{if(n.geometry)n.geometry.dispose();if(n.material){if(Array.isArray(n.material))n.material.forEach(m=>m.dispose());else n.material.dispose();}});
 }
 preview3D.actors=importedPreviewCharacters.filter(Boolean);
}

/* Automatic CC0 story asset downloader: curated public GLB catalogue, IndexedDB cache. */
const STORY_ASSET_BASE="https://cdn.jsdelivr.net/gh/Touhid-HZ/shooter-asset-library@main/";
const STORY_ASSET_INDEX="https://raw.githubusercontent.com/Touhid-HZ/shooter-asset-library/main/assets/manifest.json";
let storyManifest=null,storyModels=new Map(),storyDB=null,storyLoadToken=0;
let renderProgressValue=0;
function renderProgress(percent,stage,detail){
 renderProgressValue=Math.max(0,Math.min(100,Math.round(percent)));
 const set=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
 set("renderProgressPercent",renderProgressValue+"%");
 set("renderProgressStage",stage||"");
 const bar=$("renderProgressBar");if(bar)bar.style.width=renderProgressValue+"%";
 if(detail)set("renderProgressDetail",detail);
}
function renderProgressReset(sceneIndex){
 renderProgressValue=0;
 renderProgress(3,"Menyiapkan preview cinematic…","Mengukur kemampuan perangkat dan menyiapkan scene "+(sceneIndex+1)+".");
 const mem=navigator.deviceMemory||0,cores=navigator.hardwareConcurrency||0;
 const profile=mem&&mem<=4||cores&&cores<=4?"Adaptive · hemat GPU":"Adaptive · kualitas tinggi";
 const label=$("renderDeviceState");if(label)label.textContent=profile;
 const mode=$("renderModeLabel");if(mode)mode.textContent="CINEMATIC ADAPTIVE";
 const catalog=$("renderCatalogState");if(catalog)catalog.textContent="Menghubungkan";
 const scene=$("renderSceneState");if(scene)scene.textContent="Mempersiapkan";
 const count=$("renderModelCount");if(count)count.textContent="0 / 0";
}
function assetStatus(t){const e=$("assetDownloadStatus");if(e)e.textContent=t;if(/katalog aset/i.test(t))renderProgress(12,"Menghubungkan katalog aset…",t);}
function adaptiveAssetLimit(){const m=navigator.deviceMemory||4,c=navigator.hardwareConcurrency||4;return m<=3||c<=4?6:10;}
function openAssetDB(){return new Promise(ok=>{if(!window.indexedDB)return ok(null);if(storyDB)return ok(storyDB);const r=indexedDB.open("roblox-story-assets",1);r.onupgradeneeded=()=>r.result.createObjectStore("models");r.onsuccess=()=>{storyDB=r.result;ok(storyDB)};r.onerror=()=>ok(null);});}
async function assetBytes(name,url){const db=await openAssetDB();if(db){const old=await new Promise(ok=>{try{const r=db.transaction("models").objectStore("models").get(name);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)}catch(e){ok(null)}});if(old)return old;}const r=await fetch(url);if(!r.ok)throw Error("Download failed");const b=await r.arrayBuffer();if(db)try{db.transaction("models","readwrite").objectStore("models").put(b,name)}catch(e){}return b;}
async function storyCatalog(){if(storyManifest){const e=$("renderCatalogState");if(e)e.textContent="Cache siap";return storyManifest;}assetStatus("Menghubungkan katalog aset 3D gratis…");const r=await fetch(STORY_ASSET_INDEX);if(!r.ok)throw Error("Katalog tidak tersedia");storyManifest=await r.json();const e=$("renderCatalogState");if(e)e.textContent="Siap";renderProgress(20,"Katalog aset siap","Katalog berhasil dibaca; memilih aset sesuai tema scene.");return storyManifest;}
function assetWords(q){const t=q.toLowerCase(),w=[];const add=(...a)=>w.push(...a);if(/superhero|super hero|pahlawan|hero|superman|batman|spiderman|spider-man|iron man|avenger|penyelamat|penjahat|villain/.test(t))add("character","hero","superhero","villain","robot","armor","cape","mask","city","building","vehicle");if(/gunung|hutan|lawu|mendaki|alam|pohon/.test(t))add("tree","pine","rock","forest","mountain","camp","tent");if(/desa|rumah|kampung|pondok|pos/.test(t))add("house","cabin","hut","building","fence","sign");if(/kota|jalan|mobil|kendaraan/.test(t))add("car","vehicle","road","street","traffic");if(/sapi|kambing|ayam|domba|hewan|ternak|kandang/.test(t))add("animal","cow","sheep","chicken","goat","barn","farm");if(/peta|kompas|tas|ransel|bekal/.test(t))add("backpack","map","compass","bag","crate");if(/kastil|sihir|fantasi|naga|monster|ksatria/.test(t))add("castle","knight","monster","magic","fantasy");if(/pantai|laut|kapal|sungai|air/.test(t))add("boat","ship","palm","fish","beach");if(/sekolah|kelas|guru|murid|edukasi|belajar|sains|laboratorium|eksperimen/.test(t))add("school","desk","chair","book","board","microscope","lab","student","teacher");if(/rumah sakit|dokter|medis|klinik|pasien/.test(t))add("hospital","doctor","ambulance","bed","medical","clinic");if(/restoran|makanan|memasak|chef|kafe|bakery/.test(t))add("food","kitchen","chef","restaurant","table","plate","oven");if(/sepak bola|basket|stadion|olahraga|balapan/.test(t))add("football","basketball","stadium","ball","racing","car");if(/pasar|jualan|toko|produk/.test(t))add("shop","market","stall","table","box");if(/antariksa|planet|roket|alien|astronaut|mars/.test(t))add("rocket","planet","space","alien","astronaut","satellite");if(/malam|hantu|seram|misteri|gelap/.test(t))add("grave","lantern","lamp","candle","ruin");return [...new Set(w.length?w:["tree","rock","house","crate","lamp","bench"])];}
function selectStoryModels(rows,q){
 const t=String(q||"").toLowerCase(),words=assetWords(t);
 const rules=[
  {re:/sapi|kambing|ayam|domba|ternak|peternak|kandang|panen|sawah|ladang|pertanian|farm/,terms:/cow|sheep|chicken|goat|pig|horse|duck|barn|fence|hay|trough|tractor|crop|farm|animal|field|windmill/},
  {re:/gunung|mountain|lawu|mendaki|pendakian|puncak|kawah/,terms:/mountain|rock|pine|tree|tent|backpack|camp|cliff|volcano|trail/},
  {re:/hutan|forest|rimba|satwa|dinosaurus|hewan liar/,terms:/forest|tree|pine|oak|bush|animal|deer|bear|bird|dinosaur|mushroom/},
  {re:/kota|jalan|mobil|gedung|urban|apartemen|lalu lintas/,terms:/building|tower|car|bus|vehicle|street|traffic|shop|city|lamp/},
  {re:/pantai|laut|samudra|kapal|pulau|ikan|bawah laut|nelayan/,terms:/boat|ship|fish|ocean|coral|beach|palm|island|water/},
  {re:/sekolah|kelas|guru|murid|kampus|universitas|edukasi|belajar|sains|laboratorium|eksperimen/,terms:/school|classroom|desk|chair|book|student|teacher|lab|science|microscope|board/},
  {re:/antariksa|planet|luar angkasa|roket|alien|astronaut|mars/,terms:/rocket|planet|space|alien|astronaut|satellite|ufo|moon/},
  {re:/rumah sakit|dokter|medis|klinik|pasien/,terms:/hospital|doctor|medical|ambulance|clinic|bed|stethoscope/},
  {re:/restoran|makanan|memasak|chef|kafe|bakery/,terms:/food|kitchen|chef|restaurant|table|plate|oven|cafe/},
  {re:/sepak bola|basket|stadion|olahraga|balapan/,terms:/football|soccer|basketball|stadium|ball|racing|car|sport/}
 ];
 const active=rules.filter(r=>r.re.test(t));
 const relevantTerms=active.map(r=>r.terms);
 const hero=/superhero|pahlawan super|superman|batman|spiderman|iron man|avenger|villain|robot raksasa/.test(t);
 const ranked=(rows||[]).filter(m=>m.license==="CC0"&&m.src?.endsWith(".glb")&&m.category!=="characters"&&!/(weapon|rifle|pistol|gun-)/i.test(m.name))
 .map(m=>{
  const hay=(m.name+" "+m.pack+" "+m.category).toLowerCase();
  let score=words.reduce((n,w)=>n+(hay.includes(w)?7:0),0);
  for(const terms of relevantTerms)if(terms.test(hay))score+=12;
  if(hero&&(/characters|sci-fi/.test(m.category)||/robot|mech|armor|hero|villain|character|cyborg/.test(hay)))score+=15;
  if(/characters/.test(m.category)&&/karakter|tokoh|aktor|pemeran|hero|villain|guru|murid|dokter|petani|chef/.test(t))score+=4;
  if(/nature/.test(m.category)&&/gunung|hutan|alam|pantai|laut|hewan|pertanian|sawah|ladang/.test(t))score+=3;
  return {m,score};
 }).filter(x=>x.score>=7);
 ranked.sort((a,b)=>b.score-a.score);
 const chosen=[],used=new Set();
 for(const item of ranked){
  const pack=item.m.pack||item.m.category;
  if(used.has(pack)&&chosen.length<6)continue;
  used.add(pack);chosen.push(item.m);
  if(chosen.length>=12)break;
 }
 return chosen;
}
async function loadStoryGLB(m){if(storyModels.has(m.name))return storyModels.get(m.name);const bytes=await assetBytes(m.name,STORY_ASSET_BASE+m.src);const gltf=await new Promise((ok,no)=>new THREE.GLTFLoader().parse(bytes,"",ok,no));storyModels.set(m.name,gltf.scene);return gltf.scene;}
async function downloadStoryAssets(i){
 const token=++storyLoadToken,s=scenes[i]||{};
 try{
  const rows=await storyCatalog();
  if(token!==storyLoadToken)return;
  const query=(s.title||"")+" "+(s.action||"")+" "+(s.assets||"")+" "+(s.dialogue||"")+" "+$("theme").value;
  const models=selectStoryModels(rows,query).slice(0,8);
  const group=new THREE.Group();group.name="downloadedCC0Assets";
  const spots=[[-5.5,-4.5],[5.5,-4.5],[-5.5,4.5],[5.5,4.5],[0,-6.5],[0,6.5],[-7,0],[7,0]];
  let loaded=0,failed=0;
  assetStatus("AI memilih "+models.length+" model 3D sesuai tema dan adegan…");
  for(let k=0;k<models.length;k++){
   if(token!==storyLoadToken||preview3D.lastIndex!==i)return;
   try{
    const source=await loadStoryGLB(models[k]);
    if(token!==storyLoadToken||preview3D.lastIndex!==i)return;
    const obj=source.clone(true);
    obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material=o.material.clone();if("roughness" in o.material)o.material.roughness=Math.max(.48,o.material.roughness??.7);}}});
    const box=new THREE.Box3().setFromObject(obj),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    const category=models[k].category||"props";
    const target=category==="buildings"?2.45:category==="vehicles"?2.2:category==="characters"?1.9:1.65;
    const scale=target/(Math.max(size.x,size.y,size.z)||1);
    obj.scale.setScalar(scale);
    const p=spots[k],scaledCenter=center.multiplyScalar(scale);
    obj.position.set(p[0]-scaledCenter.x,-box.min.y*scale,p[1]-scaledCenter.z);
    obj.rotation.y=(k%4)*Math.PI/2;
    obj.userData.sourceAsset=models[k].name;
    group.add(obj);loaded++;
    assetStatus("Memuat model 3D nyata "+loaded+"/"+models.length+" · "+models[k].name);if($("renderModelCount"))$("renderModelCount").textContent=loaded+" / "+models.length;renderProgress(25+Math.round((k+1)/Math.max(1,models.length)*48),"Mengunduh aset 3D…",loaded+" model berhasil dimuat, "+failed+" gagal; "+(models.length-loaded-1)+" menunggu.");
   }catch(e){failed++;}
  }
  if(token===storyLoadToken&&preview3D.lastIndex===i){
   if(loaded)preview3D.root.add(group);
   assetStatus(loaded+" model GLB CC0 berhasil ditambahkan ke adegan"+(failed?" · "+failed+" model dilewati":"")+".");const state=$("renderSceneState");if(state)state.textContent="Aset siap";renderProgress(100,"Preview siap diputar",loaded+" model aktif"+(failed?"; "+failed+" model gagal dimuat":"; semua model berhasil")+". Scene siap ditonton.");
  }
 }catch(e){const state=$("renderCatalogState");if(state)state.textContent="Gagal · preview lokal";assetStatus("Katalog aset 3D tidak dapat diakses. Preview lokal tetap tersedia.");renderProgress(100,"Preview lokal siap","Katalog online tidak tersedia; scene tetap siap dengan aset prosedural lokal. Periksa koneksi untuk model tambahan.");}
}


function buildCinematicEnvironment(index,text){
 const root=preview3D.root,keys=analyzeTheme(text),night=/malam|gelap|misteri|seram|badai/.test(text);
 const palettes={
  mountain:{sky:0x73b9ed,ground:0x6d9b55,sun:0xffd18b,fill:0x64c7ff,accent:0xf6c85f},
  farm:{sky:0x72c8f4,ground:0x78b94d,sun:0xffdc72,fill:0x75d7c2,accent:0xffd447},
  forest:{sky:0x83c9ed,ground:0x3f9b63,sun:0xffd77b,fill:0x67d5a5,accent:0xf0a8d0},
  city:{sky:0x78b8ed,ground:0x697d91,sun:0xffd17a,fill:0x5dd6e8,accent:0xffa34f},
  beach:{sky:0x65c8f0,ground:0xf0d18a,sun:0xffdf78,fill:0x38c5d5,accent:0x22a6b3},
  school:{sky:0x85c9ef,ground:0x72ad63,sun:0xffd878,fill:0x68d9d1,accent:0xf39a55},
  space:{sky:0x171d52,ground:0x37356f,sun:0xa9a0ff,fill:0x42d9f5,accent:0xff6bd6},
  fantasy:{sky:0x6550a2,ground:0x55875d,sun:0xffb6e1,fill:0x79dcff,accent:0xffd166},
  home:{sky:0x8ac8ed,ground:0x7ba76b,sun:0xffd77b,fill:0x7dd8d0,accent:0xf5a66c},
  food:{sky:0x85c5e9,ground:0xd9a35f,sun:0xffd278,fill:0x72d7c5,accent:0xf16b50},
  hospital:{sky:0x9ed8ef,ground:0x9bb7ae,sun:0xffe2a0,fill:0x70d9e8,accent:0x56b8a8},
  sports:{sky:0x75bdea,ground:0x4cae65,sun:0xffd36d,fill:0x5ad7dc,accent:0xff9b52}
 };
 const key=keys.find(k=>palettes[k])||"home",p=palettes[key];
 preview3D.scene.background.set(night?0x202747:p.sky);
 preview3D.scene.fog.color.set(night?0x26334a:p.sky);
 preview3D.scene.fog.density=.012;
 const ground=root.children[0];if(ground?.material){ground.material.color.set(night?0x39465b:p.ground);ground.material.roughness=.92;}
 preview3D.sun.color.set(night?0x9fbaff:p.sun);preview3D.sun.intensity=night?.8:1.65;
 preview3D.hemi.color.set(night?0x9eafff:0xe7f7ff);preview3D.hemi.groundColor.set(p.ground);preview3D.hemi.intensity=night?.55:.82;
 preview3D.fill.color.set(p.fill);preview3D.fill.intensity=.48;
 const rand=n=>{const x=Math.sin((index+1)*127.1+n*311.7)*43758.5453;return x-Math.floor(x)};
 const addFlower=(x,z,color)=>{const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.35,5),new THREE.MeshStandardMaterial({color:0x32884a}));stem.position.set(x,.18,z);root.add(stem);const bloom=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshStandardMaterial({color,roughness:.55,emissive:color,emissiveIntensity:.08}));bloom.position.set(x,.4,z);root.add(bloom);};
 if(["forest","mountain","farm","home"].includes(key)){
  for(let n=0;n<(key==="farm"?5:9);n++){
   const x=(rand(n)-.5)*23,z=(rand(n+40)-.5)*22;
   if(Math.abs(x)<4&&Math.abs(z)<5)continue;
   if(key==="farm"&&n%2===0)continue;
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,1.5,8),new THREE.MeshStandardMaterial({color:0x805337}));
   trunk.position.set(x,.75,z);trunk.castShadow=true;root.add(trunk);
   const colors=key==="forest"?[0x26a65b,0x42b96d,0x178b58]:[0x36a65b,0x63b94f,0x8ccf5b];
   const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05+rand(n+8)*.35,1),new THREE.MeshStandardMaterial({color:colors[n%colors.length],roughness:.82}));
   crown.position.set(x,2,z);crown.castShadow=true;root.add(crown);
  }
 }
 if(key==="farm"||key==="forest"||key==="home"){
  for(let n=0;n<20;n++)addFlower((rand(n+70)-.5)*19,(rand(n+90)-.5)*17,[0xff6b8a,0xffd166,0xffffff,0xb78cff][n%4]);
 }
 if(key==="beach"){
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(11,26),new THREE.MeshStandardMaterial({color:0x18b8d2,roughness:.24,metalness:.08}));
  sea.rotation.x=-Math.PI/2;sea.position.set(7,.045,0);root.add(sea);
  for(let n=0;n<5;n++)addAsset("rock",root,-7+n*1.3,-5+rand(n)*8);
 }
 if(key==="city"||key==="school"||key==="hospital"||key==="food"||key==="sports"){
  const plaza=new THREE.Mesh(new THREE.PlaneGeometry(7,16),new THREE.MeshStandardMaterial({color:key==="sports"?0x369c59:0x8a9aa9,roughness:.9}));
  plaza.rotation.x=-Math.PI/2;plaza.position.set(0,.035,-1);root.add(plaza);
 }
 if(key==="space"){
  const stars=new THREE.BufferGeometry(),arr=new Float32Array(450*3);
  for(let i=0;i<450;i++){arr[i*3]=(rand(i+100)-.5)*35;arr[i*3+1]=3+rand(i+200)*15;arr[i*3+2]=(rand(i+300)-.5)*35;}
  stars.setAttribute("position",new THREE.BufferAttribute(arr,3));
  root.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0xffffff,size:.09,transparent:true,opacity:.95})));
 }
 const pathColor=key==="beach"?0xf2d18c:key==="city"?0x4b5668:key==="farm"?0xb58b55:key==="space"?0x6e6ab5:0xc7b58c;
 if(key!=="space"){
  const path=new THREE.Mesh(new THREE.PlaneGeometry(2.2,23),new THREE.MeshStandardMaterial({color:pathColor,roughness:1}));
  path.rotation.x=-Math.PI/2;path.position.set(0,.025,0);root.add(path);
 }
 const particleCount=night?120:65,positions=new Float32Array(particleCount*3);
 for(let i=0;i<particleCount;i++){positions[i*3]=(rand(i+120)-.5)*22;positions[i*3+1]=1+rand(i+220)*8;positions[i*3+2]=(rand(i+320)-.5)*22;}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
 const particles=new THREE.Points(geo,new THREE.PointsMaterial({color:p.accent,size:.055,transparent:true,opacity:.55,depthWrite:false}));root.add(particles);
 if(/hujan|badai|storm/.test(text)){const rainGeo=new THREE.BufferGeometry(),arr=new Float32Array(300*3);for(let i=0;i<300;i++){arr[i*3]=(rand(i+500)-.5)*18;arr[i*3+1]=rand(i+600)*10+2;arr[i*3+2]=(rand(i+700)-.5)*18;}rainGeo.setAttribute("position",new THREE.BufferAttribute(arr,3));root.add(new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xb8d5ed,size:.045,transparent:true,opacity:.8})));}
 preview3D.ambient=[{type:"particles",object:particles,base:positions}];
}
function buildCornField(root,index){
 const rows=9,cols=11,field=new THREE.Group();field.name="cornField";
 const soil=new THREE.Mesh(new THREE.PlaneGeometry(17,17),new THREE.MeshStandardMaterial({color:0x765438,roughness:1}));soil.rotation.x=-Math.PI/2;soil.position.set(0,.035,-1);field.add(soil);
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const x=(c-5)*1.35,z=(r-4)*1.55-1;
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.085,1.45,7),new THREE.MeshStandardMaterial({color:0x39813a,roughness:.9}));
  stem.position.set(x,.76,z);stem.castShadow=true;field.add(stem);
  for(let side of [-1,1]){
   const leaf=new THREE.Mesh(new THREE.ConeGeometry(.16,.95,5),new THREE.MeshStandardMaterial({color:side===-1?0x4f9b3e:0x347a37,roughness:.9}));
   leaf.position.set(x+side*.24,.72,z);leaf.rotation.z=side*.9;leaf.rotation.x=Math.PI/2;leaf.scale.set(1,.42,1);field.add(leaf);
  }
  const cob=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.48,8),new THREE.MeshStandardMaterial({color:0xf0c83d,roughness:.8}));
  cob.position.set(x+.13,1.02,z+.05);cob.rotation.z=-.3;field.add(cob);
  const husk=new THREE.Mesh(new THREE.ConeGeometry(.18,.65,6),new THREE.MeshStandardMaterial({color:0x4d963e}));
  husk.position.set(x+.13,.88,z+.05);husk.rotation.z=.25;field.add(husk);
 }
 root.add(field);
 const bugs=[];
 for(let i=0;i<8;i++){
  const bug=new THREE.Group();const shell=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshStandardMaterial({color:0x252b1d,roughness:.45}));
  shell.scale.set(1.35,.72,1);bug.add(shell);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.065,8,6),new THREE.MeshStandardMaterial({color:0x171b13}));head.position.z=.15;bug.add(head);
  for(let k=-1;k<=1;k+=2)for(let side of [-1,1]){
   const leg=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.22,5),new THREE.MeshStandardMaterial({color:0x171b13}));
   leg.position.set(side*.12,-.08,k*.07);leg.rotation.z=side*.65;bug.add(leg);
  }
  bug.position.set(-5+(i%4)*3.1,.96,-5+Math.floor(i/4)*5);bug.userData.phase=i*1.7;root.add(bug);bugs.push(bug);
 }
 preview3D.ambient=(preview3D.ambient||[]).concat(bugs.map(object=>({type:"beetle",object,phase:object.userData.phase})));
}
function addTomatoEducationProps(root,mode){
 const soilMat=new THREE.MeshStandardMaterial({color:0x805438,roughness:1}),green=new THREE.MeshStandardMaterial({color:0x348a43,roughness:.9}),leaf=new THREE.MeshStandardMaterial({color:0x45ad4e,roughness:.85}),red=new THREE.MeshStandardMaterial({color:0xe9443e,roughness:.55}),yellow=new THREE.MeshStandardMaterial({color:0xf6c84d,roughness:.6});
 const bed=new THREE.Mesh(new THREE.BoxGeometry(5.8,.22,3.2),soilMat);bed.position.set(0,.14,-2);bed.receiveShadow=true;root.add(bed);
 for(let row=0;row<2;row++)for(let col=0;col<4;col++){
  const x=-1.8+col*1.2,z=-2.8+row*1.45;
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,1.05,7),green);stem.position.set(x,.75,z);root.add(stem);
  for(let k=0;k<4;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.22,7,5),leaf);l.scale.set(1.5,.35,.75);l.position.set(x+(k%2?-.22:.22),.62+Math.floor(k/2)*.2,z+(k%2?.1:-.1));l.rotation.z=(k%2?.4:-.4);root.add(l);}
  if(mode==="ripe")for(let k=0;k<3;k++){const fruit=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),red);fruit.position.set(x+(k-1)*.18,.78,z+.16);root.add(fruit);}
  if(mode==="flower"){const bloom=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),yellow);bloom.position.set(x,.98,z+.1);root.add(bloom);}
 }
 const tray=new THREE.Mesh(new THREE.BoxGeometry(1.35,.24,.75),new THREE.MeshStandardMaterial({color:0x7b523a}));tray.position.set(-3.6,.3,1.1);root.add(tray);
 for(let n=0;n<6;n++){const seed=new THREE.Mesh(new THREE.SphereGeometry(.07,7,5),yellow);seed.position.set(-4.05+(n%3)*.42,.47,.85+Math.floor(n/3)*.35);root.add(seed);}
 const watering=new THREE.Group();const can=new THREE.Mesh(new THREE.CylinderGeometry(.28,.3,.48,10),new THREE.MeshStandardMaterial({color:0x36a8d5,metalness:.15,roughness:.4}));can.rotation.z=Math.PI/2;watering.add(can);const spout=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,.55,8),can.material);spout.rotation.z=-.9;spout.position.set(.3,.2,0);watering.add(spout);watering.position.set(3,.42,1);root.add(watering);
}
/* Curated, rigged humanoid GLB library. All referenced packs are CC0 1.0. */
const RIGGED_CHARACTER_CATALOG=[
 {id:"farmer",url:"https://raw.githubusercontent.com/kayquer/low-poly-characters-rigged-animated/main/models/farmer_bento.glb",tags:/petani|peternak|kebun|ladang|sawah|pertanian|tomat|wortel|sayuran|benih|bibit|jagung|ternak|panen|farm|farmer/},
 {id:"mentor",url:"https://raw.githubusercontent.com/kayquer/low-poly-characters-rigged-animated/main/models/mentor_zelia.glb",tags:/edukasi|sekolah|guru|murid|belajar|sains|laboratorium|eksperimen|sejarah|penjelasan/},
 {id:"worker",url:"https://raw.githubusercontent.com/kayquer/low-poly-characters-rigged-animated/main/models/crowd_worker_man_light_blue_shirt.glb",tags:/pekerja|teknisi|konstruksi|pabrik|mekanik|perbaikan/},
 {id:"mechanic",url:"https://raw.githubusercontent.com/kayquer/low-poly-characters-rigged-animated/main/models/head_mechanic_dito.glb",tags:/mekanik|mesin|bengkel|mobil|balapan/},
 {id:"hero",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_01_hero.glb",tags:/pahlawan|superhero|petualangan|hero|penyelamat/},
 {id:"knight",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_03_knight.glb",tags:/ksatria|kerajaan|kastil|pedang|medieval/},
 {id:"wizard",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_05_wizard.glb",tags:/sihir|penyihir|wizard|fantasi|magic/},
 {id:"pirate",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_06_pirate.glb",tags:/bajak laut|kapal bajak|pirate/},
 {id:"astronaut",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_07_astronaut.glb",tags:/antariksa|luar angkasa|planet|roket|astronaut|mars|space/},
 {id:"robot",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_08_robot.glb",tags:/robot|android|mesin pintar/},
 {id:"zombie",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_09_zombie.glb",tags:/zombie|mayat hidup|hantu|horor|seram/},
 {id:"princess",url:"https://raw.githubusercontent.com/Vuena/free-low-poly-characters-cc0/main/GLB/blocky_19_princess.glb",tags:/putri|princess|dongeng/}
];
const riggedCharacterCache=new Map();let riggedActorToken=0;
function chooseRiggedCharacters(text){
 const t=String(text||"").toLowerCase(),primary=RIGGED_CHARACTER_CATALOG.find(x=>x.tags.test(t))||RIGGED_CHARACTER_CATALOG[4];
 let secondary=RIGGED_CHARACTER_CATALOG.find(x=>x.id==="mentor");
 if(primary.id==="mentor")secondary=RIGGED_CHARACTER_CATALOG.find(x=>x.id==="worker");
 else if(primary.id==="farmer")secondary=RIGGED_CHARACTER_CATALOG.find(x=>x.id==="worker");
 else if(primary.id==="astronaut")secondary=RIGGED_CHARACTER_CATALOG.find(x=>x.id==="robot");
 else if(primary.id==="hero")secondary=RIGGED_CHARACTER_CATALOG.find(x=>x.id==="zombie");
 else if(primary.id==="knight"||primary.id==="wizard"||primary.id==="pirate")secondary=RIGGED_CHARACTER_CATALOG.find(x=>x.id==="princess");
 else secondary=RIGGED_CHARACTER_CATALOG.find(x=>x.id==="mentor");
 return [primary,secondary].filter(Boolean);
}
function loadRiggedCharacter(url){
 if(!riggedCharacterCache.has(url)){
  const promise=new Promise((resolve,reject)=>new THREE.GLTFLoader().load(url,gltf=>resolve(gltf),undefined,reject));
  riggedCharacterCache.set(url,promise);promise.catch(()=>riggedCharacterCache.delete(url));
 }
 return riggedCharacterCache.get(url);
}
async function loadRiggedSceneActors(index,text,root,placeholders){
 if(importedPreviewCharacters.some(Boolean))return;
 const token=++riggedActorToken,chosen=chooseRiggedCharacters(text);
 assetStatus("Memuat avatar Roblox rigged sesuai tema…");
 const loaded=[];
 for(let i=0;i<chosen.length;i++){
  try{
   const gltf=await loadRiggedCharacter(chosen[i].url);
   if(token!==riggedActorToken||preview3D.lastIndex!==index)return;
   const model=gltf.scene.clone(true);
   model.name="RiggedStoryAvatar_"+chosen[i].id;
   const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
   const scale=2.35/(Math.max(size.y,.01));model.scale.setScalar(scale);
   model.position.set((i===0?-1.45:1.45)-center.x*scale,-box.min.y*scale,(i===0?1.05:-.55));
   model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.map)m.map.colorSpace=THREE.SRGBColorSpace||m.map.colorSpace;if("roughness" in m)m.roughness=Math.max(.38,m.roughness??.65);});}}});
   model.userData.isImportedCharacter=true;model.userData.isRiggedCatalogCharacter=true;
   model.userData.clips=gltf.animations||[];model.userData.mixer=new THREE.AnimationMixer(model);
   const idle=model.userData.clips.find(c=>/idle|stand|breath/i.test(c.name))||model.userData.clips[0];
   if(idle){const action=model.userData.mixer.clipAction(idle);action.play();model.userData.activeClip=idle.name;}
   root.add(model);loaded.push(model);
  }catch(e){console.warn("Rigged avatar failed:",chosen[i].id,e);}
 }
 if(token!==riggedActorToken||preview3D.lastIndex!==index)return;
 if(loaded.length){
  // Keep the guaranteed visible procedural story actors as the primary performers.
  // Catalog GLBs are retained as supporting set dressing until their rig/clip compatibility is verified.
  loaded.forEach((actor,i)=>{actor.scale.multiplyScalar(.62);actor.position.set(i===0?-3.4:3.4,0,-4.8);actor.userData.catalogSupport=true;});
  preview3D.actors=placeholders.filter(Boolean);
  assetStatus("Aktor utama siap dengan aksi scene; "+loaded.length+" model GLB katalog dimuat sebagai karakter pendukung.");
  const state=$("renderModelCount");if(state)state.textContent=loaded.length+" avatar rigged";
 }else assetStatus("Avatar katalog gagal dimuat; karakter cadangan tetap digunakan.");
}
function makePreviewScene(index){
 if(!setupPreview3D())return false;
 renderProgressReset(index);
 const s=scenes[index]||{},root=preview3D.root,text=(s.title+" "+s.action+" "+(s.assets||"")+" "+(s.dialogue||"")+" "+$("theme").value).toLowerCase();
 clearPreviewWorld();
 const night=/malam|gelap|kabut|misteri|rahasia|bahaya/.test(text)||/tanda bahaya|tanda-tanda/.test(text);
 const water=/pantai|laut|sungai|air terjun/.test(text);
 const urban=/kota|gedung|sekolah|jalan/.test(text);
 preview3D.scene.background=new THREE.Color(night?0x202b48:water?0x79b5cb:urban?0x8aa8c2:0x8db5d4);
 preview3D.scene.fog.color.copy(preview3D.scene.background);
 const ground=root.children[0];
 const keys=analyzeTheme($("theme").value);
 const palette=keys.includes("space")?[0x25285d,0x8b5cf6,0x4cc9f0]:keys.includes("beach")?[0x20a4c7,0xf6d365,0x2ec4b6]:keys.includes("city")?[0x526a9a,0xffb703,0x06d6a0]:keys.includes("farm")?[0x68a357,0xf4c95d,0x8ac926]:keys.includes("fantasy")?[0x583c8c,0xe0aaff,0xffc857]:keys.includes("school")?[0x4b78b8,0xf4d35e,0x43aa8b]:[0x4c956c,0xf4a261,0x5fa8d3];
 ground.material.color.set(keys.includes("beach")?palette[0]:keys.includes("city")?0x697b91:palette[0]);
 preview3D.hemi.color.set(0xe5f5ff);preview3D.hemi.groundColor.set(palette[0]);
 preview3D.sun.color.set(palette[1]);preview3D.sun.intensity=night?1.0:2.6;
 preview3D.fill.color.set(palette[2]);preview3D.fill.intensity=1.15;
 if(keys.includes("mountain")||/gunung|puncak|lawu/.test(text))addAsset("mountain",root,-7,-7);
 if(keys.includes("city")||urban){addAsset("house",root,-6,-4);addAsset("tower",root,6,-5);addAsset("car",root,5,4)}
 if(keys.includes("beach")||water){addAsset("cloud",root,-5,-5);addAsset("rock",root,6,3)}
 if(keys.includes("forest")||keys.includes("mountain")){addAsset("pine",root,-5,2);addAsset("pine",root,5,-3);addAsset("oak",root,7,5);addAsset("bush",root,-3,5)}
 if(/ternak|peternak|sapi|kambing|ayam|domba|kuda|ladang|sawah|kebun|pertanian|peternakan|farm/.test(text)){
  addAsset("barn",root,-7,-5);addAsset("fence",root,6,-4);
  if(/sapi|memerah|memberi pakan|ternak|kandang/.test(text)){addAsset("cow",root,3,1);addAsset("trough",root,5,2);}
  if(/ayam|telur|unggas/.test(text)){addAsset("chicken",root,-3,2);addAsset("duck",root,-4,3);}
  if(/kambing|domba/.test(text)){addAsset("goat",root,3,2);addAsset("sheep",root,5,3);}
  if(/menanam|menyiram|memanen|sawah|ladang|kebun/.test(text)){addAsset("crop",root,-4,-1);addAsset("tractor",root,5,-2);}
  if(/panen|jerami|pakan/.test(text))addAsset("hay",root,-5,3);
 }
 if(/tenda|kemah|camp|istirahat/.test(text)){addAsset("tent",root,5,2);addAsset("campfire",root,3,3)}
 if(/sekolah|kelas|guru|murid|belajar|edukasi|sains|laboratorium|eksperimen/.test(text)){addAsset("house",root,-5,-4);addAsset("sign",root,5,-3);addAsset("backpack",root,-3,2);}
 if(/rumah sakit|dokter|medis|klinik|pasien/.test(text)){addAsset("house",root,-5,-4);addAsset("car",root,5,3);addAsset("sign",root,4,-3);}
 if(/antariksa|planet|roket|alien|astronaut|mars/.test(text)){addAsset("crystal",root,4,-2);addAsset("portal",root,-4,-2);addAsset("rock",root,5,3);}
 if(/restoran|makanan|memasak|chef|kafe|bakery/.test(text)){addAsset("house",root,-5,-4);addAsset("sign",root,4,-3);}
 if(/sepak bola|basket|stadion|olahraga/.test(text)){addAsset("sign",root,4,-3);addAsset("rock",root,-5,2);}
 if(/rahasia|kristal|ajaib|petunjuk|misteri/.test(text)){addAsset("crystal",root,4,1);addAsset("portal",root,-4,-1)}
 if(/batu|rintangan|jalan tertutup/.test(text))addAsset("rock",root,0,-2);
 // Give every scene a distinct set of story props instead of repeating one static stage.
 if(/peta|kompas|tas|ransel|bekal/.test(text))addAsset("backpack",root,-3,2);
 if(/pos|petunjuk|papan|arah|jalur/.test(text))addAsset("sign",root,4,-2);
 if(/cahaya|kristal|menemukan|harta|ajaib/.test(text))addAsset("crystal",root,3,-1);
 if(/api unggun|berkemah|istirahat malam/.test(text))addAsset("campfire",root,-3,-2);
 if(/rumah|desa|pulang|kampung/.test(text))addAsset("house",root,5,-5);
 if(/mobil|kendaraan|perjalanan kota/.test(text))addAsset("car",root,4,3);
 // Rotate the environment mood across the story while keeping the same theme palette.
 const mood=index%5;
 if(night||mood===3){preview3D.scene.background.set(mood===3?0x35445f:0x202b48);preview3D.scene.fog.color.copy(preview3D.scene.background);}
 else if(mood===1){preview3D.scene.background.set(water?0x9acbd4:0xa9c6d2);preview3D.scene.fog.color.copy(preview3D.scene.background);}
 else if(mood===2){preview3D.scene.background.set(0xd6a77f);preview3D.scene.fog.color.copy(preview3D.scene.background);}
 // Scene-specific storytelling props and locations. Build a new composition for every beat.
 if(/peta|kompas|tas|ransel|bekal/.test(text)){addAsset("backpack",root,-3,2);addAsset("sign",root,3,-2);}
 if(/jembatan|menyeberang|sungai/.test(text)){const bridge=block(root,0,.35,0,3.2,.25,5,0x98704a);for(let z=-2;z<=2;z+=1){block(root,-1.55,.75,z,.12,.8,.12,0x8b623e);block(root,1.55,.75,z,.12,.8,.12,0x8b623e);}}
 if(/ranting|pohon tumbang|rintangan|menggeser/.test(text)){addAsset("oak",root,3,1);addAsset("rock",root,-2,1);}
 if(/cahaya|senter|gelap|malam|kabut/.test(text)){addAsset("campfire",root,3,-2);const glow=new THREE.PointLight(0xffc36a,1.4,10);glow.position.set(2,3,1);root.add(glow);}
 if(/catatan|surat|pesan|menemukan|petunjuk/.test(text)){addAsset("sign",root,2,1);addAsset("backpack",root,-2,2);}
 if(/rumah|desa|kampung|pulang/.test(text)){addAsset("house",root,-5,-4);addAsset("house",root,5,-5);}
 if(/berjualan|pasar|membeli|produk|promosi|pelanggan/.test(text)){addAsset("sign",root,0,-2);addAsset("house",root,-5,-3);}
 if(/tomat|tomato|benih tomat|bibit tomat|sayuran/.test(text)){addTomatoEducationProps(root,/panen|memetik|buah matang/.test(text)?"ripe":/berbunga|bunga/.test(text)?"flower":"seed");}
 if(/memanen|menanam|menyiram|sawah|ladang|kebun/.test(text)){addAsset("crop",root,-3,-2);addAsset("crop",root,3,-3);}
 // Add a different readable environment around the characters in each scene.
 const path=new THREE.Mesh(new THREE.PlaneGeometry(3.2,18),mat(water?0x8caa9c:urban?0x4b5158:0x9a8b67));path.rotation.x=-Math.PI/2;path.rotation.z=.18;path.position.set(0,.012,0);root.add(path);
 for(let n=0;n<6;n++){const side=n%2?1:-1,z=-6+n*2.4;if(!urban&&!water)addAsset(n%3===0?"oak":"pine",root,side*5.6,z);else if(urban&&n%2===0)addAsset("house",root,side*6,z);}
 if(/menanam|menyiram|memanen|sawah|ladang|kebun/.test(text)){for(let row=0;row<3;row++)for(let col=0;col<5;col++)block(root,-4+col*2,.35,-3+row*1.7,.12,.7,.12,0x398b48);}
 if(/sungai|air|pantai|laut/.test(text)){const waterPlane=new THREE.Mesh(new THREE.PlaneGeometry(5,16),mat(0x3e9fbd));waterPlane.rotation.x=-Math.PI/2;waterPlane.position.set(5,.025,0);root.add(waterPlane);}
 const isHero=/superhero|super hero|pahlawan super|superman|batman|spiderman|spider-man|iron man|avenger|penyelamat berkostum|penjahat super|villain|robot raksasa/.test(text);
 const isFarm=/petani|peternak|kebun|ladang|jagung|sawah|ternak|kandang|cow|corn|farm|farmer|wortel|tomat|sayuran|benih|bibit|menyemai|menanam/.test(text);
 const roleA=isHero?"hero":isFarm?"farmer":"partner",roleB=isHero?"villain":isFarm?"farmer":"partner";
 const a=importedPreviewCharacters[0]||robloxPerson(root,-1.15,1.1,isHero?0x1769d2:isFarm?0x4d8a45:0x20a5a1,roleA),b=importedPreviewCharacters[1]||robloxPerson(root,1.15,1.5,isHero?0x4a1f58:isFarm?0xc18b42:0xe0a13b,roleB);
 importedPreviewCharacters.forEach(model=>{if(model&&model.parent!==root)root.add(model);});
 preview3D.actors=[a,b];preview3D.lastIndex=index;
 loadRiggedSceneActors(index,text,root,[a,b]);
 downloadStoryAssets(index);
 if(preview3D.actors.some(actor=>actor.userData?.isImportedCharacter))directImportedAnimation(text);
 preview3D.actors.filter(actor=>!actor.userData?.isImportedCharacter).forEach(actor=>playAvatarAction(actor,text));
 preview3D.camera.position.set(8,6.8,11);preview3D.camera.lookAt(0,1,0);
 buildCinematicEnvironment(index,text);
 if(/jagung|corn|kumbang|ulat|hama|ladang jagung/.test(text))buildCornField(root,index);
 const sceneState=$("renderSceneState");if(sceneState)sceneState.textContent="Lingkungan siap";renderProgress(28,"Membangun lingkungan scene…","Karakter, pencahayaan, kamera, dan objek lokal sedang disiapkan; aset online dimuat terpisah.");
 $("scene3dCaption").textContent="SCENE "+String(index+1).padStart(2,"0")+" / "+scenes.length+" · "+s.title+" — "+(s.dialogue||"").replace(/^[^:]{1,24}:\s*/,"");
 return true;
}
let previewMixerLast=0;
function renderPreview3D(t,index){
 if(!setupPreview3D())return;
 if(index!==preview3D.lastIndex)makePreviewScene(index);
 const phase=t*2.3;
 animateSceneInteraction(t,index);
 const cam=preview3D.camera;
 const mixerDelta=previewMixerLast?Math.min(.08,Math.max(0,t-previewMixerLast)):1/60;previewMixerLast=t;
 preview3D.actors.forEach(actor=>actor?.userData?.mixer?.update(mixerDelta));
 preview3D.root.children.forEach(o=>{if(o.userData?.kind==="animal"){o.position.y=.04+Math.abs(Math.sin(t*2.4+o.position.x))*0.07;o.rotation.y=Math.sin(t*.9+o.position.z)*.16;}});
 preview3D.renderer.render(preview3D.scene,cam);
 
}
let previewPlayStart=0,previewLastScene=-1;
$("play").onclick=()=>{
 if(!scenes.length)return alert("Buat cerita terlebih dahulu.");
 if(!window.THREE)return alert("Three.js belum termuat. Periksa koneksi internet lalu refresh.");
 goTab("render");stop();if(!setupPreview3D())return;
 const host=$("scene3dPreview");if(host.clientWidth===0){setTimeout(()=>$("play").click(),250);return}
 previewPlayStart=performance.now();previewLastScene=-1;previewMixerLast=0;
 const frame=now=>{const t=(now-previewPlayStart)/1000,idx=sceneIndexAt(t);
  if(idx!==previewLastScene){previewLastScene=idx;makePreviewScene(idx);playSfx(scenes[idx].sfx);startSceneAmbience(scenes[idx]);speakSceneAt(idx);}
  renderPreview3D(t,idx);updateTimelinePlayback(t,idx);$("progressBar").style.width=Math.min(100,t/sceneTotalDuration()*100)+"%";$("timeLabel").textContent=fmt(Math.min(t,sceneTotalDuration()))+" / "+fmt(sceneTotalDuration());
  if(t<duration)raf=requestAnimationFrame(frame);else{raf=null;stopSfx();stopSceneAmbience();$("scene3dCaption").textContent="Preview 3D selesai. Tekan Putar preview untuk mengulang."}
 };raf=requestAnimationFrame(frame);
};
$("stop").onclick=()=>{stop();stopSfx();stopSceneAmbience();if(preview3D.ready){makePreviewScene(0);renderPreview3D(0,0)}$("progressBar").style.width="0%";$("timeLabel").textContent="00:00 / "+fmt(duration)};


// Theme changes invalidate the previous storyboard and preview, preventing old props from leaking into a new topic.
$("theme")?.addEventListener("change",()=>{
 scenes=[];timelineSelectedScene=0;renderScenes();draw(0);
 $("sceneCount").textContent="Tema berubah · buat cerita baru";
 $("projectStatus").textContent="Tema baru dipilih. Storyboard lama dibersihkan agar aset tidak tercampur.";
 if(preview3D.ready){clearPreviewWorld();preview3D.lastIndex=-1;}
});

// V5.1: The primary Create button uses Gemini when the Worker is configured.
// This prevents the old fixed 20-beat sample script from being mistaken for AI output.
(function(){
 const primary=$("generate"),ai=$("generateSmart");
 if(!primary||!ai)return;
 primary.textContent="✨ Buat cerita AI yang unik";
 primary.addEventListener("click",function(event){
  const endpoint=$("voiceWorkerUrl")?.value.trim()||"";
  if(/^https:\/\/.+workers\.dev\/?$/i.test(endpoint)){
   event.preventDefault();event.stopImmediatePropagation();
   ai.click();
  }
 },true);
})();
