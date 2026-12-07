const API = "http://127.0.0.1:8000";

const cartCount = document.querySelector(".cart-count");
const cartList = document.querySelector("#cart-list");
const cartMessage = document.querySelector("#cart-message");
const cartTotal = document.querySelector("#cart-total");
const placeOrderButton = document.querySelector("#place-order");

const formatRupees = (amount) =>
    Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

async function apiResult(response) {
    const body = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, body };
}

function showEmpty(message) {
    cartList.replaceChildren();
    cartTotal.textContent = "";
    placeOrderButton.hidden = true;
    cartMessage.textContent = message;
    cartCount.textContent = "0";
}

function renderCart(cart) {
    cartList.replaceChildren();
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = String(totalItems);

    if (cart.items.length === 0) {
        showEmpty("Your cart is empty");
        return;
    }

    cartMessage.textContent = totalItems === 1 ? "1 item" : `${totalItems} items`;
    cartTotal.textContent = `Total ${formatRupees(cart.total)}`;
    placeOrderButton.hidden = false;

    for (const item of cart.items) {
        const line = document.createElement("article");
        line.className = "cart-line";
        line.innerHTML = `
            <img alt="" width="96" height="72">
            <div>
                <h2></h2>
                <p class="price"></p>
                <p class="product-meta"></p>
            </div>
            <button type="button" class="remove-item">Remove</button>
        `;
        const image = line.querySelector("img");
        image.src = `images/${item.image}`;
        image.alt = item.name;
        line.querySelector("h2").textContent = item.name;
        line.querySelector(".price").textContent = formatRupees(item.line_total);
        line.querySelector(".product-meta").textContent = `${item.quantity} × ${formatRupees(item.price)}`;
        line.querySelector(".remove-item").dataset.id = item.product_id;
        cartList.append(line);
    }
}

async function loadCart() {
    const cartId = localStorage.getItem("cart_id");
    if (!cartId) {
        showEmpty("Your cart is empty");
        return;
    }
    const result = await apiResult(await fetch(`${API}/cart/getCart/${cartId}`));
    if (!result.ok || result.body.status !== "open") {
        localStorage.removeItem("cart_id");
        showEmpty("Your cart is empty");
        return;
    }
    renderCart(result.body);
}

cartList.addEventListener("click", async event => {
    const button = event.target.closest(".remove-item");
    if (!button) {
        return;
    }
    const cartId = localStorage.getItem("cart_id");
    const result = await apiResult(await fetch(`${API}/cart/removeCartItem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart_id: Number(cartId), product_id: Number(button.dataset.id) })
    }));
    if (!result.ok) {
        cartMessage.textContent = result.body.detail || "Could not remove the item";
        return;
    }
    renderCart(result.body);
});

placeOrderButton.addEventListener("click", async () => {
    const cartId = localStorage.getItem("cart_id");
    placeOrderButton.disabled = true;
    const result = await apiResult(await fetch(`${API}/orders/placeOrder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart_id: Number(cartId) })
    }));
    placeOrderButton.disabled = false;
    if (!result.ok) {
        cartMessage.textContent = result.body.detail || "Could not place the order";
        return;
    }
    localStorage.removeItem("cart_id");
    cartList.replaceChildren();
    cartTotal.textContent = "";
    placeOrderButton.hidden = true;
    cartCount.textContent = "0";
    cartMessage.textContent = `Order ${result.body.id} placed. Total ${formatRupees(result.body.total)}.`;
});

loadCart();
