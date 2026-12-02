
// Dados demonstrativos do almoxarifado
const defaultInventoryItems = [
  { id: "EQ-001", name: "Motor elétrico WEG 5CV", type: "Equipamento", status: "Em uso" },
  { id: "EQ-002", name: "Bomba centrífuga 2 pol.", type: "Equipamento", status: "No estoque" },
  { id: "EQ-003", name: "Esmerilhadeira angular", type: "Equipamento", status: "Movido para Manutenção" },
  { id: "EQ-004", name: "Compressor de ar 10 pés", type: "Equipamento", status: "No estoque" },
  { id: "EQ-005", name: "Máquina de solda MIG", type: "Equipamento", status: "Em uso" },
  { id: "EQ-006", name: "Multímetro digital", type: "Equipamento", status: "No estoque" },
  { id: "EQ-008", name: "Furadeira de impacto", type: "Equipamento", status: "Em uso" },
  { id: "MT-014", name: "Rolamento SKF 6205", type: "Material", status: "Movido para Produção" },
  { id: "MT-018", name: "Graxa industrial 1kg", type: "Material", status: "No estoque" },
  { id: "MT-020", name: "Correia industrial A-42", type: "Material", status: "Em uso" },
  { id: "MT-022", name: "Disco de corte 7 pol.", type: "Material", status: "No estoque" },
  { id: "MT-025", name: "Óleo lubrificante ISO 68", type: "Material", status: "Em uso" }
];

// Armazenamento local do navegador
const STORAGE_KEY = "manuvia-inventory";

function loadInventory() {
  try {
    const savedItems = localStorage.getItem(STORAGE_KEY);

    if (savedItems !== null) {
      const parsedItems = JSON.parse(savedItems);

      if (Array.isArray(parsedItems)) {
        return parsedItems;
      }
    }
  } catch (error) {
    console.error("Erro ao carregar o estoque:", error);
  }

  return defaultInventoryItems.map(item => ({ ...item }));
}

let inventoryItems = loadInventory();

function saveInventory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventoryItems));
    return true;
  } catch (error) {
    console.error("Erro ao salvar o estoque:", error);
    alert("Não foi possível salvar os dados neste navegador.");
    return false;
  }
}

// Data atual
const dateElement = document.getElementById("today-date");

if (dateElement) {
  dateElement.textContent = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date());
}

// Atualizar indicadores do estoque e do painel
function updateInventoryStats() {
  const total = inventoryItems.length;

  const inUse = inventoryItems.filter(
    item => item.status === "Em uso"
  ).length;

  const stored = inventoryItems.filter(
    item => item.status === "No estoque"
  ).length;

  [
    ["total-items", total],
    ["inventory-total", total],
    ["in-use-items", inUse],
    ["inventory-use", inUse],
    ["stored-items", stored],
    ["inventory-stock", stored]
  ].forEach(([id, value]) => {
    const element = document.getElementById(id);

    if (element) {
      element.textContent = value;
    }
  });

  const inventoryCount = document.getElementById("inventory-count");

  if (inventoryCount) {
    inventoryCount.textContent =
      `${total} ${total === 1 ? "registro" : "registros"}`;
  }
}

updateInventoryStats();

// Carrinho de solicitação
const selectedItems = new Set();

