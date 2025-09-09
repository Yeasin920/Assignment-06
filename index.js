const BASE_URL = "https://openapi.programming-hero.com/api";

const categoryContainer = document.getElementById("left-section");
const cardContainer = document.getElementById("card-history");
const cartContainer = document.getElementById("right-section");

let cart = [];

/* -------------------------
   1. Load Categories
------------------------- */
async function loadCategories() {
  try {
    toggleSpinner(true);
    const res = await fetch(`${BASE_URL}/categories`);
    const data = await res.json();
    const categories = data.categories;

    categoryContainer.innerHTML = `
      <h2 class="font-semibold text-xl">Categories</h2>
      <button 
        onclick="loadAllTrees()" 
        id="all-btn"
        class="btn btn-wide bg-[#15803D] text-white rounded-md">All Trees</button>
    `;

    categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.className =
        "btn btn-wide bg-green-100 hover:bg-green-300 text-[#15803D] rounded-md block";
      btn.innerText = cat.category_name;
      btn.onclick = () => loadCategoryTrees(cat.category_id, btn);

      categoryContainer.appendChild(btn);
    });

    // Default load all plants
    loadAllTrees();
  } catch (err) {
    console.error("Error loading categories:", err);
  } finally {
    toggleSpinner(false);
  }
}

/* -------------------------
   2. Load All Plants
------------------------- */
async function loadAllTrees() {
  try {
    setActiveBtn(document.getElementById("all-btn"));
    toggleSpinner(true);
    const res = await fetch(`${BASE_URL}/plants`);
    const data = await res.json();
    displayCards(data.plants);
  } catch (err) {
    console.error("Error loading all trees:", err);
  } finally {
    toggleSpinner(false);
  }
}

/* -------------------------
   3. Load Category Trees
------------------------- */
async function loadCategoryTrees(id, btn) {
  try {
    setActiveBtn(btn);
    toggleSpinner(true);
    const res = await fetch(`${BASE_URL}/category/${id}`);
    const data = await res.json();
    displayCards(data.data);
  } catch (err) {
    console.error("Error loading category trees:", err);
  } finally {
    toggleSpinner(false);
  }
}

/* -------------------------
   4. Display Cards
------------------------- */
function displayCards(plants) {
  cardContainer.innerHTML = "";

  plants.forEach(plant => {
    const card = document.createElement("section");
    card.className = "bg-white w-full p-5 rounded-lg shadow-sm";

    card.innerHTML = `
      <figure><img src="${plant.image}" alt="${plant.name}" class="w-full h-40 object-cover rounded-lg"></figure>
      <h2 onclick="showDetails(${plant.id})" 
          class="font-semibold my-3 text-[#15803D] cursor-pointer hover:underline">${plant.name}</h2>
      <p>${plant.description.slice(0, 60)}...</p>
      <div class="flex justify-between my-2">
        <button class="btn btn-xs bg-[#CFF0DC] p-2 rounded-xl text-[#15803D]">${plant.category}</button>
        <h3>$${plant.price}</h3>
      </div>
      <button onclick="addToCart(${plant.id}, '${plant.name}', ${plant.price})" 
        class="btn btn-block bg-[#15803D] rounded-3xl text-white p-2 mt-3">Add to Cart</button>
    `;
    cardContainer.appendChild(card);
  });
}

/* -------------------------
   5. Modal (Tree Details)
------------------------- */
async function showDetails(id) {
  try {
    const res = await fetch(`${BASE_URL}/plant/${id}`);
    const data = await res.json();
    const plant = data;

    const modal = document.createElement("div");
    modal.className =
      "fixed inset-0 flex items-center justify-center bg-opacity-50 z-50";

    modal.innerHTML = `
      <div class="bg-white w-[400px] p-6 rounded-xl relative">
        <button onclick="this.parentElement.parentElement.remove()" class="absolute top-2 right-2 text-xl">❌</button>
        <img src="${plant.image}" alt="${plant.name}" class="w-full h-40 object-cover rounded-lg">
        <h2 class="font-bold text-2xl mt-4">${plant.name}</h2>
        <p class="mt-2">${plant.description}</p>
        <p class="mt-2 text-[#15803D] font-semibold">Category: ${plant.category}</p>
        <p class="mt-2 text-lg">Price: $${plant.price}</p>
      </div>
    `;
    document.body.appendChild(modal);
  } catch (err) {
    console.error("Error loading details:", err);
  }
}

/* -------------------------
   6. Cart Functions
------------------------- */
function addToCart(id, name, price) {
  cart.push({ id, name, price });
  renderCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  renderCart();
}

function renderCart() {
  cartContainer.innerHTML = `
    <h2 class="font-semibold text-xl">Your Cart</h2>
    <ul class="mt-4 space-y-2">
      ${cart
        .map(
          (item, i) => `
        <li class="flex justify-between items-center bg-gray-100 p-2 rounded">
          <span>${item.name} - $${item.price}</span>
          <button onclick="removeFromCart(${i})" class="text-red-500">❌</button>
        </li>`
        )
        .join("")}
    </ul>
    <hr class="my-3">
    <p class="font-bold">Total: $${cart.reduce(
      (sum, item) => sum + item.price,
      0
    )}</p>
  `;
}

/* -------------------------
   7. Loading Spinner
------------------------- */
function toggleSpinner(isLoading) {
  let spinner = document.getElementById("spinner");
  if (!spinner) {
    spinner = document.createElement("div");
    spinner.id = "spinner";
    spinner.className =
      "fixed inset-0 flex items-center justify-center bg-opacity-30 z-50";
    spinner.innerHTML = `<span class="loading loading-dots loading-xs"></span>`;
    document.body.appendChild(spinner);
  }
  spinner.style.display = isLoading ? "flex" : "none";
}

/* -------------------------
   8. Active Button State
------------------------- */
function setActiveBtn(btn) {
  const buttons = categoryContainer.querySelectorAll("button");
  buttons.forEach(b =>
    b.classList.remove("bg-[#15803D]", "text-white")
  );
  btn.classList.add("bg-[#15803D]", "text-white");
}

/* -------------------------
   Init
------------------------- */
loadCategories();
