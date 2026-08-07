// pages/auth/index.jsx
import React, { useState } from 'react';
import {
  AccountCircle,
  Lock as LockIcon,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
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
    <div className="h-screen w-screen overflow-hidden bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
        {/* Login Card */}
        <div className="bg-white rounded-[2rem] shadow-2xl p-8 border border-slate-100 flex flex-col items-center">
          {/* Logo and Header */}
          <div className="text-center mb-8 w-full">
            <div className="flex justify-center mb-6">
              <img
                src={sonabelLogo}
                alt="Logo SONABEL"
                className="h-20 w-auto object-contain"
              />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 uppercase">
              Gestion <span className="text-fleet">Matériel</span>
            </h1>
            <p className="text-xs font-medium text-slate-400 mt-1">
              Portail d'accès
            </p>
          </div>

          <form onSubmit={handleLogin} className="w-full space-y-5">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-[2rem] text-rose-600 text-xs font-bold animate-in slide-in-from-top-2">
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">
                Utilisateur
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-300 group-focus-within:text-fleet transition-colors">
                  <AccountCircle fontSize="small" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-slate-900 rounded-[2rem] text-sm font-bold placeholder:text-slate-400 focus:outline-none focus:border-fleet transition-colors"
                  placeholder="votre identifiant"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">
                Mot de passe
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-300 group-focus-within:text-fleet transition-colors">
                  <LockIcon fontSize="small" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full pl-11 pr-12 py-3.5 bg-white border-2 border-slate-900 rounded-[2rem] text-sm font-bold placeholder:text-slate-400 focus:outline-none focus:border-fleet transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-fleet transition-colors"
                >
                  {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-fleet hover:bg-fleet-dark text-white font-bold py-3.5 rounded-[2rem] shadow-lg shadow-fleet/20 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 uppercase tracking-wider text-xs"
            >
              {loading ? (
                <CircularProgress size={20} className="text-white" />
              ) : (
                'Connexion'
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-50 text-center w-full">
            <p className="text-sm font-medium text-slate-400 leading-relaxed">
              SONABEL &copy; 2026<br />
              Direction des Services d'Information
            </p>
          </div>
        </div>

        <div className="mt-6 text-center text-xs font-medium text-slate-400 opacity-50">

        </div>
      </div>
    </div>
  );
};

export default Auth;
