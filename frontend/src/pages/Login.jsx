import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useClub } from "@/context/ClubContext";
import { api, errMsg } from "@/lib/api";

export default function Login() {
  const { user, login, setUser } = useAuth();
  const { club } = useClub();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isRecovering, setIsRecovering] = useState(false);
  const [busy, setBusy] = useState(false);
  const mustChangePassword = Boolean(user?.passwordResetRequired);

  if (user && !mustChangePassword) return <Navigate to={user.role === "admin" ? "/admin" : "/membro"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      if (isRecovering) {
        const { data } = await api.post("/auth/password-reset/request", { email });
        setNotice(data.message);
        return;
      }

      const u = await login(email, password);
      if (!u.passwordResetRequired) {
        nav(u.role === "admin" ? "/admin" : "/membro");
      }
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const submitNewPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (newPassword !== passwordConfirmation) {
      setError("As senhas não conferem.");
      return;
    }

    setBusy(true);
    try {
      await api.post("/auth/password-reset/confirm", { password: newPassword });
      const updatedUser = { ...user, passwordResetRequired: false };
      setUser(updatedUser);
      nav(updatedUser.role === "admin" ? "/admin" : "/membro");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const startRecovery = () => {
    setIsRecovering(true);
    setNotice("");
    setError("");
  };

  const cancelRecovery = () => {
    setIsRecovering(false);
    setNotice("");
    setError("");
  };

  return (
    <div className="asphalt min-h-screen grid lg:grid-cols-2" data-testid="login-page">
      <div className="relative hidden lg:flex items-center justify-center overflow-hidden border-r border-white/10">
        <div className="headlight" />
        <div className="road" />
        <motion.img initial={{ x: -200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 45 }}
          src={club.logo_url} alt={club.club_name} className="relative w-[26rem] rounded-[2rem] border border-white/10 shadow-2xl" />
      </div>
      <div className="flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md card-metal p-8 sm:p-10">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors" data-testid="login-back-link"><ArrowLeft size={16} /> Voltar ao club</Link>
          <img src={club.logo_url} alt="" className="lg:hidden h-20 w-20 rounded-full mt-6 object-cover" />
          <h1 className="font-display text-4xl font-black uppercase mt-6 leading-none">
            {mustChangePassword ? "Crie sua nova senha" : isRecovering ? "Recuperar senha" : "Ligue o motor"}
          </h1>
          <p className="text-zinc-400 mt-2 text-sm">
            {mustChangePassword
              ? "Sua senha temporária foi validada. Escolha uma nova senha para continuar."
              : isRecovering
                ? "Informe seu e-mail e enviaremos uma senha temporária, se houver uma conta cadastrada."
                : `Acesso exclusivo para membros e administração do ${club.club_name}.`}
          </p>
          {mustChangePassword ? (
            <form onSubmit={submitNewPassword} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="new-password">Nova senha</Label>
                <Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="h-12 bg-black/30" data-testid="login-new-password-input" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-confirmation">Confirme a nova senha</Label>
                <Input id="password-confirmation" type="password" autoComplete="new-password" minLength={8} required value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} className="h-12 bg-black/30" data-testid="login-password-confirmation-input" />
              </div>
              {error && <p className="text-sm text-red-400" data-testid="login-error">{error}</p>}
              <button disabled={busy} className="btn-rev w-full h-12 flex items-center justify-center gap-2 disabled:opacity-60" data-testid="login-change-password-button">
                <KeyRound size={18} /> {busy ? "Salvando..." : "Criar nova senha"}
              </button>
            </form>
          ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 bg-black/30" data-testid="login-email-input" />
            </div>
            {!isRecovering && <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 bg-black/30" data-testid="login-password-input" />
            </div>}
            {error && <p className="text-sm text-red-400" data-testid="login-error">{error}</p>}
            {notice && <p className="text-sm text-emerald-400" role="status" data-testid="login-reset-notice">{notice}</p>}
            <button disabled={busy} className="btn-rev w-full h-12 flex items-center justify-center gap-2 disabled:opacity-60" data-testid={isRecovering ? "login-reset-submit-button" : "login-submit-button"}>
              <KeyRound size={18} /> {busy ? "Aguarde..." : isRecovering ? "Enviar senha temporária" : "Entrar"}
            </button>
            {isRecovering ? (
              <button type="button" onClick={cancelRecovery} className="w-full text-sm text-zinc-400 hover:text-white transition-colors" data-testid="login-back-to-signin-button">Voltar ao login</button>
            ) : (
              <>
                <button type="button" onClick={startRecovery} className="w-full text-sm text-zinc-400 hover:text-white transition-colors" data-testid="login-forgot-password-link">Esqueceu sua senha?</button>
                <p className="text-xs text-zinc-500 text-center">Ainda não tem acesso? Fale com a administração do club.</p>
              </>
            )}
          </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
