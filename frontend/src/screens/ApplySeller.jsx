import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card } from 'react-bootstrap';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';

const statusVariant = { Pending: 'warning', Approved: 'success', Declined: 'danger' };

const ApplySeller = () => {
  const { token } = useSelector((state) => state.auth);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [msgVariant, setMsgVariant] = useState('info');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/applications/apply/', authHeader(token));
        setApplication(data);
      } catch {
        setApplication(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const applyHandler = async () => {
    setMessage('');
    try {
      const { data } = await api.post('/applications/apply/', {}, authHeader(token));
      setApplication(data);
      setMsgVariant('success');
      setMessage('Application submitted successfully! Please wait for admin approval.');
    } catch (error) {
      setMsgVariant('danger');
      setMessage(error.response?.data?.detail || 'Unable to submit application.');
    }
  };

  if (loading) return <p>Loading...</p>;

  const canApply = !application || application.status === 'Declined';
  const buttonLabel = application?.status === 'Declined' ? 'Re-apply' : 'Submit Application';

  return (
    <Card className="mx-auto" style={{ maxWidth: 520 }}>
      <Card.Body>
        <h3 className="mb-3">Apply as Seller</h3>
        <p className="text-muted mb-3">
          Submit an application to become a seller on this platform. Your request will be reviewed by an admin.
          Once approved, you will be assigned a merchant ID and your account will be upgraded to Seller.
        </p>

        {message && <Alert variant={msgVariant}>{message}</Alert>}

        {application ? (
          <div className="mb-3">
            <p>
              Application Status:{' '}
              <Badge bg={statusVariant[application.status] || 'secondary'}>
                {application.status}
              </Badge>
            </p>
            {application.status === 'Pending' && (
              <Alert variant="warning">Your application is under review. Please wait for admin approval.</Alert>
            )}
            {application.status === 'Approved' && (
              <Alert variant="success">
                Congratulations! Your application has been approved. Your account is now a Seller account.
                Please log out and log back in to access your Seller Dashboard.
              </Alert>
            )}
            {application.status === 'Declined' && (
              <Alert variant="danger">
                <strong>Your application was declined.</strong>
                <br />
                Reason: {application.decline_reason || 'No reason provided.'}
                <br />
                You may correct any issues and re-apply.
              </Alert>
            )}
          </div>
        ) : (
          <p className="mb-3">You have not submitted a seller application yet.</p>
        )}

        {canApply && (
          <Button onClick={applyHandler}>{buttonLabel}</Button>
        )}
      </Card.Body>
    </Card>
  );
};

export default ApplySeller;

