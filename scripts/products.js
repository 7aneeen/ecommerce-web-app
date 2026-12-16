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

  img.addEventListener("error", 
    () => img.src = `https://placehold.co/600x400/e7e5e4/44403c?text=${encodeURIComponent(product.title || "Product")}`
  ,{ once: true }
  );

  const categoryBadge = document.createElement("span");
  categoryBadge.className =
    "absolute top-3 left-3 bg-white/90 text-stone-700 text-xs font-medium px-2.5 py-1 rounded-full border border-stone-200";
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
  footerRow.className =
    "mt-4 pt-3 border-t border-stone-100 flex items-center justify-between";

  const stock = document.createElement("span");
  stock.className = "text-xs text-stone-500";
  stock.textContent = `In stock: ${product.stock ?? 0}`;

  const buyBtn = document.createElement("button");
  buyBtn.type = "button";
  buyBtn.className =
    "buy-btn px-4 py-1.5 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition cursor-pointer";
  buyBtn.textContent = "Buy Now";
  buyBtn.dataset.productId = product.id;

  footerRow.append(stock, buyBtn);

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

  const searchValue = searchInput.value.trim() || "";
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
  return `${API_URL}/products?${params.toString()}`
}

async function loadProducts() {
  const url = buildProductsUrl();
  try {
    const response = await fetch(url);
    console.log("URL:", url)
    if (!response.ok) { throw new Error("Failed to fetch products"); }
    const products = await response.json();
    console.log("Fetched:", products)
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

  msg?.classList.add("hidden");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeAddProductModal() {
  const modal = document.querySelector("#addProductModal");
  const form = document.querySelector("#addProductForm");
  if (!modal) return;

  modal.classList.add("hidden");
  modal.classList.remove("flex");
  form?.reset();
}

async function handleAddProductSubmit(event) {
  event.preventDefault();

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const title = document.querySelector("#productTitle")?.value.trim() || "";
  const price = Number(document.querySelector("#productPrice")?.value) || 0;
  const stock = Number(document.querySelector("#productStock")?.value) || 0;
  const category = document.querySelector("#productCategory")?.value || "electronics";
  const image = document.querySelector("#productImage")?.value.trim() || "";
  const description = document.querySelector("#productDescription")?.value.trim() || "";
  const msgEl = document.querySelector("#addProductMsg");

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

    if (msgEl) {
      msgEl.textContent = "Product submitted! Waiting for admin approval.";
      msgEl.className = "text-xs text-emerald-700 font-medium";
    }

    setTimeout(() => {
      closeAddProductModal();
    }, 1200);
  } catch (error) {
    console.error("Add product error:", error);
    if (msgEl) {
      msgEl.textContent = "Could not submit product right now. Please try again.";
      msgEl.className = "text-xs text-red-600";
    }
  }
}