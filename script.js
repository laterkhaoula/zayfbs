/* ============================================================
   ZayFBS — script.js
   CRUD Produits + Sidebar Panier + Toasts + Commande
   ============================================================ */

/* ── STATE ─────────────────────────────────────────────────── */
let products = [
  { id: 1, name: "Huile File d'ait Zay",      desc: "huile premium olives vierge, adipiscing elit litore consectetur", price: 120, img: "zayt7.webp"  },
  { id: 2, name: "Cuve Doree",                desc: "huile premium olives vierge, adipiscing elit litore consectetur", price: 150, img: "zayt5.webp"  },
  { id: 3, name: "Recolte Oliviers",          desc: "huile premium olives vierge, adipiscing elit litore consectetur", price: 135, img: "zayt7.webp"  },
  { id: 4, name: "Recolte Oliviers Gold",     desc: "huile premium olives vierge, adipiscing elit litore consectetur", price: 160, img: "zayt10.webp" },
  { id: 5, name: "Recolte Oliviers Plus",     desc: "huile premium olives vierge, adipiscing elit litore consectetur", price: 145, img: "zayt11.webp" },
  { id: 6, name: "Recolte Oliviers Bio",      desc: "huile premium olives vierge, adipiscing elit litore consectetur", price: 175, img: "zayt12.jpg"  },
  { id: 7, name: "Recolte Oliviers Prestige", desc: "huile premium olives vierge, adipiscing elit litore consectetur", price: 200, img: "zayt5.webp"  },
];
let nextId = 8;
let cart   = [];

/* ── UTILS ────────────────────────────── */
function genId() { return nextId++; }

/* ── TOASTS ────────────────────────────── */
function showToast(message, type) {
  type = type || "success";
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const icons = { success: "V", error: "X", info: "i" };
  const toast = document.createElement("div");
  toast.className = "toast " + type;
  toast.innerHTML = '<span class="toast-icon">' + (icons[type] || "V") + '</span> ' + message;
  container.appendChild(toast);

  setTimeout(function () { toast.classList.add("toast-show"); }, 20);
  setTimeout(function () {
    toast.classList.remove("toast-show");
    setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 350);
  }, 3200);
}

/* ── CART SIDEBAR ─────────────────────────────────────────── */
function openCart() {
  document.getElementById("cartSidebar").classList.add("open");
  document.getElementById("cartOverlay").classList.add("active");
  renderCart();
}

function closeCart() {
  document.getElementById("cartSidebar").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("active");
}

function toggleCart() {
  const s = document.getElementById("cartSidebar");
  s.classList.contains("open") ? closeCart() : openCart();
}

function updateBadge() {
  const total = cart.reduce(function (s, i) { return s + i.qty; }, 0);
  const els = document.querySelectorAll(".badge, #cartCount");
  for (let i = 0; i < els.length; i++) { els[i].textContent = total; }
}

function renderCart() {
  const list    = document.getElementById("cartItemsList");
  const totalEl = document.getElementById("cartTotal");
  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML = '<div class="cart-empty"><span>🛒</span><p>Votre panier est vide</p></div>';
    if (totalEl) totalEl.textContent = "0 MAD";
    return;
  }

  let html = "";
  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    html +=
      '<div class="cart-item">' +
        '<img src="' + item.img + '" alt="' + item.name + '" class="cart-item-img" onerror="this.src=\'https://via.placeholder.com/58x58/5b6d41/fff?text=ZAY\'">' +
        '<div class="cart-item-info">' +
          '<p class="cart-item-name">' + item.name + '</p>' +
          '<p class="cart-item-price">' + item.price + ' MAD</p>' +
          '<div class="cart-qty-controls">' +
            '<button class="qty-btn" onclick="changeQty(' + item.id + ',-1)">&#8722;</button>' +
            '<span class="qty-val">' + item.qty + '</span>' +
            '<button class="qty-btn" onclick="changeQty(' + item.id + ',1)">&#43;</button>' +
          '</div>' +
        '</div>' +
        '<button class="cart-remove-btn" onclick="removeFromCart(' + item.id + ')">&#10005;</button>' +
      '</div>';
  }
  list.innerHTML = html;

  const total = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  if (totalEl) totalEl.textContent = total + " MAD";
}

function addToCart(id) {
  let product = null;
  for (let i = 0; i < products.length; i++) { if (products[i].id === id) { product = products[i]; break; } }
  if (!product) return;

  let existing = null;
  for (let j = 0; j < cart.length; j++) { if (cart[j].id === id) { existing = cart[j]; break; } }

  if (existing) {
    existing.qty++;
    showToast("Quantite mise a jour : " + product.name, "info");
  } else {
    cart.push({ id: product.id, name: product.name, img: product.img, price: product.price, qty: 1 });
    showToast(product.name + " ajoute au panier", "success");
  }
  updateBadge();
  renderCart();
}

function removeFromCart(id) {
  let item = null;
  for (let i = 0; i < cart.length; i++) { if (cart[i].id === id) { item = cart[i]; break; } }
  if (!item) return;
  const newCart = [];
  for (let j = 0; j < cart.length; j++) { if (cart[j].id !== id) newCart.push(cart[j]); }
  cart = newCart;
  showToast(item.name + " retire du panier", "error");
  updateBadge();
  renderCart();
}

