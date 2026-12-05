document.addEventListener('DOMContentLoaded', () => {
    const filterTabsContainer = document.getElementById('filterTabs');
    const filterBubbles = document.querySelectorAll('.filter-bubble');
    const notificationList = document.getElementById('notificationList');
    const emptyState = document.getElementById('emptyState');
    const readAllBtn = document.getElementById('readAllBtn');

    // Data Simulasi Notifikasi (Data dummy bersih agar UI rapi)
    let notifications = [
        {
            id: 1,
            category: 'shopping',
            title: 'Pesanan Telah Tiba',
            desc: 'Paket Headphone Wireless Bluetooth 5.0 Anda telah diterima oleh [Nama Anda]. Jangan lupa beri penilaian!',
            time: '14:30',
            iconClass: 'ph-package',
            bgClass: 'bg-shopping',
            unread: true
        },
        {
            id: 2,
            category: 'shopeefood',
            title: 'Pesanan Diantar!',
            desc: 'Driver M. Relly sedang menuju lokasimu dengan membawa pesanan Mixue. Siap-siap ya!',
            time: '12:15',
            iconClass: 'ph-moped',
            bgClass: 'bg-shopeefood',
            unread: true
        },
        {
            id: 3,
            category: 'event',
            title: 'Puncak Promo 11.11!',
            desc: 'Klaim Gratis Ongkir tanpa minimum belanja HARI INI! Spesial buat kamu, klik untuk klaim.',
            time: 'Kemarin 09:00',
            iconClass: 'ph-ticket',
            bgClass: 'bg-event',
            unread: false
        },
        {
            id: 4,
            category: 'sistem',
            title: 'Pembaruan Syarat & Ketentuan',
            desc: 'Kami telah memperbarui kebijakan privasi dan keamanan akun untuk kenyamanan belanja Anda.',
            time: '05 Nov 2026',
            iconClass: 'ph-shield-check',
            bgClass: 'bg-sistem',
            unread: false
        },
        {
            id: 5,
            category: 'shopping',
            title: 'Pesanan Sedang Dikemas',
            desc: 'Penjual sedang mempersiapkan Keyboard Mekanikal TKL RGB Anda. Mohon tunggu.',
            time: '04 Nov 2026',
            iconClass: 'ph-box-arrow-down',
            bgClass: 'bg-shopping',
            unread: false
        }
    ];

    // Fungsi Render Notifikasi Berdasarkan Kategori (Tab)
    function renderNotifications(filter) {
        notificationList.innerHTML = '';
        
        let filteredData = filter === 'all' 
            ? notifications 
            : notifications.filter(n => n.category === filter);

        if (filteredData.length === 0) {
            emptyState.style.display = 'flex';
        } else {
            emptyState.style.display = 'none';
            
            filteredData.forEach(notif => {
                const item = document.createElement('div');
                item.className = `notif-item ${notif.unread ? 'unread' : ''}`;
                
                item.innerHTML = `
                    <div class="notif-icon-wrapper ${notif.bgClass}">
                        <i class="ph ${notif.iconClass}"></i>
                    </div>
                    <div class="notif-content">
                        <div class="notif-title">${notif.title}</div>
                        <div class="notif-desc">${notif.desc}</div>
                        <div class="notif-time">${notif.time}</div>
                    </div>
                    ${notif.unread ? '<div class="unread-dot"></div>' : ''}
                `;

                // Jika diklik, ubah status unread jadi false
                item.addEventListener('click', () => {
                    notif.unread = false;
                    renderNotifications(document.querySelector('.filter-bubble.active').dataset.filter);
                });

                notificationList.appendChild(item);
            });
        }
    }

    // Event Listener untuk Bubble/Tab
    filterBubbles.forEach(bubble => {
        bubble.addEventListener('click', (e) => {
            // Hapus kelas aktif dari semua tab
            filterBubbles.forEach(btn => btn.classList.remove('active'));
            // Tambahkan ke tab yang diklik
            e.target.classList.add('active');
            
            // Geser scroll agar tab yang diklik terlihat di tengah (UX halus)
            e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

            // Render ulang data sesuai kategori
            const filter = e.target.dataset.filter;
            renderNotifications(filter);
        });
    });

    // Fitur "Baca Semua"
    readAllBtn.addEventListener('click', () => {
        notifications.forEach(n => n.unread = false);
        const currentFilter = document.querySelector('.filter-bubble.active').dataset.filter;
        renderNotifications(currentFilter);
    });

    // Render pertama kali (Kategori ALL)
    renderNotifications('all');
});