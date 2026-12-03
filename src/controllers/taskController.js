const { readTasks, writeTasks } = require('../utils/fileStorage');

// GET /api/tasks
async function getAllTasks(req, res) {
    const tasks = await readTasks();
    return res.status(200).json({success: true, count: tasks.length, data: tasks});
}

// GET /api/tasks/:id
async function getTaskById(req, res) {
    const id = Number(req.params.id);
    if (isNaN(id) || !Number.isInteger(id) || id <= 0 ) {
        // Bad request
        return res.status(400).json({success: false, error: 'Bad request', status: 400});
    }

    const tasks = await readTasks();
    const task = tasks.find((t) => t.id === id);

    //There is no such task with id
    if (!task) {
        return res.status(404).json({success: false, error: 'Not Found', status: 404});
    }

    return res.status(200).json({success: true, data: task});
}

// POST /api/tasks (required body!!!)
async function createTask(req, res) {
    const body = req.body;

    //Since we don't have a database and we save our tasks at a file, we need to read all tasks, 
    // add the new task and rewrite it to the file 
    const tasks = await readTasks(); 

    const now = new Date().toISOString();
    const newTask = {
        id : tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1,
        title : body.title.trim(),
        description : body.description.trim(),
        priority : body.priority || 'medium',
        status : body.status || 'pending',
        assigneeId : body.assigneeId,
        projectId : body.projectId ?? null,
        createdAt : now,
        updatedAt : now
    }

    tasks.push(newTask);
    await writeTasks(tasks);
    return res.status(201).json({ success: true, message: 'New task created successfully', data: newTask });
}

// PUT /api/tasks/:id (required body!!!)
async function updateTask(req, res) {
    const id = Number(req.params.id);
    if (isNaN(id) || !Number.isInteger(id) || id <= 0 ) {
        // Bad request
        return res.status(400).json({success: false, error: 'Bad request', status: 400});
    }

    const tasks = await readTasks();
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) {
        return res.status(404).json({success: false, error: 'Not Found', status: 404});
    }

    const body = req.body;
    const task = tasks[index];

    const updatedTask = {
        id : task.id,
        title : body.title.trim(),
        description : body.description.trim(),
        priority : body.priority || 'medium',
        status : body.status || 'pending',
        assigneeId : body.assigneeId,
        projectId : body.projectId ?? null,
        createdAt : task.createdAt,
        updatedAt : new Date().toISOString()
    };

    tasks[index] = updatedTask;
    await writeTasks(tasks);
    return res.status(200).json({success: true,message: "The task successfully updated", data: updatedTask});
}

// PATCH /api/tasks/:id (required body!!!)
async function patchTask(req, res) {
    const id = Number(req.params.id);
    if (isNaN(id) || !Number.isInteger(id) || id <= 0 ) {
        // Bad request
        return res.status(400).json({success: false, error: 'Bad request', status: 400});
    }

    const tasks = await readTasks();
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) {
        return res.status(404).json({success: false, error: 'Not Found', status: 404});
    }

    const body = req.body;
    const task = tasks[index];

    const updatedTask = {
        id : task.id,
        title : body.title !== undefined ? body.title.trim() : task.title,
        description : body.description !== undefined ? body.description.trim() : task.description,
        priority : body.priority !== undefined ? body.priority : task.priority,
        status : body.status !== undefined ? body.status : task.status,
        assigneeId : body.assigneeId !== undefined ? body.assigneeId : task.assigneeId,
        projectId : body.projectId !== undefined ? body.projectId : task.projectId,
        createdAt : task.createdAt,
        updatedAt : new Date().toISOString()
    };

    tasks[index] = updatedTask;
    await writeTasks(tasks);
    return res.status(200).json({success: true,message: "The task successfully patched", data: updatedTask});
}

// DELETE /api/tasks/:id
async function deleteTask(req, res) {
    const id = Number(req.params.id);
    if (isNaN(id) || !Number.isInteger(id) || id <= 0 ) {
        // Bad request
        return res.status(400).json({success: false, error: 'Bad request', status: 400});
    }

    const tasks = await readTasks();
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) {
        return res.status(404).json({success: false, error: 'Not Found', status: 404});
    }

    const [erasedTask] = tasks.splice(index, 1);
    await writeTasks(tasks);
    return res.status(200).json({success: true,message: "The task successfully deleted", data: erasedTask});
}

module.exports = { getAllTasks, getTaskById, createTask, updateTask, patchTask, deleteTask };