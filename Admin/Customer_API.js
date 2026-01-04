let allCustomersData = [];
let currentEditingUserId = null;
document.addEventListener("DOMContentLoaded", function () {
  fetchCustomers();
  setupFormSubmit();
  setupFilters();
});

async function fetchCustomers() {
  const apiUrl = "http://localhost:3000/api/admin/allCustomer";
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập để xem danh sách khách hàng!");
    window.location.href = "DangNhap.html";
    return;
  }
  try {
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (result.success) {
      allCustomersData = result.data;
      renderCustomerTable(allCustomersData);
    } else {
      console.error("Không lấy được dữ liệu:", result.message);
    }
  } catch (error) {
    console.error("Lỗi kết nối đến API:", error);
  }
}
//1. lấy inf all customer
function renderCustomerTable(customers) {
  const tableBody = document.querySelector("table tbody");
  tableBody.innerHTML = "";

  if (customers.length === 0) {
    tableBody.innerHTML =
      "<tr><td colspan='6' style='text-align:center'>Không có dữ liệu</td></tr>";
    return;
  }
  customers.forEach((customer) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="pointer">${customer.UserID}</td>
      <td>${customer.FullName}</td>
      <td>${customer.Phone}</td>
      <td>${customer.Address}</td>
      <td>${customer.Email}</td>
      <td class="icon">
        <i class="fa-solid fa-pen-to-square" onclick="editCustomer(${customer.UserID})" title="Sửa" style="cursor: pointer;" id="Update"></i>
        &nbsp;&nbsp;&nbsp;
        <i class="fa-solid fa-trash" onclick="deleteCustomer(${customer.UserID})" title="Xóa" style="cursor: pointer;" id="Delete"></i>
      </td>
    `;
    tableBody.appendChild(row);
  });
}
//2. Điềm inf vào form sửa
function editCustomer(userId) {
  const customer = allCustomersData.find((c) => c.UserID == userId);
  currentEditingUserId = userId;

  if (customer) {
    const form = document.getElementById("customerForm");
    const inputs = form.querySelectorAll("input");

    if (inputs.length >= 5) {
      inputs[0].value = customer.FullName;
      inputs[1].value = customer.Phone;
      inputs[2].value = customer.Address;
      inputs[3].value = customer.Email;
      inputs[4].value = customer.CreatedAt;
    }
    document.getElementById("UpdateCustomerForm").style.display = "flex";
  }
}

//3. xóa customer
async function deleteCustomer(id) {
  if (!confirm("Bạn có chắc chắn muốn xóa khách hàng này không?")) {
    return;
  }

  const apiUrl = "http://localhost:3000/api/admin/deleteCustomer";
  const token = localStorage.getItem("token");

  try {
    const response = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ userId: id }),
    });

    const result = await response.json();

    if (result.success) {
      alert("Thành công: " + result.message);
      allCustomersData = result.data;
      renderCustomerTable(allCustomersData);
    } else {
      alert("Lỗi: " + (result.message || "Không thể xóa khách hàng"));
    }
  } catch (error) {
    console.error("Lỗi hệ thống:", error);
    alert("Lỗi kết nối đến Server khi xóa.");
  }
}

//4.Sửa inf customer
function setupFormSubmit() {
  const form = document.getElementById("customerForm");

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!currentEditingUserId) {
      alert("Không tìm thấy ID khách hàng cần sửa!");
      return;
    }

    const inputs = form.querySelectorAll("input");

    const updateData = {
      FullName: inputs[0].value,
      Phone: inputs[1].value,
      Address: inputs[2].value,
      Email: inputs[3].value,
    };

    const apiUrl = `http://localhost:3000/api/admin/updateCustomer/${currentEditingUserId}`;
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();

      if (result.success) {
        alert("Cập nhật thành công!");

        document.getElementById("UpdateCustomerForm").style.display = "none";
        currentEditingUserId = null;
        fetchCustomers();
      } else {
        alert("Thất bại: " + (result.message || "Lỗi không xác định"));
      }
    } catch (error) {
      console.error("Lỗi khi update:", error);
      alert("Lỗi kết nối đến Server.");
    }
  });

  const cancelBtn = document.querySelector(".cancel-btn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", function () {
      document.getElementById("UpdateCustomerForm").style.display = "none";
      currentEditingUserId = null;
    });
  }
}

//5.Lọc customer
function setupFilters() {
  const searchInput = document.getElementById("searchInput");

  function filterData() {
    const searchText = searchInput.value.toLowerCase().trim();

    const filteredCustomers = allCustomersData.filter((customer) => {
      const matchName =
        customer.FullName &&
        customer.FullName.toLowerCase().includes(searchText);
      const matchPhone = customer.Phone && customer.Phone.includes(searchText);

      return !searchText || matchName || matchPhone;
    });

    renderCustomerTable(filteredCustomers);
  }

  if (searchInput) {
    searchInput.addEventListener("input", filterData);
  }
}
