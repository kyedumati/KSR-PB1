// utility functions or helper functions

// Dr. Asha Rao --> "AR"
export function getInitials(name) {
    return name
    .replace("Dr.", "")  // Asha Rao
    .split(" ") // ["Asha", "Rao"]
    .map((word) => word[0]) // ["A", "R"]
    .join("");
}


export function formatRupees(amount) {
    amount = Number(amount);
    return amount.toLocaleString("en-IN", {style: "currency", currency: "INR"});
}
