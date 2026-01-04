let currentFilters = {
  price: "all",
  colors: [],
};

function initFilters() {
  const priceRadios = document.querySelectorAll('input[name="price"]');
  priceRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
      currentFilters.price = this.value;
      applyFilters();
    });
  });
  const colorCircles = document.querySelectorAll(".color-circle");
  colorCircles.forEach((circle) => {
    circle.addEventListener("click", function () {
      const color = this.getAttribute("data-color");
      this.classList.toggle("selected");
      const index = currentFilters.colors.indexOf(color);
      if (index === -1) {
        currentFilters.colors.push(color);
      } else {
        currentFilters.colors.splice(index, 1);
      }
      applyFilters();
    });
  });
}

function applyFilters() {
  if (!window.allProducts || window.allProducts.length === 0) return;

  let filteredResults = [...window.allProducts];

  if (currentFilters.price !== "all") {
    filteredResults = filteredResults.filter((product) => {
      const price = parseFloat(product.Price);
      switch (currentFilters.price) {
        case "under-100":
          return price < 100;
        case "100-250":
          return price >= 100 && price <= 250;
        case "250-500":
          return price >= 250 && price <= 500;
        case "500-750":
          return price >= 500 && price <= 750;
        case "750-1000":
          return price >= 750 && price <= 1000;
        case "above-1000":
          return price > 1000;
        default:
          return true;
      }
    });
  }

  if (currentFilters.colors.length > 0) {
    filteredResults = filteredResults.filter((product) => {
      const pColor = (product.Color || "").toLowerCase();
      return currentFilters.colors.some((selectedColor) =>
        pColor.includes(selectedColor.toLowerCase())
      );
    });
  }
  if (typeof window.displayProducts === "function") {
    window.displayProducts(filteredResults);
  }
}
window.initFilters = initFilters;
window.applyFilters = applyFilters;
