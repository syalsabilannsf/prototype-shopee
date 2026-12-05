// Simpan alamat utama ke localStorage agar otomatis tersedia saat halaman Checkout dibuka
const alamatUtama = {
    nama: "Acha",
    telepon: "(+62) 895-0309-5737",
    jalan: "Jalan Harapan Lorong Berdikari Lorong Damai Sukawinatan, RT.75/RW.10, Kelurahan Sukajaya, Sukarami (Rumah Pagar Hitam)",
    kota: "SUKARAMI, KOTA PALEMBANG, SUMATERA SELATAN, ID 30155"
};

localStorage.setItem('shopee_alamat_utama', JSON.stringify(alamatUtama));