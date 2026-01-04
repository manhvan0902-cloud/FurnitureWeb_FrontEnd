const urlParams = new URLSearchParams(window.location.search);
const orderId = urlParams.get("id");

const API_URL = "http://localhost:3000/api";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function getOrderDetails() {
  const headers = getAuthHeaders();
  if (!headers) return;

  try {
    const fetchUrl = `${API_URL}/orders/${orderId}`;

    const response = await fetch(fetchUrl, {
      method: "GET",
      headers: headers,
    });

    const result = await response.json();

    const orderData = result.data;

    const orderCodeInput = document.getElementById("order-code");
    if (orderCodeInput) orderCodeInput.value = orderData.OrderCode || "";

    const statusSelect = document.getElementById("order-status");
    if (statusSelect) statusSelect.value = orderData.OrderStatus || "Pending";

    const paymentMethodSelect = document.getElementById("payment-method");
    if (paymentMethodSelect)
      paymentMethodSelect.value = orderData.PaymentMethod || "Cash";

    const addressInput = document.getElementById("shipping-address");
    if (addressInput) addressInput.value = orderData.ShippingAddress || "";

    const dateInput = document.getElementById("order-date");
    if (orderData.OrderDate && dateInput) {
      let dateValue = orderData.OrderDate;

      if (dateValue.includes("/")) {
        const parts = dateValue.split("/");
        if (parts.length === 3) {
          dateValue = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
      } else if (dateValue.includes("T")) {
        dateValue = dateValue.split("T")[0];
      }

      dateInput.value = dateValue;
    }

    document.getElementById("receiver-name").value =
      orderData.CustomerName || "";
    document.getElementById("receiver-phone").value =
      orderData.CustomerPhone || "";

    const items = orderData.Items || [];
    renderOrderItems(items);

    let total = orderData.TotalAmount;
    if (typeof total === "string") {
      total = parseFloat(total.replace(/\./g, "").replace(/,/g, ""));
    }
    renderPaymentSummary(orderData);
  } catch (error) {
    console.log("error");
  }
}

function renderOrderItems(items) {
  const tbody = document.getElementById("order-items-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  if (!items || items.length === 0) {
    tbody.innerHTML =
      "<tr><td colspan='6' style='text-align:center'>Không có sản phẩm nào</td></tr>";
    return;
  }

  items.forEach((item) => {
    let price = item.Price;
    if (typeof price === "string") price = parseFloat(price.replace(/\./g, ""));

    const quantity = parseInt(item.Quantity) || 0;
    const totalItemPrice = (price || 0) * quantity;

    const row = `
            <tr>
                <td>${item.ProductID || "N/A"}</td>
                <td>${item.ProductName || "Sản phẩm"}</td>
                <td style="text-align: center;">${quantity}</td>
                <td style="text-align: center;">${item.Color || "-"}</td>
                <td>${item.UnitPrice}$</td>
                <td>${item.Subtotal}$</td>
            </tr>
        `;
    tbody.innerHTML += row;
  });
}

function renderPaymentSummary(data) {
  const summaryContainer = document.querySelector(".payment-summary");
  if (!summaryContainer) return;

  const subTotal = data.Subtotally || "0";
  const shippingFee = data.ShippingFee || "0";
  const totalAmount = data.TotalAmount || "0";

  summaryContainer.innerHTML = `
      <div class="summary-row">
          <span>Tạm tính:</span>
          <span>${subTotal} $</span>
      </div>
      <div class="summary-row">
          <span>Phí vận chuyển:</span>
          <span>${shippingFee}$</span>
      </div>
      <div class="summary-row total">
          <span><strong>Tổng cộng:</strong></span>
          <span><strong>${totalAmount}$</strong></span>
      </div>
  `;
}
// CẬP NHẬT ĐƠN HÀNG
async function updateOrder() {
  const headers = getAuthHeaders();
  if (!headers) return;

  const orderCode = document.getElementById("order-code").value;
  const orderDateInput = document.getElementById("order-date").value;
  const status = document.getElementById("order-status").value;
  const paymentMethod = document.getElementById("payment-method").value;
  const shippingAddress = document.getElementById("shipping-address").value;

  const updateBody = {
    OrderCode: orderCode,
    OrderDate: `${orderDateInput} 00:00:00`,
    Status: status,
    PaymentMethod: paymentMethod,
    ShippingAddress: shippingAddress,
  };

  try {
    const response = await fetch(`${API_URL}/admin/updateOrder/${orderId}`, {
      method: "PUT",
      headers: headers,
      body: JSON.stringify(updateBody),
    });

    const result = await response.json();

    if (response.ok) {
      alert("Cập nhật đơn hàng thành công!");
      window.location.href = "Orders_Admin.html";
    } else {
      alert("Cập nhật thất bại: " + (result.message || "Lỗi không xác định"));
    }
  } catch (error) {
    alert("Lỗi kết nối Server khi cập nhật.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  getOrderDetails();
});

const btnSave = document.getElementById("btn-save");
if (btnSave) {
  btnSave.addEventListener("click", function (e) {
    e.preventDefault();
    updateOrder();
  });
}
