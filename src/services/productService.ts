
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

// Actualizar un producto (solo ADMIN)
export async function updateProduct(
    id: number,
    data: {
        nombre?: string;
        precio?: number;
        stock?: number;
    }
) {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
}

// Eliminar un producto (solo ADMIN)
export async function deleteProduct(id: number) {
    const response = await api.delete(`/products/${id}`);
    return response.data;
}
