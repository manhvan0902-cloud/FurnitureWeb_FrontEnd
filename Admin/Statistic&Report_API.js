const API_REVENUE_CHART_URL = "http://localhost:3000/api/orders/revenue-chart";
const API_URL = "http://localhost:3000/api/orders/total";
const API_ORDERS_URL = "http://localhost:3000/api/orders/total-orders";
const API_CUSTOMERS_URL = "http://localhost:3000/api/orders/total-customers";
const API_ALL_ORDERS_URL = "http://localhost:3000/api/admin/allOrders";

const dateFromInput = document.getElementById("dateFrom");
const dateToInput = document.getElementById("dateTo");
const kpiRevVal = document.getElementById("kpiRevVal");
const kpiOrdersVal = document.getElementById("kpiOrdersVal");
const kpiCustVal = document.getElementById("kpiCustVal");
const quickButtons = document.querySelectorAll(".quick-buttons button");

let revenueChartInstance = null;
let ordersChartInstance = null;

function formatDate(date) {
  const d = new Date(date);
  let month = "" + (d.getMonth() + 1);
  let day = "" + d.getDate();
  const year = d.getFullYear();

  if (month.length < 2) month = "0" + month;
  if (day.length < 2) day = "0" + day;

  return [year, month, day].join("-");
}

function setDateDefaults() {
  const today = new Date();
  const dateString = formatDate(today);
  dateFromInput.value = dateString;
  dateToInput.value = dateString;
}

