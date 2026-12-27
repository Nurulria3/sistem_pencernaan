const foto = f => `<span class="foto">${f}<img src="${f}" alt="" onerror="this.remove()"></span>`;

const organ = [
 { nama: "Mulut",
   gambar: foto("mulut.jpg"),
   fungsi: "Makanan dikunyah oleh gigi (pencernaan mekanik). Air liur mengandung enzim ptialin (amilase) yang mengubah amilum menjadi gula. Lidah membantu mendorong makanan.",
   seru: "Coba kunyah nasi agak lama. Rasanya akan terasa manis!" },
 { nama: "Kerongkongan",
   gambar: foto("kerongkongan.jpg"),
   fungsi: "Saluran yang menghubungkan mulut dengan lambung. Ototnya melakukan gerak peristaltik, yaitu gerakan meremas untuk mendorong makanan.",
   seru: "Karena gerak peristaltik, makanan tetap bisa turun walau kamu berbaring." },
 { nama: "Lambung",
   gambar: foto("lambung.jpg"),
   fungsi: "Mengaduk makanan dan mencampurnya dengan getah lambung. Asam klorida (HCl) membunuh kuman, pepsin memecah protein, dan renin menggumpalkan protein susu.",
   seru: "Bunyi keroncongan berasal dari gerakan lambung dan usus." },
 { nama: "Usus Halus",
   gambar: foto("usus-halus.jpg"),
   fungsi: "Terdiri dari duodenum, jejunum, dan ileum. Makanan dicerna dengan bantuan enzim pankreas dan empedu, lalu sari makanan diserap oleh vili ke dalam darah.",
   seru: "Usus halus orang dewasa panjangnya beberapa meter!" },
 { nama: "Usus Besar",
   gambar: foto("usus-besar.jpg"),
   fungsi: "Menyerap air dan mineral dari sisa makanan. Bakteri Escherichia coli membantu membusukkan sisa makanan menjadi feses.",
   seru: "Sebagian bakteri di usus besar membantu membuat vitamin K." },
 { nama: "Anus",
   gambar: foto("anus.jpg"),
   fungsi: "Lubang tempat keluarnya feses dari tubuh. Proses pengeluaran ini disebut defekasi.",
   seru: "Jangan menahan buang air besar, ya. Perut bisa sakit dan sembelit." }
];

const app = document.getElementById("app");
const acak = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const $ = s => app.querySelector(s);
const $$ = s => app.querySelectorAll(s);
let audio, salah = 0;

function bunyi(nada) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = nada; g.gain.value = .1;
    o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + .15);
  } catch (e) {}
}
function keliru(el) {
  salah++; bunyi(180);
  el.classList.add("salah");
  setTimeout(() => el.classList.remove("salah"), 450);
}
function layar(judul, isi) {
  app.innerHTML = `<div class="bar"><button id="home">Menu</button><span id="info"></span></div><h2>${judul}</h2>${isi}`;
  $("#home").onclick = menu;
  scrollTo(0, 0);
}
function menu() {
  app.innerHTML = `<div class="apel">❤️</div><h1>Sisitem Pencernaan Manusia</h1>
  <p>Bantu Bermain Bersama Hati Kak Ria Cantiks!</p>
  <div class="menu">
    <button class="kuning">Kenali Organ</button>
    <button class="pink">Cocokkan Gambar</button>
    <button class="hijau">Urutkan Perjalanan</button>
  </div>`;
  [() => belajar(0), cocok, urut].forEach((f, i) => $$(".menu button")[i].onclick = f);
}
function belajar(i) {
  const o = organ[i];
  layar(`${i + 1}. ${o.nama}`, `<div class="kartu">${o.gambar}<p>${o.fungsi}</p><p><b>💡 ${o.seru}</b></p></div>
  <p>Hati, kantong empedu, dan pankreas adalah organ pelengkap yang membantu pencernaan, tetapi tidak dilewati makanan.</p>
  <div class="grid"><button id="mundur">Sebelumnya</button><button id="maju" class="kuning">${i < 5 ? "Berikutnya" : "Ayo main"}</button></div>`);
  $("#mundur").onclick = () => i ? belajar(i - 1) : menu();
  $("#maju").onclick = () => i < 5 ? belajar(i + 1) : cocok();
}
function cocok() {
  salah = 0;
  let terpilih = null, jumlah = 0;
  const kartu = (tipe, isi) => acak(organ).map(o => `<button data-tipe="${tipe}" data-n="${o.nama}" aria-label="${tipe === "g" ? "Gambar organ" : o.nama}">${tipe === "g" ? o.gambar : isi(o)}</button>`).join("");
  layar("Cocokkan Nama dan Gambar", `<p>Ketuk satu nama, lalu ketuk gambarnya.</p>
  <div class="grid">${kartu("n", o => o.nama)}</div><div class="grid">${kartu("g")}</div>`);
  $$("[data-tipe]").forEach(b => b.onclick = () => {
    if (b.dataset.tipe === "n") {
      $$(".pilih").forEach(x => x.classList.remove("pilih"));
      terpilih = b; b.classList.add("pilih"); bunyi(440);
    } else if (!terpilih) {
      $("#info").textContent = "Pilih namanya dulu yaa sayangkuu";
    } else if (terpilih.dataset.n === b.dataset.n) {
      [terpilih, b].forEach(x => { x.classList.remove("pilih"); x.classList.add("benar"); });
      terpilih = null; bunyi(880);
      $("#info").textContent = `😘 ${++jumlah} dari 6`;
      if (jumlah === 6) setTimeout(() => menang(cocok), 600);
    } else keliru(b);
  });
}
function urut() {
  salah = 0;
  let langkah = 0;
  layar("Urutkan Perjalanan Makanan", `<p>Ketuk organ sesuai urutan yang dilewati Si Hati Ria.</p>
  <div class="slot">${organ.map((o, i) => `<div>${i + 1}</div>`).join("")}</div>
  <div class="grid">${acak(organ).map(o => `<button data-n="${o.nama}">${o.gambar}${o.nama}</button>`).join("")}</div>`);
  $$("[data-n]").forEach(b => b.onclick = () => {
    if (b.dataset.n !== organ[langkah].nama) return keliru(b);
    const s = $$(".slot div")[langkah];
    s.textContent = `❤️ ${langkah + 1}. ${b.dataset.n}`;
    s.className = "isi";
    b.classList.add("benar");
    bunyi(500 + langkah++ * 90);
    if (langkah === 6) setTimeout(() => menang(urut), 900);
  });
}
function menang(ulang) {
  const bintang = salah === 0 ? 3 : salah <= 3 ? 2 : 1;
  layar("Hore, kamu berhasil sini cium duluu muach 😘!", `<div class="apel">${"⭐".repeat(bintang)}</div>
  <p>Jumlah salah: ${salah}</p><div class="menu"><button class="kuning" id="lagi">🔁 Main lagi</button></div>`);
  $("#lagi").onclick = ulang;
  [523, 659, 784].forEach((n, i) => setTimeout(() => bunyi(n), i * 160));
}

["❤️","🥕","🍌","🥦","🍚","🥛","🍊","🐟"].forEach((e, i) => {
  const s = document.createElement("span");
  s.textContent = e;
  s.style.cssText = `left:${i * 12 + 3}%;animation-duration:${11 + i % 4 * 3}s;animation-delay:-${i * 2}s`;
  document.getElementById("langit").appendChild(s);
});
menu();
