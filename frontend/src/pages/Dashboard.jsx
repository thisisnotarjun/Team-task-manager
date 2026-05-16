import { useState, useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/tasks', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setTasks(data);
      } catch (error) {
        console.error('Error fetching tasks', error);
      }
    };
    fetchTasks();
  }, [user]);

  const pending = tasks.filter(t => t.status === 'Pending').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  
  // A simplistic check for overdue. In a real app, use moment.js or dayjs
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Completed');

  return (
    <Container>
      <h2 className="mb-4">Dashboard</h2>
      <Row>
        <Col md={3}>
          <Card className="text-white bg-primary mb-3">
            <Card.Body>
              <Card.Title>Total Tasks</Card.Title>
              <h3>{tasks.length}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-warning mb-3">
            <Card.Body>
              <Card.Title>Pending</Card.Title>
              <h3>{pending}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-info mb-3">
            <Card.Body>
              <Card.Title>In Progress</Card.Title>
              <h3>{inProgress}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-success mb-3">
            <Card.Body>
              <Card.Title>Completed</Card.Title>
              <h3>{completed}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <h4>Overdue Tasks</h4>
          {overdue.length === 0 ? <p>No overdue tasks!</p> : (
            <ul className="list-group">
              {overdue.map(task => (
                <li key={task._id} className="list-group-item d-flex justify-content-between align-items-center list-group-item-danger">
                  <div>
                    <strong>{task.title}</strong> - {task.project?.name}
                  </div>
                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
