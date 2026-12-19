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
  loginForm.reset();
}

function openRegisterModal() {
  const registerModal = document.querySelector("#registerModal");
  const registerError = document.querySelector("#registerError");
  if (!registerModal) return;

  registerError.classList.add("hidden");
  registerModal.classList.remove("hidden");
  registerModal.classList.add("flex");
}

function closeRegisterModal() {
  const registerModal = document.querySelector("#registerModal");
  const registerForm = document.querySelector("#registerForm");
  if (!registerModal) return;

  registerModal.classList.add("hidden");
  registerModal.classList.remove("flex");
  registerForm.reset();
}

async function handleRegisterSubmit(event) {
  event.preventDefault();

  const nameInput = document.querySelector("#registerName");
  const emailInput = document.querySelector("#registerEmail");
  const passwordInput = document.querySelector("#registerPassword");
  const registerError = document.querySelector("#registerError");

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  registerError.classList.add("hidden");

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role: "user", isActive: true }),
    });
    const data = await response.json();

    if (!response.ok) {
      registerError.textContent = data;
      registerError.classList.remove("hidden");
      return;
    }

    saveSession(data);
    closeRegisterModal();
    window.location.reload();
  } catch (error) {
    console.error("Register error:", error);
    registerError.textContent = "Could not create account right now. Please try again.";
    registerError.classList.remove("hidden");
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();

  const emailInput = document.querySelector("#loginEmail");
  const passwordInput = document.querySelector("#loginPassword");
  const loginError = document.querySelector("#loginError");

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  loginError.classList.add("hidden");

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      loginError.textContent = "Invalid email or password.";
      loginError.classList.remove("hidden");
      return;
    }

    const data = await response.json();
    if (data.user.isActive === false) {
      loginError.textContent = "This account is inactive.";
      loginError.classList.remove("hidden");
      return;
    }

    saveSession(data);
    closeLoginModal();
    window.location.reload();
  } catch (error) {
    console.error("Login error:", error);
    loginError.textContent = "Could not sign in right now. Please try again.";
    loginError.classList.remove("hidden");
  }
}

function saveSession({ accessToken, user }) {
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("currentUser", JSON.stringify(user));
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem("currentUser");
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Failed to parse currentUser:", error);
    return null;
  }
}

function createUserAccountChip(currentUser) {
  const displayName = currentUser.name || currentUser.email || "Account";
  const userAccountChip = document.createElement("div");
  userAccountChip.className = "flex items-center gap-2 bg-stone-100 border border-stone-200 pl-1.5 pr-3 py-1 rounded-full";

  const avatarCircle = document.createElement("span");
  avatarCircle.className = "w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0";
  avatarCircle.textContent = displayName.trim().charAt(0).toUpperCase();

  const userNameText = document.createElement("span");
  userNameText.className = "text-xs sm:text-sm font-medium text-stone-700 max-w-[120px] truncate";
  userNameText.textContent = displayName;

  userAccountChip.append(avatarCircle, userNameText);
  return userAccountChip;
}

function renderNavbarAuth() {
  const currentUser = getCurrentUser();
  const navActions = document.querySelector("#navActions");
  const openLoginBtn = document.querySelector("#openLoginBtn");
  const openRegisterBtn = document.querySelector("#openRegisterBtn");

  if (!navActions) return;

  const existingAuthBox = document.querySelector("#userAuthBox");
  if (existingAuthBox) {
    existingAuthBox.remove();
  }

  if (!currentUser) {
    openLoginBtn.classList.remove("hidden");
    openRegisterBtn.classList.remove("hidden");
    return;
  }

  openLoginBtn.classList.add("hidden");
  openRegisterBtn.classList.add("hidden");

  const authBox = document.createElement("div");
  authBox.id = "userAuthBox";
  authBox.className = "flex flex-wrap items-center gap-2";

  const authItems = [];

  if (currentUser.role === "admin") {
    const adminLink = document.createElement("a");
    adminLink.href = "./admin.html";
    adminLink.className =
      "px-3.5 py-1.5 rounded-full bg-stone-900 text-white text-xs sm:text-sm font-medium hover:bg-stone-800 transition";
    adminLink.textContent = "Admin Panel";
    authItems.push(adminLink);
  } else {
    const sellProductBtn = document.createElement("button");
    sellProductBtn.type = "button";
    sellProductBtn.id = "openSellProductBtn";
    sellProductBtn.className =
      "px-3.5 py-1.5 rounded-full bg-emerald-700 text-white text-xs sm:text-sm font-medium hover:bg-emerald-800 transition cursor-pointer";
    sellProductBtn.textContent = "+ Sell Product";
    sellProductBtn.addEventListener("click", openAddProductModal);

    const myProductsBtn = document.createElement("button");
    myProductsBtn.type = "button";
    myProductsBtn.id = "openMyProductsBtn";
    myProductsBtn.className =
      "px-3 py-1.5 rounded-full border border-stone-200 bg-white text-stone-700 text-xs sm:text-sm font-medium hover:bg-stone-100 transition cursor-pointer";
    myProductsBtn.textContent = "My Products";
    myProductsBtn.addEventListener("click", openMyProductsModal);

    const myOrdersBtn = document.createElement("button");
    myOrdersBtn.type = "button";
    myOrdersBtn.id = "openMyOrdersBtn";
    myOrdersBtn.className =
      "px-3 py-1.5 rounded-full border border-stone-200 bg-white text-stone-700 text-xs sm:text-sm font-medium hover:bg-stone-100 transition cursor-pointer";
    myOrdersBtn.textContent = "My Orders";
    myOrdersBtn.addEventListener("click", openMyOrdersModal);

    authItems.push(sellProductBtn, myProductsBtn, myOrdersBtn);
  }

  const userAccountChip = createUserAccountChip(currentUser);
  const logoutBtn = document.createElement("button");
  logoutBtn.type = "button";
  logoutBtn.id = "logoutBtn";
  logoutBtn.className =
    "px-3 py-1.5 rounded-full border border-stone-200 bg-white text-stone-700 text-xs sm:text-sm font-medium hover:bg-stone-100 transition cursor-pointer";
  logoutBtn.textContent = "Logout";
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.reload();
  });

  authItems.push(userAccountChip, logoutBtn);
  authBox.append(...authItems);
  navActions.append(authBox);
}

async function checkBannedUser() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const response = await fetch(`${API_URL}/users/${currentUser.id}`);
  if (!response.ok && response.status !== 404) return;

  const user = response.ok ? await response.json() : null;
  if (!user || user.isActive === false) {
    localStorage.removeItem("currentUser");
    window.location.reload();
  }
}
