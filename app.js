// ======================
// FIREBASE
// ======================
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getDatabase, ref, push, onChildAdded } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA_6bzhpZazj9w5r-eIPHdV8w4eJSLFQM",
  authDomain: "siaga-desa-48a72.firebaseapp.com",
  databaseURL: "https://siaga-desa-48a72-default-rtdb.firebaseio.com",
  projectId: "siaga-desa-48a72",
  storageBucket: "siaga-desa-48a72.firebasestorage.app",
  messagingSenderId: "839473182197",
  appId: "1:839473182197:web:e022143fb9061dce7dcbcc"
};

const appFirebase = initializeApp(firebaseConfig);
const db = getDatabase(appFirebase);


// ======================
// INISIALISASI PETA
// ======================
const map = L.map('map').setView([-7.923, 114.212], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);


// ======================
// AUDIO
// ======================
const alarmAudio = document.getElementById('alarmAudio');

const suaraKondisi = {
    "Pencurian": "pencurian.mp3",
    "Banjir": "banjir.mp3",
    "Longsor": "longsor.mp3",
    "Kebakaran": "kebakaran.mp3",
    "Kecelakaan": "kecelakaan.mp3",
    "Lainnya": "lainnya.mp3"
};


// ======================
// KIRIM LAPORAN
// ======================
document.getElementById('laporForm').addEventListener('submit', function(e) {

    e.preventDefault();

    const now = new Date();
    const tanggal = now.toLocaleDateString("id-ID");
    const jam = now.toLocaleTimeString("id-ID");

    const nama = document.getElementById('nama').value;
    const rt = document.getElementById('rt').value;
    const rw = document.getElementById('rw').value;
    const dusun = document.getElementById('dusun').value;
    const desa = document.getElementById('desa').value;
    const kondisi = document.getElementById('kondisi').value;
    const keterangan = document.getElementById('keterangan').value;

    if (!navigator.geolocation) {
        alert("GPS tidak didukung");
        return;
    }

    navigator.geolocation.getCurrentPosition(function(position) {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        // ===== SIMPAN KE FIREBASE =====
        push(ref(db, "laporan"), {
            nama,
            rt,
            rw,
            dusun,
            desa,
            kondisi,
            keterangan,
            lat,
            lon,
            tanggal,
            jam
        });

        document.getElementById('laporForm').reset();

        alert("✅ Laporan berhasil dikirim");

    }, function() {
        alert("❌ GPS gagal. Aktifkan lokasi.");
    });

});


// ======================
// REALTIME TERIMA LAPORAN
// ======================
onChildAdded(ref(db, "laporan"), (snapshot) => {

    const lap = snapshot.val();

    // ===== MARKER =====
    L.marker([lap.lat, lap.lon])
        .addTo(map)
        .bindPopup(`
            <b>${lap.kondisi}</b><br>
            <b>Nama:</b> ${lap.nama}<br>
            <b>RT/RW:</b> ${lap.rt}/${lap.rw}<br>
            <b>Dusun:</b> ${lap.dusun}<br>
            <b>Desa:</b> ${lap.desa}<br>
            <b>Tanggal:</b> ${lap.tanggal}<br>
            <b>Jam:</b> ${lap.jam}<br>
            <b>Keterangan:</b> ${lap.keterangan}
        `);


    // ===== ALARM =====
    if (suaraKondisi[lap.kondisi]) {

        alarmAudio.src = suaraKondisi[lap.kondisi];
        alarmAudio.loop = true;
        alarmAudio.play().catch(() => {});

        setTimeout(() => {
            alarmAudio.pause();
            alarmAudio.currentTime = 0;
        }, 90000);
    }

});
