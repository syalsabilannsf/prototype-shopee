document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const clearInputBtn = document.getElementById('clearInputBtn');
    const searchSubmitBtn = document.getElementById('searchSubmitBtn');
    const historyList = document.getElementById('historyList');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const emptyHistory = document.getElementById('emptyHistory');

    const MAX_HISTORY = 10;
    const STORAGE_KEY = 'shopee_clean_search_history';

    // Data awal simulasi (8 baris, maksimal 10 baris)
    const defaultHistory = [
        'iPad Mini 7',
        'Headphone Wireless Bluetooth',
        'Keyboard Mekanikal TKL',
        'Stand Laptop Aluminium',
        'Mouse Gaming Ergonomis',
        'Kabel Charger Type C Fast Charging',
        'Tas Ransel Laptop 15 Inch',
        'Botol Minum Tumbler 1 Liter'
    ];

    // Ambil dari localStorage atau gunakan data awal
    let searchHistory = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultHistory;

    function saveHistory() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(searchHistory));
    }

    function renderHistory() {
        historyList.innerHTML = '';

        // Pastikan maksimal hanya 10 baris yang tampil
        const limitedHistory = searchHistory.slice(0, MAX_HISTORY);

        if (limitedHistory.length === 0) {
            emptyHistory.style.display = 'flex';
            clearAllBtn.style.display = 'none';
            return;
        }

        emptyHistory.style.display = 'none';
        clearAllBtn.style.display = 'block';

        limitedHistory.forEach((keyword, index) => {
            const li = document.createElement('li');
            li.className = 'history-item';

            li.innerHTML = `
                <div class="history-item-left">
                    <i class="ph ph-clock"></i>
                    <span class="history-text">${keyword}</span>
                </div>
                <button class="delete-item-btn" data-index="${index}" aria-label="Hapus riwayat">
                    <i class="ph ph-x"></i>
                </button>
            `;

            // Klik teks riwayat untuk mengisi ke kotak pencarian
            li.querySelector('.history-item-left').addEventListener('click', () => {
                searchInput.value = keyword;
                clearInputBtn.style.display = 'block';
                searchInput.focus();
            });

            // Klik tombol X untuk menghapus 1 baris riwayat
            li.querySelector('.delete-item-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                searchHistory.splice(index, 1);
                saveHistory();
                renderHistory();
            });

            historyList.appendChild(li);
        });
    }

    function addSearchKeyword(keyword) {
        const cleanKeyword = keyword.trim();
        if (!cleanKeyword) return;

        // Hapus jika kata kunci sudah ada sebelumnya agar naik ke paling atas
        searchHistory = searchHistory.filter(item => item.toLowerCase() !== cleanKeyword.toLowerCase());
        
        // Tambahkan di posisi paling atas
        searchHistory.unshift(cleanKeyword);

        // Batasi maksimal 10 baris
        if (searchHistory.length > MAX_HISTORY) {
            searchHistory = searchHistory.slice(0, MAX_HISTORY);
        }

        saveHistory();
        renderHistory();
        searchInput.value = '';
        clearInputBtn.style.display = 'none';
    }

    // Event saat mengetik di input
    searchInput.addEventListener('input', () => {
        clearInputBtn.style.display = searchInput.value.length > 0 ? 'block' : 'none';
    });

    // Tombol hapus teks di dalam input
    clearInputBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearInputBtn.style.display = 'none';
        searchInput.focus();
    });

    // Submit saat klik tombol "Cari"
    searchSubmitBtn.addEventListener('click', () => {
        addSearchKeyword(searchInput.value);
    });

    // Submit saat tekan tombol Enter di keyboard
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addSearchKeyword(searchInput.value);
        }
    });

    // Hapus semua riwayat
    clearAllBtn.addEventListener('click', () => {
        searchHistory = [];
        saveHistory();
        renderHistory();
    });

    // Render pertama kali
    renderHistory();
});