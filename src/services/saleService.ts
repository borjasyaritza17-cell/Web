
import api from "./api";

export interface SaleItem {
    id_producto: number | null;
    nombre: string | null;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
}

export interface Sale {
    id_venta: number;
    fecha_venta: string | null;
    total: number;
    items: SaleItem[];
    cantidad_items: number;
}

export interface AdminSale extends Sale {
    cliente: {
        nombre: string;
        email: string | null;
    };
}

export interface MyPurchases {
    compras: Sale[];
    total_compras: number;
    total_gastado: number;
}

export interface SalesReport {
    resumen: {
        total_vendido: number;
        cantidad_ventas: number;
        promedio_venta: number;
        productos_vendidos: number;
    };
    ventas_por_cliente: Array<{
        cliente: string;
        email: string | null;
        total: number;
        compras: number;
    }>;
    productos_mas_vendidos: Array<{
        id_producto: number;
        nombre: string;
        cantidad: number;
        total: number;
    }>;
}

// Finaliza la compra del carrito y genera la factura.
export async function checkoutSale(): Promise<Sale> {
    const response = await api.post("/sales/checkout");
    return response.data.data;
}

// Facturas del cliente autenticado.
export async function getMyPurchases(): Promise<MyPurchases> {
    const response = await api.get("/sales/mine");
    return response.data.data;
}

// Todas las compras (solo ADMIN).
export async function getAllSales(): Promise<AdminSale[]> {
    const response = await api.get("/sales");
    return response.data.data;
}

// Reporte de ventas (solo ADMIN).
export async function getSalesReport(): Promise<SalesReport> {
    const response = await api.get("/sales/report");
    return response.data.data;
}
