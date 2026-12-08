// Корзина: массив добавленных товаров
const cart = [];

const catalogElement = document.getElementById("catalog");
const countElement = document.getElementById("cart-count");
const totalElement = document.getElementById("cart-total");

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
  button.addEventListener("click", () => addToCart(product));

  card.append(
    createElement("div", "card-image", product.image),
    createElement("div", "card-price", formatPrice(product.price)),
    createElement("div", "card-name", product.name),
    createElement("div", "card-category", product.category),
    button
  );
  return card;
}

// Выводит все товары на страницу
function renderCatalog() {
  PRODUCTS.forEach((product) => catalogElement.append(createCard(product)));
}

// Обновляет счётчик и сумму в шапке
function renderCartInfo() {
  const total = cart.reduce((sum, product) => sum + product.price, 0);
  countElement.textContent = cart.length;
  totalElement.textContent = formatPrice(total);
}

function addToCart(product) {
  cart.push(product);
  renderCartInfo();
}

renderCatalog();
renderCartInfo();
