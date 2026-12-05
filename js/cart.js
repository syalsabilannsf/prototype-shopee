document.addEventListener("DOMContentLoaded", () => {
  const cartContainer = document.getElementById("cartContainer");
  const cartHeaderCount = document.getElementById("cartHeaderCount");
  const editCartBtn = document.getElementById("editCartBtn");
  const selectAllCheckbox = document.getElementById("selectAllCheckbox");

  // Elemen Footer Normal & Edit
  const voucherRow = document.getElementById("voucherRow");
  const voucherStatusDisplay = document.getElementById("voucherStatusDisplay");
  const normalActionGroup = document.getElementById("normalActionGroup");
  const editActionGroup = document.getElementById("editActionGroup");

  const totalPriceDisplay = document.getElementById("totalPriceDisplay");
  const savedAmountDisplay = document.getElementById("savedAmountDisplay");
  const selectedCountDisplay = document.getElementById("selectedCountDisplay");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const deleteSelectedBtn = document.getElementById("deleteSelectedBtn");
  const deleteCountDisplay = document.getElementById("deleteCountDisplay");

  // Elemen Modal Voucher
  const voucherModal = document.getElementById("voucherModal");
  const closeVoucherModal = document.getElementById("closeVoucherModal");
  const confirmVoucherBtn = document.getElementById("confirmVoucherBtn");
  const cbFreeShip = document.getElementById("cbFreeShip");
  const cbFirstDisc = document.getElementById("cbFirstDisc");
  const cardFreeShip = document.getElementById("cardFreeShip");
  const cardFirstDisc = document.getElementById("cardFirstDisc");
  const statusFreeShip = document.getElementById("statusFreeShip");
  const statusFirstDisc = document.getElementById("statusFirstDisc");

  const MIN_SPEND = 30000;
  const MAX_DISC_CAP = 50000;

  let isEditMode = false;
  let useFreeShip = true;
  let useFirstDisc = true;

  // Data Keranjang
  let cartData = [
    {
      shopId: "shop1",
      shopName: "TERRABOOK STORE",
      isMall: true,
      items: [
        {
          id: "item1",
          title: "Novel Imprisonment Akiyoshi Rikako",
          variant: "Buku Saja",
          variants: ["Buku Saja", "Buku + Bonus"], // <-- Tambahkan baris ini
          price: 98940,
          qty: 1,
          selected: false,
          icon: "ph-book-open",
          image: "img/novel-imprisonment.jpg",
        },
        {
          id: "item2",
          title: "Novel Silence 2022 Akiyoshi Rikako",
          variant: "Cover Putih",
          price: 74794,
          qty: 1,
          selected: false,
          icon: "ph-book",
          image: "img/novel-silence.jpg",
        },
      ],
    },
    {
      shopId: "shop4",
      shopName: "Bostanten Shoes Official Store",
      isMall: true,
      items: [
        {
          id: "item5",
          title: "BOSTANTEN Polley Shoes Sneakers Wanita",
          variant: "Apricot green, 40",
          price: 242999,
          qty: 1,
          selected: false,
          icon: "ph-sneaker",
          image: "img/sepatu-bostanten.jpg",
        },
      ],
    },
    {
      shopId: "shop5",
      shopName: "AMINO Official Shop",
      isMall: true,
      items: [
        {
          id: "item6",
          title: "AMINO Headset In-Ear Wired Type-C",
          variant: "EP07-Putih TYPE-C",
          price: 49000,
          qty: 1,
          selected: false,
          icon: "ph-headphones",
          image: "img/headset-amino.jpg",
        },
      ],
    },
  ];

  function formatRupiah(angka) {
    return "Rp" + Math.round(angka).toLocaleString("id-ID");
  }

  function syncBadgeCount() {
    let totalItems = 0;
    cartData.forEach((shop) => {
      shop.items.forEach((item) => {
        totalItems += item.qty;
      });
    });
    localStorage.setItem("shopee_clean_cart_count", totalItems);
    cartHeaderCount.textContent = `(${totalItems})`;
  }

  function syncModalState(isEligible) {
    cbFreeShip.disabled = !isEligible;
    cbFirstDisc.disabled = !isEligible;

    if (isEligible) {
      cardFreeShip.classList.remove("disabled-card");
      cardFirstDisc.classList.remove("disabled-card");
      cbFreeShip.checked = useFreeShip;
      cbFirstDisc.checked = useFirstDisc;
      statusFreeShip.textContent = useFreeShip
        ? ""
        : "Tersedia untuk digunakan";
      statusFirstDisc.textContent = useFirstDisc
        ? ""
        : "Tersedia untuk digunakan";
    } else {
      cardFreeShip.classList.add("disabled-card");
      cardFirstDisc.classList.add("disabled-card");
      cbFreeShip.checked = false;
      cbFirstDisc.checked = false;
      statusFreeShip.textContent = "Min. belanja Rp30.000";
      statusFirstDisc.textContent = "Min. belanja Rp30.000";
    }
  }

  function updateSummary() {
    let subtotal = 0;
    let selectedQty = 0;
    let allItemsCount = 0;

    cartData.forEach((shop) => {
      shop.items.forEach((item) => {
        allItemsCount++;
        if (item.selected) {
          subtotal += item.price * item.qty;
          selectedQty += item.qty;
        }
      });
    });

    const isEligible = subtotal >= MIN_SPEND;
    let discountAmount = 0;
    let freeShippingApplied = false;

    if (isEligible) {
      if (useFirstDisc)
        discountAmount = Math.min(subtotal * 0.15, MAX_DISC_CAP);
      if (useFreeShip) freeShippingApplied = true;
    }

    const finalTotal = Math.max(0, subtotal - discountAmount);

    // Update Tampilan Baris Voucher (Sudah Diperbaiki)
    const voucherIconContainer = document.getElementById(
      "voucherIconContainer",
    );

    if (
      subtotal === 0 ||
      (isEligible && !freeShippingApplied && discountAmount === 0)
    ) {
      voucherIconContainer.innerHTML = `<i class="ph ph-ticket text-orange"></i>`;
      voucherStatusDisplay.innerHTML = `
                <span class="voucher-hint" style="color: #999;">Pilih atau masukkan kode</span>
                <i class="ph ph-caret-right"></i>
            `;
    } else if (!isEligible) {
      const kurang = MIN_SPEND - subtotal;
      voucherIconContainer.innerHTML = `<i class="ph ph-ticket text-orange"></i>`;
      voucherStatusDisplay.innerHTML = `
                <span class="voucher-hint">Tambah ${formatRupiah(kurang)} lagi</span>
                <i class="ph ph-caret-right"></i>
            `;
    } else {
      voucherIconContainer.innerHTML = `
                <i class="ph-fill ph-ticket text-orange"></i>
                <i class="ph-fill ph-check-circle text-orange" style="position:absolute; bottom:-4px; right:-4px; background:#fff; border-radius:50%; font-size:12px;"></i>
            `;
      let tagsHTML = "";
      if (discountAmount > 0)
        tagsHTML += `<span class="v-tag v-tag-orange">-${formatRupiah(discountAmount)}</span>`;
      if (freeShippingApplied)
        tagsHTML += `<span class="v-tag v-tag-teal">Free Shipping</span>`;

      voucherStatusDisplay.innerHTML = `<div style="display:flex; gap:6px;">${tagsHTML}</div><i class="ph ph-caret-right"></i>`;
    }

    totalPriceDisplay.textContent = formatRupiah(finalTotal);
    if (discountAmount > 0 || freeShippingApplied) {
      savedAmountDisplay.style.display = "block";
      savedAmountDisplay.textContent =
        discountAmount > 0
          ? `Saved ${formatRupiah(discountAmount)}`
          : "Gratis Ongkir aktif";
    } else {
      savedAmountDisplay.style.display = "none";
    }

    selectedCountDisplay.textContent = selectedQty;
    deleteCountDisplay.textContent = selectedQty;
    checkoutBtn.disabled = selectedQty === 0;
    deleteSelectedBtn.disabled = selectedQty === 0;

    const isAllSelected =
      allItemsCount > 0 &&
      cartData.every((shop) => shop.items.every((i) => i.selected));
    selectAllCheckbox.checked = isAllSelected;

    syncModalState(isEligible);
    syncBadgeCount();
  }

  function renderCart() {
    cartContainer.innerHTML = "";
    if (cartData.length === 0) {
      cartContainer.innerHTML = `<div class="empty-cart-box"><i class="ph ph-shopping-cart"></i><p>Keranjang belanja masih kosong</p></div>`;
      updateSummary();
      return;
    }

    let globalSubtotal = 0;
    cartData.forEach((s) =>
      s.items.forEach((i) => {
        if (i.selected) globalSubtotal += i.price * i.qty;
      }),
    );
    const isEligible = globalSubtotal >= MIN_SPEND;

    cartData.forEach((shop, shopIndex) => {
      const shopCard = document.createElement("div");
      shopCard.className = "shop-card";
      const isShopAllSelected = shop.items.every((item) => item.selected);
      const hasSelectedItem = shop.items.some((item) => item.selected);

      let fsBannerHTML = "";
      if (hasSelectedItem && isEligible && useFreeShip) {
        fsBannerHTML = `
                    <div class="fs-banner">
                        <i class="ph-fill ph-truck"></i> You've enjoyed Free Shipping! <i class="ph ph-caret-right"></i>
                    </div>`;
      }

      let itemsHTML = "";
      shop.items.forEach((item, itemIndex) => {
        let priceHTML = `<span class="item-price">${formatRupiah(item.price)}</span>`;
        if (item.selected && isEligible && useFirstDisc) {
          const discountedPrice = item.price * 0.85;
          priceHTML = `
                        <div>
                            <span class="strikethrough-price">${formatRupiah(item.price)}</span>
                            <span class="item-price">${formatRupiah(discountedPrice)}</span>
                            <span class="price-after-voucher"><i class="ph-fill ph-ticket"></i> After Voucher</span>
                        </div>
                    `;
        }

        itemsHTML += `
                    <div class="cart-item">
                        <input type="checkbox" class="custom-checkbox item-cb" data-shop="${shopIndex}" data-item="${itemIndex}" ${item.selected ? "checked" : ""}>
                        <div class="item-thumb">${item.image ? `<img src="${item.image}" alt="${item.title}">` : `<i class="ph ${item.icon}"></i>`}</div>
                        <div class="item-details">
                            <div class="item-title">${item.title}</div>
                            ${
                              item.id === "item1"
                                ? `<select class="variant-dropdown" data-shop="${shopIndex}" data-item="${itemIndex}" style="width: fit-content; background:#f5f5f5; border:none; padding:4px 8px; border-radius:4px; font-size:12px; color:#555; margin-bottom:6px;"><option value="Buku Saja" ${item.variant === "Buku Saja" ? "selected" : ""}>Buku Saja</option><option value="Buku + Bonus" ${item.variant === "Buku + Bonus" ? "selected" : ""}>Buku + Bonus</option></select>`
                                : `<div class="item-variant"><span>${item.variant}</span> <i class="ph ph-caret-down"></i></div>`
                            }
                            <div class="item-bottom">
                                ${priceHTML}
                                <div class="qty-control">
                                    <button class="qty-btn minus-btn" data-shop="${shopIndex}" data-item="${itemIndex}">-</button>
                                    <span class="qty-val">${item.qty}</span>
                                    <button class="qty-btn plus-btn" data-shop="${shopIndex}" data-item="${itemIndex}">+</button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
      });

      shopCard.innerHTML = `
                <div class="shop-header">
                    <input type="checkbox" class="custom-checkbox shop-cb" data-shop="${shopIndex}" ${isShopAllSelected ? "checked" : ""}>
                    ${shop.isMall ? '<span class="mall-ori-badge">Mall <span class="divider">|</span> <strong>ORI</strong></span>' : ""}
                    <span class="shop-name">${shop.shopName} <i class="ph ph-caret-right text-muted"></i></span>
                </div>
                ${fsBannerHTML}
                <div class="shop-items">${itemsHTML}</div>
            `;
      cartContainer.appendChild(shopCard);
    });

    attachEvents();
    updateSummary();
  }

  function attachEvents() {
    document.querySelectorAll(".variant-dropdown").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const sIdx = Number(e.target.dataset.shop);
        const iIdx = Number(e.target.dataset.item);
        cartData[sIdx].items[iIdx].variant = e.target.value;
      });
    });

    document.querySelectorAll(".shop-cb").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const sIdx = Number(e.target.dataset.shop);
        cartData[sIdx].items.forEach(
          (item) => (item.selected = e.target.checked),
        );
        renderCart();
      });
    });

    document.querySelectorAll(".item-cb").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const sIdx = Number(e.target.dataset.shop);
        const iIdx = Number(e.target.dataset.item);
        cartData[sIdx].items[iIdx].selected = e.target.checked;
        renderCart();
      });
    });

    document.querySelectorAll(".minus-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const sIdx = Number(e.target.dataset.shop);
        const iIdx = Number(e.target.dataset.item);
        if (cartData[sIdx].items[iIdx].qty > 1) {
          cartData[sIdx].items[iIdx].qty--;
          renderCart();
        }
      });
    });

    document.querySelectorAll(".plus-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const sIdx = Number(e.target.dataset.shop);
        const iIdx = Number(e.target.dataset.item);
        cartData[sIdx].items[iIdx].qty++;
        renderCart();
      });
    });
  }

  selectAllCheckbox.addEventListener("change", (e) => {
    const checked = e.target.checked;
    cartData.forEach((shop) => {
      shop.items.forEach((item) => (item.selected = checked));
    });
    renderCart();
  });

  editCartBtn.addEventListener("click", () => {
    isEditMode = !isEditMode;

    if (isEditMode) {
      editCartBtn.textContent = "Selesai";
      editCartBtn.classList.add("active-edit");
      voucherRow.style.display = "none";
      document.querySelector(".coins-row").style.display = "none";
      normalActionGroup.style.display = "none";
      editActionGroup.style.display = "flex";
    } else {
      editCartBtn.textContent = "Ubah";
      editCartBtn.classList.remove("active-edit");
      voucherRow.style.display = "flex";
      document.querySelector(".coins-row").style.display = "flex";
      normalActionGroup.style.display = "flex";
      editActionGroup.style.display = "none";
    }
  });

  deleteSelectedBtn.addEventListener("click", () => {
    cartData = cartData
      .map((shop) => ({
        ...shop,
        items: shop.items.filter((item) => !item.selected),
      }))
      .filter((shop) => shop.items.length > 0);

    renderCart();
  });

  voucherRow.addEventListener("click", () => {
    voucherModal.style.display = "flex";
  });

  closeVoucherModal.addEventListener("click", () => {
    voucherModal.style.display = "none";
  });

  confirmVoucherBtn.addEventListener("click", () => {
    if (!cbFreeShip.disabled) useFreeShip = cbFreeShip.checked;
    if (!cbFirstDisc.disabled) useFirstDisc = cbFirstDisc.checked;
    voucherModal.style.display = "none";
    updateSummary();
    renderCart();
  });

  voucherModal.addEventListener("click", (e) => {
    if (e.target === voucherModal) {
      voucherModal.style.display = "none";
    }
  });

  renderCart();

  checkoutBtn.addEventListener("click", () => {
    const selectedItems = [];

    cartData.forEach((shop) => {
      shop.items.forEach((item) => {
        if (item.selected) {
          selectedItems.push({
            toko: shop.shopName,
            namaProduk: item.title,
            variasi: item.variant,
            hargaAsli: item.price,
            qty: item.qty,
            image: item.image || "",
            stokHabis: item.id === "item1" && item.variant === "Buku + Bonus",
          });
        }
      });
    });

    if (selectedItems.length > 0) {
      localStorage.setItem("shopee_checkout_item", JSON.stringify(selectedItems));
      window.location.href = "checkout.html";
    }
  });
});