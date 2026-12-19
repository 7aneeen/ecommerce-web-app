function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col";

  const imgContainer = document.createElement("div");
  imgContainer.className = "relative h-52 bg-stone-100";

  const img = document.createElement("img");
  img.className = "w-full h-full object-cover";
  img.alt = product.title || "Product image";
  img.src =
    product.image ||
    `https://placehold.co/600x400/e7e5e4/44403c?text=${encodeURIComponent(product.title || "Product")}`;

  img.addEventListener(
    "error",
    () => {
      img.src = `https://placehold.co/600x400/e7e5e4/44403c?text=${encodeURIComponent(product.title || "Product")}`;
    },
    { once: true }
  );

  const categoryBadge = document.createElement("span");
  categoryBadge.className = "absolute top-3 left-3 bg-white/90 text-stone-700 text-xs font-medium px-2.5 py-1 rounded-full border border-stone-200";
  categoryBadge.textContent = product.category || "general";
  imgContainer.append(img, categoryBadge);

  const cardContent = document.createElement("div");
  cardContent.className = "p-4 flex-1 flex flex-col justify-between";

  const topInfo = document.createElement("div");
  const titleRow = document.createElement("div");
  titleRow.className = "flex items-start justify-between gap-2";

  const title = document.createElement("h2");
  title.className = "font-semibold text-stone-900 text-lg";
  title.textContent = product.title || "Untitled Product";

  const price = document.createElement("span");
  price.className = "font-bold text-emerald-700 text-lg shrink-0";
  price.textContent = `$${product.price ?? 0}`;
  titleRow.append(title, price);

  const description = document.createElement("p");
  description.className = "text-stone-500 text-sm mt-1 line-clamp-2";
  description.textContent = product.description || "";
  topInfo.append(titleRow, description);

  const footerRow = document.createElement("div");
  footerRow.className = "mt-4 pt-3 border-t border-stone-100 flex items-center justify-between";

  const stock = document.createElement("span");
  stock.className = "text-xs text-stone-500";
  stock.textContent = `In stock: ${product.stock ?? 0}`;

  footerRow.append(stock);

  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    const buyBtn = document.createElement("button");
    buyBtn.type = "button";
    buyBtn.className =
      "buy-btn px-4 py-1.5 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition cursor-pointer";
    buyBtn.textContent = "Buy Now";
    buyBtn.dataset.productId = product.id;
    footerRow.append(buyBtn);
  }
  cardContent.append(topInfo, footerRow);

  card.append(imgContainer, cardContent);
  return card;
}

function renderProducts(products) {
  const productsGrid = document.querySelector("#productsGrid");
  productsGrid.textContent = "";

  if (!products || products.length === 0) {
    const emptyMsg = document.createElement("div");
    emptyMsg.textContent = "No approved products found matching your filter.";
    emptyMsg.className =
      "col-span-full bg-white border border-stone-200 rounded-xl p-8 text-center text-stone-500";
    productsGrid.append(emptyMsg);
    return;
  }

  for (const product of products) {
    const card = createProductCard(product);
    productsGrid.appendChild(card);
  }
}

function buildProductsUrl() {
  const searchInput = document.querySelector("#searchInput");
  const categoryFilter = document.querySelector("#categoryFilter");
  const sortSelect = document.querySelector("#sortSelect");

  const params = new URLSearchParams();
  params.set("isApproved", "true");

  const searchValue = searchInput.value.trim();
  const categoryValue = categoryFilter.value || "all";
  const sortValue = sortSelect.value || "default";

  if (searchValue) {
    params.set("q", searchValue);
  }
  if (categoryValue !== "all") {
    params.set("category", categoryValue);
  }
  if (sortValue === "asc" || sortValue === "desc") {
    params.set("_sort", "price");
    params.set("_order", sortValue);
  }
  return `${API_URL}/products?${params.toString()}`;
}

