import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('All fields are required.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 rounded-sm bg-brand-700 text-white items-center justify-center mb-4">
            <BookOpen className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-textColor tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-mutedText">Start reading and analyzing research papers</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-sm bg-red-50 border border-red-200 text-xs text-statusDanger font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dr. Jane Doe"
            required
            autoComplete="name"
          />

          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane@university.edu"
            required
            autoComplete="email"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            helperText="Must be at least 8 characters long"
            required
            autoComplete="new-password"
          />

          <div className="pt-2">
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Create Account
            </Button>
          </div>
        </form>

        <div className="mt-8 pt-6 border-t border-borderColor text-center text-xs text-mutedText">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-500">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}
