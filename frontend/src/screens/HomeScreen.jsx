import { useEffect, useState } from 'react';
import { Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

import api from '../api/axios';

const HomeScreen = () => {
  const [services, setServices] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get('/services/list/');
      setServices(data);
    };
    load();
  }, []);

  return (
    <>
      <h2 className="mb-4">Painting & Surface Finishing Services</h2>
      <Row>
        {services.map((service) => (
          <Col md={4} className="mb-4" key={service.id}>
            <Card className="h-100">
              {service.sample_image && (
                <Card.Img variant="top" src={service.sample_image} className="service-img" alt={service.service_name} />
              )}
              <Card.Body>
                <Card.Title>{service.service_name}</Card.Title>
                <Card.Text>{service.description.slice(0, 120)}...</Card.Text>
                <Card.Text>Rating: {service.rating}</Card.Text>
                <Link to={`/service/${service.id}`}>View Details</Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
};

export default HomeScreen;
