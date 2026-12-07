
import api from "./api";

export interface Category {
    id_categoria: number;
    nombre: string | null;
    descripcion: string | null;
}

// Consultar todas las categorías
export async function getCategories() {
    const response = await api.get("/categories");
    return response.data;
}

// Registrar una categoría
export async function createCategory(data: {
    nombre: string;
    descripcion?: string | null;
}) {
    const response = await api.post("/categories", data);
    return response.data;
}