async function loadProducts() {
  const url = buildProductsUrl();
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }
    const products = await response.json();
    renderProducts(products);
  } catch (error) {
    console.error("Error loading products:", error);
    const productsGrid = document.querySelector("#productsGrid");
    productsGrid.textContent = "";
    const errorMsg = document.createElement("div");
    errorMsg.textContent = "Could not load products right now. Please try again.";
    errorMsg.className =
      "col-span-full bg-rose-50 border border-rose-200 rounded-xl p-8 text-center text-rose-700";
    productsGrid.append(errorMsg);
  }
}

function openAddProductModal() {
  const modal = document.querySelector("#addProductModal");
  const msg = document.querySelector("#addProductMsg");
  if (!modal) return;

  msg.classList.add("hidden");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeAddProductModal() {
  const modal = document.querySelector("#addProductModal");
  const form = document.querySelector("#addProductForm");
  if (!modal) return;

  modal.classList.add("hidden");
  modal.classList.remove("flex");
  form.reset();
}

async function handleAddProductSubmit(event) {
  event.preventDefault();

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const title = document.querySelector("#productTitle").value.trim();
  const price = Number(document.querySelector("#productPrice").value) || 0;
  const stock = Number(document.querySelector("#productStock").value) || 0;
  const category = document.querySelector("#productCategory").value;
  const imageFileInput = document.querySelector("#productImageFile");
  const imageUrl = document.querySelector("#productImage").value.trim();
  const description = document.querySelector("#productDescription").value.trim();
  const msgEl = document.querySelector("#addProductMsg");

  let image = imageUrl;
  const selectedFile = imageFileInput.files[0];
  if (selectedFile) {
    image = await fileToBase64(selectedFile);
  }

  const newProduct = {
    title,
    price,
    stock,
    category,
    image,
    description,
    sellerId: currentUser.id,
    sellerName: currentUser.name,
    isApproved: false,
    createdAt: new Date().toISOString(),
  };

  try {
    const response = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newProduct),
    });

    if (!response.ok) {
      throw new Error("Failed to submit product");
    }

    msgEl.textContent = "Product submitted! Waiting for admin approval.";
    msgEl.className = "text-xs text-emerald-700 font-medium";

    setTimeout(() => {
      closeAddProductModal();
    }, 1200);
  } catch (error) {
    console.error("Add product error:", error);
    msgEl.textContent = "Could not submit product right now. Please try again.";
    msgEl.className = "text-xs text-red-600";
  }
}

