document.addEventListener('DOMContentLoaded', () => {
    const chatList = document.getElementById('chatList');
    const emptyState = document.getElementById('emptyState');
    const chatSearchInput = document.getElementById('chatSearchInput');
    
    // Elemen Menu
    const chatMenuBtn = document.getElementById('chatMenuBtn');
    const chatDropdown = document.getElementById('chatDropdown');
    const filterUnreadBtn = document.getElementById('filterUnreadBtn');
    const readAllChatBtn = document.getElementById('readAllChatBtn');
    const showAllChatBtn = document.getElementById('showAllChatBtn');

    // Data Simulasi Chat (Seller Saja dengan Badge Resmi Terbaru)
    let sellerChats = [
        { id: 1, name: 'Pira Official Shop', message: 'bukan putih ya kak, untuk lebih jelasnya...', time: '27/10', unreadCount: 0, badgeType: 'mall', badgeText: 'Shopee Mall' },
        { id: 2, name: 'Rumah Furniture & Home Living', message: 'Divan UK brp ?', time: '18/10', unreadCount: 1, badgeType: '', badgeText: '' },
        { id: 3, name: 'MG Kosmetik', message: 'Co aja', time: '18/10', unreadCount: 0, badgeType: 'preferred', badgeText: 'Preferred+' },
        { id: 4, name: 'Furnicrush Sleep', message: 'Halo kak mohon maaf uk 120x200 warna...', time: '18/10', unreadCount: 0, badgeType: 'preferred', badgeText: 'Preferred' },
        { id: 5, name: 'Homedoki Sleep Official Store', message: 'Halo Kak, stok barang yang kaka inginka...', time: '18/10', unreadCount: 0, badgeType: 'mall', badgeText: 'Shopee Mall' }
    ];

    let currentFilter = 'all'; // 'all' atau 'unread'

    function renderChats(searchQuery = '') {
        chatList.innerHTML = '';
        
        // Filter Data berdasarkan Status Baca dan Pencarian Nama
        let filteredChats = sellerChats.filter(chat => {
            const matchesSearch = chat.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesFilter = currentFilter === 'all' ? true : chat.unreadCount > 0;
            return matchesSearch && matchesFilter;
        });

        if (filteredChats.length === 0) {
            emptyState.style.display = 'flex';
            return;
        }

        emptyState.style.display = 'none';

        filteredChats.forEach(chat => {
            const item = document.createElement('div');
            item.className = 'chat-item';
            
            const badgeClass = chat.badgeType === 'mall' ? 'badge-mall' : 'badge-preferred';
            const badgeHTML = chat.badgeType ? `<div class="verified-badge ${badgeClass}">${chat.badgeText}</div>` : '';
            const unreadHTML = chat.unreadCount > 0 ? `<div class="unread-badge">${chat.unreadCount}</div>` : '';
            const previewStyle = chat.unreadCount > 0 ? 'color: #222; font-weight: 500;' : '';

            item.innerHTML = `
                <div class="avatar-wrapper">
                    <div class="avatar"><i class="ph ph-storefront"></i></div>
                    ${badgeHTML}
                </div>
                <div class="chat-content">
                    <div class="chat-header">
                        <span class="shop-name">${chat.name}</span>
                        <span class="chat-time">${chat.time}</span>
                    </div>
                    <div class="chat-preview-row">
                        <span class="chat-preview" style="${previewStyle}">${chat.message}</span>
                        ${unreadHTML}
                    </div>
                </div>
            `;

            // Baca chat saat diklik
            item.addEventListener('click', () => {
                const targetChat = sellerChats.find(c => c.id === chat.id);
                if(targetChat && targetChat.unreadCount > 0) {
                    targetChat.unreadCount = 0;
                    renderChats(chatSearchInput.value);
                }
            });

            chatList.appendChild(item);
        });
    }

    // Event: Buka/Tutup Menu Dropdown
    chatMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = chatDropdown.style.display === 'none';
        chatDropdown.style.display = isHidden ? 'block' : 'none';
    });

    // Tutup dropdown jika klik di luar
    document.addEventListener('click', () => {
        chatDropdown.style.display = 'none';
    });

    // Event: Filter Belum Dibaca
    filterUnreadBtn.addEventListener('click', () => {
        currentFilter = 'unread';
        filterUnreadBtn.style.display = 'none';
        showAllChatBtn.style.display = 'block';
        renderChats(chatSearchInput.value);
    });

    // Event: Tampilkan Semua Chat
    showAllChatBtn.addEventListener('click', () => {
        currentFilter = 'all';
        showAllChatBtn.style.display = 'none';
        filterUnreadBtn.style.display = 'block';
        renderChats(chatSearchInput.value);
    });

    // Event: Tandai Baca Semua
    readAllChatBtn.addEventListener('click', () => {
        sellerChats.forEach(chat => chat.unreadCount = 0);
        // Jika sedang mode unread, kembali ke all
        if (currentFilter === 'unread') {
            currentFilter = 'all';
            showAllChatBtn.style.display = 'none';
            filterUnreadBtn.style.display = 'block';
        }
        renderChats(chatSearchInput.value);
    });

    // Event: Pencarian Nama Toko (Real-time)
    chatSearchInput.addEventListener('input', (e) => {
        renderChats(e.target.value);
    });

    // Render Awal
    renderChats();
});