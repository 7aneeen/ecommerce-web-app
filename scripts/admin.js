function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

function ensureAdminAccess() {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    window.location.replace("./index.html");
    return null;
  }
  return currentUser;
}

function renderAdminNavbar(currentUser) {
  const navActions = document.querySelector("#adminNavActions");
  if (!navActions) return;

  const existingBox = document.querySelector("#adminUserBox");
  if (existingBox) {
    existingBox.remove();
  }

  const box = document.createElement("div");
  box.id = "adminUserBox";
  box.className = "flex items-center gap-2";

  const chip = createUserAccountChip(currentUser);

  const logoutBtn = document.createElement("button");
  logoutBtn.type = "button";
  logoutBtn.className =
    "px-3.5 py-1.5 rounded-full border border-stone-200 text-stone-700 text-xs sm:text-sm font-medium hover:bg-stone-100 transition cursor-pointer";
  logoutBtn.textContent = "Logout";
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.replace("./index.html");
  });

  box.append(chip, logoutBtn);
  navActions.append(box);
}

async function toggleUserBan(user) {
  const nextActiveState = user.isActive === false ? true : false;
  try {
    const res = await fetch(`${API_URL}/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: nextActiveState }),
    });
    if (!res.ok) throw new Error("Failed to update user status");
    await loadAdminDashboardData();
  } catch (err) {
    console.error("Ban/Unban error:", err);
    alert("Could not update user status right now.");
  }
}

async function deleteUser(user) {
  if (!confirm(`Delete ${user.name}? This also removes their orders.`)) return;

  try {
    const res = await fetch(`${API_URL}/users/${user.id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete user");
    await loadAdminDashboardData();
  } catch (err) {
    console.error("Delete user error:", err);
    alert("Could not delete user right now.");
  }
}

async function setProductApproval(productId, isApproved, isRejected = false) {
  try {
    const res = await fetch(`${API_URL}/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved, isRejected }),
    });
    if (!res.ok) throw new Error("Failed to update product approval");
    await loadAdminDashboardData();
  } catch (err) {
    console.error("Approval error:", err);
    alert("Could not update product status right now.");
  }
}

async function deleteProductById(productId) {
  try {
    const res = await fetch(`${API_URL}/products/${productId}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete product");
    await loadAdminDashboardData();
  } catch (err) {
    console.error("Delete error:", err);
    alert("Could not delete product right now.");
  }
}

function renderAdminUsers(users) {
  const container = document.querySelector("#adminUsersList");
  const statEl = document.querySelector("#statUsersCount");
  if (!container) return;

  if (statEl) statEl.textContent = String(users.length);
  container.textContent = "";

  if (!users.length) {
    container.textContent = "No users found.";
    return;
  }

  for (const user of users) {
    const isActive = user.isActive !== false;
    const row = document.createElement("div");
    row.className = "p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3";

    const info = document.createElement("div");
    const name = document.createElement("p");
    name.className = "text-sm font-semibold text-stone-900";
    name.textContent = `${user.name || "User"} (${user.role || "user"})`;

    const sub = document.createElement("p");
    sub.className = "text-xs text-stone-500 mt-0.5";
    sub.textContent = `${user.email || ""} • Status: ${isActive ? "Active" : "Banned"}`;

    info.append(name, sub);

    const banBtn = document.createElement("button");
    banBtn.type = "button";
    banBtn.className = isActive
      ? "px-3.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium hover:bg-rose-100 transition cursor-pointer"
      : "px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 transition cursor-pointer";
    banBtn.textContent = isActive ? "Ban User" : "Unban User";
    banBtn.addEventListener("click", () => toggleUserBan(user));

    const actions = document.createElement("div");

    actions.className = "flex items-center gap-2";
    actions.append(banBtn);

    if (!isActive) {
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "px-3.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium hover:bg-rose-100 transition cursor-pointer";
      deleteBtn.textContent = "Delete";
      deleteBtn.type = "button";
      deleteBtn.addEventListener("click", () => deleteUser(user));
      actions.append(deleteBtn);
    }

    row.append(info, actions);
    container.append(row);
  }
}

function createAdminProductCard(product, isPendingSection) {
  const row = document.createElement("div");
  row.className = "p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex flex-wrap items-center justify-between gap-3";

  const info = document.createElement("div");
  const title = document.createElement("p");
  title.className = "text-sm font-semibold text-stone-900";
  title.textContent = product.title || "Untitled Product";

  const meta = document.createElement("p");
  meta.className = "text-xs text-stone-500 mt-0.5";
  meta.textContent = `$${product.price ?? 0} • Stock: ${product.stock ?? 0} • Category: ${product.category || "-"}${product.isRejected ? " • Rejected" : ""}`;

  info.append(title, meta);

  const actions = document.createElement("div");
  actions.className = "flex flex-wrap items-center gap-2";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className =
    "px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 text-xs font-medium hover:bg-stone-100 transition cursor-pointer";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => openAdminEditProductModal(product));
  actions.append(editBtn);

  const ordersBtn = document.createElement("button");
  ordersBtn.type = "button";
  ordersBtn.className =
    "px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-medium hover:bg-emerald-100 transition cursor-pointer";
  ordersBtn.textContent = "Orders";
  ordersBtn.addEventListener("click", () => openProductInsightsModal(product));
  actions.append(ordersBtn);

  if (isPendingSection) {
    const approveBtn = document.createElement("button");
    approveBtn.type = "button";
    approveBtn.className =
      "px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 transition cursor-pointer";
    approveBtn.textContent = "Approve";
    approveBtn.addEventListener("click", () => setProductApproval(product.id, true));
    actions.append(approveBtn);

    if (!product.isRejected) {
      const rejectBtn = document.createElement("button");
      rejectBtn.type = "button";
      rejectBtn.className =
        "px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100 transition cursor-pointer";
      rejectBtn.textContent = "Reject";
      rejectBtn.addEventListener("click", () => setProductApproval(product.id, false, true));
      actions.append(rejectBtn);
    }
  } else {
    const unapproveBtn = document.createElement("button");
    unapproveBtn.type = "button";
    unapproveBtn.className =
      "px-3 py-1.5 rounded-lg border border-stone-200 text-stone-700 text-xs font-medium hover:bg-stone-100 transition cursor-pointer";
    unapproveBtn.textContent = "Unapprove";
    unapproveBtn.addEventListener("click", () => setProductApproval(product.id, false));
    actions.append(unapproveBtn);
  }

  if (!isPendingSection || product.isRejected) {
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className =
      "px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium hover:bg-rose-100 transition cursor-pointer";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteProductById(product.id));
    actions.append(deleteBtn);
  }

  row.append(info, actions);
  return row;
}

function renderAdminProducts(products) {
  const pendingEl = document.querySelector("#adminPendingProducts");
  const approvedEl = document.querySelector("#adminApprovedProducts");
  const statPending = document.querySelector("#statPendingCount");

  if (!pendingEl || !approvedEl) return;

  const pendingProducts = products.filter((p) => p.isApproved !== true);
  const approvedProducts = products.filter((p) => p.isApproved === true);

  if (statPending) statPending.textContent = String(pendingProducts.length);

  pendingEl.textContent = "";
  approvedEl.textContent = "";

  if (!pendingProducts.length) {
    const empty = document.createElement("p");
    empty.className = "text-xs text-stone-500 py-2";
    empty.textContent = "No pending or rejected products.";
    pendingEl.append(empty);
  } else {
    for (const p of pendingProducts) {
      pendingEl.append(createAdminProductCard(p, true));
    }
  }

  if (!approvedProducts.length) {
    const empty = document.createElement("p");
    empty.className = "text-xs text-stone-500 py-2";
    empty.textContent = "No approved products yet.";
    approvedEl.append(empty);
  } else {
    for (const p of approvedProducts) {
      approvedEl.append(createAdminProductCard(p, false));
    }
  }
}

function renderAdminOrders(orders) {
  const container = document.querySelector("#adminOrdersList");
  const statOrders = document.querySelector("#statOrdersCount");
  if (!container) return;

  if (statOrders) statOrders.textContent = String(orders.length);
  container.textContent = "";

  if (!orders.length) {
    const empty = document.createElement("p");
    empty.className = "text-xs text-stone-500 py-2";
    empty.textContent = "No orders placed yet.";
    container.append(empty);
    return;
  }

  for (const order of orders) {
    const row = document.createElement("div");
    row.className = "p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3";

    const info = document.createElement("div");
    const title = document.createElement("p");
    title.className = "text-sm font-semibold text-stone-900";
    title.textContent = `${order.productTitle || `Product #${order.productId}`} (x${order.quantity ?? 1})`;

    const sub = document.createElement("p");
    sub.className = "text-xs text-stone-500 mt-0.5";
    sub.textContent = `Buyer: ${order.userName || `User #${order.userId}`}`;

    info.append(title, sub);

    const amount = document.createElement("p");
    amount.className = "text-sm font-bold text-emerald-700";
    const total =
      order.totalAmount;
    amount.textContent = `$${total}`;

    row.append(info, amount);
    container.append(row);
  }
}

async function loadAdminDashboardData() {
  try {
    const [usersRes, productsRes, ordersRes] = await Promise.all([
      fetch(`${API_URL}/users`),
      fetch(`${API_URL}/products`),
      fetch(`${API_URL}/orders`),
    ]);

    const [users, products, orders] = await Promise.all([
      usersRes.ok ? usersRes.json() : [],
      productsRes.ok ? productsRes.json() : [],
      ordersRes.ok ? ordersRes.json() : [],
    ]);

    renderAdminUsers(users);
    renderAdminProducts(products);
    renderAdminOrders(orders);
  } catch (err) {
    console.error("Admin dashboard load error:", err);
  }
}

function openAdminAddProductModal() {
  const modal = document.querySelector("#adminAddProductModal");
  const msg = document.querySelector("#adminAddProdMsg");
  msg.classList.add("hidden");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeAdminAddProductModal() {
  const modal = document.querySelector("#adminAddProductModal");
  const form = document.querySelector("#adminAddProductForm");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  form.reset();
}

async function handleAdminAddProductSubmit(event) {
  event.preventDefault();
  const adminUser = getCurrentUser();
  if (!adminUser || adminUser.role !== "admin") return;

  const title = document.querySelector("#adminProdTitle").value.trim();
  const price = Number(document.querySelector("#adminProdPrice").value) || 0;
  const stock = Number(document.querySelector("#adminProdStock").value) || 0;
  const category = document.querySelector("#adminProdCategory").value;
  const fileInput = document.querySelector("#adminProdImageFile");
  const urlInput = document.querySelector("#adminProdImageUrl").value.trim();
  const description = document.querySelector("#adminProdDesc").value.trim();
  const msgEl = document.querySelector("#adminAddProdMsg");

  let image = urlInput;
  const file = fileInput.files[0];
  if (file) {
    image = await fileToBase64(file);
  }

  const newProduct = {
    title,
    price,
    stock,
    category,
    image,
    description,
    sellerId: adminUser.id,
    sellerName: adminUser.name || "Admin",
    isApproved: true,
    createdAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProduct),
    });
    if (!res.ok) throw new Error("Failed to create product");

    await loadAdminDashboardData();
    closeAdminAddProductModal();
  } catch (err) {
    console.error("Admin add product error:", err);
    msgEl.textContent = "Could not add product right now.";
    msgEl.className = "text-xs text-red-600";
  }
}

