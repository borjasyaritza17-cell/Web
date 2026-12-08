
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import {
    getMyPurchases,
    type MyPurchases,
} from "../services/saleService";

function formatPrice(value: number): string {
    return Number(value).toFixed(2);
}

function formatDate(value: string | null): string {
    if (!value) {
        return "Sin fecha";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Sin fecha";
    }

    return date.toLocaleString("es-ES", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

export default function Purchases() {
    const [data, setData] = useState<MyPurchases | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const result = await getMyPurchases();
                setData(result);
            } catch (err) {
                console.error(err);

                if (
                    axios.isAxiosError(err) &&
                    err.response?.status === 403
                ) {
                    setError(
                        "Esta sección es solo para clientes."
                    );
                } else {
                    setError(
                        "No se pudieron cargar tus compras."
                    );
                }
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    if (loading) {
        return (
            <main className="purchases-page">
                <p className="purchases-message">
                    Cargando tus compras...
                </p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="purchases-page">
                <p className="purchases-error">{error}</p>
            </main>
        );
    }

    const compras = data?.compras ?? [];

    return (
        <main className="purchases-page">
            <section className="purchases-heading">
                <h1>Mis compras</h1>
                <p>
                    Aquí están tus facturas y el total de tus
                    compras.
                </p>
            </section>

            <section className="purchases-summary">
                <article className="summary-card">
                    <span>Total gastado</span>
                    <strong>
                        ${formatPrice(data?.total_gastado ?? 0)}
                    </strong>
                </article>

                <article className="summary-card">
                    <span>Compras realizadas</span>
                    <strong>{data?.total_compras ?? 0}</strong>
                </article>
            </section>

            {compras.length === 0 ? (
                <section className="purchases-empty">
                    <h2>Todavía no tienes compras</h2>
                    <p>
                        Cuando finalices una compra verás aquí
                        tu factura.
                    </p>
                    <Link
                        to="/products"
                        className="cart-link"
                    >
                        Ver productos
                    </Link>
                </section>
            ) : (
                <section className="purchase-list">
                    {compras.map((compra) => (
                        <article
                            className="purchase-card"
                            key={compra.id_venta}
                        >
                            <header className="purchase-header">
                                <div>
                                    <h2>
                                        Factura #{compra.id_venta}
                                    </h2>
                                    <p>
                                        {formatDate(
                                            compra.fecha_venta
                                        )}
                                    </p>
                                </div>

                                <strong className="purchase-total">
                                    ${formatPrice(compra.total)}
                                </strong>
                            </header>

                            <div className="purchase-items">
                                {compra.items.map(
                                    (item, index) => (
                                        <div
                                            className="purchase-item"
                                            key={`${compra.id_venta}-${item.id_producto}-${index}`}
                                        >
                                            <span>
                                                {item.nombre ??
                                                    "Producto"}
                                                {" × "}
                                                {item.cantidad}
                                            </span>
                                            <span>
                                                $
                                                {formatPrice(
                                                    item.subtotal
                                                )}
                                            </span>
                                        </div>
                                    )
                                )}
                            </div>
                        </article>
                    ))}
                </section>
            )}
        </main>
    );
}
