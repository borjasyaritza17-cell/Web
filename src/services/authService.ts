
import api from "./api";

export interface AuthUser {
    id: number;
    first_name: string | null;
    last_name: string | null;
    email: string;
    roles: string[];
}

export async function loginUser(
    email: string,
    password: string
): Promise<AuthUser> {
    const response = await api.post("/auth/login", {
        email,
        password,
    });

    const result = response.data.data;

    sessionStorage.setItem(
        "access_token",
        result.access_token
    );

    sessionStorage.setItem(
        "user",
        JSON.stringify(result.user)
    );

    return result.user as AuthUser;
}

export async function getCurrentUser(): Promise<AuthUser> {
    const response = await api.get("/auth/me");
    return response.data.data;
}

// Lee el usuario guardado al iniciar sesión.
export function getStoredUser(): AuthUser | null {
    const raw = sessionStorage.getItem("user");

    if (!raw) {
        return null;
    }

    try {
        return JSON.parse(raw) as AuthUser;
    } catch {
        return null;
    }
}

export function isAdmin(user: AuthUser | null): boolean {
    return (user?.roles ?? []).some(
        (role) => role.toUpperCase() === "ADMIN"
    );
}

export function logoutUser() {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
}
