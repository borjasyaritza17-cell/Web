
import api from "./api";

// Obtener todos los productos
export async function getProducts() {
    const response = await api.get("/products");
    return response.data;
}

// Agregar un producto nuevo (solo ADMIN)
export async function createProduct(product: {
    id_producto?: number;
    id_categoria?: number | null;
    nombre: string;
    precio: number;
    stock: number;
}) {
    const response = await api.post("/products", product);
    return response.data;
}
