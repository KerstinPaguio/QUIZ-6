import { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';

const Chatbot = ({ usageLeft, onUsageChange }) => {
  const { token } = useSelector((state) => state.auth);
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    setResponse('');

    if (!message.trim()) return;

    try {
      setLoading(true);
      const { data } = await api.post('/chat/ask/', { message }, authHeader(token));
      setResponse(data.answer);
      onUsageChange(data.usage_left);
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to get chatbot response.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mt-4">
      <Card.Body>
        <h5>AI Chatbot</h5>
        <p className="mb-2">Usage left: {usageLeft ?? 0}</p>
        {error && <Alert variant="danger">{error}</Alert>}
        {response && <Alert variant="success">{response}</Alert>}
        <Form onSubmit={submitHandler}>
          <Form.Group className="mb-2">
            <Form.Control
              placeholder="Ask about painting and surface finishing..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </Form.Group>
          <Button type="submit" disabled={loading || (usageLeft ?? 0) <= 0}>
            {loading ? 'Thinking...' : 'Ask'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default Chatbot;
