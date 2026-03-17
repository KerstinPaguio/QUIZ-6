import { useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';

const SubscriptionList = () => {
  const { token } = useSelector((state) => state.auth);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get('/subscription/admin/list/', authHeader(token));
      setRows(data);
    };
    load();
  }, [token]);

  return (
    <>
      <h3 className="mb-3">Subscriptions (Admin)</h3>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>User</th>
            <th>Tier</th>
            <th>Subscription Date</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.user_email}</td>
              <td>{row.tier_name}</td>
              <td>{new Date(row.subscribed_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
};

export default SubscriptionList;
