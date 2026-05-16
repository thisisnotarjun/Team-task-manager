import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [show, setShow] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const fetchProjects = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/projects', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects', error);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [user]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/projects', { name, description }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      handleClose();
      fetchProjects();
      setName('');
      setDescription('');
    } catch (error) {
      console.error('Error creating project', error);
      alert(error.response?.data?.message || 'Error creating project');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await axios.delete(`http://localhost:5000/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        fetchProjects();
      } catch (error) {
        console.error('Error deleting project', error);
        alert(error.response?.data?.message || 'Error deleting project');
      }
    }
  };

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Projects</h2>
        {user.role === 'Admin' && (
          <Button variant="primary" onClick={handleShow}>Create Project</Button>
        )}
      </div>

      <Row>
        {projects.map(project => (
          <Col md={4} key={project._id}>
            <Card className="mb-4">
              <Card.Body>
                <Card.Title>{project.name}</Card.Title>
                <Card.Text>{project.description}</Card.Text>
                <div className="d-flex justify-content-between">
                  <Link to={`/projects/${project._id}`} className="btn btn-outline-primary btn-sm">View Tasks</Link>
                  {user.role === 'Admin' && (
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(project._id)}>Delete</Button>
                  )}
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Create New Project</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCreateProject}>
            <Form.Group className="mb-3">
              <Form.Label>Project Name</Form.Label>
              <Form.Control type="text" required value={name} onChange={(e) => setName(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </Form.Group>
            <Button variant="primary" type="submit" className="w-100">Create</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Projects;
