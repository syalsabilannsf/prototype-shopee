document.addEventListener("DOMContentLoaded", () => {
  const STEP_DURATION_MS = 15000; // 15 detik per tahap untuk simulasi cepat

  const urlParams = new URLSearchParams(window.location.search);
  let activeTabId = urlParams.get("tab") || "to-ship";

  const tabs = document.querySelectorAll(".tab-item");
  const ordersListEl = document.getElementById("orders-list");
  const emptyStateEl = document.getElementById("empty-state");
  const badgeToShip = document.getElementById("badge-to-ship");
  const badgeToReceive = document.getElementById("badge-to-receive");

  // Elemen Modal Tracking
  const trackingModal = document.getElementById("tracking-modal");
  const closeTrackBtn = document.getElementById("close-track-btn");
  const trackResiEl = document.getElementById("track-resi");
  const trackBannerEl = document.getElementById("track-status-banner");
  const trackNextBoxEl = document.getElementById("track-next-box");
  const trackNextIconEl = document.getElementById("track-next-icon");
  const trackNextTitleEl = document.getElementById("track-next-title");
  const trackCountdownEl = document.getElementById("track-countdown");
  const trackNextDescEl = document.getElementById("track-next-desc");
  const trackTimelineEl = document.getElementById("track-timeline");
  const btnPercepat = document.getElementById("btn-percepat");
  const trackToast = document.getElementById("track-toast");

  let activeTrackingOrderId = null;

  const STAGE_CONFIG = [
    {
      label: "Dikemas",
      banner: "Status: Dikemas",
      nextTitle: "Menuju Dikirim",
      nextIcon: "ph-truck",
      nextDesc: "Penjual sedang membungkus paket dan menunggu kurir pick-up.",
    },
    {
      label: "Dikirim",
      banner: "Status: Dikirim",
      nextTitle: "Menuju Diantar",
      nextIcon: "ph-moped",
      nextDesc: "Paket dalam perjalanan menuju Hub Pengiriman kota tujuan.",
      logTitle: "Penjual telah menyerahkan paket ke kurir SPX Express. Paket dalam perjalanan.",
    },
    {
      label: "Diantar",
      banner: "Status: Diantar",
      nextTitle: "Menuju Sampai",
      nextIcon: "ph-check-circle",
      nextDesc: "Kurir SPX sedang mengantar paket langsung ke alamat tujuanmu.",
      logTitle: "Paket telah tiba di Hub Palembang dan sedang diantar oleh kurir SPX ke alamatmu.",
    },
    {
      label: "Sampai",
      banner: "Status: Pesanan Selesai",
      nextTitle: "Pesanan Telah Sampai",
      nextIcon: "ph-check-circle",
      nextDesc: "Paket telah diterima oleh penerima (Acha).",
      logTitle: "Paket telah diterima oleh penerima (Acha). Terima kasih telah berbelanja di Shopee!",
    },
  ];

  function getOrders() {
    return JSON.parse(localStorage.getItem("shopee_orders")) || [];
  }

  function saveOrders(orders) {
    localStorage.setItem("shopee_orders", JSON.stringify(orders));
  }

  function formatIndoTime(ts) {
    const d = new Date(ts);
    const bulan = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    ];
    const tgl = d.getDate();
    const bln = bulan[d.getMonth()];
    const thn = d.getFullYear();
    const jam = String(d.getHours()).padStart(2, "0");
    const mnt = String(d.getMinutes()).padStart(2, "0");
    const dtk = String(d.getSeconds()).padStart(2, "0");
    return `${tgl} ${bln} ${thn} pukul ${jam}.${mnt}.${dtk}`;
  }

  function showToast(msg) {
    trackToast.textContent = msg;
    trackToast.style.display = "block";
    clearTimeout(trackToast._timer);
    trackToast._timer = setTimeout(() => {
      trackToast.style.display = "none";
    }, 2000);
  }

  function advanceOrderStage(order, customTime) {
    if (order.stage >= 3) return false;
    order.stage += 1;
    const ts = customTime || Date.now();
    order.lastUpdatedAt = ts;
    const cfg = STAGE_CONFIG[order.stage];
    order.logs.unshift({
      time: ts,
      title: cfg.logTitle,
    });
    return true;
  }

  // Sinkronkan progres otomatis berdasarkan waktu yang sudah berlalu
  function syncOrderProgress() {
    const orders = getOrders();
    let changed = false;
    const now = Date.now();

    orders.forEach((order) => {
      while (order.stage < 3 && now - order.lastUpdatedAt >= STEP_DURATION_MS) {
        const nextTs = order.lastUpdatedAt + STEP_DURATION_MS;
        advanceOrderStage(order, nextTs);
        changed = true;
      }
    });

    if (changed) {
      saveOrders(orders);
    }
    return orders;
  }

  function mapOrderToTab(stage) {
    if (stage === 0) return "to-ship";
    if (stage === 1 || stage === 2) return "to-receive";
    return "completed";
  }

  function setActiveTab(tabId) {
    activeTabId = tabId;
    tabs.forEach((tab) => {
      if (tab.getAttribute("data-tab") === tabId) {
        tab.classList.add("active");
        tab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      } else {
        tab.classList.remove("active");
      }
    });
    renderOrders();
  }

  function updateTabBadges(orders) {
    const toShipCount = orders.filter((o) => o.stage === 0).length;
    const toReceiveCount = orders.filter((o) => o.stage === 1 || o.stage === 2).length;

    if (badgeToShip) {
      badgeToShip.textContent = toShipCount;
      badgeToShip.style.display = toShipCount > 0 ? "inline-block" : "none";
    }
    if (badgeToReceive) {
      badgeToReceive.textContent = toReceiveCount;
      badgeToReceive.style.display = toReceiveCount > 0 ? "inline-block" : "none";
    }
  }

  function renderOrders() {
    const orders = syncOrderProgress();
    updateTabBadges(orders);

    const filtered = orders.filter((o) => mapOrderToTab(o.stage) === activeTabId);

    if (filtered.length === 0) {
      ordersListEl.innerHTML = "";
      emptyStateEl.style.display = "flex";
      return;
    }

    emptyStateEl.style.display = "none";
    ordersListEl.innerHTML = filtered
      .map((order) => {
        const statusText =
          order.stage === 0
            ? "Sedang Dikemas"
            : order.stage === 1
              ? "Dalam Pengiriman"
              : order.stage === 2
                ? "Sedang Diantar Kurir"
                : "Selesai";

        const firstShop = order.items[0]?.toko || "Shopee Mall";
        const shopCountExtra =
          new Set(order.items.map((i) => i.toko)).size > 1
            ? ` (+${new Set(order.items.map((i) => i.toko)).size - 1} toko)`
            : "";

        const itemsHTML = order.items
          .map((item) => {
            const thumbHTML = item.image
              ? `<img src="${item.image}" alt="${item.namaProduk}">`
              : `<i class="ph ph-package"></i>`;
            return `
              <div class="order-product-row">
                <div class="order-thumb">${thumbHTML}</div>
                <div class="order-prod-info">
                  <div class="order-prod-title">${item.namaProduk}</div>
                  <div class="order-prod-meta">
                    <span>Variasi: ${item.variasi}</span>
                    <span>x${item.qty}</span>
                  </div>
                  <div class="order-prod-price">Rp${Math.round(item.hargaAsli * 0.85).toLocaleString("id-ID")}</div>
                </div>
              </div>`;
          })
          .join("");

        const actionBtnHTML =
          order.stage < 3
            ? `<button type="button" class="btn-track-order" data-order-id="${order.id}">
                 <i class="ph ph-truck"></i> Lacak Pengiriman
               </button>`
            : `<button type="button" class="btn-track-order secondary" data-order-id="${order.id}">
                 <i class="ph ph-receipt"></i> Detail Pengiriman
               </button>`;

        return `
          <div class="order-card">
            <div class="order-card-header">
              <div class="order-shop">
                <span class="badge-mall">Mall | ORI</span>
                <span>${firstShop}${shopCountExtra}</span>
              </div>
              <span class="order-status-label ${order.stage === 3 ? "done" : ""}">${statusText}</span>
            </div>
            ${itemsHTML}
            <div class="order-summary-row">
              <span class="order-payment-badge">${order.paymentMethod}</span>
              <span class="order-total-text">Total Pesanan: <strong>Rp${order.totalBayar.toLocaleString("id-ID")}</strong></span>
            </div>
            <div class="order-actions-row">
              <span class="order-resi-mini">Resi: ${order.resi}</span>
              ${actionBtnHTML}
            </div>
          </div>`;
      })
      .join("");

    // Pasang event klik tombol lacak
    document.querySelectorAll(".btn-track-order").forEach((btn) => {
      btn.addEventListener("click", () => {
        openTrackingModal(btn.dataset.orderId);
      });
    });
  }

  function renderTrackingModal() {
    if (!activeTrackingOrderId) return;
    const orders = getOrders();
    const order = orders.find((o) => o.id === activeTrackingOrderId);
    if (!order) return;

    const cfg = STAGE_CONFIG[order.stage];
    trackResiEl.textContent = `No. resi ${order.resi}`;

    // Update stepper 4 tahap
    document.querySelectorAll("#track-stepper .step-item").forEach((el) => {
      const stepIdx = Number(el.dataset.step);
      el.classList.remove("completed", "active");
      if (stepIdx < order.stage) {
        el.classList.add("completed");
      } else if (stepIdx === order.stage) {
        el.classList.add(order.stage === 3 ? "completed" : "active");
      }
    });

    document.querySelectorAll("#track-stepper .step-line").forEach((line) => {
      const lineIdx = Number(line.dataset.line);
      line.classList.toggle("filled", lineIdx < order.stage);
    });

    // Update banner status
    trackBannerEl.textContent = cfg.banner;
    trackBannerEl.classList.toggle("done", order.stage === 3);

    // Update info next step + countdown
    if (order.stage < 3) {
      trackNextBoxEl.style.display = "flex";
      trackNextIconEl.innerHTML = `<i class="ph ${cfg.nextIcon}"></i>`;
      trackNextTitleEl.textContent = cfg.nextTitle;
      trackNextDescEl.textContent = cfg.nextDesc;

      const remainingSec = Math.max(
        1,
        Math.ceil((STEP_DURATION_MS - (Date.now() - order.lastUpdatedAt)) / 1000)
      );
      trackCountdownEl.textContent = `±${remainingSec} detik lagi`;

      btnPercepat.classList.remove("done");
      btnPercepat.innerHTML = `<i class="ph-bold ph-fast-forward"></i> <span>Percepat</span>`;
    } else {
      trackNextBoxEl.style.display = "flex";
      trackNextIconEl.innerHTML = `<i class="ph-fill ph-check-circle" style="color:#059669;"></i>`;
      trackNextTitleEl.textContent = cfg.nextTitle;
      trackCountdownEl.textContent = "Terkirim";
      trackCountdownEl.style.color = "#059669";
      trackNextDescEl.textContent = cfg.nextDesc;

      btnPercepat.classList.add("done");
      btnPercepat.innerHTML = `<i class="ph-bold ph-check"></i> <span>Selesai</span>`;
    }

    // Update timeline logs
    trackTimelineEl.innerHTML = order.logs
      .map(
        (log, idx) => `
        <div class="timeline-item ${idx === 0 ? "latest" : ""}">
          <div class="timeline-dot"></div>
          <div class="timeline-text">${log.title}</div>
          <div class="timeline-time">${formatIndoTime(log.time)}</div>
        </div>`
      )
      .join("");
  }

  function openTrackingModal(orderId) {
    activeTrackingOrderId = orderId;
    trackCountdownEl.style.color = "#ee4d2d";
    renderTrackingModal();
    trackingModal.style.display = "flex";
  }

  function closeTrackingModal() {
    trackingModal.style.display = "none";
    activeTrackingOrderId = null;
  }

  closeTrackBtn.addEventListener("click", closeTrackingModal);
  trackingModal.addEventListener("click", (e) => {
    if (e.target === trackingModal) closeTrackingModal();
  });

  // Tombol Percepat Simulasi
  btnPercepat.addEventListener("click", () => {
    if (!activeTrackingOrderId) return;
    const orders = getOrders();
    const order = orders.find((o) => o.id === activeTrackingOrderId);
    if (!order) return;

    if (order.stage >= 3) {
      closeTrackingModal();
      setActiveTab("completed");
      return;
    }

    advanceOrderStage(order, Date.now());
    saveOrders(orders);

    const newCfg = STAGE_CONFIG[order.stage];
    showToast(`Status diperbarui: ${newCfg.label}`);
    renderTrackingModal();
    renderOrders();
  });

  // Event klik tab
  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const selectedTab = this.getAttribute("data-tab");
      setActiveTab(selectedTab);
      window.history.replaceState(null, "", "?tab=" + selectedTab);
    });
  });

  // Jalankan render pertama
  setActiveTab(activeTabId);

  // Interval 1 detik untuk update countdown & auto-progress simulasi
  setInterval(() => {
    const ordersBefore = getOrders().map((o) => o.stage).join(",");
    const ordersAfterList = syncOrderProgress();
    const ordersAfter = ordersAfterList.map((o) => o.stage).join(",");

    if (ordersBefore !== ordersAfter) {
      renderOrders();
    }
    if (activeTrackingOrderId) {
      renderTrackingModal();
    }
  }, 1000);
});
