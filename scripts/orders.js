let selectedOrderProduct = null;

function updateOrderTotal() {
  const quantityInput = document.querySelector("#orderQuantity");
  const totalEl = document.querySelector("#orderTotalPrice");
  if (!selectedOrderProduct || !quantityInput || !totalEl) return;

  const qty = Math.max(1, Number(quantityInput.value) || 1);
  const total = (Number(selectedOrderProduct.price) || 0) * qty;
  totalEl.textContent = `$${total}`;
}

function closeOrderModal() {
  const orderModal = document.querySelector("#orderModal");
  if (!orderModal) return;

  orderModal.classList.add("hidden");
  orderModal.classList.remove("flex");
  selectedOrderProduct = null;
}

async function openOrderModal(productId) {
  const currentUser = getCurrentUser();
  if (!currentUser || !productId) return;

  const orderModal = document.querySelector("#orderModal");
  const reviewStep = document.querySelector("#orderReviewStep");
  const successStep = document.querySelector("#orderSuccessStep");
  const orderError = document.querySelector("#orderError");
  const quantityInput = document.querySelector("#orderQuantity");

  if (!orderModal) return;

  try {
    const response = await fetch(`${API_URL}/products/${productId}`);
    if (!response.ok) {
      throw new Error("Failed to load product details");
    }

    const product = await response.json();
    selectedOrderProduct = product;

    const availableStock = Number(product.stock) || 0;

    document.querySelector("#orderProductImg").src =
      product.image ||
      `https://placehold.co/600x400/e7e5e4/44403c?text=${encodeURIComponent(product.title || "Product")}`;
    document.querySelector("#orderProductTitle").textContent = product.title || "Untitled Product";
    document.querySelector("#orderProductStock").textContent = `Available stock: ${availableStock}`;
    document.querySelector("#orderProductUnitPrice").textContent = `$${product.price ?? 0} each`;

    quantityInput.value = 1;
    quantityInput.max = availableStock > 0 ? availableStock : 1;
    updateOrderTotal();

    orderError.classList.add("hidden");
    reviewStep.classList.remove("hidden");
    successStep.classList.add("hidden");

    const confirmBtn = document.querySelector("#confirmOrderBtn");
    if (availableStock <= 0) {
      confirmBtn.disabled = true;
      confirmBtn.classList.add("opacity-50", "cursor-not-allowed");
      orderError.textContent = "Sorry, this item is currently out of stock.";
      orderError.classList.remove("hidden");
    } else {
      confirmBtn.disabled = false;
      confirmBtn.classList.remove("opacity-50", "cursor-not-allowed");
    }

    orderModal.classList.remove("hidden");
  orderModal.classList.add("flex");
  } catch (error) {
    console.error("Error opening order modal:", error);
    alert("Could not load product details. Please try again.");
  }
}

