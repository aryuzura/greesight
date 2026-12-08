// Data konten GreeSight. Misi, challenge, hadiah, dan event adalah data demo;
// artikel Eco Library menautkan ke sumber asli yang dapat dibuka.

export const BASE_POINTS = 820; // poin awal akun demo sebelum misi di aplikasi

export const missions = [
  {id:'pilah-plastik',emoji:'♻️',type:'Harian',title:'Pilah 5 sampah plastik',desc:'Pisahkan sampah plastik dari sampah organik.',points:40,steps:['Siapkan dua wadah: plastik dan organik.','Kumpulkan minimal 5 sampah plastik dari rumah.','Bilas plastik yang masih kotor lalu keringkan.']},
  {id:'bawa-tumbler',emoji:'🥤',type:'Harian',title:'Bawa tumbler sendiri',desc:'Kurangi penggunaan botol sekali pakai hari ini.',points:30,steps:['Isi tumbler sebelum berangkat.','Tolak air minum kemasan sepanjang hari.','Isi ulang di dispenser atau refill station.']},
  {id:'setor-bank-sampah',emoji:'🏦',type:'Mingguan',title:'Setor sampah ke bank sampah',desc:'Ajak satu teman untuk mulai memilah.',points:80,steps:['Kumpulkan sampah anorganik yang sudah dipilah.','Setorkan ke bank sampah terdekat.','Ajak satu teman ikut menabung sampah.']},
  {id:'scan-3',emoji:'📸',type:'Harian',title:'Scan 3 jenis sampah berbeda',desc:'Gunakan AI Waste Scanner untuk mengenali sampah di rumah.',points:35,steps:['Buka AI Waste Scanner.','Foto tiga sampah dengan jenis berbeda.','Ikuti panduan pemilahan dari hasil scan.']},
  {id:'tas-belanja',emoji:'👜',type:'Harian',title:'Belanja pakai tas sendiri',desc:'Tolak kantong plastik saat belanja hari ini.',points:30,steps:['Simpan tas lipat di tas atau kendaraan.','Tolak kantong plastik di kasir.','Gunakan tas yang sama untuk belanja berikutnya.']},
  {id:'kompos-dapur',emoji:'🌱',type:'Mingguan',title:'Mulai kompos dari sisa dapur',desc:'Kumpulkan sisa sayur dan buah untuk dijadikan kompos.',points:90,steps:['Siapkan wadah tertutup berlubang udara.','Masukkan sisa sayur, buah, dan daun kering berlapis.','Aduk seminggu sekali dan jaga tetap lembap.']},
  {id:'minyak-jelantah',emoji:'🫙',type:'Mingguan',title:'Kumpulkan minyak jelantah',desc:'Jangan buang minyak bekas ke saluran air.',points:60,steps:['Saring minyak bekas setelah dingin.','Simpan dalam botol tertutup.','Setorkan ke bank sampah atau pengepul jelantah.']},
  {id:'matikan-listrik',emoji:'💡',type:'Harian',title:'Cabut charger yang tidak dipakai',desc:'Hemat energi dari perangkat standby.',points:20,steps:['Cek stopkontak di kamar dan ruang kerja.','Cabut charger dan perangkat yang tidak dipakai.','Matikan lampu saat keluar ruangan.']},
  {id:'lipat-kardus',emoji:'📦',type:'Harian',title:'Lipat dan simpan kardus kering',desc:'Kardus kering lebih mudah didaur ulang.',points:25,steps:['Kosongkan dan lepaskan selotip.','Lipat kardus agar hemat tempat.','Simpan di tempat kering sebelum disetor.']},
  {id:'donasi-pakaian',emoji:'👕',type:'Mingguan',title:'Donasikan pakaian layak pakai',desc:'Beri pakaian lama kesempatan kedua.',points:70,steps:['Pilih pakaian yang masih layak pakai.','Cuci dan lipat dengan rapi.','Serahkan ke program donasi atau drop point tekstil.']},
  {id:'tanam-pohon',emoji:'🌳',type:'Bulanan',title:'Tanam satu bibit tanaman',desc:'Tambah hijau di sekitar rumahmu.',points:120,steps:['Siapkan pot atau lahan kecil.','Tanam bibit dan siram secukupnya.','Foto pertumbuhannya setiap minggu.']},
  {id:'edukasi-teman',emoji:'📣',type:'Mingguan',title:'Bagikan tips memilah ke teman',desc:'Sebarkan satu artikel Eco Library ke temanmu.',points:45,steps:['Pilih satu artikel di Eco Library.','Bagikan ke grup keluarga atau teman.','Ajak mereka mencoba satu misi.']},
];
export const defaultDoneMissions = ['pilah-plastik'];

