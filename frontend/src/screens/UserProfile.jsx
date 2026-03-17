import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Table } from 'react-bootstrap';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';

const UserProfile = () => {
  const { token, user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const load = async () => {
      const profileRes = await api.get('/users/profile/', authHeader(token));
      setProfile(profileRes.data);

      if (user?.role === 'User') {
        const ordersRes = await api.get('/orders/history/', authHeader(token));
        setOrders(ordersRes.data);
      } else {
        setOrders([]);
      }
    };
    load();
  }, [token, user?.role]);

  if (!profile) return <p>Loading profile...</p>;

  return (
    <>
      <Card className="mb-4">
        <Card.Body>
          <h4>User Profile</h4>
          <p>Name: {`${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profile.username}</p>
          <p>Email: {profile.email}</p>
          <p>Phone: {profile.phone_number || '-'}</p>
          <p>Location: {profile.location || '-'}</p>
          <p>
            Role:{' '}
            <Badge bg={profile.role === 'Admin' ? 'danger' : profile.role === 'Seller' ? 'warning' : 'primary'}>
              {profile.role}
            </Badge>
          </p>
        </Card.Body>
      </Card>

      {profile.role === 'User' ? (
        <>
          <h4>My Orders</h4>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Service</th>
                <th>Seller</th>
                <th>Price</th>
                <th>PayPal Transaction</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.service_name}</td>
                  <td>{order.seller_name}</td>
                  <td>${order.price_paid}</td>
                  <td>{order.paypal_transaction_id}</td>
                  <td>{new Date(order.date_purchased).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      ) : (
        <Alert variant="info">Order history is available for User accounts only.</Alert>
      )}
    </>
  );
};

export default UserProfile;

