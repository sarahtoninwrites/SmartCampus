const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/smartcampus_db'
});

app.use(helmet());
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'course-service' });
});

// Get all courses
app.get('/courses', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM course.courses ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// Get course by ID
app.get('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM course.courses WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// Create new course
app.post('/courses', async (req, res) => {
  try {
    const { name, credits, instructor, capacity } = req.body;
    const result = await pool.query(
      'INSERT INTO course.courses (name, credits, instructor, capacity, enrolled) VALUES ($1, $2, $3, $4, 0) RETURNING *',
      [name, credits, instructor, capacity || 30]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// Update course
app.put('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, credits, instructor, capacity } = req.body;
    
    const result = await pool.query(
      'UPDATE course.courses SET name = $1, credits = $2, instructor = $3, capacity = $4 WHERE id = $5 RETURNING *',
      [name, credits, instructor, capacity, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// Delete course
app.delete('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM course.courses WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    res.json({ message: 'Course deleted successfully', course: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// Enroll student in course
app.post('/courses/:id/enroll', async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId } = req.body;
    
    // Check if course exists and has capacity
    const courseResult = await pool.query('SELECT * FROM course.courses WHERE id = $1', [id]);
    if (courseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    const course = courseResult.rows[0];
    if (course.enrolled >= course.capacity) {
      return res.status(400).json({ error: 'Course is full' });
    }
    
    // Update enrollment count
    await pool.query('UPDATE course.courses SET enrolled = enrolled + 1 WHERE id = $1', [id]);
    
    res.json({
      courseId: id,
      studentId,
      enrollmentDate: new Date().toISOString(),
      status: 'enrolled'
    });
  } catch (error) {
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Course service running on port ${PORT}`);
});