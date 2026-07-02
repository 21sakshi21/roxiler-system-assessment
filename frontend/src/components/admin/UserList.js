import React, { useState, useEffect } from 'react';
import { Table, Form, Card, Badge, Spinner, InputGroup, Row, Col, Button, Modal } from 'react-bootstrap';
import { FaSearch, FaEye, FaUser, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-toastify';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: ''
  });
  const [loading, setLoading] = useState(true);

  // Sorting state configuration
  const [sortConfig, setSortConfig] = useState({
    key: 'name',
    direction: 'asc'
  });

  // Profile Detail Modal States
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [fetchingDetail, setFetchingDetail] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await api.get(`/admin/users?${queryParams}`);
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Dynamically pull a single user's detailed layout data when clicked
  const handleViewDetails = async (userId) => {
    try {
      setFetchingDetail(true);
      const response = await api.get(`/admin/users/${userId}`);
      setSelectedUser(response.data);
      setShowDetailModal(true);
    } catch (error) {
      toast.error('Failed to fetch user details');
    } finally {
      setFetchingDetail(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const getRoleBadgeVariant = (role) => {
    const variants = {
      admin: 'danger',
      user: 'info',
      owner: 'success'
    };
    return variants[role] || 'secondary';
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return ' ↕';
    return sortConfig.direction === 'asc' ? ' 🔼' : ' 🔽';
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (!a[sortConfig.key] || !b[sortConfig.key]) return 0;
    const valA = a[sortConfig.key].toString().toLowerCase();
    const valB = b[sortConfig.key].toString().toLowerCase();

    if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
    if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <Card className="shadow">
      <Card.Body>
        <h2 className="mb-4">User Management</h2>
        
        {/* Filters */}
        <Row className="mb-4">
          <Col md={3}>
            <InputGroup>
              <InputGroup.Text><FaSearch /></InputGroup.Text>
              <Form.Control
                name="name"
                placeholder="Search by name"
                value={filters.name}
                onChange={handleFilterChange}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
            <InputGroup>
              <InputGroup.Text><FaSearch /></InputGroup.Text>
              <Form.Control
                name="email"
                placeholder="Search by email"
                value={filters.email}
                onChange={handleFilterChange}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
            <InputGroup>
              <InputGroup.Text><FaSearch /></InputGroup.Text>
              <Form.Control
                name="address"
                placeholder="Search by address"
                value={filters.address}
                onChange={handleFilterChange}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
            <Form.Select
              name="role"
              value={filters.role}
              onChange={handleFilterChange}
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">Normal User</option>
              <option value="owner">Store Owner</option>
            </Form.Select>
          </Col>
        </Row>

        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('name')}>
                Name{getSortIcon('name')}
              </th>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('email')}>
                Email{getSortIcon('email')}
              </th>
              <th>Address</th>
              <th style={{ cursor: 'pointer' }} onClick={() => handleSort('role')}>
                Role{getSortIcon('role')}
              </th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.address || 'N/A'}</td>
                <td>
                  <Badge bg={getRoleBadgeVariant(user.role)}>
                    {user.role}
                  </Badge>
                </td>
                <td className="text-center">
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={() => handleViewDetails(user.id)}
                    disabled={fetchingDetail}
                  >
                    <FaEye className="me-1" /> View Profile
                  </Button>
                </td>
              </tr>
            ))}
            {sortedUsers.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        {/* Dynamic Profile Detail Layout Modal */}
        <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} centered size="md">
          <Modal.Header closeButton>
            <Modal.Title>User Profile Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedUser && (
              <div className="p-2">
                <div className="d-flex align-items-center mb-4">
                  <div className="bg-light rounded-circle p-3 me-3 text-secondary" style={{ fontSize: '24px' }}>
                    <FaUser />
                  </div>
                  <div>
                    <h4 className="mb-0">{selectedUser.name}</h4>
                    <Badge bg={getRoleBadgeVariant(selectedUser.role)} className="mt-1">
                      {selectedUser.role.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <hr />

                <div className="mb-3">
                  <p className="text-muted mb-1"><FaEnvelope className="me-2" /><strong>Email Address</strong></p>
                  <p className="ms-4 text-dark">{selectedUser.email}</p>
                </div>

                <div className="mb-1">
                  <p className="text-muted mb-1"><FaMapMarkerAlt className="me-2" /><strong>Physical Address</strong></p>
                  <p className="ms-4 text-dark">{selectedUser.address || 'No address provided'}</p>
                </div>
                
                {/* Entire Store Performance Metric box removed entirely from here */}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
              Close Layout View
            </Button>
          </Modal.Footer>
        </Modal>

      </Card.Body>
    </Card>
  );
};

export default UserList;