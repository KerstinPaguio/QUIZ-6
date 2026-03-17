import { useState } from 'react';
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import { register } from '../features/auth/authSlice';

const SignUp = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const [localError, setLocalError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    phone_number: '',
    first_name: '',
    last_name: '',
    location: '',
    gender: 'Male',
    password: '',
    confirm_password: '',
  });

  const changeHandler = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setLocalError('');
    const requiredFields = [
      'email',
      'username',
      'phone_number',
      'first_name',
      'last_name',
      'location',
      'gender',
      'password',
      'confirm_password',
    ];

    const missing = requiredFields.find((field) => !String(formData[field] || '').trim());
    if (missing) {
      setLocalError(`${missing.replace('_', ' ')} is required.`);
      return;
    }

    if (formData.password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setLocalError('Passwords do not match.');
      return;
    }

    const result = await dispatch(register(formData));
    if (!result.error) navigate('/login');
  };

  const parseError = () => {
    if (!error) return null;
    if (typeof error === 'string') return error;
    const firstKey = Object.keys(error)[0];
    return `${firstKey}: ${error[firstKey]}`;
  };

  return (
    <Card className="mx-auto">
      <Card.Body>
        <h3 className="mb-3">Sign Up</h3>
        {localError && <Alert variant="danger">{localError}</Alert>}
        {parseError() && <Alert variant="danger">{parseError()}</Alert>}
        <Form onSubmit={submitHandler}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>Email</Form.Label>
                <Form.Control name="email" type="email" value={formData.email} onChange={changeHandler} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>Username</Form.Label>
                <Form.Control name="username" value={formData.username} onChange={changeHandler} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>First Name</Form.Label>
                <Form.Control name="first_name" value={formData.first_name} onChange={changeHandler} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>Last Name</Form.Label>
                <Form.Control name="last_name" value={formData.last_name} onChange={changeHandler} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>Phone Number</Form.Label>
                <Form.Control name="phone_number" value={formData.phone_number} onChange={changeHandler} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>Location</Form.Label>
                <Form.Control name="location" value={formData.location} onChange={changeHandler} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>Gender</Form.Label>
                <Form.Select name="gender" value={formData.gender} onChange={changeHandler} required>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}></Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-2">
                <Form.Label>Password</Form.Label>
                <Form.Control name="password" type="password" value={formData.password} onChange={changeHandler} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Confirm Password</Form.Label>
                <Form.Control
                  name="confirm_password"
                  type="password"
                  value={formData.confirm_password}
                  onChange={changeHandler}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Button type="submit" disabled={loading} className="w-100 mt-2">
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </Form>
        <div className="mt-3">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>
      </Card.Body>
    </Card>
  );
};

export default SignUp;