export const challenges = [
  {id:'tanpa-plastik-7-hari',emoji:'🥤',title:'7 Days Without Single-use Plastic',desc:'Kurangi plastik sekali pakai selama tujuh hari.',duration:'7 DAYS',points:250,rules:['Tidak memakai sedotan, kantong, dan botol plastik sekali pakai.','Catat alternatif yang kamu pakai setiap hari.','Bagikan satu foto aksimu di hari terakhir.']},
  {id:'sort-it-right',emoji:'♻️',title:'Sort It Right Challenge',desc:'Pilah sampah rumah tangga berdasarkan jenisnya.',duration:'5 DAYS',points:180,rules:['Sediakan minimal tiga wadah: organik, anorganik, residu.','Scan sampah yang ragu jenisnya dengan AI Waste Scanner.','Setorkan sampah anorganik di hari kelima.']},
  {id:'compost-from-home',emoji:'🌱',title:'Compost From Home',desc:'Mulai mengumpulkan sampah organik untuk kompos.',duration:'14 DAYS',points:400,rules:['Kumpulkan sisa sayur dan buah setiap hari.','Campurkan dengan daun kering atau tanah.','Aduk kompos minimal dua kali seminggu.']},
  {id:'zero-food-waste',emoji:'🍱',title:'Zero Food Waste Week',desc:'Habiskan makanan dan kelola sisa dengan bijak.',duration:'7 DAYS',points:220,rules:['Rencanakan menu agar bahan tidak terbuang.','Simpan sisa makanan dengan benar.','Olah sisa yang tidak termakan menjadi kompos.']},
];

// Hadiah berdasarkan peringkat leaderboard periode ini.
export const rankPrizes = [
  {rank:1,id:'rank-1',emoji:'💻',title:'MacBook Pro terbaru',desc:'Laptop Apple MacBook Pro seri terbaru.'},
  {rank:2,id:'rank-2',emoji:'📱',title:'iPhone terbaru',desc:'Smartphone Apple iPhone seri terbaru.'},
  {rank:3,id:'rank-3',emoji:'💵',title:'Uang tunai Rp5.000.000',desc:'Ditransfer ke rekening atas nama pemenang.'},
  {rank:4,id:'rank-4',emoji:'⌚',title:'Smartwatch',desc:'Jam pintar untuk memantau aktivitas harian.'},
  {rank:5,id:'rank-5',emoji:'🎧',title:'Wireless earbuds',desc:'Earbuds nirkabel dengan casing pengisi daya.'},
  {rank:6,id:'rank-6',emoji:'🛍️',title:'Voucher belanja Rp500.000',desc:'Voucher belanja kebutuhan ramah lingkungan.'},
  {rank:7,id:'rank-7',emoji:'🛍️',title:'Voucher belanja Rp300.000',desc:'Voucher belanja kebutuhan ramah lingkungan.'},
  {rank:8,id:'rank-8',emoji:'🎁',title:'Eco kit premium',desc:'Tumbler, tas belanja, dan alat makan bambu.'},
  {rank:9,id:'rank-9',emoji:'🎁',title:'Eco kit',desc:'Tumbler dan tas belanja lipat.'},
  {rank:10,id:'rank-10',emoji:'🌿',title:'Bibit tanaman + pot',desc:'Satu bibit tanaman hias dengan pot daur ulang.'},
];

// Katalog penukaran poin (memotong saldo EcoPoints).
export const pointRewards = [
  {id:'tumbler',emoji:'🥤',title:'Tumbler stainless 500 ml',cost:500},
  {id:'tote-bag',emoji:'👜',title:'Tote bag kanvas',cost:300},
  {id:'alat-makan',emoji:'🥢',title:'Set alat makan bambu',cost:250},
  {id:'bibit',emoji:'🌱',title:'Bibit tanaman',cost:150},
];

