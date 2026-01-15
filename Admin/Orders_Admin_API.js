const API_URL = "http://localhost:3000/api/admin/allOrders";
let allOrdersData = [];
let currentFilteredOrders = [];

// Thêm biến phân trang
const ITEMS_PER_PAGE = 12; // 10 đơn hàng mỗi trang
let currentPage = 1;

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US");
}

function getStatusClass(status) {
  switch (status) {
    case "Completed":
      return "status-completed";
    case "Confirmed":
      return "status-confirmed";
    case "Shipping":
      return "status-shipping";
    case "Pending":
      return "status-pending";
    case "Returned":
      return "status-returned";
    case "Canceled":
      return "status-canceled";
    default:
      return "";
  }
}

async function fetchOrders() {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Bạn chưa đăng nhập! Vui lòng đăng nhập lại.");
      window.location.href = "DangNhap.html";
      return;
    }

    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      alert("Phiên đăng nhập hết hạn.");
      localStorage.removeItem("token");
      window.location.href = "DangNhap.html";
      return;
    }

    const result = await response.json();

    if (result.success) {
      allOrdersData = result.data;
      currentFilteredOrders = allOrdersData;
      renderPaginatedTable();
      setupFilterEvents();
    } else {
      console.error("Lỗi từ server:", result.message);
    }
  } catch (error) {
    console.error("Lỗi kết nối API:", error);
  }
}

// Hàm hiển thị bảng với phân trang
function renderPaginatedTable() {
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;

  const ordersToShow = currentFilteredOrders.slice(startIndex, endIndex);

  renderTable(ordersToShow);
  renderPaginationControls();
}

// Hàm render bảng
function renderTable(orders) {
  const tableBody = document.querySelector("table tbody");
  tableBody.innerHTML = "";

  if (!orders || orders.length === 0) {
    tableBody.innerHTML =
      "<tr><td colspan='8' style='text-align:center; padding: 20px;'>No matching orders were found.</td></tr>";
    return;
  }

  orders.forEach((order) => {
    const row = document.createElement("tr");
    row.innerHTML = `
        <td class="pointer" onclick="showOrderDetail(${order.OrderId})">
            ${order.OrderCode}
        </td>
        <td>${order.FullName}</td>
        <td>${formatDate(order.OrderDate)}</td>
        <td>${order.Phone}</td>
        <td>${order.ShippingAddress}</td>
        <td>${order.TotalAmount} $</td>
        <td><span class="status-badge ${getStatusClass(order.Status)}">${
      order.Status
    }</span></td>
        <td class="icon">
            <a href="Orders_Detail_Admin.html?id=${order.OrderId}">
                <i class="fa-solid fa-pen-to-square" id="Update"></i>
            </a>
        </td>
    `;
    tableBody.appendChild(row);
  });
}

// Hàm render điều khiển phân trang
function renderPaginationControls() {
  const paginationContainer = document.querySelector(".pagination");
  if (!paginationContainer) return;

  const totalPages = Math.ceil(currentFilteredOrders.length / ITEMS_PER_PAGE);
  paginationContainer.innerHTML = "";

  if (totalPages <= 0) return;

  // Nút Previous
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

  // Hiển thị các nút trang
  const maxVisiblePages = 5; // Số trang tối đa hiển thị
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  // Nút trang đầu tiên nếu không phải trang 1
  if (startPage > 1) {
    const firstBtn = document.createElement("button");
    firstBtn.textContent = "1";
    firstBtn.onclick = () => {
      currentPage = 1;
      renderPaginatedTable();
    };
    paginationContainer.appendChild(firstBtn);

    if (startPage > 2) {
      const ellipsis = document.createElement("span");
      ellipsis.textContent = "...";
      ellipsis.style.padding = "4px 10px";
      paginationContainer.appendChild(ellipsis);
    }
  }

  // Các nút trang
  for (let i = startPage; i <= endPage; i++) {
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

  // Nút trang cuối cùng nếu không phải trang cuối
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      const ellipsis = document.createElement("span");
      ellipsis.textContent = "...";
      ellipsis.style.padding = "4px 10px";
      paginationContainer.appendChild(ellipsis);
    }

    const lastBtn = document.createElement("button");
    lastBtn.textContent = totalPages;
    lastBtn.onclick = () => {
      currentPage = totalPages;
      renderPaginatedTable();
    };
    paginationContainer.appendChild(lastBtn);
  }

  // Nút Next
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