//1.Hàm lấy doanh thu
async function fetchRevenue() {
  const startDate = dateFromInput.value;
  const endDate = dateToInput.value;

  if (!startDate || !endDate) {
    alert("Vui lòng chọn khoảng thời gian!");
    return;
  }

  try {
    kpiRevVal.innerText = "Đang tải...";

    const token = localStorage.getItem("token");
    const url = `${API_URL}?start_date=${startDate}&end_date=${endDate}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      kpiRevVal.innerText = "Phiên đăng nhập hết hạn";
      window.location.href = "/DangNhap.html";
      return;
    }

    const data = await response.json();
    if (data.success) {
      kpiRevVal.innerText = data.revenue;
    } else {
      kpiRevVal.innerText = "Lỗi";
    }
  } catch (error) {
    kpiRevVal.innerText = "Lỗi KN";
  }
}

//2.Hàm lấy slg đơn hàng
async function fetchOrders() {
  const startDate = dateFromInput.value;
  const endDate = dateToInput.value;

  if (!startDate || !endDate) return;

  try {
    kpiOrdersVal.innerText = "...";

    const token = localStorage.getItem("token");
    const url = `${API_ORDERS_URL}?start_date=${startDate}&end_date=${endDate}`;

    const response = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json();

    if (data.success) {
      kpiOrdersVal.innerText = data.total_orders;
    } else {
      kpiOrdersVal.innerText = "0";
    }
  } catch (error) {
    kpiOrdersVal.innerText = "Err";
  }
}

//3.Lấy tổng số lg khách hàng
async function fetchCustomers() {
  const startDate = dateFromInput.value;
  const endDate = dateToInput.value;

  if (!startDate || !endDate) return;

  try {
    kpiCustVal.innerText = "...";

    const token = localStorage.getItem("token");
    const url = `${API_CUSTOMERS_URL}?start_date=${startDate}&end_date=${endDate}`;

    const response = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json();
    if (data.success) {
      kpiCustVal.innerText = data.total_customers;
    } else {
      kpiCustVal.innerText = "0";
    }
  } catch (error) {
    console.error("Lỗi lấy khách hàng:", error);
    kpiCustVal.innerText = "Err";
  }
}

// 4 HÀM VẼ CẢ 2 BIỂU ĐỒ (Doanh thu & Đơn hàng)
async function fetchAndRenderCharts() {
  const startDate = dateFromInput.value;
  const endDate = dateToInput.value;

  if (!startDate || !endDate) return;

  try {
    const token = localStorage.getItem("token");
    const url = `${API_REVENUE_CHART_URL}?start_date=${startDate}&end_date=${endDate}`;

    const response = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const result = await response.json();

    if (result.success) {
      const chartData = result.data && result.data.data ? result.data.data : [];

      const labels = chartData.map((item) => item.label); // Trục X

      const revenueValues = chartData.map((item) =>
        parseFloat(item.report?.revenue || 0)
      );

      const orderValues = chartData.map((item) =>
        parseInt(item.report?.total_orders || 0)
      );

      renderRevenueChart(labels, revenueValues);
      renderOrdersChart(labels, orderValues);
    }
  } catch (error) {
    console.error("Lỗi tải dữ liệu biểu đồ:", error);
  }
}

function renderRevenueChart(labels, data) {
  const ctx = document.getElementById("chartRevenue").getContext("2d");

  if (revenueChartInstance) {
    revenueChartInstance.destroy();
  }

  revenueChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Doanh thu",
          data: data,
          borderColor: "#0d6efd",
          backgroundColor: "rgba(13, 110, 253, 0.1)",
          borderWidth: 2,
          pointBackgroundColor: "#fff",
          pointBorderColor: "#0d6efd",
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              let value = context.parsed.y;
              return new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(value);
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "#f0f0f0" },
        },
        x: {
          grid: { display: false },
        },
      },
    },
  });
}

function renderOrdersChart(labels, data) {
  const ctx = document.getElementById("chartOrders").getContext("2d");

  if (ordersChartInstance) {
    ordersChartInstance.destroy();
  }

  ordersChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Số đơn hàng",
          data: data,
          backgroundColor: "#0dcaf0",
          borderRadius: 4,
          barPercentage: 0.6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 },
          grid: { color: "#f0f0f0" },
        },
        x: {
          grid: { display: false },
        },
      },
    },
  });
}

// 5. Hàm lấy và hiển thị 5 đơn hàng gần nhất
async function fetchRecentOrders() {
  const tableBody = document.querySelector("#recentOrders tbody");

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(API_ALL_ORDERS_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();

    if (result.success) {
      const orders = result.data;

      const top5Orders = orders.slice(0, 5);

      top5Orders.forEach((order) => {
        const tr = document.createElement("tr");

        const dateObj = new Date(order.OrderDate);
        const formattedDate =
          dateObj.toLocaleDateString("vi-VN") +
          " " +
          dateObj.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          });

        tr.innerHTML = `
          <td>${order.OrderCode}</td>
          <td>${order.FullName}</td>
          <td>${formattedDate}</td>
          <td>${order.TotalAmount}$</td>
          <td><span class="status-badge ${order.Status.toLowerCase()}">${
          order.Status
        }</span></td>
        `;

        tableBody.appendChild(tr);
      });
    }
  } catch (error) {
    console.error("Lỗi lấy đơn hàng gần đây:", error);
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:red;">Lỗi tải dữ liệu</td></tr>`;
  }
}

quickButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelector(".quick-buttons button.active")
      ?.classList.remove("active");
    btn.classList.add("active");

    const range = parseInt(btn.getAttribute("data-range"));
    const today = new Date();
    const pastDate = new Date();

    if (range > 1) {
      pastDate.setDate(today.getDate() - range);
    }

    const toDate = formatDate(today);
    const fromDate = formatDate(pastDate);

    dateToInput.value = toDate;
    dateFromInput.value = fromDate;

    fetchRevenue();
    fetchOrders();
    fetchCustomers();
    fetchAndRenderCharts();
  });
});

function setupSidebarNavigation() {
  const navItems = document.querySelectorAll(".nav-item");

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      navItems.forEach((i) => i.classList.remove("active"));

      item.classList.add("active");

      const targetId = item.getAttribute("data-target");
      const targetSection = document.getElementById(targetId);

      if (targetSection) {
        const headerOffset = 80;
        const elementPosition = targetSection.getBoundingClientRect().top;
        const offsetPosition =
          elementPosition + window.pageYOffset - headerOffset;

        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  fetchRecentOrders();
  setupSidebarNavigation();
  const btn7Days = document.querySelector(
    '.quick-buttons button[data-range="7"]'
  );

  if (btn7Days) {
    btn7Days.click();
  } else {
    setDateDefaults();
    fetchRevenue();
    fetchOrders();
    fetchCustomers();
    fetchAndRenderCharts();
  }
});