function closeMyProductsModal() {
  const modal = document.querySelector("#myProductsModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function closeEditMyProductModal() {
  const modal = document.querySelector("#editMyProductModal");
  const form = document.querySelector("#editMyProductForm");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  form.reset();
}

function openEditMyProductModal(product) {
  const modal = document.querySelector("#editMyProductModal");
  const msgEl = document.querySelector("#userEditProdMsg");

  document.querySelector("#userEditProdId").value = product.id;
  document.querySelector("#userEditProdTitle").value = product.title || "";
  document.querySelector("#userEditProdPrice").value = product.price ?? 0;
  document.querySelector("#userEditProdStock").value = product.stock ?? 0;
  document.querySelector("#userEditProdCategory").value = product.category || "electronics";
  document.querySelector("#userEditProdImageFile").value = "";
  document.querySelector("#userEditProdImageUrl").value =
    product.image && !product.image.startsWith("data:") ? product.image : "";
  document.querySelector("#userEditProdDesc").value = product.description || "";

  msgEl.classList.add("hidden");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

async function handleEditMyProductSubmit(event) {
  event.preventDefault();

  const productId = document.querySelector("#userEditProdId").value;
  const title = document.querySelector("#userEditProdTitle").value.trim();
  const price = Number(document.querySelector("#userEditProdPrice").value) || 0;
  const stock = Number(document.querySelector("#userEditProdStock").value) || 0;
  const category = document.querySelector("#userEditProdCategory").value;
  const fileInput = document.querySelector("#userEditProdImageFile");
  const urlInput = document.querySelector("#userEditProdImageUrl").value.trim();
  const description = document.querySelector("#userEditProdDesc").value.trim();
  const msgEl = document.querySelector("#userEditProdMsg");

  const payload = { title, price, stock, category, description, isRejected: false };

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

    await loadProducts();
    await loadMyProductsList();
    closeEditMyProductModal();
  } catch (err) {
    console.error("Update product error:", err);
    msgEl.textContent = "Could not update product right now.";
    msgEl.className = "text-xs text-red-600";
  }
}

function closeSellerProductOrdersModal() {
  const modal = document.querySelector("#sellerProductOrdersModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

async function openSellerProductOrdersModal(product) {
  const modal = document.querySelector("#sellerProductOrdersModal");
  const subtitleEl = document.querySelector("#sellerProductOrdersSubtitle");
  const listEl = document.querySelector("#sellerProductOrdersList");

  subtitleEl.textContent = product.title || `Product #${product.id}`;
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

    let totalUnits = 0;
    let totalRevenue = 0;

    for (const order of orders) {
      const qty = Number(order.quantity) || 1;
      const orderTotal =
        order.totalAmount;

      totalUnits += qty;
      totalRevenue += Number(orderTotal) || 0;
    }

    const summaryBox = document.createElement("div");

    summaryBox.className = "p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3 text-xs text-stone-700 mb-1";

    summaryBox.textContent = `Orders: ${orders.length} • Units Sold: ${totalUnits} • Revenue: $${totalRevenue}`;
    listEl.append(summaryBox);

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
    console.error("Seller product orders error:", err);
    listEl.textContent = "Could not load orders for this product.";
  }
}

function renderMyProducts(products) {
  const listContainer = document.querySelector("#myProductsList");
  listContainer.textContent = "";

  if (!products || products.length === 0) {
    const emptyBox = document.createElement("div");
    emptyBox.className = "p-6 rounded-xl border border-dashed border-stone-200 text-center text-sm text-stone-500";
    emptyBox.textContent = "You haven't listed any products yet.";
    listContainer.append(emptyBox);
    return;
  }

  for (const product of products) {
    const row = document.createElement("div");
    row.className = "p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex flex-wrap items-center justify-between gap-3";

    const info = document.createElement("div");
    const title = document.createElement("p");
    title.className = "text-sm font-semibold text-stone-900";
    title.textContent = product.title || "Untitled Product";

    const statusLabel = product.isApproved ? "Approved" : product.isRejected ? "Rejected" : "Pending Approval";
    const meta = document.createElement("p");
    meta.className = "text-xs text-stone-500 mt-0.5";
    meta.textContent = `$${product.price ?? 0} • Stock: ${product.stock ?? 0} • ${statusLabel}`;

    info.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "flex items-center gap-2";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className =
      "px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 text-xs font-medium hover:bg-stone-100 transition cursor-pointer";
    editBtn.textContent = "Edit / Stock";
    editBtn.addEventListener("click", () => openEditMyProductModal(product));

    const ordersBtn = document.createElement("button");
    ordersBtn.type = "button";
    ordersBtn.className =
      "px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-medium hover:bg-emerald-100 transition cursor-pointer";
    ordersBtn.textContent = "Orders";
    ordersBtn.addEventListener("click", () => openSellerProductOrdersModal(product));

    actions.append(editBtn, ordersBtn);
    row.append(info, actions);
    listContainer.append(row);
  }
}

async function loadMyProductsList() {
  const currentUser = getCurrentUser();
  const listContainer = document.querySelector("#myProductsList");
  if (!currentUser) return;

  listContainer.textContent = "Loading your products...";

  try {
    const res = await fetch(`${API_URL}/products`);
    if (!res.ok) throw new Error("Failed to fetch products");

    const allProducts = await res.json();
    const myProducts = allProducts.filter(
      (p) => String(p.sellerId) === String(currentUser.id)
    );
    renderMyProducts(myProducts);
  } catch (err) {
    console.error("Load my products error:", err);
    listContainer.textContent = "Could not load your products right now.";
  }
}

async function openMyProductsModal() {
  const currentUser = getCurrentUser();
  const modal = document.querySelector("#myProductsModal");
  if (!currentUser) return;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  await loadMyProductsList();
}
