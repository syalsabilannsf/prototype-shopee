// Fungsi untuk modal alert error
function tampilAlertModal(title, message, actions) {
  document.getElementById("alert-title").textContent = title;
  document.getElementById("alert-message").textContent = message;

  // Render tombol custom jika ada, default: tombol "Mengerti"
  const actionsEl = document.getElementById("alert-actions");
  if (actions) {
    actionsEl.innerHTML = actions;
  } else {
    actionsEl.innerHTML = `<button type="button" class="btn-modal-primary" onclick="tutupAlertModal()">Mengerti</button>`;
  }

  document.getElementById("alert-modal").style.display = "flex";
}

function tutupAlertModal() {
  document.getElementById("alert-modal").style.display = "none";
}

// Fungsi untuk modal sukses
function tampilSuccessModal(desc) {
  document.getElementById("success-desc").textContent = desc;
  document.getElementById("success-modal").style.display = "flex";
}

// Fungsi Top Up saldo langsung dari checkout
let _nominalTopup = 0;

function keHalamanTopup(event) {
  event.stopPropagation();
  _nominalTopup = 0;
  document.getElementById("topup-modal-co").style.display = "flex";
}

function tutupTopupModal() {
  document.getElementById("topup-modal-co").style.display = "none";
}

function pilihNominalCo(nominal, btn) {
  document.querySelectorAll(".co-nominal-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("co-input-nominal").value = nominal;
  validasiNominalCo(nominal);
}

function ketikNominalCo() {
  const val = parseInt(document.getElementById("co-input-nominal").value) || 0;
  document.querySelectorAll(".co-nominal-btn").forEach((b) => {
    b.classList.toggle("active", parseInt(b.dataset.val) === val);
  });
  validasiNominalCo(val);
}

function validasiNominalCo(nominal) {
  const errEl = document.getElementById("co-topup-error");
  const btnKonfirm = document.getElementById("co-btn-konfirmasi");
  if (nominal > 0 && nominal < 10000) {
    errEl.style.display = "block";
    btnKonfirm.disabled = true;
    _nominalTopup = 0;
  } else if (nominal >= 10000) {
    errEl.style.display = "none";
    btnKonfirm.disabled = false;
    _nominalTopup = nominal;
  } else {
    errEl.style.display = "none";
    btnKonfirm.disabled = true;
    _nominalTopup = 0;
  }
}

function konfirmasiTopupCo() {
  if (_nominalTopup >= 10000) {
    let saldo = parseInt(localStorage.getItem("shopee_saldo")) || 0;
    saldo += _nominalTopup;
    localStorage.setItem("shopee_saldo", saldo);
    tutupTopupModal();
    // Reload halaman supaya tampilan saldo & status ter-update
    window.location.reload();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Ambil data keranjang dari localStorage
  let rawData = JSON.parse(localStorage.getItem("shopee_checkout_item"));

  // Normalisasi: selalu jadi array
  let checkoutItems = [];
  if (Array.isArray(rawData) && rawData.length > 0) {
    checkoutItems = rawData;
  } else if (rawData && !Array.isArray(rawData) && rawData.hargaAsli) {
    checkoutItems = [rawData];
  } else {
    // Fallback kalau data kosong
    checkoutItems = [{
      toko: "TERRABOOK STORE",
      namaProduk: "Novel Imprisonment Akiyoshi Rikako",
      variasi: "Buku Saja",
      hargaAsli: 98940,
      qty: 1,
      stokHabis: false,
    }];
  }

  // 2. Render semua item secara dinamis, dikelompokkan per toko
  const container = document.getElementById("co-products-container");
  const ikonProduk = {
    "Novel Imprisonment Akiyoshi Rikako": "ph-book-open",
    "Novel Silence 2022 Akiyoshi Rikako": "ph-book",
    "BOSTANTEN Polley Shoes Sneakers Wanita": "ph-sneaker",
    "AMINO Headset In-Ear Wired Type-C": "ph-headphones",
  };

  const gambarProduk = {
    "Novel Imprisonment Akiyoshi Rikako": "img/novel-imprisonment.jpg",
    "Novel Silence 2022 Akiyoshi Rikako": "img/novel-silence.jpg",
    "BOSTANTEN Polley Shoes Sneakers Wanita": "img/sepatu-bostanten.jpg",
    "AMINO Headset In-Ear Wired Type-C": "img/headset-amino.jpg",
    "Simplus Air Purifier Mini Pemurni Udara": "img/simplus-purifier.jpg",
  };

  // Kelompokkan per toko
  const tokoMap = {};
  checkoutItems.forEach((item) => {
    if (!tokoMap[item.toko]) tokoMap[item.toko] = [];
    tokoMap[item.toko].push(item);
  });

  let adaStokHabis = false;
  let namaStokHabis = "";

  Object.entries(tokoMap).forEach(([namaToko, items]) => {
    let itemsHTML = "";
    items.forEach((item) => {
      const isHabis = item.stokHabis || item.variasi === "Buku + Bonus";
      if (isHabis) {
        adaStokHabis = true;
        namaStokHabis = item.variasi;
      }
      const ikon = ikonProduk[item.namaProduk] || "ph-package";
      const imgSrc = item.image || gambarProduk[item.namaProduk] || "";
      const thumbHTML = imgSrc
        ? `<img src="${imgSrc}" alt="${item.namaProduk}">`
        : `<i class="ph ${ikon}"></i>`;
      const hargaDiskon = Math.round(item.hargaAsli * 0.85);
      itemsHTML += `
        <div class="product-row">
          <div class="product-thumb">${thumbHTML}</div>
          <div class="product-info">
            <div class="product-title">${item.namaProduk}</div>
            <div class="product-variant">${
              isHabis
                ? `Variasi: ${item.variasi} <span style="color:#ee4d2d; font-weight:bold; font-size:11px;">(Stok Habis)</span>`
                : `Variasi: ${item.variasi}`
            }</div>
            <div class="product-price-row">
              <div>
                <span class="price-final">Rp${hargaDiskon.toLocaleString("id-ID")}</span>
                <span class="price-strike">Rp${item.hargaAsli.toLocaleString("id-ID")}</span>
              </div>
              <span class="product-qty">x${item.qty}</span>
            </div>
          </div>
        </div>`;
    });

    container.innerHTML += `
      <section class="co-card">
        <div class="shop-row">
          <span class="badge-mall">Mall | ORI</span>
          <strong>${namaToko}</strong>
        </div>
        ${itemsHTML}
        <div class="shipping-box">
          <div class="shipping-header">
            <span>Opsi Pengiriman</span>
            <span class="text-muted" style="font-size:12px;">Hemat Kargo</span>
          </div>
          <div class="shipping-selected">
            <div>
              <div style="font-weight:500; font-size:13px; color:#333;">Estimasi tiba 17 - 20 Nov</div>
              <div style="font-size:11px; color:#00bfa5;">Gratis Ongkir s/d Rp14.000</div>
            </div>
            <div style="text-align:right;">
              <span class="price-strike">Rp14.000</span>
              <span style="font-weight:600; color:#00bfa5; font-size:13px;">Rp0</span>
            </div>
          </div>
        </div>
      </section>`;
  });

  // 3. Kalkulasi Harga total dari semua item
  let subtotalAll = 0;
  checkoutItems.forEach((item) => {
    subtotalAll += item.hargaAsli * item.qty;
  });
  const diskon15 = Math.round(subtotalAll * 0.15);
  const biayaLayanan = 2000;
  const totalBayar = subtotalAll - diskon15 + biayaLayanan;

  // Update rincian pembayaran
  const elDetSubtotal = document.getElementById("det-subtotal");
  const elDetDiskon   = document.getElementById("det-diskon");
  const elDetTotal    = document.getElementById("det-total");
  if (elDetSubtotal) elDetSubtotal.textContent = "Rp" + subtotalAll.toLocaleString("id-ID");
  if (elDetDiskon)   elDetDiskon.textContent   = "-Rp" + diskon15.toLocaleString("id-ID");
  if (elDetTotal)    elDetTotal.textContent    = "Rp" + totalBayar.toLocaleString("id-ID");

  // Update Bottom Bar
  const bottomTotal = document.getElementById("checkout-total-price");
  const bottomSaved = document.getElementById("checkout-saved-price");
  if (bottomTotal) bottomTotal.textContent = "Rp" + totalBayar.toLocaleString("id-ID");
  if (bottomSaved) bottomSaved.textContent = "Rp" + (diskon15 + 14000).toLocaleString("id-ID");

  // 4. Saldo ShopeePay & Tampilan Status
  let saldoSpay = parseInt(localStorage.getItem("shopee_saldo")) || 0;
  const statusSpay = document.getElementById("co-spay-status");
  const teksSaldo  = document.getElementById("co-spay-saldo");

  if (teksSaldo) teksSaldo.textContent = `(Rp${saldoSpay.toLocaleString("id-ID")})`;

  if (saldoSpay < totalBayar) {
    if (statusSpay) {
      statusSpay.textContent = saldoSpay === 0 ? "Saldo Rp0, silakan Top Up" : "Saldo tidak mencukupi";
      statusSpay.style.color = "#ee4d2d";
    }
  } else {
    if (statusSpay) {
      statusSpay.textContent = "Saldo mencukupi untuk pembayaran";
      statusSpay.style.color = "#888";
    }
  }

  // 5. Tombol Place Order & Logika Stok
  const btnPesanan = document.getElementById("place-order-btn");

  if (adaStokHabis) {
    if (btnPesanan) {
      btnPesanan.style.backgroundColor = "#ccc";
      btnPesanan.disabled = true;
      btnPesanan.style.cursor = "not-allowed";
    }
    setTimeout(() => {
      tampilAlertModal(
        "Stok Habis",
        `Maaf, variasi "${namaStokHabis}" sedang habis stok. Silakan kembali ke keranjang dan pilih variasi lain.`,
        `<button type="button" class="btn-modal-secondary" onclick="window.location.href='cart.html'">Pilih Variasi Lain</button>
         <button type="button" class="btn-modal-primary" onclick="tutupAlertModal()">Mengerti</button>`
      );
    }, 300);
  }

  // 6. Action Klik Tombol Place Order
  if (btnPesanan && !adaStokHabis) {
    btnPesanan.addEventListener("click", () => {
      const selectedRadio = document.querySelector('input[name="payment_method"]:checked');
      const isShopeePay = selectedRadio && selectedRadio.value === "shopeepay";
      const isCOD = selectedRadio && selectedRadio.value === "cod";

      if (isShopeePay) {
        if (saldoSpay === 0) {
          tampilAlertModal(
            "Saldo Tidak Mencukupi",
            "Saldo ShopeePay kamu Rp0. Silakan isi saldo terlebih dahulu sebelum melanjutkan pembayaran."
          );
          return;
        } else if (saldoSpay < totalBayar) {
          tampilAlertModal(
            "Saldo Tidak Mencukupi",
            `Saldo ShopeePay kamu kurang. Silakan Top Up terlebih dahulu. Kekurangan: Rp${(totalBayar - saldoSpay).toLocaleString("id-ID")}.`
          );
          return;
        } else {
          saldoSpay -= totalBayar;
          localStorage.setItem("shopee_saldo", saldoSpay);
        }
      }

      // Simpan pesanan ke localStorage dengan status awal "Dikemas" (stage: 0)
      const metodeTeks = isCOD ? "COD (Bayar di Tempat)" : "ShopeePay";
      const now = Date.now();
      const randomSuffix = Math.random().toString(36).substring(2, 10).toUpperCase();
      const newOrder = {
        id: "ORD-" + now,
        resi: "SPXID" + randomSuffix,
        stage: 0, // 0: Dikemas, 1: Dikirim, 2: Diantar, 3: Sampai (Selesai)
        createdAt: now,
        lastUpdatedAt: now,
        paymentMethod: metodeTeks,
        totalBayar: totalBayar,
        items: checkoutItems.map((item) => ({
          ...item,
          image: item.image || gambarProduk[item.namaProduk] || "",
        })),
        logs: [
          {
            time: now,
            title: "Penjual sedang mengemas pesananmu. Paket akan segera diserahkan ke kurir SPX Express.",
          },
          {
            time: now - 5000,
            title: isCOD
              ? "Metode COD (Bayar di Tempat) dikonfirmasi. Pesanan diteruskan ke penjual."
              : "Pembayaran melalui ShopeePay berhasil diverifikasi. Dana diteruskan ke penjual setelah pesanan selesai.",
          },
          {
            time: now - 12000,
            title: "Pesanan berhasil dibuat.",
          },
        ],
      };

      const existingOrders = JSON.parse(localStorage.getItem("shopee_orders")) || [];
      existingOrders.unshift(newOrder);
      localStorage.setItem("shopee_orders", JSON.stringify(existingOrders));

      tampilSuccessModal(`Pesananmu masuk ke daftar Dikemas (${metodeTeks}). No. Resi: ${newOrder.resi}`);
    });
  }
});
