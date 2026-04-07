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
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', JSON.stringify(data.user));

        if (onLoginSuccess) {
          onLoginSuccess();
        }
      } else {
        setError(data.message || "Nom d'utilisateur ou mot de passe incorrect.");
      }
    } catch (err) {
      console.error('Erreur login:', err);
      setError("Erreur de connexion au serveur.");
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
            <h1 className="text-xl font-black tracking-tight text-slate-800 uppercase">
              Gestion <span className="text-fleet">Matériel</span>
            </h1>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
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
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">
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
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-fleet/10 focus:border-fleet focus:bg-white transition-all"
                  placeholder="votre identifiant"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">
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
                  className="w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-fleet/10 focus:border-fleet focus:bg-white transition-all"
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
              className="w-full bg-fleet hover:bg-fleet-dark text-white font-black py-3.5 rounded-[2rem] shadow-lg shadow-fleet/20 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 uppercase tracking-widest text-xs"
            >
              {loading ? (
                <CircularProgress size={20} className="text-white" />
              ) : (
                'Connexion'
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-50 text-center w-full">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
              SONABEL &copy; 2026<br />
              Direction des Services d'Information
            </p>
          </div>
        </div>

        <div className="mt-6 text-center text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-50">

        </div>
      </div>
    </div>
  );
};

export default Auth;
