import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Row } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

import api from '../api/axios';

const DetailScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get(`/services/${id}/`);
      setService(data);
    };
    load();
  }, [id]);

  if (!service) return <p>Loading...</p>;

  return (
    <Card>
      <Card.Body>
        <Row>
          <Col md={5}>
            {service.sample_image && (
              <img src={service.sample_image} alt={service.service_name} className="img-fluid rounded" />
            )}
          </Col>
          <Col md={7}>
            <h3>{service.service_name}</h3>
            {statusMessage && <Alert variant="info">{statusMessage}</Alert>}
            <p>{service.description}</p>
            <p>Rating: {service.rating}</p>
            <p>Price: ₱{service.price}</p>
            <p>Duration: {service.duration_of_service}</p>
            <p>Expert: {service.expert_name}</p>
            {!token && <Alert variant="warning">Please sign in to avail this service.</Alert>}
            {token && user?.role !== 'User' && (
              <Alert variant="warning">Only users can avail services.</Alert>
            )}
            {token && !service.seller_merchant_id && (
              <Alert variant="warning">Seller PayPal merchant ID is not set yet.</Alert>
            )}

            {token && user?.role === 'User' && service.seller_merchant_id && (
              <Button onClick={() => navigate(`/order/${service.id}`)}>Book Service</Button>
            )}
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default DetailScreen;
