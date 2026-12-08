import { Link, useLocation, useNavigate } from "react-router-dom";

import {
    getStoredUser,
    isAdmin,
    logoutUser,
} from "../services/authService";

export default function Header() {
    const location = useLocation();
    const navigate = useNavigate();

    // El login se muestra sin barra de navegación.
    if (location.pathname === "/login") {
        return null;
    }

    const user = getStoredUser();
    const admin = isAdmin(user);
    const displayName =
        user?.first_name?.trim() || user?.email || "Mi cuenta";

    function handleLogout() {
        logoutUser();
        navigate("/login", { replace: true });
    }

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/products" className="header-brand">
                    Tienda
                </Link>

                <nav className="navigation">
                    <Link to="/products">Productos</Link>

                    {admin ? (
                        <Link to="/reports">Reportes</Link>
                    ) : (
                        <>
                            <Link to="/cart">Carrito</Link>
                            <Link to="/purchases">Mis compras</Link>
                        </>
                    )}
                </nav>

                <div className="header-actions">
                    {admin && (
                        <span className="header-role">Administrador</span>
                    )}

                    {user ? (
                        <>
                            <span className="header-user">
                                {displayName}
                            </span>
                            <button
                                type="button"
                                className="header-logout"
                                onClick={handleLogout}
                            >
                                Salir
                            </button>
                        </>
                    ) : (
                        <Link to="/login">Mi cuenta</Link>
                    )}
                </div>
            </div>
        </header>
    );
}
