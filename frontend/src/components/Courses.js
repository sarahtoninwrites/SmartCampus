import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Box,
  Alert,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Paper,
  Divider,
  Chip,
  InputAdornment,
  IconButton,
  Fab,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Snackbar
} from '@mui/material';
import { 
  School, 
  Add, 
  Refresh, 
  Person, 
  AccessTime, 
  Group,
  Edit,
  Delete,
  MoreVert
} from '@mui/icons-material';
import { getCourses, enrollInCourse, createCourse, updateCourse, deleteCourse } from '../services/api';
import Layout from './Layout';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [enrollDialog, setEnrollDialog] = useState({ open: false, courseId: null });
  const [studentId, setStudentId] = useState('');
  const [enrollmentResult, setEnrollmentResult] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [newCourse, setNewCourse] = useState({
    name: '',
    credits: '',
    instructor: '',
    capacity: ''
  });
  const [createdCourse, setCreatedCourse] = useState(null);
  const [editDialog, setEditDialog] = useState({ open: false, course: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, course: null });
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getCourses();
      setCourses(response.data);
    } catch (error) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollClick = (courseId) => {
    setEnrollDialog({ open: true, courseId });
    setStudentId('');
    setEnrollmentResult(null);
  };

  const handleEnroll = async () => {
    if (!studentId) {
      setError('Please enter a student ID');
      return;
    }

    try {
      const response = await enrollInCourse(enrollDialog.courseId, studentId);
      setEnrollmentResult(response.data);
      setError('');
    } catch (error) {
      setError('Failed to enroll student');
    }
  };

  const closeDialog = () => {
    setEnrollDialog({ open: false, courseId: null });
    setStudentId('');
    setEnrollmentResult(null);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setError('');
    setCreatedCourse(null);
  };

  const handleCreateCourse = async () => {
    if (!newCourse.name || !newCourse.credits || !newCourse.instructor) {
      setError('Please fill in all required fields');
      return;
    }

    if (isNaN(newCourse.credits) || newCourse.credits <= 0) {
      setError('Credits must be a positive number');
      return;
    }

    if (newCourse.capacity && (isNaN(newCourse.capacity) || newCourse.capacity <= 0)) {
      setError('Capacity must be a positive number');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const courseData = {
        name: newCourse.name,
        credits: parseInt(newCourse.credits),
        instructor: newCourse.instructor,
        capacity: newCourse.capacity ? parseInt(newCourse.capacity) : 30
      };
      
      const response = await createCourse(courseData);
      setCreatedCourse(response.data);
      setNewCourse({ name: '', credits: '', instructor: '', capacity: '' });
      
      // Refresh the courses list
      fetchCourses();
    } catch (error) {
      setError('Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  const resetCreateForm = () => {
    setNewCourse({ name: '', credits: '', instructor: '', capacity: '' });
    setCreatedCourse(null);
    setError('');
  };

  const handleMenuClick = (event, course) => {
    setMenuAnchor(event.currentTarget);
    setSelectedCourse(course);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedCourse(null);
  };

  const handleEditClick = () => {
    setEditDialog({ open: true, course: { ...selectedCourse } });
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    setDeleteDialog({ open: true, course: selectedCourse });
    handleMenuClose();
  };

  const handleEditSave = async () => {
    if (!editDialog.course.name || !editDialog.course.credits || !editDialog.course.instructor) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const courseData = {
        name: editDialog.course.name,
        credits: parseInt(editDialog.course.credits),
        instructor: editDialog.course.instructor,
        capacity: editDialog.course.capacity ? parseInt(editDialog.course.capacity) : 30
      };
      
      await updateCourse(editDialog.course.id, courseData);
      setSnackbar({ open: true, message: 'Course updated successfully!', severity: 'success' });
      setEditDialog({ open: false, course: null });
      fetchCourses();
    } catch (error) {
      setError('Failed to update course');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      await deleteCourse(deleteDialog.course.id);
      setSnackbar({ open: true, message: 'Course deleted successfully!', severity: 'success' });
      setDeleteDialog({ open: false, course: null });
      fetchCourses();
    } catch (error) {
      setError('Failed to delete course');
    } finally {
      setLoading(false);
    }
  };

  const handleFabClick = () => {
    setTabValue(1);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Layout>
      <Container maxWidth="lg">
        <Typography variant="h4" gutterBottom>
          Course Management
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab 
              icon={<School />} 
              label="Course Catalog" 
              iconPosition="start"
            />
            <Tab 
              icon={<Add />} 
              label="Create Course" 
              iconPosition="start"
            />
          </Tabs>
        </Paper>

        {/* Course Catalog Tab */}
        {tabValue === 0 && (
          <Box>
            {/* Course Statistics */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    {courses.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Courses
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {courses.filter(c => c.enrolled < c.capacity).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Available
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {courses.reduce((sum, c) => sum + c.enrolled, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Enrolled
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="error.main">
                    {courses.filter(c => c.enrolled >= c.capacity).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Full Courses
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5">
                Course Catalog ({courses.length})
              </Typography>
              <Button 
                variant="contained" 
                startIcon={<Refresh />}
                onClick={fetchCourses} 
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Refresh'}
              </Button>
            </Box>

            <Grid container spacing={3}>
              {courses.map((course) => (
                <Grid item xs={12} md={6} lg={4} key={course.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <School color="primary" sx={{ mr: 1 }} />
                          <Typography variant="h6" component="div">
                            {course.name}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuClick(e, course)}
                        >
                          <MoreVert />
                        </IconButton>
                      </Box>
                      
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Person fontSize="small" sx={{ mr: 1 }} />
                          Instructor: {course.instructor}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <AccessTime fontSize="small" sx={{ mr: 1 }} />
                          Credits: {course.credits}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Group fontSize="small" sx={{ mr: 1 }} />
                          Enrolled: {course.enrolled}/{course.capacity}
                        </Typography>
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Chip 
                          label={course.enrolled >= course.capacity ? 'Full' : 'Available'}
                          color={course.enrolled >= course.capacity ? 'error' : 'success'}
                          size="small"
                        />
                      </Box>

                      <Button
                        variant="contained"
                        onClick={() => handleEnrollClick(course.id)}
                        disabled={course.enrolled >= course.capacity}
                        fullWidth
                        sx={{ mt: 'auto' }}
                      >
                        {course.enrolled >= course.capacity ? 'Course Full' : 'Enroll Student'}
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Floating Action Button */}
            <Fab
              color="primary"
              aria-label="add course"
              sx={{
                position: 'fixed',
                bottom: 16,
                right: 16,
              }}
              onClick={handleFabClick}
            >
              <Add />
            </Fab>

            {courses.length === 0 && !loading && (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <School sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No courses available
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Create your first course using the "Create Course" tab
                </Typography>
              </Paper>
            )}
          </Box>
        )}

        {/* Create Course Tab */}
        {tabValue === 1 && (
          <Box>
            <Typography variant="h5" gutterBottom>
              Create New Course
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Course Information
                    </Typography>
                    <Divider sx={{ mb: 3 }} />
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField
                          label="Course Name"
                          value={newCourse.name}
                          onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                          fullWidth
                          required
                          placeholder="e.g., Introduction to Computer Science"
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Credits"
                          type="number"
                          value={newCourse.credits}
                          onChange={(e) => setNewCourse({ ...newCourse, credits: e.target.value })}
                          fullWidth
                          required
                          inputProps={{ min: 1, max: 10 }}
                          placeholder="e.g., 3"
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Capacity"
                          type="number"
                          value={newCourse.capacity}
                          onChange={(e) => setNewCourse({ ...newCourse, capacity: e.target.value })}
                          fullWidth
                          inputProps={{ min: 1, max: 200 }}
                          placeholder="e.g., 30 (default)"
                          helperText="Leave empty for default capacity of 30"
                        />
                      </Grid>
                      
                      <Grid item xs={12}>
                        <TextField
                          label="Instructor"
                          value={newCourse.instructor}
                          onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                          fullWidth
                          required
                          placeholder="e.g., Dr. John Smith"
                        />
                      </Grid>
                    </Grid>

                    <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                      <Button
                        variant="contained"
                        onClick={handleCreateCourse}
                        disabled={loading}
                        startIcon={<Add />}
                      >
                        {loading ? 'Creating...' : 'Create Course'}
                      </Button>
                      <Button
                        variant="outlined"
                        onClick={resetCreateForm}
                        disabled={loading}
                      >
                        Reset Form
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Course Preview
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle1" color="primary">
                        {newCourse.name || 'Course Name'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Instructor: {newCourse.instructor || 'TBD'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Credits: {newCourse.credits || 'TBD'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Capacity: {newCourse.capacity || '30'} students
                      </Typography>
                    </Box>

                    {createdCourse && (
                      <Alert severity="success" sx={{ mt: 2 }}>
                        <Typography variant="subtitle2">
                          Course Created Successfully!
                        </Typography>
                        <Typography variant="body2">
                          Course ID: {createdCourse.id}
                        </Typography>
                        <Typography variant="body2">
                          Name: {createdCourse.name}
                        </Typography>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Course Actions Menu */}
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleEditClick}>
            <ListItemIcon>
              <Edit fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit Course</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleDeleteClick}>
            <ListItemIcon>
              <Delete fontSize="small" />
            </ListItemIcon>
            <ListItemText>Delete Course</ListItemText>
          </MenuItem>
        </Menu>

        {/* Enrollment Dialog */}
        <Dialog open={enrollDialog.open} onClose={closeDialog} maxWidth="sm" fullWidth>
          <DialogTitle>Enroll Student in Course</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Student ID"
              fullWidth
              variant="outlined"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              sx={{ mb: 2 }}
            />
            
            {enrollmentResult && (
              <Alert severity="success">
                Student {enrollmentResult.studentId} successfully enrolled in course {enrollmentResult.courseId}
                <br />
                Enrollment Date: {new Date(enrollmentResult.enrollmentDate).toLocaleDateString()}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleEnroll} variant="contained">
              Enroll
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Course Dialog */}
        <Dialog open={editDialog.open} onClose={() => setEditDialog({ open: false, course: null })} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Course</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  label="Course Name"
                  value={editDialog.course?.name || ''}
                  onChange={(e) => setEditDialog({ 
                    ...editDialog, 
                    course: { ...editDialog.course, name: e.target.value } 
                  })}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Credits"
                  type="number"
                  value={editDialog.course?.credits || ''}
                  onChange={(e) => setEditDialog({ 
                    ...editDialog, 
                    course: { ...editDialog.course, credits: e.target.value } 
                  })}
                  fullWidth
                  required
                  inputProps={{ min: 1, max: 10 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Capacity"
                  type="number"
                  value={editDialog.course?.capacity || ''}
                  onChange={(e) => setEditDialog({ 
                    ...editDialog, 
                    course: { ...editDialog.course, capacity: e.target.value } 
                  })}
                  fullWidth
                  inputProps={{ min: 1, max: 200 }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Instructor"
                  value={editDialog.course?.instructor || ''}
                  onChange={(e) => setEditDialog({ 
                    ...editDialog, 
                    course: { ...editDialog.course, instructor: e.target.value } 
                  })}
                  fullWidth
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialog({ open: false, course: null })}>Cancel</Button>
            <Button onClick={handleEditSave} variant="contained" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, course: null })}>
          <DialogTitle>Delete Course</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete the course "{deleteDialog.course?.name}"?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              This action cannot be undone. All enrollment data for this course will be lost.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialog({ open: false, course: null })}>Cancel</Button>
            <Button onClick={handleDeleteConfirm} variant="contained" color="error" disabled={loading}>
              {loading ? 'Deleting...' : 'Delete Course'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Success/Error Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleSnackbarClose}
        >
          <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Layout>
  );
};

export default Courses;