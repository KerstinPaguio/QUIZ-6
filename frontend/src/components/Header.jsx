import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Button, Container, Nav, Navbar } from 'react-bootstrap';

import { logout } from '../features/auth/authSlice';

const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logoutHandler = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="site-navbar">
      <Container>
        <Navbar.Brand as={Link} to="/" className="brand-title">
          Paint & Finish Hub
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto gap-2 align-items-center">
            <Nav.Link as={NavLink} to="/">
              Home
            </Nav.Link>
            {user && (
              <Nav.Link as={NavLink} to="/profile">
                Profile
              </Nav.Link>
            )}
            {user && user.role === 'User' && (
              <Nav.Link as={NavLink} to="/subscription">
                Subscription
              </Nav.Link>
            )}
            {user && user.role === 'User' && (
              <Nav.Link as={NavLink} to="/apply-seller">
                Apply Seller
              </Nav.Link>
            )}
            {user && user.role === 'Seller' && (
              <Nav.Link as={NavLink} to="/seller/dashboard">
                Seller Dashboard
              </Nav.Link>
            )}
            {user && user.role === 'Admin' && (
              <Nav.Link as={NavLink} to="/admin/users">
                Admin
              </Nav.Link>
            )}
            {user && user.role === 'Admin' && (
              <Nav.Link as={NavLink} to="/admin/subscriptions">
                Subscriptions
              </Nav.Link>
            )}
            {!user ? (
              <>
                <Nav.Link as={NavLink} to="/login">
                  Sign In
                </Nav.Link>
                <Nav.Link as={NavLink} to="/register">
                  Sign Up
                </Nav.Link>
              </>
            ) : (
              <>
                <span className="text-light me-2">{user.first_name || user.email}</span>
                <Button variant="outline-light" size="sm" onClick={logoutHandler}>
                  Logout
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