export const leaderboard = [
  {name:'Alya Putri',points:1280,level:'Eco Hero'},
  {name:'Rizky Ramadhan',points:1120,level:'Eco Hero'},
  {name:'Nadia Safitri',points:960,level:'Eco Explorer'},
  {name:'Bima Pratama',points:820,level:'Eco Explorer'},
  {name:'Salsa Aulia',points:700,level:'Eco Explorer'},
  {name:'Fajar Nugroho',points:640,level:'Eco Explorer'},
  {name:'Dewi Lestari',points:590,level:'Eco Starter'},
  {name:'Gilang Saputra',points:510,level:'Eco Starter'},
  {name:'Intan Permata',points:430,level:'Eco Starter'},
];

export const locations = [
  {id:'eco-drop-central',name:'Eco Drop Point — Central Park',accepts:'Plastik, kertas, kardus',hours:'09.00–17.00',tips:['Bawa sampah dalam keadaan bersih dan kering.','Pisahkan plastik, kertas, dan kardus sebelum datang.']},
  {id:'bank-sampah-melati',name:'Bank Sampah Melati',accepts:'Plastik, logam, minyak jelantah',hours:'08.00–15.00',tips:['Daftar sebagai nasabah untuk mendapat buku tabungan.','Minyak jelantah dibawa dalam botol tertutup.']},
  {id:'community-recycle-hub',name:'Community Recycle Hub',accepts:'Kertas, kaca, tekstil',hours:'10.00–18.00',tips:['Bungkus pecahan kaca dengan aman.','Tekstil layak pakai dipisahkan untuk donasi.']},
];

export const events = [
  {id:'clean-up-day',emoji:'🌳',title:'Community Clean-up Day',date:'Sabtu, 12 Desember 2026',place:'Taman Kota · Jakarta',desc:'Bersih-bersih taman kota bersama komunitas, lanjut memilah sampah yang terkumpul.',bring:['Sarung tangan','Tumbler','Topi']},
  {id:'sorting-workshop',emoji:'🧤',title:'Waste Sorting Workshop',date:'Minggu, 20 Desember 2026',place:'Community Hub · Jakarta',desc:'Belajar memilah sampah rumah tangga sesuai jenis dan kode material.',bring:['Contoh sampah kemasan dari rumah','Alat tulis']},
  {id:'composting-class',emoji:'🌱',title:'Urban Composting Class',date:'Sabtu, 9 Januari 2027',place:'Green Space · Jakarta',desc:'Kelas praktik membuat kompos skala rumah dari sisa dapur.',bring:['Wadah bekas','Sisa sayur atau buah']},
];

