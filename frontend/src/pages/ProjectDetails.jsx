import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Badge, Table } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useParams } from 'react-router-dom';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  
  const [show, setShow] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '', dueDate: '' });

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const fetchData = async () => {
    try {
      const pRes = await axios.get(`http://localhost:5000/api/projects/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
      setProject(pRes.data);

      const tRes = await axios.get(`http://localhost:5000/api/tasks?project=${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
      setTasks(tRes.data);

      if (user.role === 'Admin') {
        const uRes = await axios.get(`http://localhost:5000/api/users`, { headers: { Authorization: `Bearer ${user.token}` } });
        setUsers(uRes.data);
      }
    } catch (error) {
      console.error('Error fetching details', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, user]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/tasks', { ...newTask, project: id }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      handleClose();
      fetchData();
      setNewTask({ title: '', description: '', assignedTo: '', dueDate: '' });
    } catch (error) {
      console.error('Error creating task', error);
      alert(error.response?.data?.message || 'Error creating task');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/tasks/${taskId}`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchData();
    } catch (error) {
      console.error('Error updating status', error);
      alert(error.response?.data?.message || 'Error updating status');
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pending': return 'warning';
      case 'In Progress': return 'info';
      case 'Completed': return 'success';
      default: return 'secondary';
    }
  };

  if (!project) return <div>Loading...</div>;

  return (
    <Container>
      <div className="mb-4">
        <h2>{project.name}</h2>
        <p className="text-muted">{project.description}</p>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Tasks</h4>
        {user.role === 'Admin' && (
          <Button variant="primary" size="sm" onClick={handleShow}>Add Task</Button>
        )}
      </div>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Assigned To</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => (
            <tr key={task._id}>
              <td>{task.title}</td>
              <td>{task.description}</td>
              <td>{task.assignedTo ? task.assignedTo.name : 'Unassigned'}</td>
              <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</td>
              <td><Badge bg={getStatusBadge(task.status)}>{task.status}</Badge></td>
              <td>
                {(user.role === 'Admin' || (task.assignedTo && task.assignedTo._id === user._id)) && (
                  <Form.Select size="sm" value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)}>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </Form.Select>
                )}
              </td>
            </tr>
          ))}
          {tasks.length === 0 && (
            <tr><td colSpan="6" className="text-center">No tasks found for this project.</td></tr>
          )}
        </tbody>
      </Table>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Task</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCreateTask}>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control type="text" required value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={2} value={newTask.description} onChange={(e) => setNewTask({...newTask, description: e.target.value})} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Assign To</Form.Label>
              <Form.Select value={newTask.assignedTo} onChange={(e) => setNewTask({...newTask, assignedTo: e.target.value})}>
                <option value="">Select User...</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Due Date</Form.Label>
              <Form.Control type="date" value={newTask.dueDate} onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})} />
            </Form.Group>
            <Button variant="primary" type="submit" className="w-100">Add Task</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default ProjectDetails;
