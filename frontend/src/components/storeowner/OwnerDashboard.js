import React, { useState, useEffect } from 'react';
import { Row, Col, Container, Card, Table, Badge, Spinner, Form, Button } from 'react-bootstrap';
import { FaStore, FaStar, FaUsers, FaEnvelope, FaMapMarkerAlt, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-toastify';

const OwnerDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    stores: [],
    averageRating: 0,
    totalRatings: 0,
    totalStores: 0,
    usersWhoRated: []
  });
  const [loading, setLoading] = useState(true);

  // Tracks which store ID is currently in "Edit Mode"
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', address: '' });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/owner/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Initialize form fields for modifying data
  const handleStartEdit = (store) => {
    setEditingStoreId(store.id);
    setEditForm({
      name: store.name,
      email: store.email || '',
      address: store.address
    });
  };

  const handleInputChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveEdit = async (storeId) => {
    try {
      await api.put(`/owner/store/${storeId}`, editForm);
      toast.success('Store updated successfully');
      setEditingStoreId(null);
      fetchDashboardData(); // Refresh information
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update store info');
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">Store Owner Dashboard</h2>
      
      {/* Stats */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="dashboard-stat text-center">
            <Card.Body>
              <FaStore size={40} className="text-primary mb-2" />
              <h3>{dashboardData.totalStores}</h3>
              <p className="text-muted">Your Stores</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="dashboard-stat text-center">
            <Card.Body>
              <FaStar size={40} className="text-warning mb-2" />
              <h3>{dashboardData.averageRating ? dashboardData.averageRating.toFixed(1) : '0.0'}</h3>
              <p className="text-muted">Average Rating</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="dashboard-stat text-center">
            <Card.Body>
              <FaUsers size={40} className="text-success mb-2" />
              <h3>{dashboardData.totalRatings}</h3>
              <p className="text-muted">Total Ratings</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Users who rated */}
      {dashboardData.usersWhoRated && dashboardData.usersWhoRated.length > 0 && (
        <Card className="shadow mb-4">
          <Card.Body>
            <h4 className="mb-3">Users Who Rated Your Stores</h4>
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.usersWhoRated.map((user, index) => (
                  <tr key={index}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Store details */}
      {dashboardData.stores && dashboardData.stores.map((store) => (
        <Card key={store.id} className="shadow mb-4">
          <Card.Body>
            {editingStoreId === store.id ? (
              /* MODIFY MODE FORM */
              <Form className="p-2">
                <h5 className="text-success mb-3">Modify Store Information</h5>
                <Row>
                  <Col md={4} className="mb-3">
                    <Form.Group>
                      <Form.Label>Store Name</Form.Label>
                      <Form.Control 
                        type="text" 
                        name="name" 
                        value={editForm.name} 
                        onChange={handleInputChange} 
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4} className="mb-3">
                    <Form.Group>
                      <Form.Label>Store Email</Form.Label>
                      <Form.Control 
                        type="email" 
                        name="email" 
                        value={editForm.email} 
                        onChange={handleInputChange} 
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4} className="mb-3">
                    <Form.Group>
                      <Form.Label>Store Address</Form.Label>
                      <Form.Control 
                        type="text" 
                        name="address" 
                        value={editForm.address} 
                        onChange={handleInputChange} 
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <div className="mt-2 d-flex gap-2">
                  <Button variant="success" size="sm" onClick={() => handleSaveEdit(store.id)}>
                    <FaSave className="me-1" /> Save Changes
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setEditingStoreId(null)}>
                    <FaTimes className="me-1" /> Cancel
                  </Button>
                </div>
              </Form>
            ) : (
              /* STANDARD VIEW MODE (With Email Added & Edit Trigger) */
              <div>
                <div className="d-flex justify-content-between align-items-start">
                  <h4>{store.name}</h4>
                  <Button variant="outline-primary" size="sm" onClick={() => handleStartEdit(store)}>
                    <FaEdit className="me-1" /> Modify Info
                  </Button>
                </div>
                <p className="mb-1"><FaEnvelope className="text-muted me-2" /><strong>Email:</strong> {store.email || 'N/A'}</p>
                <p className="mb-1"><FaMapMarkerAlt className="text-muted me-2" /><strong>Address:</strong> {store.address}</p>
                <p className="mt-2">
                  <strong>Rating:</strong>
                  <span className="ms-2">
                    <FaStar className="text-warning me-1" />
                    {store.average_rating ? parseFloat(store.average_rating).toFixed(1) : 'No ratings'}
                    <Badge bg="secondary" className="ms-1">
                      {store.total_ratings || 0} ratings
                    </Badge>
                  </span>
                </p>
              </div>
            )}
            
            {store.ratings && store.ratings.length > 0 && (
              <div className="mt-3">
                <h5>Recent Ratings</h5>
                <Table size="sm" striped bordered responsive>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Rating</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.ratings.slice(0, 5).map((rating) => (
                      <tr key={rating.id}>
                        <td>{rating.user_name}</td>
                        <td>
                          {Array.from({ length: 5 }, (_, i) => (
                            <FaStar
                              key={i}
                              className={i < rating.rating ? 'text-warning' : 'text-muted'}
                              style={{ fontSize: '0.8rem' }}
                            />
                          ))}
                        </td>
                        <td>{new Date(rating.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Card.Body>
        </Card>
      ))}

      {dashboardData.stores && dashboardData.stores.length === 0 && (
        <div className="text-center mt-5">
          <p className="text-muted">You don't have any stores yet.</p>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;