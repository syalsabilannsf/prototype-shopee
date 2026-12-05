document.addEventListener('DOMContentLoaded', () => {
    // Logika Banner Carousel Auto-Slide
    const track = document.getElementById('carouselTrack');
    const dots = document.querySelectorAll('.dot');
    let currentIndex = 0;
    const totalSlides = dots.length; // 3 slides

    function moveToSlide(index) {
        // Pindahkan posisi X berdasarkan index (0%, 100%, 200%)
        track.style.transform = `translateX(-${index * 100}%)`;
        
        // Update titik (dots) di bawahnya
        dots.forEach(dot => dot.classList.remove('active'));
        dots[index].classList.add('active');
    }

    function autoSlide() {
        currentIndex = (currentIndex + 1) % totalSlides;
        moveToSlide(currentIndex);
    }

    // Ganti banner otomatis setiap 3 detik
    setInterval(autoSlide, 3000);

    // Arahkan kolom pencarian Beranda ke halaman search.html
    const homeSearchBox = document.querySelector('.search-container');
    if (homeSearchBox) {
        homeSearchBox.addEventListener('click', () => {
            window.location.href = 'search.html';
        });
    }

    // Arahkan ikon Lonceng ke halaman notifications.html
    const notifIcon = document.querySelector('.ph-bell').parentElement;
    if (notifIcon) {
        notifIcon.addEventListener('click', () => {
            window.location.href = 'notifications.html';
        });
    }

    // Arahkan ikon Chat ke halaman chat.html
    const chatIcon = document.querySelector('.ph-chat-centered-text').parentElement;
    if (chatIcon) {
        chatIcon.addEventListener('click', () => {
            window.location.href = 'chat.html';
        });
    }

    // Arahkan menu bawah ShopeeFood ke shopeefood.html
    const navFood = document.getElementById('navFood');
    if (navFood) {
        navFood.addEventListener('click', () => {
            window.location.href = 'shopeefood.html';
        });
    }

    // Sinkronisasi angka badge keranjang & navigasi ke cart.html
    const cartIcon = document.querySelector('.ph-shopping-cart')?.parentElement;
    const homeCartBadge = document.getElementById('homeCartBadge');

    if (homeCartBadge) {
        const savedCartCount = localStorage.getItem('shopee_clean_cart_count');
        if (savedCartCount !== null) {
            homeCartBadge.textContent = savedCartCount;
        }
    }

    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            window.location.href = 'cart.html';
        });
    }

    // Sinkronisasi saldo ShopeePay di Beranda
    function sinkronSaldoBeranda() {
        let saldo = parseInt(localStorage.getItem('shopee_saldo')) || 0;
        let elemenSaldoBeranda = document.getElementById('saldo-beranda');
        
        if (elemenSaldoBeranda) {
            elemenSaldoBeranda.textContent = 'Rp' + saldo.toLocaleString('id-ID');
        }
    }

    sinkronSaldoBeranda();
});

// Tambahan: Pastikan tetap update kalau kembali ke Beranda pakai tombol Back browser
window.addEventListener('pageshow', function() {
    let saldo = parseInt(localStorage.getItem('shopee_saldo')) || 0;
    let elemenSaldoBeranda = document.getElementById('saldo-beranda');
    if (elemenSaldoBeranda) {
        elemenSaldoBeranda.textContent = 'Rp' + saldo.toLocaleString('id-ID');
    }
});