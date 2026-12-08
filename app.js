// Корзина: ключ — id товара, значение — количество. Например { 1: 2, 4: 1 }
// Под этим именем корзина лежит в localStorage
const STORAGE_KEY = "polka-cart";
const cart = loadCart();

const catalogElement = document.getElementById("catalog");
const countElement = document.getElementById("cart-count");
const totalElement = document.getElementById("cart-total");
const cartListElement = document.getElementById("cart-list");
const cartEmptyElement = document.getElementById("cart-empty");
const catalogEmptyElement = document.getElementById("catalog-empty");
const searchElement = document.getElementById("search");
const categoryElement = document.getElementById("category");
const sortElement = document.getElementById("sort");

// Читает сохранённую корзину. Если данные испорчены, возвращает пустую
function loadCart() {
  const result = {};
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    // Берём только существующие товары с целым положительным количеством
    PRODUCTS.forEach((product) => {
      const quantity = saved[product.id];
      if (Number.isInteger(quantity) && quantity > 0) {
        result[product.id] = quantity;
      }
    });
  } catch (error) {
    console.warn("Не удалось прочитать корзину:", error);
  }
  return result;
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    // Например, браузер запретил хранение. Сайт при этом продолжает работать
    console.warn("Не удалось сохранить корзину:", error);
  }
}

// Превращает число 2490 в строку "2 490 ₽"
function formatPrice(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

// Создаёт HTML-элемент с классом и текстом
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

// Собирает карточку одного товара
function createCard(product) {
  const card = createElement("article", "card", "");
  const button = createElement("button", "", "В корзину");
  button.addEventListener("click", () => changeQuantity(product.id, 1));

  card.append(
    createElement("div", "card-image", product.image),
    createElement("div", "card-price", formatPrice(product.price)),
    createElement("div", "card-name", product.name),
    createElement("div", "card-category", product.category),
    button
  );
  return card;
}

// Заполняет список категорий из самих товаров, без повторов
function fillCategories() {
  const categories = new Set(PRODUCTS.map((product) => product.category));
  categories.forEach((category) => {
    categoryElement.append(new Option(category, category));
  });
}

// Возвращает товары с учётом поиска, категории и сортировки
function getVisibleProducts() {
  const query = searchElement.value.trim().toLowerCase();
  const category = categoryElement.value;

  const result = PRODUCTS.filter((product) =>
    product.name.toLowerCase().includes(query) &&
    (category === "" || product.category === category)
  );

  if (sortElement.value === "asc") result.sort((a, b) => a.price - b.price);
  if (sortElement.value === "desc") result.sort((a, b) => b.price - a.price);
  return result;
}

// Выводит подходящие товары на страницу
function renderCatalog() {
  const products = getVisibleProducts();
  catalogElement.innerHTML = "";
  products.forEach((product) => catalogElement.append(createCard(product)));
  catalogEmptyElement.hidden = products.length > 0;
}

// Создаёт кнопку с обработчиком нажатия
function createButton(text, className, onClick) {
  const button = createElement("button", className, text);
  button.addEventListener("click", onClick);
  return button;
}

// Собирает одну строку корзины
function createCartItem(product, quantity) {
  const item = createElement("li", "cart-item", "");
  const controls = createElement("div", "cart-controls", "");

  controls.append(
    createButton("−", "", () => changeQuantity(product.id, -1)),
    createElement("span", "", quantity),
    createButton("+", "", () => changeQuantity(product.id, 1)),
    createButton("Удалить", "remove", () => removeFromCart(product.id))
  );

  item.append(
    createElement("div", "", product.name),
    createElement("strong", "", formatPrice(product.price * quantity)),
    controls
  );
  return item;
}

// Перерисовывает корзину и счётчик в шапке
function renderCart() {
  let count = 0;
  let total = 0;
  cartListElement.innerHTML = "";

  PRODUCTS.forEach((product) => {
    const quantity = cart[product.id];
    if (!quantity) return;

    count += quantity;
    total += product.price * quantity;
    cartListElement.append(createCartItem(product, quantity));
  });

  countElement.textContent = count;
  totalElement.textContent = formatPrice(total);
  cartEmptyElement.hidden = count > 0;
}

// Меняет количество на +1 или -1. Если стало 0, убирает товар
function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

searchElement.addEventListener("input", renderCatalog);
categoryElement.addEventListener("change", renderCatalog);
sortElement.addEventListener("change", renderCatalog);

fillCategories();
renderCatalog();
renderCart();
