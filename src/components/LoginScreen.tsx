import React from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInAnonymously,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ShieldCheck, LogIn, Users, ArrowRight, Chrome } from 'lucide-react';

export default function LoginScreen() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSignUp, setIsSignUp] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<React.ReactNode>('');
  const [loading, setLoading] = React.useState(false);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please specify both email and password credentials.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(getFriendlyAuthError(err.code || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleInstantGuest = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      console.error(err);
      if (err.code && err.code.includes('operation-not-allowed')) {
        setErrorMsg(getFriendlyAuthError(err.code));
      } else {
        setErrorMsg('Failed to authorize automatic guest access. Try creating an account instead.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(getFriendlyAuthError(err.code || err.message));
    } finally {
      setLoading(false);
    }
  };

  const getFriendlyAuthError = (code: string) => {
    const projectId = auth.app?.options?.projectId;
    const authProvidersUrl = projectId 
      ? `https://console.firebase.google.com/project/${projectId}/authentication/providers`
      : 'https://console.firebase.google.com';

    if (code.includes('operation-not-allowed')) {
      return (
        <div className="space-y-2 text-left">
          <div className="font-mono text-xs font-black text-rose-600 uppercase">Provider Not Enabled</div>
          <p className="text-xs font-sans normal-case text-[#141414]/80 leading-snug">
            Email/Password or Anonymous authentication is not currently activated in your Firebase Authentication settings.
          </p>
          <div className="py-1">
            <a 
              href={authProvidersUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-block bg-[#141414] hover:bg-[#141414]/90 text-white px-3 py-1.5 text-[10px] font-mono tracking-wider font-extrabold uppercase border border-neutral-850"
            >
              Open Firebase Console ↗
            </a>
          </div>
          <p className="text-[10px] font-sans normal-case text-slate-500 leading-snug font-normal">
            Optionally, click <strong>Continue with Google</strong> below which is pre-authorized!
          </p>
        </div>
      );
    }
    if (code.includes('user-not-found')) return 'Account not found. Please register a new account.';
    if (code.includes('wrong-password')) return 'Incorrect account password.';
    if (code.includes('invalid-email')) return 'Invalid email format schema.';
    if (code.includes('email-already-in-use')) return 'This email is already registered to an existing account.';
    if (code.includes('weak-password')) return 'Password should be at least 6 characters.';
    return 'Authentication error occurred. Please try again.';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#E4E3E0] p-4 font-sans text-[#141414]" id="login-container">
      <div className="w-full max-w-md bg-white border-4 border-[#141414] rounded-none p-8 space-y-6 shadow-none">
        
        {/* Banner Logo */}
        <div className="text-center space-y-3">
          <div className="inline-flex border-4 border-[#141414] bg-[#F2F2F0] p-4 text-[#141414]">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter text-[#141414]">AIDOS Lead Finder</h1>
          <p className="text-xs font-bold uppercase tracking-widest opacity-70 max-w-[280px] mx-auto leading-relaxed">
            Secure client-qualification suite built exclusively for AIDOS Creations
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-white border-2 border-[#141414] text-red-650 rounded-none text-xs font-bold leading-relaxed uppercase tracking-wider font-mono">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-widest text-[#141414]">AIDOS Admin Email</label>
            <input
              type="email"
              className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none px-3 py-2 text-sm font-mono transition text-[#141414] outline-none"
              placeholder="administrator@aidos"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              id="auth-email-input"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-widest text-[#141414]">Access Key Password</label>
            <input
              type="password"
              className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none px-3 py-2 text-sm font-mono transition text-[#141414] outline-none"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              id="auth-password-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#141414] hover:bg-[#141414]/90 disabled:bg-slate-400 text-white font-black uppercase tracking-widest rounded-none px-4 py-3.5 text-xs transition flex items-center justify-center gap-2 border-2 border-[#141414] cursor-pointer"
            id="auth-submit-btn"
          >
            {loading ? (
              <span>Polishing credentials...</span>
            ) : isSignUp ? (
              <>
                Create Admin Account <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                Admin Login Secure <LogIn className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-xs font-bold uppercase tracking-wider text-[#141414] hover:underline cursor-pointer"
            disabled={loading}
            id="toggle-signup-mode-btn"
          >
            {isSignUp ? 'Already have an administrator account? Login' : 'Create new administrator workspace key'}
          </button>
        </div>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-[#141414]/20"></div>
          <span className="flex-shrink mx-3 text-[10px] text-[#141414]/50 font-black uppercase tracking-widest font-mono">Instant Gateway</span>
          <div className="flex-grow border-t border-[#141414]/20"></div>
        </div>

        {/* Google Sign-In */}
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          type="button"
          className="w-full bg-[#141414] hover:bg-black/90 text-white font-black uppercase tracking-widest rounded-none px-4 py-3 text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-[3px_3px_0px_0px_rgba(20,20,20,0.15)] active:translate-y-0.5 border-2 border-[#141414] font-mono"
          id="google-signin-btn"
        >
          <Chrome className="w-4 h-4 text-white" /> Continue with Google (Pre-Authorized)
        </button>

        {/* Guest access CTA */}
        <button
          onClick={handleInstantGuest}
          disabled={loading}
          className="w-full bg-white hover:bg-[#F2F2F0] text-[#141414] border-2 border-[#141414] font-black uppercase tracking-widest rounded-none px-4 py-3 text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-[3px_3px_0px_0px_rgba(20,20,20,1)] active:translate-y-0.5 active:shadow-[0px_0px_0px_0px_rgba(20,20,20,1)] font-mono"
          id="guest-access-btn"
        >
          <Users className="w-4 h-4" /> Enter Workspace as Guest
        </button>
      </div>
    </div>
  );
}
