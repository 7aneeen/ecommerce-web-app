const API_URL = "http://localhost:3000";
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

function openLoginModal() {
  const loginModal = document.querySelector("#loginModal");
  const loginError = document.querySelector("#loginError");
  if (!loginModal) return;

  loginError.classList.add("hidden");
  loginModal.classList.remove("hidden");
  loginModal.classList.add("flex");
}

function closeLoginModal() {
  const loginModal = document.querySelector("#loginModal");
  const loginForm = document.querySelector("#loginForm");
  if (!loginModal) return;

  loginModal.classList.add("hidden");
  loginModal.classList.remove("flex");
  loginForm?.reset();
}

function openRegisterModal() {
  const registerModal = document.querySelector("#registerModal");
  const registerError = document.querySelector("#registerError");
  if (!registerModal) return;

  registerError?.classList.add("hidden");
  registerModal.classList.remove("hidden");
  registerModal.classList.add("flex");
}

function closeRegisterModal() {
  const registerModal = document.querySelector("#registerModal");
  const registerForm = document.querySelector("#registerForm");
  if (!registerModal) return;

  registerModal.classList.add("hidden");
  registerModal.classList.remove("flex");
  registerForm?.reset();
}

async function handleRegisterSubmit(event) {
  event.preventDefault();

  const nameInput = document.querySelector("#registerName");
  const emailInput = document.querySelector("#registerEmail");
  const passwordInput = document.querySelector("#registerPassword");
  const registerError = document.querySelector("#registerError");

  const name = nameInput?.value.trim() || "";
  const email = emailInput?.value.trim().toLowerCase() || "";
  const password = passwordInput?.value || "";

  registerError?.classList.add("hidden");

  try {
    const usersResponse = await fetch(`${API_URL}/users`);
    if (!usersResponse.ok) {
      throw new Error("Failed to check existing users");
    }

    const existingUsers = await usersResponse.json();
    const emailExists = existingUsers.some(
      (user) => user.email?.toLowerCase() === email
    );

    if (emailExists) {
      if (registerError) {
        registerError.textContent = "This email is already registered.";
        registerError.classList.remove("hidden");
      }
      return;
    }

    const newUser = {
      name,
      email,
      password,
      role: "user",
      isActive: true,
    };

    const createResponse = await fetch(`${API_URL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newUser),
    });

    if (!createResponse.ok) {
      throw new Error("Failed to register user");
    }

    const createdUser = await createResponse.json();
    localStorage.setItem("currentUser", JSON.stringify(createdUser));
    closeRegisterModal();
    window.location.reload();
  } catch (error) {
    console.error("Register error:", error);
    if (registerError) {
      registerError.textContent = "Could not create account right now. Please try again.";
      registerError.classList.remove("hidden");
    }
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();

  const emailInput = document.querySelector("#loginEmail");
  const passwordInput = document.querySelector("#loginPassword");
  const loginError = document.querySelector("#loginError");

  const email = emailInput?.value.trim().toLowerCase() || "";
  const password = passwordInput?.value || "";

  loginError?.classList.add("hidden");

  try {
    const response = await fetch(`${API_URL}/users`);
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }

    const users = await response.json();
    const matchedUser = users.find(
      (user) =>
        user.email?.toLowerCase() === email &&
        user.password === password
    );

    if (!matchedUser) {
      if (loginError) {
        loginError.textContent = "Invalid email or password.";
        loginError.classList.remove("hidden");
      }
      return;
    }

    if (matchedUser.isActive === false) {
      if (loginError) {
        loginError.textContent = "This account is inactive.";
        loginError.classList.remove("hidden");
      }
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(matchedUser));
    closeLoginModal();
    window.location.reload();
  } catch (error) {
    console.error("Login error:", error);
    if (loginError) {
      loginError.textContent = "Could not sign in right now. Please try again.";
      loginError.classList.remove("hidden");
    }
  }
}

function initStorefront() {
  const searchInput = document.querySelector("#searchInput");
  const categoryFilter = document.querySelector("#categoryFilter");
  const sortSelect = document.querySelector("#sortSelect");

  searchInput.addEventListener("input", loadProducts);
  categoryFilter.addEventListener("change", loadProducts);
  sortSelect.addEventListener("change", loadProducts);

  loadProducts();
  const productsGrid = document.querySelector("#productsGrid");
  productsGrid.addEventListener("click",function(event){
    const buyBtn = event.target.closest(".buy-btn");
    if(!buyBtn){
      return;
    }
    const productId = buyBtn.dataset.productId;
    if(!productId){
      return;
    }
    localStorage.setItem("pendingBuyProductId", productId);
    openLoginModal();
  });
    
  const openLoginBtn = document.querySelector("#openLoginBtn");
  const closeLoginModalBtn = document.querySelector("#closeLoginModalBtn");
  const loginModal = document.querySelector("#loginModal");

  openLoginBtn?.addEventListener("click", openLoginModal);
  closeLoginModalBtn?.addEventListener("click", closeLoginModal);

  loginModal?.addEventListener("click", (event) => {
    if (event.target === loginModal) {
      closeLoginModal();
    }
  });

  const openRegisterBtn = document.querySelector("#openRegisterBtn");
  const closeRegisterModalBtn = document.querySelector("#closeRegisterModalBtn");
  const registerModal = document.querySelector("#registerModal");
  const switchToRegisterBtn = document.querySelector("#switchToRegisterBtn");
  const switchToLoginBtn = document.querySelector("#switchToLoginBtn");
  const loginForm = document.querySelector("#loginForm");
  const registerForm = document.querySelector("#registerForm");

  openRegisterBtn?.addEventListener("click", openRegisterModal);
  closeRegisterModalBtn?.addEventListener("click", closeRegisterModal);

  registerModal?.addEventListener("click", (event) => {
    if (event.target === registerModal) {
      closeRegisterModal();
    }
  });

  switchToRegisterBtn?.addEventListener("click", () => {
    closeLoginModal();
    openRegisterModal();
  });

  switchToLoginBtn?.addEventListener("click", () => {
    closeRegisterModal();
    openLoginModal();
  });

  loginForm?.addEventListener("submit", handleLoginSubmit);
  registerForm?.addEventListener("submit", handleRegisterSubmit);
}

initStorefront();

