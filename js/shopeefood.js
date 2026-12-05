document.addEventListener("DOMContentLoaded", () => {
  // Search box diarahkan ke search.html
  const searchBox = document.querySelector(".search-container");
  if (searchBox) {
    searchBox.addEventListener("click", () => {
      window.location.href = "search.html";
    });
  }

  // Chat diarahkan ke chat.html
  const foodChatBtn = document.getElementById("foodChatBtn");
  if (foodChatBtn) {
    foodChatBtn.addEventListener("click", () => {
      window.location.href = "chat.html";
    });
  }

  // Filter kategori makanan
  const categoryItems = document.querySelectorAll(".category-item");
  const restoCards = document.querySelectorAll(".resto-card");

  categoryItems.forEach((cat) => {
    cat.addEventListener("click", () => {
      categoryItems.forEach((c) => c.classList.remove("active"));
      cat.classList.add("active");

      const filter = cat.dataset.filter;
      restoCards.forEach((card) => {
        const categories = card.dataset.category || "";
        if (filter === "all" || categories.includes(filter)) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
});
