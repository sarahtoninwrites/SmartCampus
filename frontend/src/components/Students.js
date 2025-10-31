import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Box,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Divider,
  Chip,
  InputAdornment,
  IconButton,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { Search, Refresh, Person, Add } from '@mui/icons-material';
import { getAllStudents, getStudent, createStudent } from '../services/api';
import Layout from './Layout';

const Students = () => {
  const [studentId, setStudentId] = useState('');
  const [studentData, setStudentData] = useState(null);
  const [newStudent, setNewStudent] = useState({ name: '', email: '' });
  const [createdStudent, setCreatedStudent] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [allStudents, setAllStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Load all students on component mount
  useEffect(() => {
    loadAllStudents();
  }, []);

  const loadAllStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAllStudents();
      setAllStudents(response.data);
    } catch (error) {
      setError('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleGetStudent = async () => {
    if (!studentId) return;
    
    setLoading(true);
    setError('');
    try {
      const response = await getStudent(studentId);
      setStudentData(response.data);
      setSelectedStudent(response.data);
    } catch (error) {
      setError('Student not found or service unavailable');
      setStudentData(null);
      setSelectedStudent(null);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    setStudentData(student);
    setStudentId(student.id.toString());
  };

  const handleCreateStudent = async () => {
    if (!newStudent.name || !newStudent.email) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await createStudent(newStudent);
      setCreatedStudent(response.data);
      setNewStudent({ name: '', email: '' });
      setCreateDialogOpen(false);
      // Reload the students list to include the new student
      loadAllStudents();
    } catch (error) {
      setError('Failed to create student');
    } finally {
      setLoading(false);
    }
  };

  // Filter students based on search term
  const filteredStudents = allStudents.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.id.toString().includes(searchTerm)
  );

  return (
    <Layout>
      <Container maxWidth="lg">
        <Typography variant="h4" gutterBottom>
          Student Management
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Summary Statistics */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="primary">
                {allStudents.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Students
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {allStudents.filter(s => s.status === 'active').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active Students
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">
                {filteredStudents.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Search Results
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">
                {selectedStudent ? '1' : '0'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Selected
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Student List */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    All Students ({allStudents.length})
                  </Typography>
                  <IconButton onClick={loadAllStudents} disabled={loading}>
                    <Refresh />
                  </IconButton>
                </Box>
                
                <TextField
                  fullWidth
                  placeholder="Search by name, email, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ mb: 2 }}
                />

                <Paper sx={{ maxHeight: 400, overflow: 'auto' }}>
                  <List>
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((student, index) => (
                        <React.Fragment key={student.id}>
                          <ListItemButton
                            onClick={() => handleStudentSelect(student)}
                            selected={selectedStudent?.id === student.id}
                          >
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Person fontSize="small" />
                                  {student.name}
                                </Box>
                              }
                              secondary={
                                <Box>
                                  <Typography variant="body2" color="text.secondary">
                                    ID: {student.id} • {student.email}
                                  </Typography>
                                  <Chip 
                                    label={student.status} 
                                    size="small" 
                                    color={student.status === 'active' ? 'success' : 'default'}
                                    sx={{ mt: 0.5 }}
                                  />
                                </Box>
                              }
                            />
                          </ListItemButton>
                          {index < filteredStudents.length - 1 && <Divider />}
                        </React.Fragment>
                      ))
                    ) : (
                      <ListItem>
                        <ListItemText 
                          primary="No students found" 
                          secondary={searchTerm ? "Try adjusting your search terms" : "No students available"}
                        />
                      </ListItem>
                    )}
                  </List>
                </Paper>
              </CardContent>
            </Card>
          </Grid>

          {/* Student Details */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Student Details
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <TextField
                    label="Student ID"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g., 123"
                    fullWidth
                  />
                  <Button
                    variant="contained"
                    onClick={handleGetStudent}
                    disabled={loading}
                  >
                    Search
                  </Button>
                </Box>

                {selectedStudent && (
                  <Paper sx={{ p: 2, mt: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      {selectedStudent.name}
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Student ID:</strong> {selectedStudent.id}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Email:</strong> {selectedStudent.email}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Status:</strong> 
                        <Chip 
                          label={selectedStudent.status} 
                          size="small" 
                          color={selectedStudent.status === 'active' ? 'success' : 'default'}
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                      {selectedStudent.created_at && (
                        <Typography variant="body2" color="text.secondary">
                          <strong>Joined:</strong> {new Date(selectedStudent.created_at).toLocaleDateString()}
                        </Typography>
                      )}
                    </Box>
                    
                    <Divider sx={{ my: 2 }} />
                    
                    {/* Enrolled Courses Section */}
                    <Typography variant="subtitle1" gutterBottom>
                      Enrolled Courses
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      {/* Mock enrolled courses - in a real app, this would come from an API */}
                      {selectedStudent.id === 1 && (
                        <Box>
                          <Chip label="Computer Science 101" variant="outlined" sx={{ mr: 1, mb: 1 }} />
                          <Chip label="Mathematics 201" variant="outlined" sx={{ mr: 1, mb: 1 }} />
                        </Box>
                      )}
                      {selectedStudent.id === 2 && (
                        <Box>
                          <Chip label="Mathematics 201" variant="outlined" sx={{ mr: 1, mb: 1 }} />
                        </Box>
                      )}
                      {selectedStudent.id > 2 && (
                        <Typography variant="body2" color="text.secondary">
                          No courses enrolled yet
                        </Typography>
                      )}
                    </Box>

                    {/* Quick Actions */}
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>
                      Quick Actions
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Button size="small" variant="outlined" sx={{ mr: 1 }}>
                        Enroll in Course
                      </Button>
                      <Button size="small" variant="outlined">
                        View Payments
                      </Button>
                    </Box>
                  </Paper>
                )}

                {!selectedStudent && (
                  <Paper sx={{ p: 2, mt: 2, textAlign: 'center' }}>
                    <Typography color="text.secondary">
                      Select a student from the list or search by ID to view details
                    </Typography>
                  </Paper>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Create New Student */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Create New Student
                </Typography>
                <TextField
                  label="Full Name"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Email"
                  type="email"
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                  fullWidth
                  margin="normal"
                />
                <Button
                  variant="contained"
                  onClick={handleCreateStudent}
                  disabled={loading}
                  sx={{ mt: 2 }}
                  fullWidth
                >
                  Create Student
                </Button>

                {createdStudent && (
                  <Paper sx={{ p: 2, mt: 2 }}>
                    <Typography variant="h6" color="success.main">
                      Student Created Successfully!
                    </Typography>
                    <Typography><strong>ID:</strong> {createdStudent.id}</Typography>
                    <Typography><strong>Name:</strong> {createdStudent.name}</Typography>
                    <Typography><strong>Email:</strong> {createdStudent.email}</Typography>
                    <Typography><strong>Status:</strong> {createdStudent.status}</Typography>
                  </Paper>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Floating Action Button for Quick Student Creation */}
        <Fab
          color="primary"
          aria-label="add student"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setCreateDialogOpen(true)}
        >
          <Add />
        </Fab>

        {/* Quick Create Student Dialog */}
        <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create New Student</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Full Name"
              value={newStudent.name}
              onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Email Address"
              type="email"
              value={newStudent.email}
              onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
              fullWidth
              variant="outlined"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleCreateStudent} 
              variant="contained"
              disabled={loading || !newStudent.name || !newStudent.email}
            >
              Create Student
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Layout>
  );
};

export default Students;