/**
 * Écran de connexion.
 */
import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import logo from '../../assets/logo-sonabel.png';
import { useAuth } from '../../context/AuthContext';
import { messageErreur } from '../../lib/api';
import { Bandeau, Button, Field, Input } from '../../components/ui';
import { FiletInstitutionnel } from '../../components/layout/Sidebar';

export default function ConnexionPage() {
  const { user, connexion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [identifiants, setIdentifiants] = useState({ username: '', password: '' });
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const destination = (location.state && location.state.depuis && location.state.depuis.pathname) || '/';

  const soumettre = async (e) => {
    e.preventDefault();
    if (!identifiants.username.trim() || !identifiants.password) {
      setErreur('Saisissez votre identifiant et votre mot de passe.');
      return;
    }
    setErreur('');
    setChargement(true);
    try {
      await connexion(identifiants.username.trim(), identifiants.password);
      navigate(destination, { replace: true });
    } catch (error) {
      setErreur(messageErreur(error, 'Connexion impossible.'));
      setChargement(false);
    }
  };

  const modifier = (champ) => (e) => setIdentifiants((v) => ({ ...v, [champ]: e.target.value }));

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Panneau institutionnel */}
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-brand-900 p-10 text-white lg:flex">
        <FiletInstitutionnel className="absolute inset-x-0 top-0" />
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-16 items-center justify-center rounded bg-white p-1">
            <img src={logo} alt="" className="h-full w-full object-contain" />
          </div>
          <div className="leading-tight">
            <p className="font-bold tracking-wide">SONABEL</p>
            <p className="text-xs text-white/60">Société Nationale d'Électricité du Burkina</p>
          </div>
        </div>

        <div className="max-w-md">
          <h1 className="text-3xl font-semibold leading-tight">Gestion du parc matériel et des projets</h1>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Inventaire des équipements, suivi des affectations aux agents, aux services et aux projets,
            réception des marchés et traçabilité complète des mouvements.
          </p>
        </div>

        <p className="text-xs text-white/40">Application à usage interne. Accès réservé aux personnes habilitées.</p>
      </div>

      {/* Formulaire */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <img src={logo} alt="SONABEL" className="h-20 w-auto" />
            <p className="mt-3 text-sm text-slate-600">Gestion du parc matériel et des projets</p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-7 shadow-card">
            <h2 className="text-lg font-semibold text-slate-900">Connexion</h2>
            <p className="mt-1 text-sm text-slate-500">Identifiez-vous pour accéder à l'application.</p>

            <form onSubmit={soumettre} className="mt-6 space-y-4" noValidate>
              {searchParams.get('expiree') && !erreur && (
                <Bandeau ton="info">Votre session a expiré. Veuillez vous reconnecter.</Bandeau>
              )}
              {erreur && <Bandeau ton="danger">{erreur}</Bandeau>}

              <Field label="Identifiant">
                {(id) => (
                  <Input
                    id={id}
                    autoComplete="username"
                    autoFocus
                    value={identifiants.username}
                    onChange={modifier('username')}
                  />
                )}
              </Field>

              <Field label="Mot de passe">
                {(id) => (
                  <div className="relative">
                    <Input
                      id={id}
                      type={visible ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={identifiants.password}
                      onChange={modifier('password')}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setVisible((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                      aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                )}
              </Field>

              <Button type="submit" variante="primaire" icone={LogIn} chargement={chargement} className="w-full">
                Se connecter
              </Button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Mot de passe oublié : contactez l'administrateur de l'application.
          </p>
        </div>
      </div>
    </div>
  );
}
