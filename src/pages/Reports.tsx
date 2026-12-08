
import { useEffect, useState } from "react";

import {
    getAllSales,
    getSalesReport,
    type AdminSale,
    type SalesReport,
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

export default function Reports() {
    const [sales, setSales] = useState<AdminSale[]>([]);
    const [report, setReport] = useState<SalesReport | null>(
        null
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        try {
            const [salesData, reportData] = await Promise.all([
                getAllSales(),
                getSalesReport(),
            ]);

            setSales(salesData);
            setReport(reportData);
            setError("");
        } catch (err) {
            console.error(err);
            setError(
                "No se pudieron cargar los reportes de ventas."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    if (loading) {
        return (
            <main className="reports-page">
                <p className="reports-message">
                    Cargando reportes...
                </p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="reports-page">
                <p className="reports-error">{error}</p>
            </main>
        );
    }

    const resumen = report?.resumen;

    return (
        <main className="reports-page">
            <section className="reports-heading">
                <h1>Reportes de ventas</h1>
                <p>
                    Revisa cuánto se ha vendido, quién compró y
                    los productos más vendidos.
                </p>
            </section>

            <section className="reports-summary">
                <article className="summary-card">
                    <span>Total vendido</span>
                    <strong>
                        ${formatPrice(resumen?.total_vendido ?? 0)}
                    </strong>
                </article>

                <article className="summary-card">
                    <span>Ventas</span>
                    <strong>
                        {resumen?.cantidad_ventas ?? 0}
                    </strong>
                </article>

                <article className="summary-card">
                    <span>Promedio por venta</span>
                    <strong>
                        ${formatPrice(resumen?.promedio_venta ?? 0)}
                    </strong>
                </article>

                <article className="summary-card">
                    <span>Productos vendidos</span>
                    <strong>
                        {resumen?.productos_vendidos ?? 0}
                    </strong>
                </article>
            </section>

            <section className="report-panel">
                <h2>Ventas por cliente</h2>

                {(report?.ventas_por_cliente.length ?? 0) === 0 ? (
                    <p className="report-empty">
                        Aún no hay ventas registradas.
                    </p>
                ) : (
                    <div className="report-table-wrap">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Cliente</th>
                                    <th>Correo</th>
                                    <th>Compras</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report?.ventas_por_cliente.map(
                                    (row) => (
                                        <tr
                                            key={`${row.cliente}-${row.email}`}
                                        >
                                            <td>{row.cliente}</td>
                                            <td>
                                                {row.email ?? "—"}
                                            </td>
                                            <td>{row.compras}</td>
                                            <td>
                                                $
                                                {formatPrice(
                                                    row.total
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="report-panel">
                <h2>Productos más vendidos</h2>

                {(report?.productos_mas_vendidos.length ??
                    0) === 0 ? (
                    <p className="report-empty">
                        Aún no hay productos vendidos.
                    </p>
                ) : (
                    <div className="report-table-wrap">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Producto</th>
                                    <th>Cantidad</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report?.productos_mas_vendidos.map(
                                    (row) => (
                                        <tr
                                            key={row.id_producto}
                                        >
                                            <td>{row.nombre}</td>
                                            <td>{row.cantidad}</td>
                                            <td>
                                                $
                                                {formatPrice(
                                                    row.total
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="report-panel">
                <h2>Historial de compras</h2>

                {sales.length === 0 ? (
                    <p className="report-empty">
                        Aún no hay compras registradas.
                    </p>
                ) : (
                    <div className="report-table-wrap">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Factura</th>
                                    <th>Cliente</th>
                                    <th>Fecha</th>
                                    <th>Artículos</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sales.map((sale) => (
                                    <tr key={sale.id_venta}>
                                        <td>#{sale.id_venta}</td>
                                        <td>
                                            {sale.cliente.nombre}
                                            <br />
                                            <small>
                                                {sale.cliente.email ??
                                                    "—"}
                                            </small>
                                        </td>
                                        <td>
                                            {formatDate(
                                                sale.fecha_venta
                                            )}
                                        </td>
                                        <td>
                                            {sale.cantidad_items}
                                        </td>
                                        <td>
                                            $
                                            {formatPrice(
                                                sale.total
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}
