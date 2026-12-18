/* ===================== CONFIG: edit semua teks & jawaban di sini ===================== */
const CONFIG = {
  musicUrl: "", // kosong = pakai lagu chiptune bawaan; isi URL mp3 untuk mengganti
  storageKey: "mily-bday-24", helpAfter: 4, // setelah N kali salah, tombol "Bantu aku" muncul
  cat: { fur: "#F6B26B", belly: "#FFE3C2", // warna bulu kucing: ganti hex di sini
    say: { stage: ["Meong! Halo, Mily!", "Ayo tebak kodenya!", "Ingat-ingat ya...", "Fokus, nyawamu cuma tiga!", "Selamat ulang tahun!"],
      tap: ["Meong!", "Mrrr...", "Happy bday, Mily!", "Elus lagi dong", "Aku jagain kamu"],
      ok: ["Yeay!", "Pinter!", "Mantap!"], bad: ["Waduh!", "Hmm?", "Eh, kok..."], boss: ["Menang semua!"],
      fail: ["Yah, ulang yuk!"], win: ["Happy birthday!"], reveal: ["Kadonya nyata, lho!"] } },
  welcome: { badge: "Misi Spesial • 18 Desember", title: "Happy Birthday, My Starlight",
    lines: ["Psst, Mily... ada yang nitip salam dari bintang-bintang.", "Katanya, hari ini ada kejutan yang disimpan rapat-rapat.", "Kado dan surat buat Mily masih terkunci nih. Selesaikan 3 misi kecil yang seru buat membukanya. Siap?"],
    say: ["", "Meong, penasaran?", "Ayo mulai!"], next: "Lanjut", cta: "Mulai Misi Sekarang" },
  inter: { // layar jeda sebelum stage; jumlah bintang menyala = nomor stage - 1
    2: { badge: "Kepingan 1 dari 4", title: "Satu bintang ketemu", text: "Kode benar! Bintang pertama sudah menyala. Tiga lagi, Starlight.", cta: "Lanjut ke Misi 2", say: "Satu bintang!" },
    3: { badge: "Kepingan 2 dari 4", title: "Dua bintang, hampir separuh", text: "Sebelum kuis, ada bonus kecil: tangkap bintang yang jatuh selama 15 detik. Santai, tidak ada yang kalah.", cta: "Tangkap Bintang", say: "Siap-siap!" },
    4: { badge: "Kepingan 3 dari 4", title: "Tiga bintang menyala", text: "Bintang terakhir ada di surat dan kadonya. Baca pelan-pelan ya.", cta: "Buka Surat", say: "Deg-degan!" } },
  catch: { seconds: 15, goal: 8, title: "Tangkap Bintang", text: "Tap bintang yang jatuh sebanyak mungkin.", win: "Jago banget!", ok: "Lumayan, tetap lolos!", cta: "Lanjut ke Kuis" },
  stage1: { badge: "Misi 1 dari 3", title: "Love Code", pin: "181202",
    prompt: "Masukkan 6 digit kode rahasia yang paling identik sama kamu.",
    clue: "Clue: Tanggal lahirmu, format DDMMYY.", clueAfter: 2, help: "Bantuan: dua digit pertama kodenya 18, sisanya kamu yang tahu.",
    short: "Masih kurang digit nih, lengkapi dulu ya.",
    wrong: ["Eits, masa lupa kode sendiri? Coba lagi ya!", "Dikit lagi mungkin, ayo fokus!", "Hmm, itu bukan kodenya. Tarik napas, coba lagi."],
    right: "Kode cocok! Pintu pertama terbuka, My Starlight." },
  stage2: { badge: "Misi 2 dari 3", title: "Tebak Memori",
    imageUrl: "", // opsional: URL gambar (https atau data:image/...). Kosong = tidak ada foto
    prompt: "Masih ingat tempat pertama kali kita akhirnya ketemu lagi setelah sekian lama?",
    answers: ["pakuwon mall", "pakuwon", "pm", "pakuwonmall"],
    placeholder: "Ketik jawabanmu...", clueAfter: 2,
    clue: "Clue: Salah satu mall besar di Surabaya Barat, inisialnya PM.", help: "Bantuan: jawabannya diawali huruf P.",
    empty: "Isi dulu jawabannya ya, jangan dibiarkan kosong.",
    wrong: ["Hmm, bukan itu deh. Coba ingat-ingat lagi!", "Hampir... atau jauh? Aku gak bilang.", "Wah, memorinya lagi loading ya?"],
    right: "Benar! Memori kita ternyata awet banget." },
  stage3: { badge: "Misi 3 dari 3", title: "Fun Couple Quiz", seconds: 20, lives: 3, lockMs: 1600, // jeda kunci tombol sambil menampilkan komentar
    questions: [ // after = komentar manis setelah jawab; winWin = semua opsi benar; boss = soal terakhir
      { q: "Siapa yang paling ndut?", options: ["Aku", "Mily", "Sama-sama ndut dikit", "Gak ada, kita ideal!"], answerIndex: 2, after: "Ndutnya sama, jadi adil." }, // jawaban: Sama-sama ndut dikit
      { q: "Siapa yang selalu bawa minum ke mana-mana?", options: ["Aku", "Mily", "Gantian bawa", "Tergantung cuaca"], answerIndex: 1, after: "Botol minum itu belahan jiwanya Mily." }, // jawaban: Mily
      { q: "Siapa yang prepare-nya paling lama kalau mau pergi?", options: ["Aku", "Mily", "Sama-sama lama", "Gak pernah lama kok"], answerIndex: 1, after: "Lama, tapi hasilnya selalu worth it." }, // jawaban: Mily
      { q: "Kalau jalan berdua, siapa yang paling heboh foto-foto?", options: ["Aku", "Mily", "Gantian heboh", "Fotografernya lagi tidur"], winWin: true, after: "Yang penting kameranya penuh kita." }, // edit sesuai kenyataan
      { q: "Makanan apa yang paling bikin Mily semangat?", options: ["Yang manis-manis", "Yang pedas", "Yang gratis", "Semua yang enak"], winWin: true, after: "Catat, buat jajan berikutnya." },
      { q: "Kalau lagi ngambek, obat paling ampuh apa?", options: ["Dipeluk", "Dibeliin jajan", "Didengerin dulu", "Semua sekaligus"], winWin: true, after: "Resep rahasia sudah kucatat." },
      { q: "Pertanyaan terakhir buat My Starlight: siapa yang paling disayang hari ini?", options: ["Mily", "My Starlight", "Yang lagi ulang tahun", "Semua jawaban benar!"], winWin: true, boss: true } // boss: semua opsi benar
    ],
    right: ["Tepat sekali!", "Nah, itu dia!", "Kamu memang paham aku."],
    bossRight: "Betul semua! Kamu memang pemenangnya hari ini.", softRight: "Semua benar kalau yang jawab kamu.",
    wrong: ["Eits salah! Jangan sambil senyum-senyum dong", "Untung sayang, coba fokus lagi ya!", "Waduh, kok lupa nih?"],
    timeout: "Waktu habis nih, jangan kebanyakan mikir!",
    bossTimeout: "Kelamaan mikir! Tenang, ini soal bonus, nyawa aman.",
    fail: "Nyawa habis! Tenang, cuma Stage 3 yang diulang, progres lainnya aman.", retry: "Ulangi Stage 3" },
  stage4: { title: "Selamat Ulang Tahun, Mily",
    letter: ["Selamat ulang tahun ya, Mily — My Starlight.",
      "Aku benar-benar bersyukur melihat kamu bisa sampai di titik ini dan terus berjuang buat hal-hal yang kamu inginkan. Semoga di umur yang baru ini, semua yang kamu harapkan dan kamu butuhkan selalu dimudahkan dan dikabulkan oleh Tuhan.",
      "Tetap jadi Mily yang ceria, hangat, dan selalu aku sayangi, ya. Happy birthday!"],
    next: "Lanjut", cover: "Gosok di sini buat lihat hadiahnya",
    prizeTitle: "🎁 KADO RAHASIA MENUNGGU",
    prizeText: "Hadiah fisikmu sudah aku sembunyikan! Clue-nya: sesuatu yang bisa dipakai, pernah kamu inginkan, tapi waktu itu masih bimbang.",
    closing: "Sekarang giliran kamu cari kadonya di dunia nyata!", threshold: 0.45, restart: "Main Lagi dari Awal" }
};
