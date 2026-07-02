import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Spinner } from 'react-bootstrap';
import { FaUser, FaMapMarkerAlt, FaSave } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext'; // Updated to use the correct custom hook
import StoreSearch from './StoreSearch';
import api from '../../services/api';
import { toast } from 'react-toastify';

const UserDashboard = () => {
  const { user, login } = useAuth(); // Destructuring directly from useAuth hook
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [updating, setUpdating] = useState(false);

  // Prefill user details once loaded from context
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAddress(user.address || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) {
      return toast.error('Name and Address cannot be left blank');
    }

    setUpdating(true);
    try {
      const response = await api.put('/user/profile', { name, address });
      toast.success(response.data.message || 'Profile updated successfully!');
      
      // Update global context state so navbar updates immediately
      if (login && response.data.user) {
        login(response.data.user); 
      }
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to update profile settings';
      toast.error(errorMsg);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <Row>
        {/* Profile Editing Sidebar */}
        <Col lg={4} className="mb-4">
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-primary text-white py-3">
              <h5 className="mb-0 font-weight-bold">Update Profile Details</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleUpdateProfile}>
                {/* Name Input */}
                <Form.Group className="mb-3">
                  <Form.Label><FaUser className="me-2 text-muted" /> Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={updating}
                    required
                  />
                </Form.Group>

                {/* Address Input */}
                <Form.Group className="mb-3">
                  <Form.Label><FaMapMarkerAlt className="me-2 text-muted" /> Address Details</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Enter physical delivery address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    disabled={updating}
                    required
                  />
                </Form.Group>

                {/* Static Context Item */}
                <Form.Group className="mb-4">
                  <Form.Label className="text-muted small">Registered Email (Cannot Change)</Form.Label>
                  <Form.Control
                    type="text"
                    value={user?.email || ''}
                    disabled
                    readOnly
                    className="bg-light text-muted"
                  />
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 d-flex align-items-center justify-content-center gap-2"
                  disabled={updating}
                >
                  {updating ? (
                    <>
                      <Spinner size="sm" animation="border" /> Saving...
                    </>
                  ) : (
                    <>
                      <FaSave /> Save Changes
                    </>
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {/* Store Discovery Area */}
        <Col lg={8}>
          <StoreSearch />
        </Col>
      </Row>
    </div>
  );
};

export default UserDashboard;