async function handleConfirmOrder() {
  const currentUser = getCurrentUser();
  const orderError = document.querySelector("#orderError");
  const quantityInput = document.querySelector("#orderQuantity");

  if (!currentUser || !selectedOrderProduct) return;

  const quantity = Number(quantityInput.value) || 0;
  const availableStock = Number(selectedOrderProduct.stock) || 0;

  orderError.classList.add("hidden");

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > availableStock) {
    orderError.textContent = `Please enter a quantity between 1 and ${availableStock}.`;
    orderError.classList.remove("hidden");
    return;
  }

  const totalAmount = Number((selectedOrderProduct.price * quantity).toFixed(2));

  const newOrder = {
    userId: currentUser.id,
    userName: currentUser.name,
    productId: selectedOrderProduct.id,
    productTitle: selectedOrderProduct.title,
    price: selectedOrderProduct.price,
    quantity,
    totalAmount,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  try {
    const orderResponse = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newOrder),
    });

    if (!orderResponse.ok) {
      throw new Error("Failed to place order");
    }

    const stockResponse = await fetch(`${API_URL}/products/${selectedOrderProduct.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        stock: availableStock - quantity,
      }),
    });
    if (!stockResponse.ok) throw new Error("Failed to update stock");

    document.querySelector("#orderReviewStep").classList.add("hidden");
    document.querySelector("#orderSuccessStep").classList.remove("hidden");
    document.querySelector("#orderSuccessMsg").textContent =
      `Your order for ${quantity}x "${selectedOrderProduct.title}" ($${totalAmount}) has been placed successfully.`;

    loadProducts();
  } catch (error) {
    console.error("Confirm order error:", error);
    orderError.textContent = "Could not complete payment right now. Please try again.";
    orderError.classList.remove("hidden");
  }
}

async function processPendingPurchase() {
  const currentUser = getCurrentUser();
  const pendingBuyProductId = localStorage.getItem("pendingBuyProductId");

  if (!currentUser || !pendingBuyProductId) return;

  localStorage.removeItem("pendingBuyProductId");

  if (currentUser.role === "admin") {
    return;
  }

  await openOrderModal(pendingBuyProductId);
}

function closeMyOrdersModal() {
  const modal = document.querySelector("#myOrdersModal");
  if (!modal) return;

  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function createOrderItemCard(order) {
  const item = document.createElement("div");
  item.className = "p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3";

  const infoCol = document.createElement("div");
  infoCol.className = "min-w-0";

  const title = document.createElement("h3");
  title.className = "font-semibold text-stone-900 text-sm truncate";
  title.textContent = order.productTitle || "Product";

  const meta = document.createElement("p");
  meta.className = "text-xs text-stone-500 mt-0.5";
  const qty = order.quantity ?? 1;
  const dateText = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString()
    : "";
  meta.textContent = `Qty: ${qty}${dateText ? ` • ${dateText}` : ""}`;

  infoCol.append(title, meta);

  const rightCol = document.createElement("div");
  rightCol.className = "text-right shrink-0";

  const total = document.createElement("p");
  total.className = "font-bold text-emerald-700 text-sm";
  const computedTotal =
    order.totalAmount;
  total.textContent = `$${computedTotal}`;

  const statusBadge = document.createElement("span");
  statusBadge.className = "inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 capitalize";
  statusBadge.textContent = order.status || "confirmed";

  rightCol.append(total, statusBadge);
  item.append(infoCol, rightCol);

  return item;
}

function renderMyOrders(orders) {
  const listContainer = document.querySelector("#myOrdersList");
  if (!listContainer) return;

  listContainer.textContent = "";

  if (!orders || orders.length === 0) {
    const emptyBox = document.createElement("div");
    emptyBox.className = "p-6 rounded-xl border border-dashed border-stone-200 text-center text-sm text-stone-500";
    emptyBox.textContent = "You haven't placed any orders yet.";
    listContainer.append(emptyBox);
    return;
  }

  for (const order of orders) {
    listContainer.append(createOrderItemCard(order));
  }
}

async function openMyOrdersModal() {
  const currentUser = getCurrentUser();
  const modal = document.querySelector("#myOrdersModal");
  const listContainer = document.querySelector("#myOrdersList");

  if (!currentUser || !modal || !listContainer) return;

  listContainer.textContent = "";
  const loadingMsg = document.createElement("p");
  loadingMsg.className = "text-sm text-stone-500 text-center py-6";
  loadingMsg.textContent = "Loading your orders...";
  listContainer.append(loadingMsg);

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  try {
    const response = await fetch(
      `${API_URL}/orders?userId=${encodeURIComponent(currentUser.id)}`
    );
    if (!response.ok) {
      throw new Error("Failed to fetch orders");
    }

    const orders = await response.json();
    orders.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    renderMyOrders(orders);
  } catch (error) {
    console.error("Error loading user orders:", error);
    listContainer.textContent = "";
    const errMsg = document.createElement("p");
    errMsg.className = "text-sm text-red-600 text-center py-6";
    errMsg.textContent = "Could not load your orders right now.";
    listContainer.append(errMsg);
  }
}