const STORAGE_KEY = "keycraft_ver3_items";

function readStoredItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not read saved keyboards from localStorage:", error);
    return [];
  }
}

function writeStoredItems(items) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function getNextId(items) {
  let maxId = 0;
  for (const item of items) {
    if (typeof item.id === "number" && item.id > maxId) {
      maxId = item.id;
    }
  }
  return maxId + 1;
}

function showFormMessage(text, type) {
  const messageEl = document.getElementById("form-message");
  if (!messageEl) {
    return;
  }
  messageEl.textContent = text;
  messageEl.className = type ? `form-message ${type}` : "form-message";
}

function loadItems() {
  const items = readStoredItems();
  const list = document.getElementById("item-list");
  list.innerHTML = "";

  if (items.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "empty-state";
    emptyLi.textContent = "No keyboards saved yet. Add one above.";
    list.append(emptyLi);
    return;
  }

  for (const item of items) {
    const li = document.createElement("li");

    const textWrap = document.createElement("div");
    textWrap.className = "item-text";

    const titleSpan = document.createElement("span");
    titleSpan.textContent = item.title;

    const switchSpan = document.createElement("span");
    switchSpan.className = "item-switch";
    switchSpan.textContent = `Switch: ${item.switch_type}`;

    textWrap.append(titleSpan, switchSpan);

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => editItem(item.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteItem(item.id));

    actions.append(editBtn, deleteBtn);
    li.append(textWrap, actions);
    list.append(li);
  }
}

function addItem() {
  const titleInput = document.getElementById("title-input");
  const switchInput = document.getElementById("switch-input");
  const title = titleInput.value.trim();
  const switchType = switchInput.value.trim();

  if (!title || !switchType) {
    showFormMessage("Please enter both a keyboard model and switch customization.", "error");
    if (!title) {
      titleInput.focus();
    } else {
      switchInput.focus();
    }
    return;
  }

  const items = readStoredItems();
  items.push({
    id: getNextId(items),
    title,
    switch_type: switchType,
  });

  writeStoredItems(items);
  titleInput.value = "";
  switchInput.value = "";
  showFormMessage("Keyboard added.", "success");
  loadItems();
}

function editItem(id) {
  const items = readStoredItems();
  const current = items.find((item) => item.id === id);
  if (!current) {
    return;
  }

  const newTitle = window.prompt("Enter the new keyboard model:", current.title);
  if (newTitle === null || newTitle.trim() === "") {
    return;
  }

  const newSwitchType = window.prompt("Enter the new switch customization:", current.switch_type);
  if (newSwitchType === null || newSwitchType.trim() === "") {
    return;
  }

  const updatedItems = items.map((item) =>
    item.id === id
      ? { id: item.id, title: newTitle.trim(), switch_type: newSwitchType.trim() }
      : item
  );

  writeStoredItems(updatedItems);
  showFormMessage("Keyboard updated.", "success");
  loadItems();
}

function deleteItem(id) {
  if (!window.confirm("Are you sure you want to delete this keyboard?")) {
    return;
  }

  const remaining = readStoredItems().filter((item) => item.id !== id);
  writeStoredItems(remaining);
  showFormMessage("Keyboard deleted.", "success");
  loadItems();
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("add-keyboard-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      addItem();
    });
  }
  loadItems();
});
