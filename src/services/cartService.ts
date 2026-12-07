
import api from "./api";

export async function getCart() {
    const response = await api.get("/cart");
    return response.data;
}

export async function addToCart(
    id_producto: number,
    cantidad: number
) {
    const response = await api.post("/cart/items", {
        id_producto,
        cantidad,
    });

    return response.data;
}

export async function updateCartItem(
    id: number,
    cantidad: number
) {
    const response = await api.patch(`/cart/items/${id}`, {
        cantidad,
    });

    return response.data;
}

export async function removeCartItem(id: number) {
    const response = await api.delete(`/cart/items/${id}`);
    return response.data;
}

export async function clearCart() {
    const response = await api.delete("/cart");
    return response.data;
}
