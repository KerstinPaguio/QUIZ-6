import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import { login } from '../features/auth/authSlice';

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) navigate('/');
  }, [token, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email.trim() || !password.trim()) {
      setLocalError('Email and password are required.');
      return;
    }
    if (password.trim().length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    dispatch(login({ email: email.trim(), password: password.trim() }));
  };

  return (
    <Card className="mx-auto auth-card">
      <Card.Body>
        <h3 className="mb-3">Sign In</h3>
        {localError && <Alert variant="danger">{localError}</Alert>}
        {error && <Alert variant="danger">{typeof error === 'string' ? error : 'Login failed'}</Alert>}
        <Form onSubmit={submitHandler}>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Form.Group>
          <Button type="submit" disabled={loading} className="w-100">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </Form>
        <div className="mt-3">
          No account? <Link to="/register">Register</Link>
        </div>
      </Card.Body>
    </Card>
  );
};

export default SignIn;
