const API_URL = "http://localhost:3000/api/products/";
let currentEditingId = null;
let allProducts = [];

const ITEMS_PER_PAGE = 12;
let currentPage = 1;
let currentFilteredList = [];

const formatCurrency = (amount) => {
  const price = parseFloat(amount);
  if (isNaN(price)) return "0 USD";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
};

// 1. Lấy danh sách sản phẩm
async function fetchProducts() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Lỗi kết nối server");
    const result = await response.json();

    if (result.success && Array.isArray(result.data)) {
      allProducts = result.data;

      currentFilteredList = allProducts;

      currentPage = 1;
      renderPaginatedTable();
    } else {
      console.error("Không có dữ liệu sản phẩm");
    }
  } catch (error) {
    console.error("Lỗi:", error);
  }
}

function renderPaginatedTable() {
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;

  const productsToShow = currentFilteredList.slice(startIndex, endIndex);

  renderProductTable(productsToShow);

  renderPaginationControls();
}

function renderPaginationControls() {
  const paginationContainer = document.querySelector(".pagination");
  if (!paginationContainer) return;

  const totalPages = Math.ceil(currentFilteredList.length / ITEMS_PER_PAGE);
  paginationContainer.innerHTML = "";

  if (totalPages <= 0) return;

  const prevBtn = document.createElement("button");
  prevBtn.innerHTML = "&laquo;";
  if (currentPage === 1) {
    prevBtn.disabled = true;
  } else {
    prevBtn.onclick = () => {
      currentPage--;
      renderPaginatedTable();
    };
  }
  paginationContainer.appendChild(prevBtn);

  for (let i = 1; i <= totalPages; i++) {
    const pageBtn = document.createElement("button");
    pageBtn.textContent = i;

    if (i === currentPage) {
      pageBtn.classList.add("active");
    }

    pageBtn.onclick = () => {
      currentPage = i;
      renderPaginatedTable();
    };
    paginationContainer.appendChild(pageBtn);
  }

  const nextBtn = document.createElement("button");
  nextBtn.innerHTML = "&raquo;";
  if (currentPage === totalPages) {
    nextBtn.disabled = true;
  } else {
    nextBtn.onclick = () => {
      currentPage++;
      renderPaginatedTable();
    };
  }
  paginationContainer.appendChild(nextBtn);
}

