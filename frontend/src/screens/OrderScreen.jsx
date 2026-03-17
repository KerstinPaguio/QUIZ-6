import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Row } from 'react-bootstrap';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';

const PAYPAL_CLIENT_ID = 'Acx3dXIF4i3rEJrIBsN2pMsClkyOrx0I_qZMxJV8rpvfKpfZSWlhd9L99G8bHnVsJdjqOau6i2d8CISI';

const OrderScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useSelector((state) => state.auth);

  const [order, setOrder] = useState(null);
  const [service, setService] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'User') {
      navigate('/login');
      return;
    }

    const load = async () => {
      setLoadError('');
      try {
        const response = await api.get(`/orders/${id}/`, authHeader(token));
        setOrder(response.data);
        const serviceRes = await api.get(`/services/${response.data.service}/`);
        setService(serviceRes.data);
      } catch {
        try {
          const serviceRes = await api.get(`/services/${id}/`);
          setService(serviceRes.data);
          setOrder({
            id: null,
            service: serviceRes.data.id,
            price_paid: serviceRes.data.price,
            seller_name: serviceRes.data.expert_name,
          });
        } catch {
          setLoadError('Unable to load order/service details.');
        }
      }
    };

    load();
  }, [id, token, user, navigate]);

  const handleApproved = async (capturedOrder) => {
    if (!order) return;

    setPaymentError('');

    await api.post(
      '/orders/create/',
      {
        service: order.service,
        paypal_transaction_id: capturedOrder.id,
        price_paid: Number(order.price_paid || 0).toFixed(2),
      },
      authHeader(token)
    );

    setSuccess('Payment successful and order created.');
  };

  if (loadError) return <Alert variant="danger">{loadError}</Alert>;
  if (!order || !service) return <p>Loading order...</p>;

  const sellerMerchantId = service?.seller_merchant_id;

  return (
    <Card>
      <Card.Body>
        <h3 className="mb-3">Order Service</h3>
        {success && <Alert variant="success">{success}</Alert>}
        {paymentError && <Alert variant="danger">{paymentError}</Alert>}

        <Row>
          <Col md={5}>
            {service.sample_image && (
              <img src={service.sample_image} alt={service.service_name} className="img-fluid rounded" />
            )}
          </Col>
          <Col md={7}>
            <h4>{service.service_name}</h4>
            <p>{service.description}</p>
            <p><strong>Seller:</strong> {service.expert_name || order.seller_name}</p>
            <p><strong>Duration:</strong> {service.duration_of_service}</p>
            <p><strong>Price:</strong> ${Number(order.price_paid || service.price).toFixed(2)}</p>

            {!sellerMerchantId && (
              <Alert variant="warning">Seller PayPal merchant ID is not set yet.</Alert>
            )}

            {sellerMerchantId && (
              <PayPalScriptProvider options={{ clientId: PAYPAL_CLIENT_ID, currency: 'USD' }}>
                <PayPalButtons
                  style={{ layout: 'vertical' }}
                  createOrder={(data, actions) =>
                    {
                      setPaymentError('');
                      return actions.order.create({
                        purchase_units: [
                          {
                            description: service.service_name,
                            amount: {
                              currency_code: 'USD',
                              value: Number(order.price_paid || service.price).toFixed(2),
                            },
                            payee: {
                              merchant_id: sellerMerchantId,
                            },
                          },
                        ],
                      });
                    }
                  }
                  onApprove={async (data, actions) => {
                    const capturedOrder = await actions.order.capture();
                    await handleApproved(capturedOrder);
                  }}
                  onError={(err) => {
                    const raw = err?.message || err?.toString() || 'PayPal payment failed. Please try again.';
                    const message = raw.includes('PAYEE_ACCOUNT_INVALID')
                      ? 'Invalid Seller PayPal Merchant ID. Update the seller merchant_id in Admin > Users > Edit, using the correct Sandbox Business Merchant ID.'
                      : raw;
                    setPaymentError(message);
                  }}
                />
              </PayPalScriptProvider>
            )}
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default OrderScreen;