function openAdminEditProductModal(product) {
  const modal = document.querySelector("#adminEditProductModal");
  const msgEl = document.querySelector("#adminEditProdMsg");

  document.querySelector("#editProdId").value = product.id;
  document.querySelector("#editProdTitle").value = product.title || "";
  document.querySelector("#editProdPrice").value = product.price ?? 0;
  document.querySelector("#editProdStock").value = product.stock ?? 0;
  document.querySelector("#editProdCategory").value = product.category || "electronics";
  document.querySelector("#editProdImageFile").value = "";
  document.querySelector("#editProdImageUrl").value =
    product.image && !product.image.startsWith("data:") ? product.image : "";
  document.querySelector("#editProdDesc").value = product.description || "";

  msgEl.classList.add("hidden");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeAdminEditProductModal() {
  const modal = document.querySelector("#adminEditProductModal");
  const form = document.querySelector("#adminEditProductForm");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  form.reset();
}

async function handleAdminEditProductSubmit(event) {
  event.preventDefault();
  const productId = document.querySelector("#editProdId").value;
  const title = document.querySelector("#editProdTitle").value.trim();
  const price = Number(document.querySelector("#editProdPrice").value) || 0;
  const stock = Number(document.querySelector("#editProdStock").value) || 0;
  const category = document.querySelector("#editProdCategory").value;
  const fileInput = document.querySelector("#editProdImageFile");
  const urlInput = document.querySelector("#editProdImageUrl").value.trim();
  const description = document.querySelector("#editProdDesc").value.trim();
  const msgEl = document.querySelector("#adminEditProdMsg");

  const payload = { title, price, stock, category, description };

  const selectedFile = fileInput.files[0];
  if (selectedFile) {
    payload.image = await fileToBase64(selectedFile);
  } else if (urlInput) {
    payload.image = urlInput;
  }

  try {
    const res = await fetch(`${API_URL}/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to update product");

    await loadAdminDashboardData();
    closeAdminEditProductModal();
  } catch (err) {
    console.error("Admin edit product error:", err);
    msgEl.textContent = "Could not update product right now.";
    msgEl.className = "text-xs text-red-600";
  }
}

function closeProductInsightsModal() {
  const modal = document.querySelector("#productInsightsModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

async function openProductInsightsModal(product) {
  const modal = document.querySelector("#productInsightsModal");
  const titleEl = document.querySelector("#productInsightsTitle");
  const listEl = document.querySelector("#productInsightsList");

  titleEl.textContent = product.title || `Product #${product.id}`;
  listEl.textContent = "Loading orders...";

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  try {
    const res = await fetch(
      `${API_URL}/orders?productId=${encodeURIComponent(product.id)}`
    );
    if (!res.ok) throw new Error("Failed to fetch product orders");

    const orders = await res.json();
    listEl.textContent = "";

    if (!orders.length) {
      const empty = document.createElement("p");
      empty.className = "text-xs text-stone-500 py-4 text-center";
      empty.textContent = "No orders placed for this product yet.";
      listEl.append(empty);
      return;
    }

    for (const order of orders) {
      const row = document.createElement("div");
      row.className =
        "p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3";

      const info = document.createElement("div");
      const buyer = document.createElement("p");
      buyer.className = "text-sm font-semibold text-stone-900";
      buyer.textContent = `Buyer: ${order.userName || `User #${order.userId}`}`;

      const meta = document.createElement("p");
      meta.className = "text-xs text-stone-500 mt-0.5";
      meta.textContent = `Qty: ${order.quantity ?? 1}`;

      info.append(buyer, meta);

      const amount = document.createElement("p");
      amount.className = "text-sm font-bold text-emerald-700";
      const total =
        order.totalAmount;
      amount.textContent = `$${total}`;

      row.append(info, amount);
      listEl.append(row);
    }
  } catch (err) {
    console.error("Product insights error:", err);
    listEl.textContent = "Could not load orders for this product.";
  }
}

function bindAdminEvents() {
  const openBtn = document.querySelector("#openAdminAddProductBtn");
  const closeBtn = document.querySelector("#closeAdminAddProductBtn");
  const modal = document.querySelector("#adminAddProductModal");
  const form = document.querySelector("#adminAddProductForm");

  openBtn.addEventListener("click", openAdminAddProductModal);
  closeBtn.addEventListener("click", closeAdminAddProductModal);
  form.addEventListener("submit", handleAdminAddProductSubmit);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeAdminAddProductModal();
    }
  });

  const closeEditBtn = document.querySelector("#closeAdminEditProductBtn");
  const editModal = document.querySelector("#adminEditProductModal");
  const editForm = document.querySelector("#adminEditProductForm");

  closeEditBtn.addEventListener("click", closeAdminEditProductModal);
  editForm.addEventListener("submit", handleAdminEditProductSubmit);

  editModal.addEventListener("click", (event) => {
    if (event.target === editModal) {
      closeAdminEditProductModal();
    }
  });

  const closeInsightsBtn = document.querySelector("#closeProductInsightsBtn");
  const insightsModal = document.querySelector("#productInsightsModal");

  closeInsightsBtn.addEventListener("click", closeProductInsightsModal);
  insightsModal.addEventListener("click", (event) => {
    if (event.target === insightsModal) {
      closeProductInsightsModal();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const adminUser = ensureAdminAccess();
  if (!adminUser) return;
  renderAdminNavbar(adminUser);
  bindAdminEvents();
  loadAdminDashboardData();
});
