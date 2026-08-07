import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import bullImg from '../assets/brahman-bull.png';
import logoImg from '../assets/agrogestor-logo.png';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/login', { username, password });
      login(res.data.token, res.data.usuario);
      navigate('/');
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Usuario o contraseña incorrectos');
      } else if (err.response?.status === 422) {
        setError('Por favor complete todos los campos');
      } else {
        setError('Error de conexión con el servidor');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Left Panel - Illustration */}
      <div className="hidden lg:flex lg:w-[45%] relative items-center justify-center overflow-hidden">
        {/* Organic blob shape background */}
        <div className="absolute inset-0 flex items-end justify-center">
          <div className="absolute bottom-0 left-0 w-[110%] h-[85%] bg-surface-container rounded-tr-[40%] rounded-tl-[10%]"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center px-12">
          <img
            src={bullImg}
            alt="Brahman Bull Illustration"
            className="w-[380px] h-auto object-contain drop-shadow-lg"
          />
          <h2 className="mt-8 text-headline-lg text-on-surface text-center font-bold tracking-tight">
            Excelencia en Genética y<br />Ganadería
          </h2>
        </div>

        {/* Footer copyright */}
        <p className="absolute bottom-6 left-8 text-caption text-on-surface-variant">
          &copy; 2024 Agrogestor. All rights reserved.
        </p>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-16">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img
              src={logoImg}
              alt="AgroGestor Logo"
              className="w-16 h-16 rounded-xl object-contain shadow-sm border border-outline-variant/20"
            />
          </div>

          {/* Heading */}
          <div className="text-center mb-10">
            <h1 className="text-headline-lg text-on-surface font-bold tracking-tight">
              Bienvenido de nuevo
            </h1>
            <p className="mt-2 text-caption text-on-surface-variant uppercase tracking-widest font-medium">
              Por favor, inicie sesión para continuar
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-5 px-4 py-3 bg-error-container text-on-error-container rounded-lg text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">error</span>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username / Email */}
            <div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nombre de usuario o Email"
                required
                className="w-full px-4 py-3.5 bg-surface-lowest border border-outline-variant/60 rounded-lg text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                required
                className="w-full px-4 py-3.5 bg-surface-lowest border border-outline-variant/60 rounded-lg text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-on-surface transition-colors"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                <span className="material-symbols-outlined text-xl">
                  {showPassword ? 'visibility' : 'visibility_off'}
                </span>
              </button>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/30 accent-primary"
                />
                <span className="text-body-md text-on-surface">Recordarme</span>
              </label>
              <button
                type="button"
                className="text-body-md font-semibold text-on-surface hover:text-primary transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary text-on-primary text-label-md font-bold uppercase tracking-wider rounded-lg hover:bg-primary-container hover:text-on-primary-container shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin"></span>
              )}
              {loading ? 'Verificando...' : 'Iniciar Sesión'}
            </button>
          </form>

          {/* Register link */}
          <div className="mt-8 pt-6 border-t border-outline-variant/30 text-center">
            <p className="text-body-md text-on-surface-variant">
              ¿No tienes una cuenta?{' '}
              <button className="font-semibold text-on-surface hover:text-primary transition-colors">
                Solicitar acceso
              </button>
            </p>
          </div>

          {/* Mobile-only illustration hint */}
          <div className="lg:hidden mt-10 text-center">
            <p className="text-caption text-on-surface-variant italic">
              Excelencia en Genética y Ganadería
            </p>
            <p className="mt-2 text-caption text-outline">
              &copy; 2024 Agrogestor. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
