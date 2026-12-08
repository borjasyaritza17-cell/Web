
import { useEffect, useState } from "react";
import axios from "axios";

import {
    createProduct,
    deleteProduct,
    getProducts,
} from "../services/productService";
import { addToCart } from "../services/cartService";
import { getStoredUser, isAdmin } from "../services/authService";

interface Product {
    id_producto: number;
    nombre: string | null;
    precio: number | string;
    stock: number | null;
}

interface NewProductForm {
    nombre: string;
    precio: string;
    stock: string;
}

const emptyForm: NewProductForm = {
    nombre: "",
    precio: "",
    stock: "",
};

function getApiErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data as
            | {
                  error?: { message?: string; details?: unknown };
                  message?: string;
              }
            | undefined;

        return data?.error?.message ?? data?.message ?? fallback;
    }

    return fallback;
}

function formatPrice(value: number | string): string {
    return Number(value).toFixed(2);
}

export default function Products() {
    const user = getStoredUser();
    const admin = isAdmin(user);

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [addingId, setAddingId] = useState<number | null>(null);
    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");

    const [form, setForm] = useState<NewProductForm>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [quantities, setQuantities] = useState<
        Record<number, number>
    >({});
    const [deletingId, setDeletingId] = useState<number | null>(
        null
    );

    async function loadProducts() {
        const response = await getProducts();
        setProducts(response.data);
    }

    useEffect(() => {
        async function run() {
            try {
                await loadProducts();
            } catch (err) {
                console.error(err);
                setLoadError("No se pudieron cargar los productos.");
            } finally {
                setLoading(false);
            }
        }

        run();
    }, []);

    async function handleAddToCart(product: Product) {
        const quantity = quantities[product.id_producto] ?? 1;

        setAddingId(product.id_producto);
        setActionMessage("");
        setActionError("");

        try {
            await addToCart(product.id_producto, quantity);
            setActionMessage(
                `${quantity} × "${
                    product.nombre ?? "Producto"
                }" se agregó al carrito.`
            );
            setQuantities((current) => ({
                ...current,
                [product.id_producto]: 1,
            }));
        } catch (err) {
            setActionError(
                getApiErrorMessage(
                    err,
                    "No se pudo agregar el producto al carrito."
                )
            );
        } finally {
            setAddingId(null);
        }
    }

    async function handleDeleteProduct(product: Product) {
        const confirmed = window.confirm(
            `¿Seguro que quieres eliminar "${
                product.nombre ?? "este producto"
            }"?`
        );

        if (!confirmed) {
            return;
        }

        setDeletingId(product.id_producto);
        setActionMessage("");
        setActionError("");

        try {
            await deleteProduct(product.id_producto);
            setActionMessage("Producto eliminado correctamente.");
            await loadProducts();
        } catch (err) {
            setActionError(
                getApiErrorMessage(
                    err,
                    "No se pudo eliminar el producto. Puede tener compras asociadas."
                )
            );
        } finally {
            setDeletingId(null);
        }
    }

    async function handleCreateProduct(e: React.FormEvent) {
        e.preventDefault();
        setActionMessage("");
        setActionError("");
        setSaving(true);

        try {
            const precio = Number(form.precio);
            const stock = Number(form.stock);

            if (!form.nombre.trim()) {
                throw new Error("El nombre es obligatorio.");
            }
            if (!Number.isFinite(precio) || precio <= 0) {
                throw new Error("El precio debe ser mayor que 0.");
            }
            if (!Number.isInteger(stock) || stock < 0) {
                throw new Error("El stock debe ser un entero mayor o igual a 0.");
            }

            await createProduct({
                nombre: form.nombre.trim(),
                precio,
                stock,
            });

            setForm(emptyForm);
            setActionMessage("Producto agregado correctamente.");
            await loadProducts();
        } catch (err) {
            const message =
                err instanceof Error && !axios.isAxiosError(err)
                    ? err.message
                    : getApiErrorMessage(
                          err,
                          "No se pudo agregar el producto."
                      );
            setActionError(message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="products-page">
                <p className="products-message">
                    Cargando productos...
                </p>
            </main>
        );
    }

    if (loadError) {
        return (
            <main className="products-page">
                <p className="products-error">{loadError}</p>
            </main>
        );
    }

    return (
        <main className="products-page">
            <section className="products-heading">
                <h1>{admin ? "Administrar productos" : "Nuestros productos"}</h1>

                <p>
                    {admin
                        ? "Aquí puedes ver todos los productos y agregar nuevos."
                        : "Explora nuestra selección y encuentra lo que estás buscando."}
                </p>
            </section>

            {actionMessage && (
                <p className="products-success">{actionMessage}</p>
            )}

            {actionError && (
                <p className="products-error">{actionError}</p>
            )}

            {admin && (
                <section className="admin-panel">
                    <h2>Agregar nuevo producto</h2>

                    <form
                        className="admin-form"
                        onSubmit={handleCreateProduct}
                    >
                        <label className="admin-field">
                            <span>Nombre</span>
                            <input
                                type="text"
                                value={form.nombre}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        nombre: e.target.value,
                                    }))
                                }
                                placeholder="Ej. Camisa"
                                required
                            />
                        </label>

                        <label className="admin-field">
                            <span>Precio</span>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={form.precio}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        precio: e.target.value,
                                    }))
                                }
                                placeholder="0.00"
                                required
                            />
                        </label>

                        <label className="admin-field">
                            <span>Stock</span>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={form.stock}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        stock: e.target.value,
                                    }))
                                }
                                placeholder="0"
                                required
                            />
                        </label>

                        <button
                            type="submit"
                            className="admin-submit"
                            disabled={saving}
                        >
                            {saving ? "Guardando..." : "Agregar producto"}
                        </button>
                    </form>
                </section>
            )}

            {products.length === 0 ? (
                <section className="products-empty">
                    <h2>No hay productos disponibles</h2>
                    <p>
                        {admin
                            ? "Agrega el primer producto usando el formulario de arriba."
                            : "Pronto tendremos novedades para ti."}
                    </p>
                </section>
            ) : (
                <section className="products-grid">
                    {products.map((product) => {
                        const outOfStock =
                            product.stock !== null &&
                            product.stock <= 0;

                        return (
                            <article
                                className="product-card"
                                key={product.id_producto}
                            >
                                <div className="product-image-placeholder">
                                    <span>PRODUCTO</span>
                                </div>

                                <div className="product-information">
                                    <h2>
                                        {product.nombre ??
                                            "Producto sin nombre"}
                                    </h2>

                                    <p className="product-price">
                                        ${formatPrice(product.precio)}
                                    </p>

                                    {admin ? (
                                        <p className="product-stock">
                                            Stock:{" "}
                                            {product.stock ?? 0}
                                            {" · "}
                                            ID: {product.id_producto}
                                        </p>
                                    ) : (
                                        <p className="product-stock">
                                            {outOfStock
                                                ? "Agotado"
                                                : "Disponible"}
                                        </p>
                                    )}

                                    {!admin && (
                                        <>
                                            <div className="product-quantity">
                                                <label
                                                    htmlFor={`quantity-${product.id_producto}`}
                                                >
                                                    Cantidad
                                                </label>
                                                <input
                                                    id={`quantity-${product.id_producto}`}
                                                    type="number"
                                                    min={1}
                                                    max={
                                                        product.stock ??
                                                        undefined
                                                    }
                                                    value={
                                                        quantities[
                                                            product
                                                                .id_producto
                                                        ] ?? 1
                                                    }
                                                    onChange={(e) => {
                                                        const raw =
                                                            Number(
                                                                e.target
                                                                    .value
                                                            );
                                                        const max =
                                                            product.stock ??
                                                            Number.MAX_SAFE_INTEGER;
                                                        const value =
                                                            Number.isFinite(
                                                                raw
                                                            )
                                                                ? Math.max(
                                                                      1,
                                                                      Math.min(
                                                                          max,
                                                                          Math.floor(
                                                                              raw
                                                                          )
                                                                      )
                                                                  )
                                                                : 1;

                                                        setQuantities(
                                                            (
                                                                current
                                                            ) => ({
                                                                ...current,
                                                                [product.id_producto]:
                                                                    value,
                                                            })
                                                        );
                                                    }}
                                                    disabled={outOfStock}
                                                />
                                            </div>

                                            <button
                                                type="button"
                                                className="product-button"
                                                disabled={
                                                    outOfStock ||
                                                    addingId ===
                                                        product.id_producto
                                                }
                                                onClick={() =>
                                                    handleAddToCart(
                                                        product
                                                    )
                                                }
                                            >
                                                {outOfStock
                                                    ? "Agotado"
                                                    : addingId ===
                                                        product.id_producto
                                                      ? "Agregando..."
                                                      : "Agregar al carrito"}
                                            </button>
                                        </>
                                    )}

                                    {admin && (
                                        <button
                                            type="button"
                                            className="product-button product-delete"
                                            disabled={
                                                deletingId ===
                                                product.id_producto
                                            }
                                            onClick={() =>
                                                handleDeleteProduct(
                                                    product
                                                )
                                            }
                                        >
                                            {deletingId ===
                                            product.id_producto
                                                ? "Eliminando..."
                                                : "Eliminar producto"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </main>
    );
}
