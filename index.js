// Replace YOUR_API_KEY with your own key from https://crudcrud.com
const API_URL = "https://crudcrud.com/api/YOUR_API_KEY/products";

const form = document.getElementById("product-form");
const priceInput = document.getElementById("price");
const nameInput = document.getElementById("name");
const categoryInput = document.getElementById("category");
const submitBtn = document.getElementById("submit-btn");
const formTitle = document.getElementById("form-title");
const statusEl = document.getElementById("status");

let editingId = null; // _id of the product being edited
let products = [];

// READ: load all products when the page loads
window.addEventListener("DOMContentLoaded", () => {
  axios
    .get(API_URL)
    .then((res) => {
      products = res.data;
      renderAll();
    })
    .catch((err) => showStatus("Could not load products: " + err.message, true));
});

// CREATE / UPDATE
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const product = {
    price: Number(priceInput.value),
    name: nameInput.value.trim(),
    category: categoryInput.value,
  };

  if (editingId) {
    // crudcrud PUT: body must not contain _id
    axios
      .put(`${API_URL}/${editingId}`, product)
      .then(() => {
        products = products.map((p) => (p._id === editingId ? { ...product, _id: editingId } : p));
        resetForm();
        renderAll();
        showStatus("Product updated ✔");
      })
      .catch((err) => showStatus("Update failed: " + err.message, true));
  } else {
    axios
      .post(API_URL, product)
      .then((res) => {
        products.push(res.data);
        resetForm();
        renderAll();
        showStatus("Product added ✔");
      })
      .catch((err) => showStatus("Add failed: " + err.message, true));
  }
});

// DELETE
function deleteProduct(id) {
  axios
    .delete(`${API_URL}/${id}`)
    .then(() => {
      products = products.filter((p) => p._id !== id);
      if (editingId === id) resetForm();
      renderAll();
      showStatus("Product deleted ✔");
    })
    .catch((err) => showStatus("Delete failed: " + err.message, true));
}

// Fill the form for editing
function editProduct(product) {
  priceInput.value = product.price;
  nameInput.value = product.name;
  categoryInput.value = product.category;
  editingId = product._id;
  formTitle.textContent = "Edit Product";
  submitBtn.textContent = "Update Product";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  form.reset();
  editingId = null;
  formTitle.textContent = "Add Product";
  submitBtn.textContent = "Add Product";
}

// Render the 3 category sections
function renderAll() {
  ["Electronics", "Food", "Skincare"].forEach((category) => {
    const list = document.getElementById(category);
    list.innerHTML = "";
    const items = products.filter((p) => p.category === category);
    if (items.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No products yet";
      list.appendChild(empty);
      return;
    }
    items.forEach((p) => list.appendChild(createItem(p)));
  });

  const total = products.reduce((sum, p) => sum + Number(p.price || 0), 0);
  document.getElementById("total").textContent = total;
}

function createItem(product) {
  const li = document.createElement("li");

  const info = document.createElement("div");
  info.className = "info";
  const name = document.createElement("strong");
  name.textContent = product.name;
  const price = document.createElement("span");
  price.textContent = `₹${product.price}`;
  info.append(name, price);

  const actions = document.createElement("div");
  actions.className = "actions";
  const editBtn = document.createElement("button");
  editBtn.className = "edit-btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => editProduct(product));
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => deleteProduct(product._id));
  actions.append(editBtn, deleteBtn);

  li.append(info, actions);
  return li;
}

function showStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.className = "status " + (isError ? "error" : "ok");
  setTimeout(() => (statusEl.textContent = ""), 3000);
}
