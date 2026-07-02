import React from 'react';
import { Navbar as BSNavbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  const getDashboardLink = () => {
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'user':
        return '/user/dashboard';
      case 'owner':
        return '/owner/dashboard';
      default:
        return '/';
    }
  };

  return (
    <BSNavbar bg="dark" variant="dark" expand="lg">
      <Container>
        <BSNavbar.Brand as={Link} to={getDashboardLink()}>
          Roxiler System
        </BSNavbar.Brand>
        <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to={getDashboardLink()}>
              Dashboard
            </Nav.Link>
            {user.role === 'admin' && (
              <>
                <Nav.Link as={Link} to="/admin/users">Users</Nav.Link>
                <Nav.Link as={Link} to="/admin/stores">Stores</Nav.Link>
                <Nav.Link as={Link} to="/admin/users/add">Add User</Nav.Link>
              </>
            )}
            {user.role === 'user' && (
              <Nav.Link as={Link} to="/user/change-password">
                Change Password
              </Nav.Link>
            )}
            {user.role === 'owner' && (
              <Nav.Link as={Link} to="/owner/change-password">
                Change Password
              </Nav.Link>
            )}
          </Nav>
          <Nav>
            <span className="navbar-text text-light me-3">
              Welcome, {user.name} ({user.role})
            </span>
            <Button variant="outline-light" onClick={handleLogout}>
              Logout
            </Button>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;