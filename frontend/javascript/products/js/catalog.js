const API = "http://127.0.0.1:8000";

const grid = document.querySelector("#product-grid");
const resultCount = document.querySelector("#result-count");
const categorySelect = document.querySelector("#category");

const cartCount = document.querySelector(".cart-count");
let products = [];

const formatRupees = (amount) =>
    Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

function fillCategories(list) {
    const names = [...new Set(list.map((product) => product.category))].sort();

    for (const name of names) {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        categorySelect.append(option);
    }
}

function productCard(product) {
    const card = document.createElement("article");
    const inStock = product.stock > 0;

    card.className = "product-card";
    if (!inStock) {
        card.classList.add("is-out-of-stock");
    }
    card.dataset.id = product.id;
    card.dataset.price = product.price;
    card.dataset.category = product.category;
    card.dataset.rating = product.rating;

    card.innerHTML = `
        <img alt="" width="400" height="300">
        <div class="product-body">
            <p class="product-meta"></p>
            <h3></h3>
            <p class="rating"></p>
            <p class="price-row"><span class="price"></span></p>
            <p class="stock-label"></p>
            <button type="button" class="add-to-cart"></button>
        </div>
    `;

    const image = card.querySelector("img");
    image.src = `images/${product.image}`;
    image.alt = product.name;

    card.querySelector(".product-meta").textContent = `${product.brand} · ${product.category}`;
    card.querySelector("h3").textContent = product.name;

    const rating = card.querySelector(".rating");
    rating.textContent = `${product.rating} / 5`;
    rating.setAttribute("aria-label", `Rated ${product.rating} out of 5`);

    card.querySelector(".price").textContent = formatRupees(product.price);

    const stockLabel = card.querySelector(".stock-label");
    stockLabel.textContent = inStock ? `${product.stock} in stock` : "Out of stock";
    stockLabel.classList.add(inStock ? "in-stock" : "out-of-stock");

    const addButton = card.querySelector(".add-to-cart");
    addButton.textContent = inStock ? "Add to cart" : "Out of stock";
    addButton.disabled = !inStock;
    addButton.dataset.id = product.id;

    return card;
}

function renderProducts(list) {
    grid.replaceChildren();

    for (const product of list) {
        grid.append(productCard(product));
    }

    const count = grid.children.length;
    resultCount.textContent = count === 1 ? "1 product" : `${count} products`;
}

async function apiResult(response) {
    const body = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, body };
}

async function createCart() {
    const result = await apiResult(await fetch(`${API}/cart/createCart`, { method: "POST" }));
    if (!result.ok) {
        throw new Error(result.body.detail || "Could not create a cart");
    }
    localStorage.setItem("cart_id", String(result.body.id));
    return result.body.id;
}

async function refreshCartCount() {
    const cartId = localStorage.getItem("cart_id");
    if (!cartId) {
        cartCount.textContent = "0";
        return;
    }
    // const result = await apiResult(await fetch(`${API}/cart/getCart/${cartId}`));
    // const result = fetch(`${API}/cart/getCart/${cartId}`).then(response => response.json()).then(data => {
    //     return { ok: true, status: 200, body: data };
    // }).catch(error => {
    //     return { ok: false, status: 500, body: { detail: "Could not fetch cart" } };
    // }).finally(() => {
    //     // console.log("Cart fetch completed");
    // });
    const result = await apiResult(await fetch(`${API}/cart/getCart/${cartId}`));


    if (!result.ok || result.body.status !== "open") {
        localStorage.removeItem("cart_id");
        cartCount.textContent = "0";
        return;
    }
    const totalItems = result.body.items.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = String(totalItems);
}

async function addItem(cartId, productId) {
    return apiResult(await fetch(`${API}/cart/addCartItem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart_id: Number(cartId), product_id: productId, quantity: 1 })
    }));
}

async function addToCart(productId) {
    let cartId = localStorage.getItem("cart_id");
    if (!cartId) {
        cartId = await createCart();
    }
    let result = await addItem(cartId, productId);
    if (result.status === 400 && result.body.detail === "Cart is already checked out") {
        localStorage.removeItem("cart_id");
        cartId = await createCart();
        result = await addItem(cartId, productId);
    }
    if (!result.ok) {
        throw new Error(result.body.detail || "Could not add to cart");
    }
    await refreshCartCount();
}

// console.log("Hittingh api");
// console.log(fetch(`${API}/products/getProducts`));
// console.log(await fetch(`${API}/products/getProducts`));

async function loadProducts() {
    const result = await apiResult(await fetch(`${API}/products/getProducts`));
    if (!result.ok) {
        resultCount.textContent = "Could not load products";
        return;
    }
    products = result.body;
    fillCategories(products);
    renderProducts(products);
    await refreshCartCount();
}

loadProducts();


// event handling
const searchInput = document.querySelector("#search");
const sortInput = document.querySelector("#sort");

// Filtering and sorting
function visibleProducts() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;
    const sortValue = sortInput.value;

    const filteredProducts = products.filter(product => (category === "" || product.category === category)  && (product.name.toLowerCase().includes(query)))
    console.log("filtterdproducts:", filteredProducts);
    switch(sortValue) {
        case "price-asc":
            return filteredProducts.toSorted((a,b) => a.price - b.price);
        case "price-desc":
            return filteredProducts.toSorted((a,b) => b.price - a.price);
        case "rating":
            return filteredProducts.toSorted((a,b) => a.rating - b.rating);
        default:
            return filteredProducts;
    }


}

function renderFitleredProducts() {
    const filteredList = visibleProducts();

    renderProducts(filteredList);
}

searchInput.addEventListener("input", renderFitleredProducts);
sortInput.addEventListener("change", renderFitleredProducts);
categorySelect.addEventListener("change", renderFitleredProducts);

grid.addEventListener("click", async event => {
    const button = event.target.closest(".add-to-cart");
    if(!button || button.disabled) {
        return;
    }
    try {
        await addToCart(Number(button.dataset.id));
        button.textContent = "Added";
        button.classList.add("is-added");
    } catch (error) {
        button.textContent = error.message;
    }
})

/*
const element = documeent.querySeelector("#button")
element.addEventListener("click", callbackfucntion)

first argument -> "click" is the event type 
secodn argument -- event handler (a callback fucntion)
a handler always recieve event object with all details 

click. --> buttons , href, links
input --> whenever an input changes, for every stroke. --> live search , character enter in input
change --> select, checkbox, randio, a text iput losses focus after a chnage  --> dropdown, opptina, filters
submit --> a form is submitted
keydown --> a key is pressed 
scroll, resize --> the page is scrolling, the window is resizes 
*/
