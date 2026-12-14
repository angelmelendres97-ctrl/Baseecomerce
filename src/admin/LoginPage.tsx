import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Logo from "@/components/Logo";
import { errorMessage, useLogin, useMe } from "./adminApi";
import { Spinner } from "./ui";

const LoginPage = () => {
  const me = useMe();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;
  const target = from?.startsWith("/admin/") && from !== "/admin/login" ? from : "/admin/productos";

  if (me.isPending) return <Spinner />;
  if (me.data) return <Navigate to={target} replace />;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email: email.trim(), password }, { onSuccess: () => navigate(target, { replace: true }) });
  };

  return (
    <div className="brand-pattern flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="surface p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <Logo className="h-10 w-10" />
            <div>
              <p className="font-display text-lg font-bold leading-tight text-fg">CodeCima</p>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-brand">
                Panel administrativo
              </p>
            </div>
          </div>

          <h1 className="mt-8 text-2xl font-extrabold tracking-[-0.01em] text-fg">Iniciar sesión</h1>
          <p className="mt-1.5 text-sm text-soft">Gestiona los productos y el portafolio del sitio.</p>

          <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold text-fg">
                Correo
              </label>
              <div className="field">
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold text-fg">
                Contraseña
              </label>
              <div className="field py-0 pr-2">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="py-3.5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-soft hover:text-fg"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {login.isError && (
              <p role="alert" className="rounded-xl border-[1.5px] border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-800">
                {errorMessage(login.error)}
              </p>
            )}

            <button
              type="submit"
              disabled={login.isPending || !email || !password}
              className="btn-primary w-full disabled:pointer-events-none disabled:opacity-60"
            >
              {login.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              <span className="relative z-10">{login.isPending ? "Ingresando…" : "Ingresar"}</span>
            </button>
          </form>
        </div>
        <p className="mt-5 text-center text-xs text-soft">
          <a href="/" className="link-draw font-medium hover:text-fg">
            ← Volver al sitio
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
