function initStorefront() {
  const searchInput = document.querySelector("#searchInput");
  const categoryFilter = document.querySelector("#categoryFilter");
  const sortSelect = document.querySelector("#sortSelect");

  searchInput.addEventListener("input", loadProducts);
  categoryFilter.addEventListener("change", loadProducts);
  sortSelect.addEventListener("change", loadProducts);

  loadProducts();
  renderNavbarAuth();
  checkBannedUser();
  processPendingPurchase();

  const productsGrid = document.querySelector("#productsGrid");
  productsGrid.addEventListener("click", function (event) {
    const buyBtn = event.target.closest(".buy-btn");
    if (!buyBtn) {
      return;
    }

    const currentUser = getCurrentUser();
    if (currentUser && currentUser.role === "admin") {
      return;
    }

    const productId = buyBtn.dataset.productId;
    if (!productId) {
      return;
    }

    localStorage.setItem("pendingBuyProductId", productId);

    if (currentUser) {
      localStorage.removeItem("pendingBuyProductId");
      openOrderModal(productId);
    } else {
      openLoginModal();
    }
  });

  const openLoginBtn = document.querySelector("#openLoginBtn");
  const closeLoginModalBtn = document.querySelector("#closeLoginModalBtn");
  const loginModal = document.querySelector("#loginModal");

  openLoginBtn.addEventListener("click", openLoginModal);
  closeLoginModalBtn.addEventListener("click", closeLoginModal);

  loginModal.addEventListener("click", (event) => {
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

  openRegisterBtn.addEventListener("click", openRegisterModal);
  closeRegisterModalBtn.addEventListener("click", closeRegisterModal);

  registerModal.addEventListener("click", (event) => {
    if (event.target === registerModal) {
      closeRegisterModal();
    }
  });

  switchToRegisterBtn.addEventListener("click", () => {
    closeLoginModal();
    openRegisterModal();
  });

  switchToLoginBtn.addEventListener("click", () => {
    closeRegisterModal();
    openLoginModal();
  });

  loginForm.addEventListener("submit", handleLoginSubmit);
  registerForm.addEventListener("submit", handleRegisterSubmit);

  const orderModal = document.querySelector("#orderModal");
  const closeOrderModalBtn = document.querySelector("#closeOrderModalBtn");
  const cancelOrderBtn = document.querySelector("#cancelOrderBtn");
  const confirmOrderBtn = document.querySelector("#confirmOrderBtn");
  const doneOrderBtn = document.querySelector("#doneOrderBtn");
  const orderQuantity = document.querySelector("#orderQuantity");

  closeOrderModalBtn.addEventListener("click", closeOrderModal);
  cancelOrderBtn.addEventListener("click", closeOrderModal);
  doneOrderBtn.addEventListener("click", closeOrderModal);
  confirmOrderBtn.addEventListener("click", handleConfirmOrder);
  orderQuantity.addEventListener("input", updateOrderTotal);

  orderModal.addEventListener("click", (event) => {
    if (event.target === orderModal) {
      closeOrderModal();
    }
  });

  const addProductModal = document.querySelector("#addProductModal");
  const closeAddProductModalBtn = document.querySelector("#closeAddProductModalBtn");
  const addProductForm = document.querySelector("#addProductForm");

  closeAddProductModalBtn.addEventListener("click", closeAddProductModal);
  addProductForm.addEventListener("submit", handleAddProductSubmit);

  addProductModal.addEventListener("click", (event) => {
    if (event.target === addProductModal) {
      closeAddProductModal();
    }
  });

  const myOrdersModal = document.querySelector("#myOrdersModal");
  const closeMyOrdersModalBtn = document.querySelector("#closeMyOrdersModalBtn");

  closeMyOrdersModalBtn.addEventListener("click", closeMyOrdersModal);
  myOrdersModal.addEventListener("click", (event) => {
    if (event.target === myOrdersModal) {
      closeMyOrdersModal();
    }
  });

  const myProductsModal = document.querySelector("#myProductsModal");
  const closeMyProductsModalBtn = document.querySelector("#closeMyProductsModalBtn");

  closeMyProductsModalBtn.addEventListener("click", closeMyProductsModal);
  myProductsModal.addEventListener("click", (event) => {
    if (event.target === myProductsModal) {
      closeMyProductsModal();
    }
  });

  const editMyProductModal = document.querySelector("#editMyProductModal");
  const closeEditMyProductModalBtn = document.querySelector("#closeEditMyProductModalBtn");
  const editMyProductForm = document.querySelector("#editMyProductForm");

  closeEditMyProductModalBtn.addEventListener("click", closeEditMyProductModal);
  editMyProductForm.addEventListener("submit", handleEditMyProductSubmit);

  editMyProductModal.addEventListener("click", (event) => {
    if (event.target === editMyProductModal) {
      closeEditMyProductModal();
    }
  });

  const sellerProductOrdersModal = document.querySelector("#sellerProductOrdersModal");
  const closeSellerProductOrdersBtn = document.querySelector("#closeSellerProductOrdersBtn");

  closeSellerProductOrdersBtn.addEventListener("click", closeSellerProductOrdersModal);
  sellerProductOrdersModal.addEventListener("click", (event) => {
    if (event.target === sellerProductOrdersModal) {
      closeSellerProductOrdersModal();
    }
  });
}

initStorefront();
