import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { signup, signin, type AuthUser } from '@/api/client';

type View = 'landing' | 'signin' | 'signup';

interface Props {
  onLogin: (user: AuthUser) => void;
  onGuest: () => void;
}

export default function AuthScreen({ onLogin, onGuest }: Props) {
  const [view, setView] = useState<View>('landing');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const resetForm = (nextView: View) => {
    setUsername('');
    setPassword('');
    setError('');
    setView(nextView);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = view === 'signup' ? await signup(username, password) : await signin(username, password);
      localStorage.setItem('token', user.token);
      localStorage.setItem('username', user.username);
      onLogin(user);
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (view === 'landing') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-6 p-10 bg-amber-200/80 backdrop-blur-sm rounded-2xl border-2 border-amber-400 shadow-xl max-w-sm w-full"
      >
        <div className="text-center">
          <div className="text-5xl mb-3">🏴‍☠️</div>
          <h2 className="text-2xl text-amber-900 mb-1">Welcome, Adventurer!</h2>
          <p className="text-amber-700 text-sm">Sign in to save your scores and climb the leaderboard.</p>
        </div>

        <div className="flex gap-3 w-full">
          <Button
            className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
            onClick={() => resetForm('signin')}
          >
            Sign In
          </Button>
          <Button
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-white"
            onClick={() => resetForm('signup')}
          >
            Sign Up
          </Button>
        </div>

        <div className="flex items-center gap-3 w-full">
          <div className="flex-1 border-t border-amber-400" />
          <span className="text-amber-600 text-sm">or</span>
          <div className="flex-1 border-t border-amber-400" />
        </div>

        <Button
          variant="outline"
          className="w-full border-amber-500 text-amber-700 hover:bg-amber-100"
          onClick={onGuest}
        >
          Play as Guest
        </Button>
        <p className="text-amber-600 text-xs text-center -mt-2">Scores won't be saved in guest mode</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      key={view}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5 p-10 bg-amber-200/80 backdrop-blur-sm rounded-2xl border-2 border-amber-400 shadow-xl max-w-sm w-full"
    >
      <h2 className="text-2xl text-amber-900 text-center">
        {view === 'signin' ? 'Sign In' : 'Create Account'}
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-amber-800 text-sm">Username</label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="your_username"
            autoFocus
            className="px-3 py-2 rounded-lg border border-amber-400 bg-amber-50 text-amber-900 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-amber-800 text-sm">Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••"
            className="px-3 py-2 rounded-lg border border-amber-400 bg-amber-50 text-amber-900 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-600 text-sm text-center bg-red-50 border border-red-200 rounded-lg px-3 py-2"
          >
            {error}
          </motion.p>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {loading ? 'Please wait…' : view === 'signin' ? 'Sign In' : 'Create Account'}
        </Button>
      </form>

      <div className="flex flex-col items-center gap-2 text-sm text-amber-700">
        {view === 'signin' ? (
          <button onClick={() => resetForm('signup')} className="underline hover:text-amber-900">
            Don't have an account? Sign up
          </button>
        ) : (
          <button onClick={() => resetForm('signin')} className="underline hover:text-amber-900">
            Already have an account? Sign in
          </button>
        )}
        <button onClick={() => resetForm('landing')} className="text-amber-500 hover:text-amber-700">
          ← Back
        </button>
      </div>
    </motion.div>
  );
}
