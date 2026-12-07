
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";

import { loginUser } from "../services/authService";

function getLoginErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data as
            | {
                  error?: { message?: string };
                  message?: string;
              }
            | undefined;

        return (
            data?.error?.message ??
            data?.message ??
            "No se pudo iniciar sesión. Revisa tus datos."
        );
    }

    return "No se pudo iniciar sesión. Revisa tus datos.";
}

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Si ya hay una sesión activa, no mostramos el login otra vez.
    if (sessionStorage.getItem("access_token")) {
        return <Navigate to="/products" replace />;
    }

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await loginUser(email, password);
            navigate("/products", { replace: true });
        } catch (err) {
            setError(getLoginErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-page">
            <section className="login-container">
                <span className="login-label">BIENVENIDO</span>

                <h1>Inicia sesión</h1>

                <form onSubmit={handleLogin}>
                    <div className="login-field">
                        <label htmlFor="email">
                            Correo electrónico
                        </label>
                        <input
                            id="email"
                            type="email"
                            placeholder="tucorreo@ejemplo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="login-field">
                        <label htmlFor="password">
                            Contraseña
                        </label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Ingresa tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <p className="login-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? "Ingresando..." : "Ingresar"}
                    </button>
                </form>

                <p className="login-footer">
                    Tu tienda, todo en un solo lugar.
                </p>
            </section>
        </main>
    );
}