function changeQty(id, delta) {
  let item = null;
  for (let i = 0; i < cart.length; i++) { if (cart[i].id === id) { item = cart[i]; break; } }
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { removeFromCart(id); return; }
  updateBadge();
  renderCart();
}

function clearCart() {
  cart = [];
  updateBadge();
  renderCart();
}

/* ── COMMANDE ────────────────────────────────────────────── */
function confirmOrder() {
  if (cart.length === 0) { showToast("Votre panier est vide !", "error"); return; }
  const total = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  showToast("Commande confirmee ! Total : " + total + " MAD", "success");
  clearCart();
  closeCart();
}

function cancelOrder() {
  if (cart.length === 0) { showToast("Aucune commande a annuler.", "info"); return; }
  showToast("Commande annulee.", "error");
  clearCart();
  closeCart();
}

/* ── CRUD PRODUITS ───────────────────────────────────────── */
function renderProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = '<p style="color:#555;text-align:center;grid-column:1/-1;padding:40px 0;">Aucun produit disponible.</p>';
    return;
  }

  let html = "";
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    html +=
      '<div class="prod-card" id="prod-' + p.id + '">' +
        '<img src="' + p.img + '" alt="' + p.name + '" onerror="this.src=\'https://via.placeholder.com/250x220/5b6d41/fff?text=ZAY\'">' +
        '<h3>' + p.name + '</h3>' +
        '<p>' + p.desc + '</p>' +
        '<p class="prod-price">' + p.price + ' MAD</p>' +
        '<div class="prod-btns">' +
          '<button class="btn-cart"    onclick="addToCart('    + p.id + ')">&#128722; Ajouter</button>' +
          '<button class="btn-edit"    onclick="openEditModal(' + p.id + ')">&#9998; Modifier</button>' +
          '<button class="btn-supprim" onclick="deleteProduct(' + p.id + ')">&#128465; Supprimer</button>' +
        '</div>' +
      '</div>';
  }
  grid.innerHTML = html;
}

function deleteProduct(id) {
  let product = null;
  for (let i = 0; i < products.length; i++) { if (products[i].id === id) { product = products[i]; break; } }
  if (!product) return;
  if (!confirm('Supprimer "' + product.name + '" ?')) return;

  const newP = [], newC = [];
  for (let j = 0; j < products.length; j++) { if (products[j].id !== id) newP.push(products[j]); }
  for (let k = 0; k < cart.length;     k++) { if (cart[k].id     !== id) newC.push(cart[k]);     }
  products = newP;
  cart     = newC;

  updateBadge();
  renderProducts();
  showToast(product.name + " supprime", "error");
}

/* ── PRODUCT MODAL ───────────────────────────────────────── */
function showAddProductForm() {
  const modal = document.getElementById("productModal");
  if (!modal) return;
  document.getElementById("modalTitle").textContent = "Ajouter un Produit";
  document.getElementById("formProductId").value    = "";
  document.getElementById("formName").value         = "";
  document.getElementById("formDesc").value         = "";
  document.getElementById("formPrice").value        = "";
  document.getElementById("formImg").value          = "";
  modal.style.display = "flex";
}

function openEditModal(id) {
  let product = null;
  for (let i = 0; i < products.length; i++) { if (products[i].id === id) { product = products[i]; break; } }
  if (!product) return;
  const modal = document.getElementById("productModal");
  if (!modal) return;
  document.getElementById("modalTitle").textContent = "Modifier le Produit";
  document.getElementById("formProductId").value    = product.id;
  document.getElementById("formName").value         = product.name;
  document.getElementById("formDesc").value         = product.desc;
  document.getElementById("formPrice").value        = product.price;
  document.getElementById("formImg").value          = product.img;
  modal.style.display = "flex";
}

function closeProductModal() {
  const modal = document.getElementById("productModal");
  if (modal) modal.style.display = "none";
}

function saveProduct() {
  const id    = document.getElementById("formProductId").value;
  const name  = document.getElementById("formName").value.trim();
  const desc  = document.getElementById("formDesc").value.trim();
  const price = parseFloat(document.getElementById("formPrice").value);
  const img   = document.getElementById("formImg").value.trim() || "zayt7.webp";

  if (!name || !desc || isNaN(price) || price <= 0) {
    showToast("Veuillez remplir tous les champs correctement.", "error");
    return;
  }

  if (id) {
    for (let i = 0; i < products.length; i++) {
      if (products[i].id === parseInt(id)) {
        products[i].name  = name;
        products[i].desc  = desc;
        products[i].price = price;
        products[i].img   = img;
        break;
      }
    }
    for (let j = 0; j < cart.length; j++) {
      if (cart[j].id === parseInt(id)) {
        cart[j].name  = name;
        cart[j].price = price;
        cart[j].img   = img;
        break;
      }
    }
    showToast(name + " mis a jour", "info");
  } else {
    products.push({ id: genId(), name: name, desc: desc, price: price, img: img });
    showToast(name + " ajoute avec succes", "success");
  }

  closeProductModal();
  renderProducts();
  updateBadge();
}

/* close modal when clicking outside */
window.addEventListener("click", function (e) {
  const modal = document.getElementById("productModal");
  if (modal && e.target === modal) closeProductModal();
});

/* ── INIT ────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", function () {
  renderProducts();
  updateBadge();
});