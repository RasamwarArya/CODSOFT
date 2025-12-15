import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';

// @desc    Get all tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private
export const getProjectTasks = async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check access
        const hasAccess = project.owner.toString() === req.user._id.toString() ||
            project.members.some(member => member.toString() === req.user._id.toString());

        if (!hasAccess) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const tasks = await Task.find({ project: req.params.projectId })
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email avatar')
            .sort({ createdAt: -1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all tasks for a user
// @route   GET /api/tasks/my-tasks
// @access  Private
export const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            $or: [
                { assignedTo: req.user._id },
                { createdBy: req.user._id }
            ]
        })
            .populate('project', 'name color')
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email avatar')
            .sort({ dueDate: 1, createdAt: -1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
export const getTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('project', 'name owner members')
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email avatar');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check access through project
        const project = task.project;
        const hasAccess = project.owner.toString() === req.user._id.toString() ||
            project.members.some(member => member.toString() === req.user._id.toString());

        if (!hasAccess) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res) => {
    try {
        const { title, description, project, assignedTo, priority, dueDate, tags, status } = req.body;

        // Verify project exists and user has access
        const projectDoc = await Project.findById(project);
        if (!projectDoc) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const hasAccess = projectDoc.owner.toString() === req.user._id.toString() ||
            projectDoc.members.some(member => member.toString() === req.user._id.toString());

        if (!hasAccess) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Verify assigned user is a project member (if assigned)
        if (assignedTo) {
            const isMember = projectDoc.owner.toString() === assignedTo ||
                projectDoc.members.some(member => member.toString() === assignedTo);
            if (!isMember) {
                return res.status(400).json({ message: 'Assigned user must be a project member' });
            }
        }

        const task = await Task.create({
            title,
            description,
            project,
            assignedTo: assignedTo || null,
            createdBy: req.user._id,
            priority: priority || 'medium',
            dueDate: dueDate ? new Date(dueDate) : null,
            tags: tags || [],
            status: status || 'todo'
        });

        const populatedTask = await Task.findById(task._id)
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email avatar')
            .populate('project', 'name color');

        res.status(201).json(populatedTask);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate('project');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check access
        const project = task.project;
        const hasAccess = project.owner.toString() === req.user._id.toString() ||
            project.members.some(member => member.toString() === req.user._id.toString());

        if (!hasAccess) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const { title, description, assignedTo, status, priority, dueDate, tags } = req.body;

        if (title) task.title = title;
        if (description !== undefined) task.description = description;
        if (status) task.status = status;
        if (priority) task.priority = priority;
        if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
        if (tags !== undefined) task.tags = tags;

        // Verify assigned user is a project member (if changing assignment)
        if (assignedTo !== undefined) {
            if (assignedTo) {
                const isMember = project.owner.toString() === assignedTo ||
                    project.members.some(member => member.toString() === assignedTo);
                if (!isMember) {
                    return res.status(400).json({ message: 'Assigned user must be a project member' });
                }
            }
            task.assignedTo = assignedTo || null;
        }

        await task.save();

        const updatedTask = await Task.findById(task._id)
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email avatar')
            .populate('project', 'name color');

        res.json(updatedTask);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate('project');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check access - only creator or project owner can delete
        const project = task.project;
        const isOwner = project.owner.toString() === req.user._id.toString();
        const isCreator = task.createdBy.toString() === req.user._id.toString();

        if (!isOwner && !isCreator) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await Task.findByIdAndDelete(req.params.id);

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get dashboard statistics
// @route   GET /api/tasks/stats
// @access  Private
export const getTaskStats = async (req, res) => {
    try {
        // Get all projects user has access to
        const projects = await Project.find({
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        });

        const projectIds = projects.map(p => p._id);

        // Get all tasks from these projects
        const allTasks = await Task.find({ project: { $in: projectIds } });
        const myTasks = await Task.find({
            project: { $in: projectIds },
            assignedTo: req.user._id
        });

        // Calculate overdue tasks
        const now = new Date();
        const overdueTasks = myTasks.filter(task => {
            return task.dueDate && new Date(task.dueDate) < now && task.status !== 'done';
        });

        const stats = {
            totalProjects: projects.length,
            totalTasks: allTasks.length,
            myTasks: myTasks.length,
            overdueTasks: overdueTasks.length,
            tasksByStatus: {
                todo: myTasks.filter(t => t.status === 'todo').length,
                inProgress: myTasks.filter(t => t.status === 'in-progress').length,
                review: myTasks.filter(t => t.status === 'review').length,
                done: myTasks.filter(t => t.status === 'done').length
            },
            tasksByPriority: {
                low: myTasks.filter(t => t.priority === 'low').length,
                medium: myTasks.filter(t => t.priority === 'medium').length,
                high: myTasks.filter(t => t.priority === 'high').length,
                urgent: myTasks.filter(t => t.priority === 'urgent').length
            }
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