function renderProductTable(products) {
  const tableBody = document.querySelector(".main-content table tbody");
  tableBody.innerHTML = "";

  products.forEach((product) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="Pro1">
        <a href="#" class="btn-show-detail" data-id="${product.ProductID}">
            ${product.ProductCode || "N/A"}
        </a>
      </td>
      <td>${product.ProductName}</td>
      <td>${product.CategoryName || ""}</td> 
      <td>${formatCurrency(product.Price)}</td> 
      <td>${formatCurrency(product.CostPrice)}</td>
      <td>${product.StockQuantity}</td>
      <td class="icon">
        <i class="fa-solid fa-pen-to-square btn-edit" data-id="${
          product.ProductID
        }"></i>
      </td>
    `;
    tableBody.appendChild(tr);
  });
  attachEventHandlers();
}

function attachEventHandlers() {
  const detailModal = document.getElementById("productDetailModal");
  document.querySelectorAll(".btn-show-detail").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = btn.getAttribute("data-id");
      fetchProductDetail(id);
      detailModal.style.display = "flex";
      document.body.style.overflow = "hidden";
    });
  });

  const editModal = document.getElementById("editProductModal");
  document.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const product = allProducts.find((p) => p.ProductID == id);
      if (product) {
        fillEditModal(product);
        editModal.style.display = "flex";
        document.body.style.overflow = "hidden";
      }
    });
  });
}

// 2. Chi tiết sp
async function fetchProductDetail(id) {
  try {
    const response = await fetch(`${API_URL}${id}`);
    const result = await response.json();
    if (result.success) {
      fillDetailModal(result.data);
    } else {
      console.error("Không tìm thấy sản phẩm");
    }
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết:", error);
  }
}

function fillDetailModal(product) {
  let images = [];
  try {
    images = JSON.parse(product.ImageURLs);
  } catch (e) {
    images = ["default.png"];
  }
  const imagePath = "../User/";
  const mainImg = document.querySelector(".detail-img");

  if (images && images.length > 0) {
    mainImg.src = imagePath + images[0];
  } else {
    mainImg.src = "";
  }

  const thumbsDiv = document.querySelector(".detail-thumbs");
  thumbsDiv.innerHTML = "";

  if (images && Array.isArray(images)) {
    images.forEach((imgName) => {
      const img = document.createElement("img");
      img.src = imagePath + imgName;
      img.onclick = () => {
        mainImg.src = imagePath + imgName;
      };
      thumbsDiv.appendChild(img);
    });
  }

  document.querySelector(".detail-info h2").textContent = product.ProductName;
  document.querySelector(".detail-description p").textContent =
    product.Description;

  const detailTable =
    document.querySelector(".detail-info-table tbody") ||
    document.querySelector(".detail-info-table");
  detailTable.innerHTML = `
    <tr><th>Product Code:</th><td>${product.ProductCode}</td></tr>
    <tr><th>Category:</th><td>${product.CategoryName || " "}</td></tr>
    <tr><th>Stock Quantity:</th><td>${product.StockQuantity}</td></tr>
    <tr><th>Cost Price:</th><td>${formatCurrency(product.CostPrice)}</td></tr>
    <tr><th>Sell Price:</th><td>${formatCurrency(product.Price)}</td></tr>
    <tr><th>Material:</th><td>${product.Material || ""}</td></tr>
    <tr><th>Color:</th><td>${product.Color || ""}</td></tr>
    <tr><th>Dimension:</th><td>${product.Dimensions || ""}</td></tr>
    <tr><th>Weight:</th><td>${
      product.Weight ? product.Weight + " kg" : ""
    }</td></tr>
    <tr><th>Brand:</th><td>${product.Brand || " "}</td></tr>
    <tr><th>IsActive:</th><td>${
      product.IsActive === 1 ? "Currently for sale" : "Closed for sale"
    }</td></tr>
  `;
}

// 3. Thêm sp
function setupAddProductEvents() {
  const addModal = document.getElementById("ADDProductModal");
  const btnOpenAdd = document.querySelector(".btn-add");
  const btnCloseX = document.querySelector("#ADDProductModal .NUT-X");
  const btnCloseCancel = document.querySelector("#ADDProductModal .NUT-HUY");
  const btnSaveNew = document.getElementById("btn-save-new");

  if (btnOpenAdd) {
    btnOpenAdd.addEventListener("click", () => {
      clearAddForm();
      addModal.style.display = "flex";
      document.body.style.overflow = "hidden";
    });
  }

  const closeAddModal = () => {
    addModal.style.display = "none";
    document.body.style.overflow = "auto";
  };

  if (btnCloseX) btnCloseX.addEventListener("click", closeAddModal);
  if (btnCloseCancel) btnCloseCancel.addEventListener("click", closeAddModal);

  if (btnSaveNew) {
    btnSaveNew.addEventListener("click", async () => {
      const newProduct = {
        ProductName: document.getElementById("add-name").value,
        ProductCode: document.getElementById("add-code").value,
        CategoryID: document.getElementById("add-category").value,
        Price: document.getElementById("add-price").value,
        CostPrice: document.getElementById("add-cost-price").value,
        Description: document.getElementById("add-description").value,
        Material: document.getElementById("add-material").value,
        Color: document.getElementById("add-color").value,
        Dimensions: document.getElementById("add-dimensions").value,
        Weight: document.getElementById("add-weight").value,
        Brand: document.getElementById("add-brand").value,
        StockQuantity: document.getElementById("add-quantity").value,
        ImageURLs: document.getElementById("imageInput").value,
      };
      if (!newProduct.ProductName || !newProduct.ProductCode) {
        alert("Please enter the Product Name and Product Code!");
        return;
      }

      await createProduct(newProduct);
      closeAddModal();
    });
  }
}

async function createProduct(data) {
  try {
    const token = localStorage.getItem("token");
    // Bỏ qua check token nếu test local không có login
    // if (!token) { ... }

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (response.ok) {
      alert("Product added successfully!");
      fetchProducts();
    } else {
      alert("Error when adding: " + (result.message || "Unknown error"));
    }
  } catch (error) {
    console.error("Error adding product:", error);
    alert("Server connection error!");
  }
}

function clearAddForm() {
  document.getElementById("add-name").value = "";
  document.getElementById("add-code").value = "";
  document.getElementById("add-category").selectedIndex = 0;
  document.getElementById("add-price").value = "";
  document.getElementById("add-cost-price").value = "";
  document.getElementById("add-description").value = "";
  document.getElementById("add-material").value = "";
  document.getElementById("add-color").value = "";
  document.getElementById("add-dimensions").value = "";
  document.getElementById("add-weight").value = "";
  document.getElementById("add-brand").value = "";
  document.getElementById("add-quantity").value = "";
}

// 4. Sửa sp
function fillEditModal(product) {
  currentEditingId = product.ProductID;
  document.getElementById("edit-code").value = product.ProductCode || "";
  document.getElementById("edit-name").value = product.ProductName || "";
  document.getElementById("edit-category").value = product.CategoryID || "1";
  document.getElementById("edit-material").value = product.Material || "";
  document.getElementById("edit-cost-price").value = product.CostPrice || 0;
  document.getElementById("edit-price").value = product.Price || 0;
  document.getElementById("edit-color").value = product.Color || "";
  document.getElementById("edit-dimensions").value = product.Dimensions || "";
  document.getElementById("edit-weight").value = product.Weight || 0;
  document.getElementById("edit-quantity").value = product.StockQuantity || 0;
  document.getElementById("edit-brand").value = product.Brand || "";
  document.getElementById("edit-active").value =
    product.IsActive !== undefined ? product.IsActive : 1;
  document.getElementById("edit-description").value = product.Description || "";

  const previewImg = document.getElementById("edit-preview-img");
  let images = [];
  try {
    images = JSON.parse(product.ImageURLs);
  } catch (e) {
    images = ["default.png"];
  }
  const imagePath = "../User/";
  if (Array.isArray(images) && images.length > 0) {
    previewImg.src = imagePath + images[0];
  } else {
    previewImg.src = "#";
  }
}

function setupEditProductEvents() {
  const editModal = document.getElementById("editProductModal");
  const btnSave = document.querySelector("#editProductModal .btn-save");
  const btnCancel = document.querySelector("#editProductModal .btn-cancel");
  const btnClose = document.querySelector("#editProductModal .btn-edit-close");

  const closeEditModal = () => {
    editModal.style.display = "none";
    document.body.style.overflow = "auto";
    currentEditingId = null;
  };

  if (btnCancel) btnCancel.addEventListener("click", closeEditModal);
  if (btnClose) btnClose.addEventListener("click", closeEditModal);

  if (btnSave) {
    btnSave.addEventListener("click", async () => {
      if (!currentEditingId) return;
      const getValue = (id) => document.getElementById(id).value.trim();
      const getNumber = (id) => {
        const val = document.getElementById(id).value;
        return val === "" ? 0 : val;
      };

      const updatedData = {
        ProductName: getValue("edit-name"),
        ProductCode: getValue("edit-code"),
        CategoryID: getValue("edit-category"),
        Price: getNumber("edit-price"),
        CostPrice: getNumber("edit-cost-price"),
        Description: getValue("edit-description"),
        Material: getValue("edit-material"),
        Color: getValue("edit-color"),
        Dimensions: getValue("edit-dimensions"),
        Weight: getNumber("edit-weight"),
        StockQuantity: getNumber("edit-quantity"),
        Brand: getValue("edit-brand"),
        isActive: getValue("edit-active"),
        ImageURLs: "null", //NOTE, Đợi KTV Sửa
      };

      if (!updatedData.ProductName || !updatedData.ProductCode) {
        alert("Product Name and Code are required!");
        return;
      }

      await updateProduct(currentEditingId, updatedData);
      closeEditModal();
    });
  }
}

async function updateProduct(id, data) {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_URL}${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        // Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      alert("Product update successful!");
      fetchProducts();
    } else {
      alert("Update error: " + (result.message || "Unknown error"));
    }
  } catch (error) {
    console.error("Lỗi khi update:", error);
    alert("Server connection error during update!");
  }
}

// 5. Lọc sp
function setupFilterEvents() {
  const categoryInputs = document.querySelectorAll(".filter-category");
  categoryInputs.forEach((input) => {
    input.addEventListener("change", applyFilters);
  });

  const stockInputs = document.querySelectorAll('input[name="stock"]');
  stockInputs.forEach((input) => {
    input.addEventListener("change", applyFilters);
  });

  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }
}

function applyFilters() {
  const checkedCategories = Array.from(
    document.querySelectorAll(".filter-category:checked")
  ).map((input) => input.value.toLowerCase());

  const stockStatus = document.querySelector(
    'input[name="stock"]:checked'
  ).value;

  const keyword = document.getElementById("search-input")
    ? document.getElementById("search-input").value.toLowerCase()
    : "";

  const filteredProducts = allProducts.filter((product) => {
    const categoryMatch =
      checkedCategories.length === 0 ||
      (product.CategoryName &&
        checkedCategories.includes(product.CategoryName.toLowerCase()));

    let stockMatch = true;
    const stockQty = parseInt(product.StockQuantity) || 0;

    if (stockStatus === "low") {
      stockMatch = stockQty <= 5 && stockQty > 0;
    } else if (stockStatus === "out") {
      stockMatch = stockQty <= 0;
    } else if (stockStatus === "in") {
      stockMatch = stockQty > 0;
    }

    const nameMatch =
      product.ProductName.toLowerCase().includes(keyword) ||
      (product.ProductCode &&
        product.ProductCode.toLowerCase().includes(keyword));

    return categoryMatch && stockMatch && nameMatch;
  });

  currentFilteredList = filteredProducts;
  currentPage = 1;
  renderPaginatedTable();
}

document.addEventListener("DOMContentLoaded", () => {
  fetchProducts();
  setupAddProductEvents();
  setupEditProductEvents();
  setupFilterEvents();
});
