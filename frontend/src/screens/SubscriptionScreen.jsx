import { useCallback, useEffect, useState } from 'react';
import { Alert, Card, Col, Row } from 'react-bootstrap';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';
import Chatbot from '../components/Chatbot';

const SubscriptionScreen = () => {
  const { token } = useSelector((state) => state.auth);
  const [tiers, setTiers] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const clientId = process.env.REACT_APP_PAYPAL_CLIENT_ID || 'test';

  const loadData = useCallback(async () => {
    const [tierRes] = await Promise.all([api.get('/subscription/tiers/', authHeader(token))]);
    setTiers(tierRes.data);
    try {
      const { data } = await api.get('/subscription/my/', authHeader(token));
      setSubscription(data);
    } catch {
      setSubscription(null);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const subscribeAfterPayment = async (tierId, subscriptionId) => {
    const { data } = await api.post(
      '/subscription/subscribe/',
      { tier_id: tierId, paypal_subscription_id: subscriptionId },
      authHeader(token)
    );
    setSubscription(data);
    setMessage('Subscription activated successfully.');
  };

  const getPlanId = (tier) => {
    const sharedPlanId = process.env.REACT_APP_PAYPAL_PLAN_ID;
    if (sharedPlanId) return sharedPlanId;

    const byName = {
      'Tier 1': process.env.REACT_APP_PAYPAL_PLAN_ID_TIER_1,
      'Tier 2': process.env.REACT_APP_PAYPAL_PLAN_ID_TIER_2,
      'Tier 3': process.env.REACT_APP_PAYPAL_PLAN_ID_TIER_3,
    };
    if (byName[tier.name]) return byName[tier.name];
    if (tier.max_usage === 3) return process.env.REACT_APP_PAYPAL_PLAN_ID_TIER_1;
    if (tier.max_usage === 5) return process.env.REACT_APP_PAYPAL_PLAN_ID_TIER_2;
    if (tier.max_usage === 10) return process.env.REACT_APP_PAYPAL_PLAN_ID_TIER_3;
    return '';
  };

  return (
    <>
      <h3 className="mb-3">Subscription Tiers</h3>
      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      <PayPalScriptProvider options={{ clientId, currency: 'USD' }}>
        <Row>
          {tiers.map((tier) => (
            <Col md={4} key={tier.id} className="mb-3">
              <Card>
                <Card.Body>
                  <Card.Title>{tier.name}</Card.Title>
                  <Card.Text>Price: ${tier.price}</Card.Text>
                  <Card.Text>Max usage: {tier.max_usage} messages</Card.Text>
                  <PayPalButtons
                    style={{ layout: 'vertical' }}
                    createSubscription={(data, actions) => {
                      const planId = getPlanId(tier);
                      if (!planId) {
                        setError(`Missing PayPal plan ID for ${tier.name}. Set REACT_APP_PAYPAL_PLAN_ID or REACT_APP_PAYPAL_PLAN_ID_TIER_1/2/3 in frontend .env.`);
                        throw new Error('Missing PayPal plan ID');
                      }
                      setError('');
                      return actions.subscription.create({
                        plan_id: planId,
                      });
                    }}
                    onApprove={async (data) => {
                      await subscribeAfterPayment(tier.id, data.subscriptionID);
                    }}
                    onError={(err) => {
                      setError(err?.message || 'PayPal subscription failed.');
                    }}
                  />
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </PayPalScriptProvider>

      {subscription && (
        <Card className="mt-3">
          <Card.Body>
            <h5>My Subscription</h5>
            <p>Tier: {subscription.tier_name}</p>
            <p>Usage Left: {subscription.usage_left}</p>
          </Card.Body>
        </Card>
      )}

      <Chatbot
        usageLeft={subscription?.usage_left ?? 0}
        onUsageChange={(nextValue) => setSubscription((prev) => (prev ? { ...prev, usage_left: nextValue } : prev))}
      />
    </>
  );
};

export default SubscriptionScreen;
