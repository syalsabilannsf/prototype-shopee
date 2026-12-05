const tabs = document.querySelectorAll('.tab-item');
const emptyText = document.getElementById('empty-text');

tabs.forEach(tab => {
    tab.addEventListener('click', function() {
        // Hapus class active dari semua tab
        tabs.forEach(t => t.classList.remove('active'));
        
        // Tambahkan class active ke tab yang diklik
        this.classList.add('active');
        
        // Ubah teks kosong sesuai tab yang aktif
        const selectedTab = this.getAttribute('data-tab');
        if (selectedTab === 'to-rate') {
            emptyText.textContent = "Belum ada pesanan yang perlu dinilai";
        } else {
            emptyText.textContent = "Kamu belum memberikan penilaian apa pun";
        }
    });
});