import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Form, 
  Button, 
  Spinner, 
  Row, 
  Col, 
  Badge,
  Alert,
  InputGroup,
  Pagination
} from 'react-bootstrap';
import { 
  FaStar, 
  FaSearch, 
  FaMapMarkerAlt, 
  FaStore,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaEnvelope
} from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-toastify';

const StoreSearch = () => {
  const [stores, setStores] = useState([]);
  const [filteredStores, setFilteredStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [searchEmail, setSearchEmail] = useState(''); 
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [storesPerPage] = useState(6);
  
  // Sorting
  const [sortConfig, setSortConfig] = useState({
    key: 'name',
    direction: 'ascending'
  });

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    let result = [...stores];
    
    if (searchTerm) {
      result = result.filter(store => 
        store.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (searchAddress) {
      result = result.filter(store => 
        store.address.toLowerCase().includes(searchAddress.toLowerCase())
      );
    }

    if (searchEmail) {
      result = result.filter(store => 
        store.email && store.email.toLowerCase().includes(searchEmail.toLowerCase())
      );
    }
    
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        
        if (sortConfig.key === 'average_rating') {
          aValue = parseFloat(aValue) || 0;
          bValue = parseFloat(bValue) || 0;
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    
    setFilteredStores(result);
    setCurrentPage(1);
  }, [searchTerm, searchAddress, searchEmail, stores, sortConfig]);

  const fetchStores = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/user/stores');
      setStores(response.data);
      setFilteredStores(response.data);
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to fetch stores';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchAddress('');
    setSearchEmail(''); 
    setCurrentPage(1);
  };

  const handleRatingSubmit = async (storeId, rating) => {
    setSubmitting(true);
    try {
      const response = await api.post(`/user/stores/${storeId}/ratings`, { rating });
      toast.success('Rating processed successfully!');
      
      const updatedStores = stores.map(store => 
        store.id === storeId 
          ? { 
              ...store, 
              user_rating: rating, 
              average_rating: response.data.averageRating 
            }
          : store
      );
      setStores(updatedStores);
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to submit rating';
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRatingDelete = async (storeId) => {
    if (!window.confirm('Are you sure you want to remove your rating?')) return;
    
    setSubmitting(true);
    try {
      const response = await api.delete(`/user/stores/${storeId}/ratings`);
      toast.success('Rating deleted successfully!');
      
      const updatedStores = stores.map(store => 
        store.id === storeId 
          ? { 
              ...store, 
              user_rating: null, 
              average_rating: response.data.averageRating 
            }
          : store
      );
      setStores(updatedStores);
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to delete rating';
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating, onClick = null, interactive = false) => {
    const roundedRating = Math.round(rating);
    return Array.from({ length: 5 }, (_, index) => (
      <FaStar
        key={index}
        className={index < roundedRating ? 'text-warning' : 'text-muted'}
        style={{ 
          cursor: interactive ? 'pointer' : 'default', 
          fontSize: '1.2rem',
          marginRight: '2px',
          transition: 'transform 0.2s'
        }}
        onMouseEnter={(e) => interactive && (e.currentTarget.style.transform = 'scale(1.2)')}
        onMouseLeave={(e) => interactive && (e.currentTarget.style.transform = 'scale(1)')}
        onClick={() => interactive && onClick(index + 1)}
      />
    ));
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort />;
    return sortConfig.direction === 'ascending' ? <FaSortUp /> : <FaSortDown />;
  };

  const indexOfLastStore = currentPage * storesPerPage;
  const indexOfFirstStore = indexOfLastStore - storesPerPage;
  const currentStores = filteredStores.slice(indexOfFirstStore, indexOfLastStore);
  const totalPages = Math.ceil(filteredStores.length / storesPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2 text-muted">Loading stores...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">Store Search & Ratings</h2>
      
      {/* Search Form */}
      <Card className="shadow mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Store Name</Form.Label>
                  <InputGroup>
                    <InputGroup.Text><FaStore /></InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search by store name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Address</Form.Label>
                  <InputGroup>
                    <InputGroup.Text><FaMapMarkerAlt /></InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search by address..."
                      value={searchAddress}
                      onChange={(e) => setSearchAddress(e.target.value)}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Email</Form.Label>
                  <InputGroup>
                    <InputGroup.Text><FaEnvelope /></InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search by store email..."
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mt-3">
              <Col className="d-flex justify-content-end">
                <div className="d-flex gap-2">
                  <Button variant="primary" type="submit">
                    <FaSearch /> Search
                  </Button>
                  {(searchTerm || searchAddress || searchEmail) && (
                    <Button variant="secondary" onClick={clearSearch}>
                      Clear
                    </Button>
                  )}
                </div>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
          <Button variant="outline-danger" size="sm" className="ms-3" onClick={fetchStores}>
            Retry
          </Button>
        </Alert>
      )}

      {/* Results Metadata Section */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className="text-muted mb-0">
          Found {filteredStores.length} store{filteredStores.length !== 1 ? 's' : ''}
        </p>
        <div className="d-flex gap-2">
          <Button variant="outline-secondary" size="sm" onClick={() => handleSort('name')}>
            Name {getSortIcon('name')}
          </Button>
          <Button variant="outline-secondary" size="sm" onClick={() => handleSort('average_rating')}>
            Rating {getSortIcon('average_rating')}
          </Button>
        </div>
      </div>

      {/* Store Grid Cards */}
      <Row>
        {currentStores.map((store) => (
          <Col md={6} lg={4} key={store.id} className="mb-4">
            <Card className="h-100 shadow card-shadow">
              <Card.Body>
                <Card.Title className="d-flex justify-content-between align-items-start">
                  <span>{store.name}</span>
                  <Badge bg="secondary" pill>
                    {store.total_ratings || 0} reviews
                  </Badge>
                </Card.Title>
                
                <Card.Text>
                  <strong>Address:</strong>
                  <div className="text-muted small">{store.address}</div>
                </Card.Text>
                
                {store.email && (
                  <Card.Text className="mb-2">
                    <strong>Email:</strong>
                    <div className="text-muted small">{store.email}</div>
                  </Card.Text>
                )}
                
                <Card.Text className="mb-2">
                  <strong>Overall Rating:</strong>
                  <div className="mt-1">
                    {renderStars(store.average_rating || 0)}
                    <span className="ms-2">
                      {store.average_rating ? parseFloat(store.average_rating).toFixed(1) : 'No ratings yet'}
                    </span>
                  </div>
                </Card.Text>
                
                <hr />
                
                {store.user_rating ? (
                  <div>
                    <strong>Your Submitted Rating:</strong>
                    <div className="mt-1 d-flex align-items-center">
                      {/* Clicking an alternative star handles the requirement to "modify their submitted rating" */}
                      {renderStars(store.user_rating, (newRating) => handleRatingSubmit(store.id, newRating), true)}
                      <Button
                        variant="outline-danger"
                        size="sm"
                        className="ms-auto"
                        onClick={() => handleRatingDelete(store.id)}
                        disabled={submitting}
                      >
                        Remove
                      </Button>
                    </div>
                    <small className="text-muted d-block mt-1">Click a different star to update your score.</small>
                  </div>
                ) : (
                  <div>
                    <strong>Option to submit a rating:</strong>
                    <div className="mt-1">
                      {renderStars(0, (rating) => handleRatingSubmit(store.id, rating), true)}
                    </div>
                    <small className="text-muted">Click on a star level to rate immediately</small>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Pagination View */}
      {filteredStores.length > storesPerPage && (
        <div className="d-flex justify-content-center mt-4">
          <Pagination>
            <Pagination.First onClick={() => paginate(1)} disabled={currentPage === 1} />
            <Pagination.Prev onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} />
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
              <Pagination.Item key={number} active={number === currentPage} onClick={() => paginate(number)}>
                {number}
              </Pagination.Item>
            ))}
            <Pagination.Next onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} />
            <Pagination.Last onClick={() => paginate(totalPages)} disabled={currentPage === totalPages} />
          </Pagination>
        </div>
      )}
    </div>
  );
};

export default StoreSearch;