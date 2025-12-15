import express from 'express';
import {
    getProjectTasks,
    getMyTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask,
    getTaskStats
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all tasks for a specific project
router.get('/project/:projectId', protect, getProjectTasks);

// Get all tasks assigned to or created by the user
router.get('/my-tasks', protect, getMyTasks);

// Get dashboard statistics
router.get('/stats', protect, getTaskStats);

// Get single task (must be after specific routes)
router.get('/:id', protect, getTask);

// Create task
router.post('/', protect, createTask);

// Update task
router.put('/:id', protect, updateTask);

// Delete task
router.delete('/:id', protect, deleteTask);

export default router;