// Setiap artikel menautkan ke artikel asli. Ringkasan ditulis ulang dari sumbernya.
export const articles = [
  {slug:'kenali-kode-plastik',emoji:'♻️',title:'Kenali kode plastik sebelum memilah',desc:'Panduan singkat mengenali jenis plastik dan simbol resin.',read:'4 menit',
   source:'Dinas Lingkungan Hidup Kabupaten Buleleng',author:'Made Erna Wintari, SH',date:'13 Mei 2022',
   url:'https://dlh.bulelengkab.go.id/informasi/detail/artikel/44_kenali-kode-label-kemasan-plastik-dan-bahayanya',
   summary:['Kemasan plastik umumnya memiliki simbol segitiga daur ulang dengan angka 1 sampai 7 yang menunjukkan jenis resinnya.','Artikel menjelaskan ketujuh jenis plastik, dari PET hingga kategori "Other", beserta contoh penggunaan dan potensi bahayanya bagi kesehatan.','Mengenali kode ini membantu kita memilih, memakai ulang, dan memilah plastik dengan tepat.']},
  {slug:'kompos-dari-dapur',emoji:'🌿',title:'Mulai kompos dari dapur',desc:'Cara sederhana mengolah sisa sayur dan buah.',read:'6 menit',
   source:'detikJabar',author:'Firyal Hanan Maulida',date:'16 Mei 2026',
   url:'https://www.detik.com/jabar/berita/d-8490908/tutorial-mudah-membuat-pupuk-kompos-organik',
   summary:['Sisa dapur dan daun kering bisa diolah menjadi pupuk kompos tanpa keahlian atau alat khusus.','Kompos terbentuk dari bahan organik yang diurai bakteri dan cacing menjadi nutrisi tanaman, serta memperbaiki struktur tanah.','Caranya: susun sampah organik berlapis dengan tanah, beri air dan aktivator bila ada, tutup, lalu diamkan sekitar tiga minggu.']},
  {slug:'kardus-harus-kering',emoji:'📦',title:'Mengapa kardus harus kering?',desc:'Kualitas material memengaruhi proses daur ulang.',read:'3 menit',
   source:'Green Matters',author:'Andrew Krosofsky',date:'26 Januari 2023 (diperbarui)',lang:'Inggris',
   url:'https://greenmatters.com/p/will-recycling-take-wet-cardboard',
   summary:['Kardus basah bisa menyumbat mesin pemilah otomatis di fasilitas daur ulang dan membahayakan pekerja.','Kelembapan ikut membasahi material lain dalam satu angkutan sehingga pengumpulan jadi lebih sulit.','Setelah kering kembali, serat kardus menjadi rapuh sehingga nilainya turun atau tidak bisa dipakai lagi.']},
  {slug:'kardus-basah-musim-hujan',emoji:'🌧️',title:'Musim hujan dan sampah kertas',desc:'Kardus basah membuat daur ulang kertas tercemar.',read:'4 menit',
   source:'DS Smith',author:'DS Smith',date:'4 Desember 2024',lang:'Inggris',
   url:'https://www.dssmith.com/media/our-stories/2024/12/packaging-puddle',
   summary:['DS Smith memperkirakan kontaminasi daur ulang kertas dan kardus naik sekitar 40% saat musim hujan dibanding musim panas.','Kardus basah menempel pada plastik dan kaca sehingga material sulit dipisahkan, dan sebagian harus ditolak pabrik.','Artikel memberi lima tips rumah tangga agar kardus tetap kering dan bersih sebelum diangkut.']},
  {slug:'olah-minyak-jelantah',emoji:'🫙',title:'Minyak jelantah jadi produk bernilai',desc:'Minyak bekas bisa diolah jadi sabun dan lilin aromaterapi.',read:'4 menit',
   source:'Kementerian Lingkungan Hidup/BPLH',author:'KLH/BPLH',date:'11 Juni 2026',
   url:'https://kemenlh.go.id/news/detail/dari-dapur-ke-aromaterapi-ketika-minyak-jelantah-disulap-menjadi-produk-bernilai',
   summary:['DWP KLH/BPLH menggelar pelatihan daur ulang minyak jelantah dalam rangka Hari Lingkungan Hidup Sedunia 2026.','Peserta belajar membuat lilin aromaterapi dan sabun, termasuk menjernihkan minyak bekas dengan arang kayu dan kulit pisang.','Mengolah limbah dapur seperti ini mengurangi pencemaran sekaligus membuka peluang usaha.']},
  {slug:'sampah-jadi-tabungan',emoji:'🏦',title:'Sampah disulap jadi tabungan',desc:'Setor sampah anorganik, kumpulkan poin, cairkan ke rekening.',read:'3 menit',
   source:'detikFinance',author:'Sylke Febrina Laucereno',date:'9 November 2026',
   url:'https://finance.detik.com/moneter/d-8744539/sampah-disulap-jadi-tabungan-bagaimana-caranya',
   summary:['BTN, Pemkab Banyumas, dan Rekosistem mengembangkan Waste Station tempat warga menyetor sampah anorganik.','Sampah ditimbang dan dikonversi menjadi poin yang bisa dicairkan ke rekening.','Keberhasilan program diukur dari partisipasi warga, jumlah sampah terpilah dan didaur ulang, serta manfaat ekonominya.']},
];

export const notifications = [
  {id:'misi-harian',emoji:'🌱',title:'Your daily mission is waiting',text:'Selesaikan satu misi hari ini untuk menjaga streak-mu.',time:'Baru saja',to:'/missions'},
  {id:'eco-hero',emoji:'🏆',title:'You are close to Eco Hero!',text:'Kumpulkan EcoPoints lagi untuk naik peringkat dan klaim hadiah.',time:'Kemarin',to:'/ecopoints'},
  {id:'tips-kardus',emoji:'♻️',title:'Sorting tip of the week',text:'Pastikan kardus dalam keadaan kering sebelum disetor.',time:'2 hari lalu',to:'/library/kardus-harus-kering'},
];
