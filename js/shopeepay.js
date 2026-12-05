let saldo = parseInt(localStorage.getItem('shopee_saldo')) || 0;
let nominalTerpilih = 0;

function formatRupiah(angka) {
    return 'Rp' + angka.toLocaleString('id-ID');
}

function updateTampilanSaldo() {
    const elemenSaldo = document.getElementById('spay-balance-display');
    if (elemenSaldo) {
        elemenSaldo.textContent = formatRupiah(saldo);
        // Merah jika 0 (tidak cukup untuk checkout), hitam jika ada saldo
        elemenSaldo.style.color = saldo === 0 ? '#ee4d2d' : '#333';
    }
    // Simpan ke localStorage agar bisa dipakai Beranda, Saya, dan Checkout
    localStorage.setItem('shopee_saldo', saldo);
}

// Buka & Tutup Modal
function bukaModalTopup() {
    resetFormTopup();
    document.getElementById('topup-overlay').classList.add('show');
}

function tutupModalTopup() {
    document.getElementById('topup-overlay').classList.remove('show');
}

function resetFormTopup() {
    nominalTerpilih = 0;
    document.getElementById('input-nominal-manual').value = '';
    document.getElementById('error-nominal').classList.remove('visible');
    document.getElementById('btn-konfirmasi-topup').disabled = true;
    document.querySelectorAll('.nominal-btn').forEach(btn => btn.classList.remove('active'));
}

// Saat klik salah satu tombol pilihan (10rb - 500rb)
function pilihNominal(nominal, elemenBtn) {
    // Hapus status aktif di semua tombol, lalu aktifkan yang diklik
    document.querySelectorAll('.nominal-btn').forEach(btn => btn.classList.remove('active'));
    elemenBtn.classList.add('active');

    // Isi ke input manual agar terlihat jelas nominalnya
    document.getElementById('input-nominal-manual').value = nominal;
    
    validasiNominal(nominal);
}

// Saat mengetik manual di kolom input
function ketikNominalManual() {
    const inputVal = parseInt(document.getElementById('input-nominal-manual').value) || 0;
    
    // Sesuaikan highlight tombol cepat jika angka yang diketik kebetulan sama
    document.querySelectorAll('.nominal-btn').forEach(btn => {
        if (parseInt(btn.getAttribute('data-val')) === inputVal) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    validasiNominal(inputVal);
}

// Cek syarat minimal Rp10.000
function validasiNominal(nominal) {
    const errorEl = document.getElementById('error-nominal');
    const btnKonfirmasi = document.getElementById('btn-konfirmasi-topup');

    if (nominal > 0 && nominal < 10000) {
        errorEl.classList.add('visible');
        btnKonfirmasi.disabled = true;
        nominalTerpilih = 0;
    } else if (nominal >= 10000) {
        errorEl.classList.remove('visible');
        btnKonfirmasi.disabled = false;
        nominalTerpilih = nominal;
    } else {
        errorEl.classList.remove('visible');
        btnKonfirmasi.disabled = true;
        nominalTerpilih = 0;
    }
}

// Eksekusi penambahan saldo
function prosesTopup() {
    if (nominalTerpilih >= 10000) {
        saldo += nominalTerpilih;
        updateTampilanSaldo();
        tutupModalTopup();
    }
}

// Jalankan saat halaman pertama dibuka
updateTampilanSaldo();

// Fungsi Reset Saldo kembali ke Rp0
function resetSaldo() {
    saldo = 0;
    updateTampilanSaldo();
}