function updateCart() {
  const cartCount = document.getElementById("cart-count");

  if (cartCount) {
    cartCount.textContent = selectedItems.size;
  }

  document.querySelectorAll("[data-add]").forEach(button => {
    const isSelected = selectedItems.has(button.dataset.add);

    button.textContent = isSelected ? "Adicionado ✓" : "Adicionar";
    button.classList.toggle("added", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

// Elementos da página de estoque
const searchInput = document.getElementById("inventory-search");
const statusFilter = document.getElementById("status-filter");
const inventoryList = document.getElementById("inventory-list");

function statusClass(status) {
  if (status === "Em uso") return "status-use";
  if (status === "No estoque") return "status-stock";
  return "status-moved";
}

function iconClass(type) {
  return type === "Material" ? "green-thumb" : "";
}

// Proteger os dados exibidos na tabela
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}

// Mostrar os itens na tabela
function renderInventory() {
  if (!inventoryList) return;

  const term = searchInput
    ? searchInput.value.trim().toLocaleLowerCase("pt-BR")
    : "";

  const selectedStatus = statusFilter ? statusFilter.value : "";

  const filtered = inventoryItems.filter(item => {
    const matchesText =
      item.id.toLocaleLowerCase("pt-BR").includes(term) ||
      item.name.toLocaleLowerCase("pt-BR").includes(term);

    const matchesStatus = !selectedStatus ||
      (selectedStatus === "Movido para"
        ? item.status.startsWith("Movido para")
        : item.status === selectedStatus);

    return matchesText && matchesStatus;
  });

  inventoryList.innerHTML = filtered.map(item => {
    const id = escapeHTML(item.id);
    const name = escapeHTML(item.name);
    const type = escapeHTML(item.type);
    const status = escapeHTML(item.status);
    const isSelected = selectedItems.has(item.id);

    return `
      <tr>
        <td>
          <span class="item-id">${id}</span>
        </td>

        <td>
          <div class="item-cell">
            <span class="item-thumb ${iconClass(item.type)}">
              ${item.type === "Equipamento" ? "⚙" : "◈"}
            </span>

            <span>
              <strong>${name}</strong>
              <small>${type}</small>
            </span>
          </div>
        </td>

        <td>
          <span class="status ${statusClass(item.status)}">
            ${status}
          </span>
        </td>

        <td>
          <div class="item-actions">
            <button
              class="add-item-button ${isSelected ? "added" : ""}"
              type="button"
              data-add="${id}"
              aria-pressed="${isSelected}"
            >
              ${isSelected ? "Adicionado ✓" : "Adicionar"}
            </button>

            <button
              class="delete-item-button"
              type="button"
              data-remove="${id}"
            >
              Remover
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  const count = document.getElementById("results-count");
  const empty = document.getElementById("empty-state");
  const tableWrap = inventoryList.closest(".table-wrap");

  if (count) {
    count.textContent = `${filtered.length} ${
      filtered.length === 1 ? "item encontrado" : "itens encontrados"
    }`;
  }

  if (empty) {
    empty.hidden = filtered.length !== 0;
  }

  if (tableWrap) {
    tableWrap.classList.toggle("has-no-results", filtered.length === 0);
  }

  updateCart();
}

// Eventos de pesquisa e filtros
if (searchInput) {
  searchInput.addEventListener("input", renderInventory);
}

if (statusFilter) {
  statusFilter.addEventListener("change", renderInventory);
}

const clearButton = document.getElementById("clear-filters");

if (clearButton) {
  clearButton.addEventListener("click", event => {
    event.preventDefault();

    if (searchInput) searchInput.value = "";
    if (statusFilter) statusFilter.value = "";

    renderInventory();

    if (searchInput) searchInput.focus();
  });
}

renderInventory();

if (searchInput && window.location.hash === "#pesquisa") {
  searchInput.focus();
}

// Cadastro de novos materiais e equipamentos
const openItemFormButton = document.getElementById("open-item-form");
const itemFormSection = document.getElementById("item-form-section");
const itemForm = document.getElementById("item-form");
const cancelItemFormButton = document.getElementById("cancel-item-form");

if (openItemFormButton && itemFormSection) {
  openItemFormButton.addEventListener("click", () => {
    itemFormSection.hidden = false;

    itemFormSection.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    const itemIdInput = document.getElementById("item-id");

    if (itemIdInput) {
      itemIdInput.focus();
    }
  });
}

// Cancelar cadastro
if (cancelItemFormButton && itemFormSection && itemForm) {
  cancelItemFormButton.addEventListener("click", () => {
    itemForm.reset();
    itemFormSection.hidden = true;
  });
}

// Salvar novo item
if (itemForm && itemFormSection) {
  itemForm.addEventListener("submit", event => {
    event.preventDefault();

    const idInput = document.getElementById("item-id");
    const nameInput = document.getElementById("item-name");
    const typeInput = document.getElementById("item-type");
    const statusInput = document.getElementById("item-status");

    if (!idInput || !nameInput || !typeInput || !statusInput) return;

    const id = idInput.value.trim().toUpperCase();
    const name = nameInput.value.trim();
    const type = typeInput.value;
    const status = statusInput.value;

    if (!id || !name) {
      alert("Preencha o código e o nome do item.");
      return;
    }

    const duplicate = inventoryItems.some(
      item => item.id.toLowerCase() === id.toLowerCase()
    );

    if (duplicate) {
      alert("Já existe um item cadastrado com esse código.");
      idInput.focus();
      return;
    }

    const newItem = { id, name, type, status };

    inventoryItems.push(newItem);

    if (!saveInventory()) {
      inventoryItems.pop();
      return;
    }

    updateInventoryStats();

    if (searchInput) searchInput.value = "";
    if (statusFilter) statusFilter.value = "";

    renderInventory();

    itemForm.reset();
    itemFormSection.hidden = true;

    alert("Item cadastrado com sucesso!");

    const inventoryCard = document.querySelector(".inventory-card");

    if (inventoryCard) {
      inventoryCard.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  });
}

// Adicionar itens à solicitação e remover itens do estoque
document.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    const id = addButton.dataset.add;

    if (selectedItems.has(id)) {
      selectedItems.delete(id);
    } else {
      selectedItems.add(id);
    }

    updateCart();
    return;
  }

  const removeButton = event.target.closest("[data-remove]");

  if (removeButton) {
    const id = removeButton.dataset.remove;

    const itemIndex = inventoryItems.findIndex(
      item => item.id === id
    );

    if (itemIndex === -1) return;

    const item = inventoryItems[itemIndex];

    const confirmed = confirm(
      `Deseja realmente remover "${item.name}" (${item.id}) do estoque?`
    );

    if (!confirmed) return;

    const removedItem = inventoryItems.splice(itemIndex, 1)[0];

    if (!saveInventory()) {
      inventoryItems.splice(itemIndex, 0, removedItem);
      return;
    }

    selectedItems.delete(id);

    updateInventoryStats();
    renderInventory();
    updateCart();

    alert("Item removido com sucesso!");
  }
});

// Carrossel de destaques
const carouselTrack = document.getElementById("carousel-track");
const carouselDots = document.getElementById("carousel-dots");

if (carouselTrack && carouselDots) {
  const slides = Array.from(carouselTrack.children);
  let currentSlide = 0;

  if (slides.length > 0) {
    slides.forEach((slide, index) => {
      const dot = document.createElement("button");

      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Mostrar destaque ${index + 1}`);

      dot.addEventListener("click", () => {
        currentSlide = index;
        updateCarousel();
      });

      carouselDots.appendChild(dot);
    });

    function updateCarousel() {
      carouselTrack.style.transform =
        `translateX(-${currentSlide * 100}%)`;

      carouselDots.querySelectorAll(".carousel-dot").forEach((dot, index) => {
        dot.classList.toggle("active", index === currentSlide);
      });
    }

    const prevButton = document.getElementById("carousel-prev");
    const nextButton = document.getElementById("carousel-next");

    if (prevButton) {
      prevButton.addEventListener("click", () => {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        updateCarousel();
      });
    }

    if (nextButton) {
      nextButton.addEventListener("click", () => {
        currentSlide = (currentSlide + 1) % slides.length;
        updateCarousel();
      });
    }

    updateCarousel();
  }
}

// Destaque interativo dos cartões
document.querySelectorAll(".stat-card").forEach(card => {
  card.setAttribute("tabindex", "0");

  card.addEventListener("click", () => {
    card.classList.toggle("is-highlighted");
  });

  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      card.classList.toggle("is-highlighted");
    }
  });
});

// Efeito de rolagem
window.addEventListener("scroll", () => {
  document.body.classList.toggle("has-scrolled", window.scrollY > 20);
});