//3. lọc order
function filterOrders() {
  const searchInput = document.getElementById("searchInput");
  const searchText = searchInput ? searchInput.value.toLowerCase().trim() : "";

  const dateFromInput = document.getElementById("dateFrom");
  const dateToInput = document.getElementById("dateTo");

  const dateFrom =
    dateFromInput && dateFromInput.value ? new Date(dateFromInput.value) : null;
  const dateTo =
    dateToInput && dateToInput.value ? new Date(dateToInput.value) : null;

  if (dateTo) {
    dateTo.setHours(23, 59, 59, 999);
  }
  if (dateFrom) {
    dateFrom.setHours(0, 0, 0, 0);
  }

  const statusCheckboxes = document.querySelectorAll(
    "#statusFilterList input[type='checkbox']:checked"
  );
  const selectedStatuses = Array.from(statusCheckboxes).map((cb) => cb.value);

  const filteredData = allOrdersData.filter((order) => {
    const matchSearch =
      !searchText ||
      (order.OrderCode && order.OrderCode.toLowerCase().includes(searchText)) ||
      (order.FullName && order.FullName.toLowerCase().includes(searchText)) ||
      (order.Phone && order.Phone.includes(searchText));

    let matchDate = true;
    if (order.OrderDate) {
      const orderDate = new Date(order.OrderDate);
      if (dateFrom && orderDate < dateFrom) matchDate = false;
      if (dateTo && orderDate > dateTo) matchDate = false;
    }

    let matchStatus = true;
    if (selectedStatuses.length > 0) {
      matchStatus = selectedStatuses.includes(order.Status);
    }

    return matchSearch && matchDate && matchStatus;
  });

  currentFilteredOrders = filteredData;
  currentPage = 1; // Reset về trang đầu tiên khi lọc
  renderPaginatedTable();
}

function setupFilterEvents() {
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", filterOrders);
  }

  const dateFrom = document.getElementById("dateFrom");
  const dateTo = document.getElementById("dateTo");
  if (dateFrom) dateFrom.addEventListener("change", filterOrders);
  if (dateTo) dateTo.addEventListener("change", filterOrders);

  const statusCheckboxes = document.querySelectorAll(
    "#statusFilterList input[type='checkbox']"
  );
  statusCheckboxes.forEach((cb) => {
    cb.addEventListener("change", filterOrders);
  });
}

// 4. chi tiết order
async function showOrderDetail(orderId) {
  const detailUrl = `http://localhost:3000/api/orders/${orderId}`;
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(detailUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (result.success) {
      populateModal(result.data);
      openModal();
    } else {
      alert("Không thể lấy chi tiết đơn hàng: " + result.message);
    }
  } catch (error) {
    console.error("Lỗi lấy chi tiết:", error);
  }
}

function populateModal(data) {
  document.getElementById("modalOrderId").textContent =
    data.OrderCode || `${data.OrderId}`;
  document.querySelector(".order-info p").textContent =
    "Order date: " + data.OrderDate;

  const statusBtn = document.querySelector(".status button");
  if (statusBtn) {
    statusBtn.textContent = data.OrderStatus || data.Status;
    statusBtn.className =
      "status-badge " + getStatusClass(data.OrderStatus || data.Status);
  }

  const columns = document.querySelectorAll(".info-column");

  if (columns[0]) {
    const infoItem = columns[0].querySelector(".info-item");
    infoItem.innerHTML = `
            <strong>Customer: ${data.CustomerName || data.FullName}</strong>
            <p><i class="fa-solid fa-phone"></i> ${
              data.CustomerPhone || data.Phone
            }</p>
            <p><i class="fa-solid fa-envelope"></i> ${data.CustomerEmail}</p>
        `;
  }

  if (columns[1]) {
    const infoItem = columns[1].querySelector(".info-item");
    infoItem.innerHTML = `
            <strong>Receiver: ${data.CustomerName || data.FullName}</strong>
            <p><i class="fa-solid fa-phone"></i> ${
              data.CustomerPhone || data.Phone
            }</p>
            <p><i class="fa-solid fa-location-dot"></i> ${
              data.ShippingAddress
            }</p>
        `;
  }

  const itemsList = document.querySelector(".items-list");
  const headerRow = itemsList.querySelector(".item-row.header");
  itemsList.innerHTML = "";
  if (headerRow) itemsList.appendChild(headerRow);

  if (data.Items && data.Items.length > 0) {
    data.Items.forEach((item) => {
      const itemRow = document.createElement("div");
      itemRow.classList.add("item-row");
      itemRow.innerHTML = `
              <div class="product-info">
                  <a href="#">
                      <strong>${item.ProductName}</strong>
                      <p>Dimension: ${item.Dimensions}</p>
                      <p>Color: ${item.Color}</p>
                  </a>
              </div>
              <span>${item.UnitPrice} $</span>
              <span>${item.Quantity}</span>
              <span>${item.Subtotal} $</span>
          `;
      itemsList.appendChild(itemRow);
    });
  }

  const summaryRows = document.querySelectorAll(
    ".payment-summary .summary-row span:last-child"
  );
  if (summaryRows.length >= 3) {
    summaryRows[0].innerHTML = `<p>${data.Subtotally} $</p>`;
    summaryRows[1].innerHTML = `<p>${data.ShippingFee} $</p>`;
    summaryRows[2].innerHTML = `<strong>${data.TotalAmount} $</strong>`;
  }
}

function openModal() {
  const modal = document.getElementById("orderDetailModal");
  if (modal) {
    modal.style.display = "block";
    document.body.style.overflow = "hidden";
  }
}

function closeModal() {
  const modal = document.getElementById("orderDetailModal");
  if (modal) {
    modal.style.display = "none";
    document.body.style.overflow = "auto";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fetchOrders();

  const closeSpan = document.querySelector(".close");
  const closeBtn = document.querySelector(".btn-close");
  const modal = document.getElementById("orderDetailModal");

  if (closeSpan) closeSpan.onclick = closeModal;
  if (closeBtn) closeBtn.onclick = closeModal;
  window.onclick = function (event) {
    if (event.target == modal) {
      closeModal();
    }
  };
});
