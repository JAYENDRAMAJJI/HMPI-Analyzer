import React, { useState } from 'react';

// Configure API base URL like in Calculator.tsx
const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5002';

interface LoginProps {
  onSuccess: (user: any, token: string) => void;
  onNavigateToRegister?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSuccess, onNavigateToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      console.log('🚀 Attempting login to:', `${API_BASE}/api/auth/login`);
      
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      console.log('📡 Response status:', res.status);
      console.log('📡 Response ok:', res.ok);

      if (!res.ok) {
        const problem = await res.json().catch(() => ({}));
        throw new Error(problem?.message || `Login failed with status ${res.status}`);
      }

      const data = await res.json();
      console.log('📋 Response data:', data);
      
      if (!data.success || !data.data?.token) {
        throw new Error(data.message || 'Invalid server response');
      }

      const { user, token } = data.data;
      // Persist
      localStorage.setItem('hmpi_token', token);
      localStorage.setItem('hmpi_user', JSON.stringify(user));

      onSuccess(user, token);
    } catch (err: any) {
      console.error('❌ Login error:', err);
      
      // Better error messages for common issues
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError(`Cannot connect to server at ${API_BASE}. Please ensure the backend is running on port 5002.`);
      } else {
        setError(err?.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Login</h2>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        {error && (
          <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={`w-full px-4 py-2 rounded-lg text-white ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} transition-colors`}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      {/* Navigation to Register */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{' '}
          <button
            onClick={onNavigateToRegister}
            className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
          >
            Please register here
          </button>
        </p>
      </div>
    </div>
  );
};
