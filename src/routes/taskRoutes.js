const express = require('express');
const router = express.Router();
const { getAllTasks, searchTasks, getTasksByAssignee, getTaskById, createTask, updateTask, patchTask, deleteTask } = require('../controllers/taskController');
const { validateTask, validateTaskPatch } = require('../middleware/validateTasks');


// GET /api/tasks
router.get('/', getAllTasks);

// GET /api/tasks/search?keyword=backend
router.get('/search', searchTasks);

// GET /api/tasks/assignee/:assigneeId
router.get('/assignee/:assigneeId', getTasksByAssignee);

// GET /api/tasks/:id
router.get('/:id', getTaskById);

// POST /api/tasks 
// First the req.body is tested by middleware 'validateTask' if it has the required fields and the fields qualify or not
router.post('/', validateTask, createTask);

// PUT /api/tasks/:id
router.put('/:id', validateTask, updateTask);

// PATCH /api/tasks/:id
router.patch('/:id', validateTaskPatch, patchTask);

// DELETE /api/tasks/:id
router.delete('/:id', deleteTask);

module.exports = router;