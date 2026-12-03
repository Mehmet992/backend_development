// validateTask method to check at POST and PUT (can't be used to validate PATCH (validateTaskPatch))
const { VALID_PRIORITIES, VALID_STATUSES } = require('../constants/enums');

// POST and PUT
const validateTask = (req, res, next) => {
    const body = req.body ?? {};
    const errors = []; //To store the error messages

    if (!body.title) errors.push("Title is missing");
    else if (typeof body.title !== 'string' || body.title.trim().length <= 3) errors.push("Title cannot be less than or equal to 3 characters");
    else if (typeof body.title !== 'string' || body.title.trim().length > 100) errors.push("Title cannot be more than 100 characters");

    if (!body.description) errors.push("Description is missing");
    else if (typeof body.description !== 'string' || body.description.trim().length < 5) errors.push("Description must be longer than 5 characters");

    if (body.assigneeId === undefined || body.assigneeId === null) errors.push("assigneeId is missing or undefined value");
    else if (typeof body.assigneeId !== 'number' || !Number.isInteger(body.assigneeId) || body.assigneeId <= 0) errors.push("assigneeId must be a positive integer");

    // checking the priority field if it is defined. If not defined, controller will assign default value 'medium'
    if (body.priority !== undefined && body.priority !== null) {
        if (typeof body.priority !== 'string' || !VALID_PRIORITIES.includes(body.priority))
            errors.push(`priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
    }

    // checking the status field if it is defined. If not defined, controller will assign default value 'pending'
    if (body.status !== undefined && body.status !== null) {
        if (typeof body.status !== 'string' || !VALID_STATUSES.includes(body.status))
            errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    if (body.projectId !== undefined && body.projectId !== null) {
        if (typeof body.projectId !== 'number' || !Number.isInteger(body.projectId) || body.projectId <= 0) errors.push("projectId must be a positive integer (or left blank)");
    }

    if (errors.length > 0) {
        return res.status(400).json({ success: false, error: 'Validation failed', details: errors });
    }
    next();
};

// PATCH
const validateTaskPatch = (req, res, next) => {
    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
        return res.status(400).json({success: false, error: 'Body is missing'});
    }

    const errors = []; //To store the error messages

    if (body.title !== undefined) {
        if (!body.title) errors.push("Title is missing");
        else if (typeof body.title !== 'string' || body.title.trim().length <= 3) errors.push("Title cannot be less than or equal to 3 characters");
        else if (typeof body.title !== 'string' || body.title.trim().length > 100) errors.push("Title cannot be more than 100 characters");
    }

    if (body.description !== undefined) {
        if (!body.description) errors.push("Description is missing");
        else if (typeof body.description !== 'string' || body.description.trim().length < 5) errors.push("Description must be longer than 5 characters");
    }

    if (body.assigneeId !== undefined) 
        if (typeof body.assigneeId !== 'number' || !Number.isInteger(body.assigneeId) || body.assigneeId <= 0) 
            errors.push("assigneeId must be a positive integer");
    
    
    // checking the priority field if it is defined. If not defined, controller will assign default value 'medium'
    if (body.priority !== undefined) {
        if (typeof body.priority !== 'string' || !VALID_PRIORITIES.includes(body.priority))
            errors.push(`priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
    }

    // checking the status field if it is defined. If not defined, controller will assign default value 'pending'
    if (body.status !== undefined) {
        if (typeof body.status !== 'string' || !VALID_STATUSES.includes(body.status))
            errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    if (body.projectId !== undefined && body.projectId !== null) 
        if (typeof body.projectId !== 'number' || !Number.isInteger(body.projectId) || body.projectId <= 0) 
            errors.push("projectId must be a positive integer (or left blank)");
    

    if (errors.length > 0) {
        return res.status(400).json({ success: false, error: 'Validation failed', details: errors });
    }
    next();
};

module.exports = { validateTask, validateTaskPatch };