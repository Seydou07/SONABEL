// pages/auth/index.jsx
import React, { useState } from 'react';
import { User as UserIcon, Lock as LockIcon, Eye, EyeOff } from 'lucide-react';
import sonabelLogo from '../../assets/sonabel.png';

import api from '../../services/api';

const Auth = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { username, password });
      const data = response.data;

      localStorage.setItem('token', data.token);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify(data.user));

      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      console.error('Erreur login:', err);
      const msg = err.response?.data?.message || "Erreur de connexion au serveur.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 flex flex-col items-center">
          <div className="text-center mb-8 w-full">
            <div className="flex justify-center mb-6">
              <img
                src={sonabelLogo}
                alt="Logo SONABEL"
                className="h-20 w-auto object-contain"
              />
            </div>
            <h1 className="text-lg font-semibold text-slate-900">
              Gestion du parc matériel
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Portail d'accès
            </p>
          </div>

          <form onSubmit={handleLogin} className="w-full space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                Utilisateur
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon size={16} />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  className="w-full pl-9 pr-3.5 h-11 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-fleet focus:ring-2 focus:ring-fleet/15 transition-colors"
                  placeholder="votre identifiant"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                Mot de passe
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <LockIcon size={16} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full pl-9 pr-10 h-11 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-fleet focus:ring-2 focus:ring-fleet/15 transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-fleet transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-fleet hover:bg-fleet-dark text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          <div className="mt-8 pt-5 border-t border-slate-100 text-center w-full">
            <p className="text-sm text-slate-500 leading-relaxed">
              SONABEL &copy; 2026<br />
              Direction des Services d'Information
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
