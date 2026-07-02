import React, { useState, useEffect } from 'react';
// Added Row and Col to the react-bootstrap import line below
import { Table, Form, Card, Badge, Spinner, InputGroup, Row, Col } from 'react-bootstrap';
import { FaSearch, FaStar } from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-toastify';

const StoreList = () => {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStores();
  }, [filters]);

  const fetchStores = async () => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await api.get(`/admin/stores?${queryParams}`);
      setStores(response.data);
    } catch (error) {
      toast.error('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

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
        <h2 className="mb-4">Store Management</h2>
        
        {/* Filters */}
        <Row className="mb-4">
          <Col md={4}>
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
          <Col md={4}>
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
          <Col md={4}>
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
        </Row>

        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Owner</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.email}</td>
                <td>{store.address}</td>
                <td>{store.owner_name || 'No owner assigned'}</td>
                <td>
                  <span>
                    <FaStar className="text-warning me-1" />
                    {store.average_rating ? parseFloat(store.average_rating).toFixed(1) : 'No ratings'}
                    {store.total_ratings > 0 && (
                      <Badge bg="secondary" className="ms-1">
                        {store.total_ratings}
                      </Badge>
                    )}
                  </span>
                </td>
              </tr>
            ))}
            {stores.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center">
                  No stores found
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export default StoreList;