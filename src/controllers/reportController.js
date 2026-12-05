const { readTasks } = require('../utils/fileStorage');

async function getCompletedReport(req, res) {
    const tasks = await readTasks();

    const completedCount = tasks.filter((t) => t.status === 'completed').length;
    const completionRate = tasks.length > 0 ? Number(((completedCount / tasks.length) * 100).toFixed(1)) : 0;

    return res.status(200).json({
        success : true,
        data : {
            completedCount,
            totalTasks: tasks.length,
            completionRate
        }
    });
}

async function getPendingReport(req, res) {
    const tasks = await readTasks();

    const pendingCount = tasks.filter((t) => t.status === 'pending').length;

    return res.status(200).json({
        success : true,
        data : {
            pendingCount,
            totalTasks: tasks.length
        }
    });
}

async function getSummaryReport(req, res) {
    const tasks = await readTasks();

    const totalTasks = tasks.length;
    
    const byStatus = tasks.reduce((acc, t) => {
            acc[t.status] = (acc[t.status] || 0) + 1;
            return acc;
        },
            { pending: 0, 'in-progress': 0, completed: 0 }
    );

    const completionRate = totalTasks > 0 ? Number(((byStatus.completed / totalTasks) * 100).toFixed(1)) : 0;

    const byPriority = tasks.reduce((acc, t) => {
            acc[t.priority] = (acc[t.priority] || 0) + 1;
            return acc;
        },
        { low : 0, medium : 0, high : 0}
    );

    const byAssignee = tasks.reduce((acc, t) => {
            acc[t.assigneeId] = (acc[t.assigneeId] || 0) + 1;
            return acc;
        },
        {}
    );

    return res.status(200).json({ 
        success: true,
        data: { 
            totalTasks,
            completionRate,
            byStatus,
            byPriority,
            byAssignee 
        } 
    });
}

module.exports = { getCompletedReport, getPendingReport, getSummaryReport };