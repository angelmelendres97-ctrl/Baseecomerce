import React, { useEffect } from "react";
import { Helmet } from "react-helmet";
import { Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, LogOut } from "lucide-react";
import Logo from "@/components/Logo";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { adminKeys, useLogout, useMe } from "./adminApi";
import LoginPage from "./LoginPage";
import { ProductList, PortfolioList } from "./ListPages";
import ProductForm from "./ProductForm";
import PortfolioForm from "./PortfolioForm";
import { ErrorBox, Spinner } from "./ui";

const NAV = [
  { to: "/admin/productos", label: "Productos" },
  { to: "/admin/portafolio", label: "Portafolio" },
];

/** Si cualquier llamada del panel responde 401, la sesión expiró: vuelve al login. */
const useSessionWatcher = () => {
  const qc = useQueryClient();
  useEffect(() => {
    const expire = (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) qc.setQueryData(adminKeys.me, null);
    };
    const offQueries = qc.getQueryCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "error" && event.query.queryKey[0] === "admin") {
        expire(event.action.error);
      }
    });
    const offMutations = qc.getMutationCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "error") expire(event.action.error);
    });
    return () => {
      offQueries();
      offMutations();
    };
  }, [qc]);
};

const AdminLayout = () => {
  const me = useMe();
  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  useSessionWatcher();

  if (me.isPending) return <Spinner />;
  if (me.isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-24">
        <ErrorBox message="No se pudo conectar con el servidor." onRetry={() => void me.refetch()} />
      </div>
    );
  }
  if (!me.data) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const handleLogout = () =>
    logout.mutate(undefined, { onSettled: () => navigate("/admin/login", { replace: true }) });

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b-[1.5px] border-[rgb(var(--line)/0.12)] bg-panel">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <NavLink to="/admin/productos" className="flex shrink-0 items-center gap-2.5">
            <Logo className="h-8 w-8" />
            <span className="font-display text-[15px] font-bold leading-none text-fg">
              CodeCima
              <span className="ml-2 hidden font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-brand sm:inline">
                Panel
              </span>
            </span>
          </NavLink>

          <nav aria-label="Secciones" className="ml-4 hidden gap-1 sm:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-navy text-white" : "text-soft hover:text-fg"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 text-sm font-medium text-soft hover:text-fg md:inline-flex"
            >
              Ver sitio <ExternalLink size={14} aria-hidden="true" />
            </a>
            <span className="hidden max-w-[220px] truncate text-sm text-soft lg:inline" title={me.data.email}>
              {me.data.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="inline-flex h-10 items-center gap-2 rounded-full border-[1.5px] border-[rgb(var(--line)/0.16)] px-4 text-sm font-semibold text-fg transition-colors hover:border-fg"
            >
              <LogOut size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Cerrar sesión</span>
              <span className="sr-only sm:hidden">Cerrar sesión</span>
            </button>
          </div>
        </div>

        {/* Navegación en móvil */}
        <nav aria-label="Secciones" className="grid grid-cols-2 gap-1 border-t-[1.5px] border-[rgb(var(--line)/0.08)] p-2 sm:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "rounded-full py-2 text-center text-sm font-medium",
                  isActive ? "bg-navy text-white" : "text-soft"
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
        <Outlet />
      </main>
    </div>
  );
};

const AdminApp = () => (
  <>
    <Helmet>
      <title>Panel administrativo | CodeCima</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<AdminLayout />}>
        <Route path="productos" element={<ProductList />} />
        <Route path="productos/nuevo" element={<ProductForm />} />
        <Route path="productos/:id" element={<ProductForm />} />
        <Route path="portafolio" element={<PortfolioList />} />
        <Route path="portafolio/nuevo" element={<PortfolioForm />} />
        <Route path="portafolio/:id" element={<PortfolioForm />} />
        <Route path="*" element={<Navigate to="/admin/productos" replace />} />
      </Route>
    </Routes>
  </>
);

export default AdminApp;
