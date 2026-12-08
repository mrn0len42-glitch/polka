// «Собрать набор на сумму»: подбирает разные товары, которые помещаются в бюджет

const ATTEMPTS = 30; // сколько случайных наборов сравниваем

const setForm = document.getElementById("set-form");
const budgetElement = document.getElementById("budget");
const setMessageElement = document.getElementById("set-message");
const setListElement = document.getElementById("set-list");
const setAddButton = document.getElementById("set-add");

// Набор, который сейчас показан на экране
let currentSet = [];

// Перемешивает копию массива (алгоритм Фишера — Йетса)
function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getSum(products) {
  return products.reduce((sum, product) => sum + product.price, 0);
}

// Несколько раз набирает товары в случайном порядке
// и оставляет набор, который тратит больше всего из бюджета
function buildSet(budget) {
  let best = [];
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const set = [];
    let left = budget;
    shuffle(PRODUCTS).forEach((product) => {
      if (product.price <= left) {
        set.push(product);
        left -= product.price;
      }
    });
    if (getSum(set) > getSum(best)) best = set;
  }
  return best;
}

// Показывает набор (или сообщение об ошибке, если набор пустой)
function showSet(products, message) {
  currentSet = products;
  setMessageElement.textContent = message;
  setListElement.innerHTML = "";
  products.forEach((product) => {
    const text = `${product.image} ${product.name} — ${formatPrice(product.price)}`;
    setListElement.append(createElement("li", "", text));
  });
  setAddButton.hidden = products.length === 0;
}

setForm.addEventListener("submit", (event) => {
  event.preventDefault(); // чтобы форма не перезагружала страницу

  const input = budgetElement.value.replace(/\s/g, "");
  if (!/^\d+$/.test(input)) {
    showSet([], "Введите сумму цифрами, например 3000.");
    return;
  }

  const budget = Number(input);
  const cheapest = Math.min(...PRODUCTS.map((product) => product.price));
  if (budget < cheapest) {
    showSet([], `Маловато: самый дешёвый товар стоит ${formatPrice(cheapest)}.`);
    return;
  }

  const products = buildSet(budget);
  const sum = getSum(products);
  showSet(products, `Набор на ${formatPrice(sum)}, остаётся ${formatPrice(budget - sum)}.`);
});

setAddButton.addEventListener("click", () => {
  currentSet.forEach((product) => changeQuantity(product.id, 1));
  showSet([], "Набор добавлен в корзину.");
});
