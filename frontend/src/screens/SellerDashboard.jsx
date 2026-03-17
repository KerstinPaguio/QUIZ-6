import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Form, Row, Table } from 'react-bootstrap';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';

const defaultForm = {
  service_name: '',
  description: '',
  price: '',
  duration_of_service: '',
  sample_image: null,
};

const getApiErrorMessage = (err) => {
  const status = err?.response?.status;
  if (status === 401) return 'Session expired or unauthorized. Please log in again.';
  if (status === 403) return 'Only Seller accounts can manage services.';
  return err?.response?.data?.detail || 'Request failed. Please try again.';
};

const SellerDashboard = () => {
  const { token } = useSelector((state) => state.auth);
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadServices = useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await api.get('/services/manage/', authHeader(token));
      setServices(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, [token]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const changeHandler = (e) => {
    if (e.target.name === 'sample_image') {
      setFormData((prev) => ({ ...prev, sample_image: e.target.files[0] || null }));
    } else {
      setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.service_name.trim() || !formData.description.trim() || !formData.duration_of_service.trim()) {
      setError('All fields are required.');
      return;
    }
    if (Number(formData.price) <= 0) {
      setError('Price must be greater than 0.');
      return;
    }

    if (!token) {
      setError('Please log in first.');
      return;
    }

    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== null && v !== '') fd.append(k, v);
      });

      if (editingId) {
        await api.put(`/services/manage/${editingId}/`, fd, authHeader(token));
      } else {
        await api.post('/services/manage/', fd, authHeader(token));
      }

      setFormData(defaultForm);
      setEditingId(null);
      loadServices();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const editHandler = (service) => {
    setEditingId(service.id);
    setFormData({
      service_name: service.service_name,
      description: service.description,
      price: service.price,
      duration_of_service: service.duration_of_service,
      sample_image: null,
    });
  };

  const deleteHandler = async (id) => {
    try {
      await api.delete(`/services/manage/${id}/`, authHeader(token));
      loadServices();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <>
      <Row>
        <Col md={5}>
          <Card>
            <Card.Body>
              <h4>{editingId ? 'Edit Service' : 'Add New Service'}</h4>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={submitHandler}>
                <Form.Group className="mb-2">
                  <Form.Label>Service Name</Form.Label>
                  <Form.Control name="service_name" value={formData.service_name} onChange={changeHandler} required />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={changeHandler}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Price</Form.Label>
                  <Form.Control name="price" type="number" step="0.01" value={formData.price} onChange={changeHandler} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Duration of Service</Form.Label>
                  <Form.Control
                    name="duration_of_service"
                    value={formData.duration_of_service}
                    onChange={changeHandler}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Service Image</Form.Label>
                  <Form.Control
                    type="file"
                    name="sample_image"
                    accept="image/*"
                    onChange={changeHandler}
                  />
                  {!editingId && <Form.Text className="text-muted">Optional. Accepted: JPG, PNG, etc.</Form.Text>}
                  {editingId && <Form.Text className="text-muted">Leave empty to keep existing image.</Form.Text>}
                </Form.Group>
                <Button type="submit">{editingId ? 'Update Service' : 'Add Service'}</Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={7}>
          <h4>Your Services</h4>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}>
                  <td>{service.service_name}</td>
                  <td>₱{service.price}</td>
                  <td>{service.duration_of_service}</td>
                  <td>
                    <Button size="sm" variant="secondary" onClick={() => editHandler(service)}>
                      Edit
                    </Button>{' '}
                    <Button size="sm" variant="danger" onClick={() => deleteHandler(service.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>
    </>
  );
};

export default SellerDashboard;
