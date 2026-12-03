const { readTasks, writeTasks } = require('../utils/fileStorage');

// GET /api/tasks
async function getAllTasks(req, res) {
    const { status, priority, assigneeId, projectId, sort, order = 'asc', page, limit } = req.query;
    const tasks = await readTasks();
    let result = [...tasks];

    if (status) result = result.filter((c) => c.status === status);
    if (priority) result = result.filter((c) => c.priority === priority);

    if (assigneeId) {
        const assigneeIdNum = Number(assigneeId);

        if (isNaN(assigneeIdNum) || !Number.isInteger(assigneeIdNum) || assigneeIdNum <= 0)
            return res.status(400).json({success: false, error: 'Invalid assigneeId value', status: 400});

        result = result.filter((c) => c.assigneeId === assigneeIdNum);
    }

    if (projectId) {
        const projectIdNum = Number(projectId);

        if (isNaN(projectIdNum) || !Number.isInteger(projectIdNum) || projectIdNum <= 0)
            return res.status(400).json({success: false, error: 'Invalid projectId value', status: 400});

        result = result.filter((c) => c.projectId === projectIdNum);
    }

    if (order === 'asc' && (sort === 'createdAt' || sort === 'updatedAt'))
        result.sort((a, b) => (new Date(a[sort]) - new Date(b[sort])) * 1);

    if (order === 'desc' && (sort === 'createdAt' || sort === 'updatedAt'))
        result.sort((a, b) => (new Date(a[sort]) - new Date(b[sort])) * -1);

    if (sort === 'priority' && order === 'asc') {
        const weights = {low : 1, medium : 2, high : 3};
        result.sort((a, b) => (weights[a.priority] - weights[b.priority]) * 1);
    }

    if (sort === 'priority' && order === 'desc') {
        const weights = {low : 1, medium : 2, high : 3};
        result.sort((a, b) => (weights[a.priority] - weights[b.priority]) * -1);
    }

    const totalItems = result.length;
    let meta = null;
    if (page || limit) {
        const pageNum = page !== undefined ? Number(page) : 1;
        const limitNum = limit !== undefined ? Number(limit) : 10;

        if (isNaN(pageNum) || !Number.isInteger(pageNum) || pageNum <= 0)
            return res.status(400).json({success: false, error: 'Invalid page value', status: 400});

        if (isNaN(limitNum) || !Number.isInteger(limitNum) || limitNum <= 0)
            return res.status(400).json({success: false, error: 'Invalid limit value', status: 400});

        const pageNo = Math.max(1, pageNum || 1);
        const limitNo = Math.max(1, limitNum || 10);
        const start = (pageNo - 1) * limitNo;
        result = result.slice(start, start + limitNo);

        meta = { totalItems, totalPages: Math.ceil(totalItems / limitNum), currentPage: pageNum, limit: limitNum };
    }

    return res.status(200).json({
        success: true,
        count: result.length,
        data: result,
        ...(meta && { meta })
    });
}

// GET /api/tasks/search?keyword=backend
async function searchTasks(req, res) {
    const { keyword } = req.query;

    if (!keyword || !keyword.trim()) 
        return res.status(400).json({success: false, error: 'Bad request', status: 400});

    const q = keyword.trim().toLowerCase();
    const tasks = await readTasks();

    const foundTasks = tasks.filter((a) => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));

    return res.status(200).json({
        success: true,
        count: foundTasks.length,
        data: foundTasks
    });
}

// GET /api/tasks/assignee/:assigneeId
async function getTasksByAssignee(req, res) {
    const id = Number(req.params.assigneeId);
    if (isNaN(id) || !Number.isInteger(id) || id <= 0 )
        return res.status(400).json({success: false, error: 'Bad request', status: 400});

    const tasks = await readTasks();
    const result = tasks.filter((a) => a.assigneeId === id);

    return res.status(200).json({
        success: true,
        count: result.length,
        data: result
    });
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

module.exports = { getAllTasks, getTaskById, createTask, updateTask, patchTask, deleteTask, searchTasks, getTasksByAssignee };