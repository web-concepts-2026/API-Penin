const LIMIT = 10;

const productListEl = document.getElementById('products');
const statusEl = document.getElementById('status');
const pageInfoEl = document.querySelector('.page-info');
const [prevBtn, nextBtn] = document.querySelectorAll('.pagination .btn');

const loginSection = document.getElementById('login-section');
const appSection = document.getElementById('app-section');
const loginForm = document.getElementById('login-form');
const loginInput = document.getElementById('login-input');
const passwordInput = document.getElementById('password-input');
const loginErrorEl = document.getElementById('login-error');
const userNameEl = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');

let currentPage = 1;

function showLoginForm() {
  loginSection.hidden = false;
  appSection.hidden = true;
}

function showCatalog() {
  loginSection.hidden = true;
  appSection.hidden = false;
  showPage(1);

  const token = localStorage.getItem('token');
  const payload = JSON.parse(atob(token.split('.')[1]));
  userNameEl.innerText = payload.login;
}

async function login(event) {
  event.preventDefault();

  const response = await fetch('/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: loginInput.value, password: passwordInput.value }),
  });

  if (!response.ok) {
    loginErrorEl.innerText = 'Wrong login or password';
    return;
  }

  const result = await response.json();
  localStorage.setItem('token', result.token);
  loginErrorEl.innerText = '';
  passwordInput.value = '';
  showCatalog();
}

function logout() {
  localStorage.removeItem('token');
  showLoginForm();
}

async function getProducts(pageNumber = 1, pageLimit = LIMIT){
  const url =`/api/products?page=${pageNumber}&limit=${pageLimit}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  });

  if (response.status === 401) {
    logout();
  }

  if (!response.ok) {
    statusEl.innerText = 'Failed to load products';
    throw new Error('Failed to fetch');
  }

  const result = await response.json();

  return result;
}

function createProductElement(product){
  const productEl = document.createElement('li');
  productEl.className = 'product';


  if (product.is_featured === 1) {
    productEl.classList.add('featured');
  }


  const isLowStock = product.stock_quantity <= product.min_stock_level;


  if (isLowStock) {
    productEl.classList.add('low-stock');
  }


  let labelHTML = '';


  if (product.is_featured === 1) {
    labelHTML = `<span class="label label-featured">Featured</span>`;
  } else if (product.sale_price) {
    const discount = Math.round((1 - product.sale_price / product.price) * 100 );
    labelHTML = `<span class="label label-sale"> - ${discount}%</span>`;
  }


  let priceHTML = `$${product.price}`;


  if (product.sale_price) {
    priceHTML = `
    <span class="sale">$${product.sale_price}</span>
    <span class="old-price">$${product.price}</span>
    `;
  }


  let stockHTML = `<p class="stock in-stock">In stock = ${product.stock_quantity} pcs</p>`;


  if (isLowStock) {
    stockHTML = `<p class="stock low"> Low stock = ${product.stock_quantity} pcs</p>`;
  }


  productEl.innerHTML = `
  <div class="product-thumb"></div>
  <div class="product-info">
    <div class="product-top">
    <h2 class="product-title">${product.name}</h2>${labelHTML}
  </div>
  <p class="product-desc">${product.description}</p>
  <dl class="product-specs">
    <div><dt>SKU</dt><dd>${product.sku}</dd></div>
    <div><dt>Rating</dt><dd>${product.rating_average} / 5 (${product.rating_count})</dd></div>
    <div><dt>Weight</dt><dd>${product.weight} kg</dd></div>
    </dl>
  </div>
  <div class="product-side">
  <p class="price">${priceHTML}</p>
  ${stockHTML}
  <button type="button" class="btn btn-primary">Add to wish list</button>
  </div>
  `;
  return productEl;
}

async function showPage(pageNumber){
  const result = await getProducts(pageNumber);
  const products = result.data;
  const pagination = result.pagination;
  currentPage = pagination.page;

  productListEl.innerHTML = '';


  for (const product of products) {
    const productEl = createProductElement(product);
    productListEl.appendChild(productEl);
  }


  statusEl.innerText = `Showing  ${products.length} of ${pagination.total} products`;

  pageInfoEl.innerText = `${pagination.page} / ${pagination.totalPages}`;


  prevBtn.disabled = !pagination.hasPrev;
  nextBtn.disabled = !pagination.hasNext;


}
function init(){
  prevBtn.addEventListener('click', () => {showPage(currentPage-1)});

  nextBtn.addEventListener('click', () => {showPage(currentPage+1)});

  loginForm.addEventListener('submit', login);
  logoutBtn.addEventListener('click', logout);

}

async function main(){
  init();

  if (localStorage.getItem('token')) {
    showCatalog();
  } else {
    showLoginForm();
  }
}
main();


