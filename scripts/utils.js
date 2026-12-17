function createEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function showModal(modal) {
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function hideModal(modal) {
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// used by both the seller and the admin "Orders" popups
function createBuyerRow(order) {
  const row = createEl("div", "p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3");
  const info = createEl("div", "");
  info.append(
    createEl("p", "text-sm font-semibold text-stone-900", `Buyer: ${order.userName || `User #${order.userId}`}`),
    createEl("p", "text-xs text-stone-500 mt-0.5", `Qty: ${order.quantity}`)
  );
  row.append(info, createEl("p", "text-sm font-bold text-emerald-700", `$${order.totalAmount}`));
  return row;
}
