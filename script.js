const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const sortSelect = document.querySelector("#sortSelect");
const cartList = document.querySelector("#cartList");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const themeToggle = document.querySelector("#themeToggle");
const orderForm = document.querySelector("#orderForm");
const submitButton = document.querySelector("#submitButton");
const formMessage = document.querySelector("#formMessage");
const agreement = document.querySelector("#agreement");

const cart = [];

function formatPrice(price) {
  return `${price.toLocaleString("ru-RU")} ₽`;
}

function updateCart() {
  cartList.textContent = "";
  let total = 0;

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.classList.add("empty-cart");
    emptyMessage.textContent = "Корзина пока пуста. Добавьте украшение из каталога.";
    cartList.append(emptyMessage);
  } else {
    cart.forEach((item, index) => {
      total += item.price;
      const row = document.createElement("div");
      row.classList.add("cart-item");

      const info = document.createElement("div");
      info.classList.add("cart-item-info");
      const name = document.createElement("strong");
      name.textContent = item.name;
      const price = document.createElement("small");
      price.textContent = formatPrice(item.price);
      info.append(name, price);

      const removeButton = document.createElement("button");
      removeButton.classList.add("remove-button");
      removeButton.type = "button";
      removeButton.textContent = "Удалить";
      removeButton.setAttribute("aria-label", `Удалить ${item.name} из корзины`);
      removeButton.addEventListener("click", () => {
        cart.splice(index, 1);
        row.remove();
        updateCart();
      });

      row.append(info, removeButton);
      cartList.append(row);
    });
  }

  cartCount.textContent = cart.length;
  cartTotal.textContent = formatPrice(total);
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const card = button.closest(".product-card");
  if (card) {
    cart.push({
      id: card.dataset.id,
      name: card.dataset.name,
      price: Number(card.dataset.price)
    });
    updateCart();
    button.textContent = "Добавлено";
    window.setTimeout(() => { button.textContent = "В корзину"; }, 900);
  }
});

function filterProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const cards = [...productGrid.querySelectorAll(".product-card")];
  let visibleCount = 0;

  cards.forEach((card) => {
    const matchesName = card.dataset.name.toLowerCase().includes(query);
    const matchesCategory = category === "all" || card.dataset.category === category;
    const isVisible = matchesName && matchesCategory;
    card.classList.toggle("is-hidden", !isVisible);
    if (isVisible) visibleCount += 1;
  });

  document.querySelector("#catalogMessage").textContent = `Найдено товаров: ${visibleCount}`;
}

searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);

sortSelect.addEventListener("change", () => {
  const cards = [...productGrid.querySelectorAll(".product-card")];
  if (sortSelect.value === "asc") {
    cards.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
  } else if (sortSelect.value === "desc") {
    cards.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
  }
  cards.forEach((card) => productGrid.append(card));
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  const isDark = document.body.classList.contains("dark-theme");
  themeToggle.textContent = isDark ? "Светлая тема" : "Тёмная тема";
});

document.querySelector("#productsTableBody").addEventListener("click", (event) => {
  const row = event.target.closest("tr");
  if (!row) return;

  if (event.target.classList.contains("status-button")) {
    const isAvailable = event.target.textContent === "В наличии";
    event.target.textContent = isAvailable ? "Нет в наличии" : "В наличии";
    row.classList.toggle("inactive-row", isAvailable);
  } else {
    row.classList.toggle("selected-row");
  }
});

function validateForm() {
  const name = document.querySelector("#customerName").value.trim();
  const email = document.querySelector("#customerEmail").value.trim();
  const phone = document.querySelector("#customerPhone").value.trim();
  const delivery = document.querySelector("#delivery").value;
  const quantity = Number(document.querySelector("#quantity").value);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[+()\d\s-]{7,20}$/;

  if (name.length < 2) return "Введите имя (не менее двух символов).";
  if (!emailPattern.test(email)) return "Введите корректный адрес электронной почты.";
  if (!phonePattern.test(phone)) return "Проверьте формат номера телефона.";
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return "Количество изделий должно быть от 1 до 10.";
  if (!delivery) return "Выберите способ получения заказа.";
  if (!agreement.checked) return "Необходимо согласиться на обработку данных.";
  return "";
}

function updateSubmitState() {
  const fields = [...orderForm.querySelectorAll("input[required], select[required]")];
  const allFilled = fields.every((field) => {
    if (field.type === "checkbox") return field.checked;
    return field.value.trim() !== "";
  });
  submitButton.disabled = !allFilled;
}

orderForm.addEventListener("input", updateSubmitState);
orderForm.addEventListener("change", updateSubmitState);

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const error = validateForm();

  if (error) {
    formMessage.textContent = error;
    formMessage.className = "form-message error";
  } else {
    formMessage.textContent = "Заявка успешно заполнена! Это демонстрационная форма учебного проекта.";
    formMessage.className = "form-message success";
    orderForm.reset();
    updateSubmitState();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    searchInput.value = "";
    categoryFilter.value = "all";
    filterProducts();
  }
});

productGrid.addEventListener("mouseover", (event) => {
  const card = event.target.closest(".product-card");
  if (card) card.title = `${card.dataset.name} — ${formatPrice(Number(card.dataset.price))}`;
});

filterProducts();
updateCart();
updateSubmitState();
