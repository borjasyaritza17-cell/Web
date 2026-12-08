import type { ReactNode } from "react";
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
    useLocation,
} from "react-router-dom";

import Header from "./components/Header";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Purchases from "./pages/Purchases";
import Reports from "./pages/Reports";
import { getStoredUser, isAdmin } from "./services/authService";

// Protege las páginas que necesitan una sesión iniciada.
function RequireAuth({ children }: { children: ReactNode }) {
    const location = useLocation();
    const token = sessionStorage.getItem("access_token");

    if (!token) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname }}
            />
        );
    }

    return <>{children}</>;
}

// El carrito es solo para clientes.
function RequireCustomer({ children }: { children: ReactNode }) {
    const user = getStoredUser();

    if (isAdmin(user)) {
        return <Navigate to="/products" replace />;
    }

    return <>{children}</>;
}

// Los reportes son solo para administradores.
function RequireAdmin({ children }: { children: ReactNode }) {
    const user = getStoredUser();

    if (!isAdmin(user)) {
        return <Navigate to="/products" replace />;
    }

    return <>{children}</>;
}

function App() {
    return (
        <BrowserRouter>
            <Header />

            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/products" replace />}
                />
                <Route
                    path="/home"
                    element={<Navigate to="/products" replace />}
                />
                <Route
                    path="/products"
                    element={
                        <RequireAuth>
                            <Products />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/cart"
                    element={
                        <RequireAuth>
                            <RequireCustomer>
                                <Cart />
                            </RequireCustomer>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/purchases"
                    element={
                        <RequireAuth>
                            <RequireCustomer>
                                <Purchases />
                            </RequireCustomer>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/reports"
                    element={
                        <RequireAuth>
                            <RequireAdmin>
                                <Reports />
                            </RequireAdmin>
                        </RequireAuth>
                    }
                />
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<Navigate to="/products" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
