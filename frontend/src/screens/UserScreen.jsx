import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Form, Modal, Tab, Table, Tabs } from 'react-bootstrap';
import { useSelector } from 'react-redux';

import api, { authHeader } from '../api/axios';

const UserScreen = () => {
  const { token } = useSelector((state) => state.auth);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);

  // shared modal state
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'approve' | 'decline' | 'edit' | 'delete'
  const [inputValue, setInputValue] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');

  // edit-user form fields
  const [editForm, setEditForm] = useState({ first_name: '', last_name: '', email: '', merchant_id: '' });

  const loadData = useCallback(async () => {
    const [usersRes, appsRes] = await Promise.all([
      api.get('/users/admin/users/', authHeader(token)),
      api.get('/applications/list/', authHeader(token)),
    ]);
    setUsers(usersRes.data);
    setApplications(appsRes.data);
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openModal = (type, id, user = null) => {
    setModalType(type);
    setSelectedId(id);
    setInputValue('');
    setError('');
    if (type === 'edit' && user) {
      setEditForm({
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        merchant_id: user.merchant_id || '',
      });
    }
    setShowModal(true);
  };

  const submitModal = async () => {
    setError('');
    try {
      if (modalType === 'approve') {
        if (!inputValue.trim()) { setError('Merchant ID is required.'); return; }
        await api.post(`/applications/${selectedId}/approve/`, { merchant_id: inputValue.trim() }, authHeader(token));
      } else if (modalType === 'decline') {
        if (!inputValue.trim()) { setError('Decline reason is required.'); return; }
        await api.post(`/applications/${selectedId}/decline/`, { decline_reason: inputValue.trim() }, authHeader(token));
      } else if (modalType === 'edit') {
        if (!editForm.first_name.trim() || !editForm.last_name.trim() || !editForm.email.trim()) {
          setError('All fields are required.');
          return;
        }
        await api.patch(`/users/admin/users/${selectedId}/`, editForm, authHeader(token));
      } else if (modalType === 'delete') {
        await api.delete(`/users/admin/users/${selectedId}/`, authHeader(token));
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Action failed.');
    }
  };

  const modalTitle = {
    approve: 'Approve Application',
    decline: 'Decline Application',
    edit: 'Edit User',
    delete: 'Delete User',
  }[modalType];

  return (
    <>
      <h3 className="mb-3">Admin User Management</h3>
      <Tabs defaultActiveKey="users">
        <Tab eventKey="users" title="Users">
          <Table striped bordered hover className="mt-3">
            <thead>
              <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.first_name}</td>
                  <td>{user.last_name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <Button variant="secondary" size="sm" onClick={() => openModal('edit', user.id, user)}>
                      Edit
                    </Button>{' '}
                    <Button variant="danger" size="sm" onClick={() => openModal('delete', user.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>

        <Tab eventKey="applications" title="Seller Applications">
          <Table striped bordered hover className="mt-3">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Decline Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>{app.user_name}</td>
                  <td>{app.user_email}</td>
                  <td>{app.status}</td>
                  <td>{app.decline_reason || '-'}</td>
                  <td>
                    <Button
                      size="sm"
                      onClick={() => openModal('approve', app.id)}
                      disabled={app.status === 'Approved'}
                    >
                      Approve
                    </Button>{' '}
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => openModal('decline', app.id)}
                      disabled={app.status === 'Declined'}
                    >
                      Decline
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>
      </Tabs>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          {modalType === 'approve' && (
            <Form.Control
              placeholder="Enter merchant ID"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
          )}

          {modalType === 'decline' && (
            <Form.Control
              placeholder="Enter decline reason"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
          )}

          {modalType === 'edit' && (
            <>
              <Form.Group className="mb-2">
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  value={editForm.first_name}
                  onChange={(e) => setEditForm((p) => ({ ...p, first_name: e.target.value }))}
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  value={editForm.last_name}
                  onChange={(e) => setEditForm((p) => ({ ...p, last_name: e.target.value }))}
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                />
              </Form.Group>
              <Form.Group className="mt-2">
                <Form.Label>PayPal Merchant ID (for Seller)</Form.Label>
                <Form.Control
                  value={editForm.merchant_id}
                  onChange={(e) => setEditForm((p) => ({ ...p, merchant_id: e.target.value }))}
                  placeholder="Enter merchant ID if user is Seller"
                />
              </Form.Group>
            </>
          )}

          {modalType === 'delete' && (
            <p>Are you sure you want to delete this user? This action cannot be undone.</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant={modalType === 'delete' ? 'danger' : 'primary'} onClick={submitModal}>
            {modalType === 'delete' ? 'Delete' : 'Submit'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default UserScreen;

