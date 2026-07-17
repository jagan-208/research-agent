import React, { useState } from 'react';

export default function SignupPage({ onSignupSuccess, onSwitchToLogin }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !email.trim() || !password) {
      setError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), email: email.trim(), password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Signup failed.');
      }

      onSignupSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center relative w-full h-screen bg-background">
      {/* Background glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-container/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-secondary-container/10 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="z-10 w-full max-w-md bg-surface-dim border border-outline-variant/30 p-xl rounded-2xl shadow-2xl flex flex-col gap-lg items-center">
        {/* Logo and Title */}
        <div className="flex flex-col items-center gap-sm mb-sm">
          <img 
            alt="AI Equity Research Terminal Logo" 
            className="w-16 h-16 object-contain" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmhsV0Ahj8GGSbQxyiET1sFQOgfsDUHgldRfFkiQaVJPH-CQhtTQ7r7i69hZHZhvEU76o_a0chGp2hTAkBJzr3A3kV4soufWy6zPPJqsRF0GtcfHAyL8oM9oUJ-3jYldEsZTUe9o5ziIJ-q8KRuI_EZf3VsnB1ah65LS1sxNuDMmBvdkHUjYUOo9VZ0__bZvjVyVG7fnmyLUmgQcBmX6x9Bz3u0BsQYW4upy6_3kXF2ZooqvTMRKnPQZeJvb3KY4imtLJkV4zqDhde"
          />
          <h1 className="font-display-ticker text-[24px] text-primary tracking-tight">Create Account</h1>
          <p className="font-body-mono text-[12px] text-on-surface-variant text-center">
            Sign up to access the agentic terminal.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-md">
          {error && (
            <div className="bg-error-container/20 text-error border border-error/50 px-sm py-xs rounded-md font-body-mono text-[12px] text-center">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-[10px] text-on-surface-variant ml-1">USERNAME</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant group-focus-within:text-primary transition-colors">person</span>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded-lg pl-10 pr-4 py-sm text-on-surface font-body-mono text-[14px] focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="johndoe"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-[10px] text-on-surface-variant ml-1">EMAIL</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant group-focus-within:text-primary transition-colors">mail</span>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded-lg pl-10 pr-4 py-sm text-on-surface font-body-mono text-[14px] focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="john@example.com"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-[10px] text-on-surface-variant ml-1">PASSWORD</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant group-focus-within:text-primary transition-colors">lock</span>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded-lg pl-10 pr-4 py-sm text-on-surface font-body-mono text-[14px] focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex flex-col gap-xs">
            <label className="font-label-caps text-[10px] text-on-surface-variant ml-1">CONFIRM PASSWORD</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant group-focus-within:text-primary transition-colors">lock</span>
              <input 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant rounded-lg pl-10 pr-4 py-sm text-on-surface font-body-mono text-[14px] focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="mt-sm w-full bg-primary/10 hover:bg-primary/20 text-primary py-sm rounded-lg font-label-caps text-[14px] border border-primary/30 transition-colors flex justify-center items-center gap-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[16px]">{isLoading ? 'hourglass_empty' : 'person_add'}</span>
            {isLoading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <p className="font-body-mono text-[12px] text-on-surface-variant">
          Already have an account?{' '}
          <button 
            onClick={onSwitchToLogin}
            className="text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
