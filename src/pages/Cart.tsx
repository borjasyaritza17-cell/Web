
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getCart,
    updateCartItem,
    removeCartItem,
    clearCart,
} from "../services/cartService";

interface CartItem {
    id_detalle_carrito: number;
    id_producto: number;
    nombre: string | null;
    precio: number;
    cantidad: number;
    subtotal: number;
}

interface CartData {
    items: CartItem[];
    total: number;
}

function formatPrice(value: number): string {
    return Number(value).toFixed(2);
}

export default function Cart() {
    const [cart, setCart] = useState<CartData>({
        items: [],
        total: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadCart() {
        try {
            const response = await getCart();
            setCart(response.data);
            setError("");
        } catch (err) {
            console.error(err);
            setError(
                "No se pudo cargar el carrito. Inicia sesión para continuar."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCart();
    }, []);

    async function changeQuantity(id: number, quantity: number) {
        if (quantity < 1) return;

        try {
            await updateCartItem(id, quantity);
            await loadCart();
        } catch (err) {
            console.error(err);
            setError("No se pudo actualizar la cantidad.");
        }
    }

    async function deleteItem(id: number) {
        try {
            await removeCartItem(id);
            await loadCart();
        } catch (err) {
            console.error(err);
            setError("No se pudo eliminar el producto.");
        }
    }

    async function emptyCart() {
        try {
            await clearCart();
            await loadCart();
        } catch (err) {
            console.error(err);
            setError("No se pudo vaciar el carrito.");
        }
    }

    if (loading) {
        return (
            <main className="cart-page">
                <p className="cart-loading">Cargando carrito...</p>
            </main>
        );
    }

    return (
        <main className="cart-page">
            <h1>Mi carrito</h1>

            {error && <p className="cart-error">{error}</p>}

            {cart.items.length === 0 ? (
                <section className="cart-empty">
                    <h2>Tu carrito está vacío</h2>
                    <p>
                        Cuando agregues productos,
                        aparecerán aquí.
                    </p>

                    <Link to="/products" className="cart-link">
                        Ver productos
                    </Link>
                </section>
            ) : (
                <>
                    <section className="cart-items">
                        {cart.items.map((item) => (
                            <article
                                className="cart-item"
                                key={item.id_detalle_carrito}
                            >
                                <div className="cart-item-info">
                                    <h2>
                                        {item.nombre ??
                                            "Producto sin nombre"}
                                    </h2>
                                    <p>
                                        Precio: $
                                        {formatPrice(item.precio)}
                                    </p>
                                    <p>
                                        Subtotal: $
                                        {formatPrice(item.subtotal)}
                                    </p>
                                </div>

                                <div className="cart-item-actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            changeQuantity(
                                                item.id_detalle_carrito,
                                                item.cantidad - 1
                                            )
                                        }
                                        disabled={item.cantidad <= 1}
                                    >
                                        -
                                    </button>

                                    <span>{item.cantidad}</span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            changeQuantity(
                                                item.id_detalle_carrito,
                                                item.cantidad + 1
                                            )
                                        }
                                    >
                                        +
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            deleteItem(
                                                item.id_detalle_carrito
                                            )
                                        }
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </article>
                        ))}
                    </section>

                    <section className="cart-summary">
                        <h2>
                            Total: ${formatPrice(cart.total)}
                        </h2>

                        <div className="cart-summary-actions">
                            <Link
                                to="/products"
                                className="cart-link"
                            >
                                Seguir comprando
                            </Link>

                            <button
                                type="button"
                                onClick={emptyCart}
                            >
                                Vaciar carrito
                            </button>
                        </div>
                    </section>
                </>
            )}
        </main>
    );
}
