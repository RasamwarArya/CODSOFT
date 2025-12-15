import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

// @desc    Get all projects for a user
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [
                { owner: req.user._id },
                { members: req.user._id }
            ]
        })
            .populate('owner', 'name email avatar')
            .populate('members', 'name email avatar')
            .sort({ updatedAt: -1 });

        // Get task counts for each project
        const projectsWithStats = await Promise.all(
            projects.map(async (project) => {
                const tasks = await Task.find({ project: project._id });
                const taskStats = {
                    total: tasks.length,
                    todo: tasks.filter(t => t.status === 'todo').length,
                    inProgress: tasks.filter(t => t.status === 'in-progress').length,
                    review: tasks.filter(t => t.status === 'review').length,
                    done: tasks.filter(t => t.status === 'done').length
                };
                return {
                    ...project.toObject(),
                    taskStats
                };
            })
        );

        res.json(projectsWithStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
export const getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('owner', 'name email avatar')
            .populate('members', 'name email avatar');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user has access
        const hasAccess = project.owner._id.toString() === req.user._id.toString() ||
            project.members.some(member => member._id.toString() === req.user._id.toString());

        if (!hasAccess) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Get tasks for this project
        const tasks = await Task.find({ project: project._id })
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email avatar')
            .sort({ createdAt: -1 });

        res.json({
            project,
            tasks
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
    try {
        const { name, description, endDate, color } = req.body;

        const project = await Project.create({
            name,
            description,
            owner: req.user._id,
            members: [req.user._id], // Owner is automatically a member
            endDate: endDate ? new Date(endDate) : null,
            color: color || '#3b82f6'
        });

        const populatedProject = await Project.findById(project._id)
            .populate('owner', 'name email avatar')
            .populate('members', 'name email avatar');

        res.status(201).json(populatedProject);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is owner
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only project owner can update' });
        }

        const { name, description, status, endDate, color } = req.body;

        if (name) project.name = name;
        if (description !== undefined) project.description = description;
        if (status) project.status = status;
        if (endDate) project.endDate = new Date(endDate);
        if (color) project.color = color;

        await project.save();

        const updatedProject = await Project.findById(project._id)
            .populate('owner', 'name email avatar')
            .populate('members', 'name email avatar');

        res.json(updatedProject);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is owner
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only project owner can delete' });
        }

        // Delete all tasks associated with this project
        await Task.deleteMany({ project: project._id });

        await Project.findByIdAndDelete(req.params.id);

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
export const addMember = async (req, res) => {
    try {
        const { email } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is owner or member
        const isOwner = project.owner.toString() === req.user._id.toString();
        const isMember = project.members.some(m => m.toString() === req.user._id.toString());

        if (!isOwner && !isMember) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Find user by email
        const userToAdd = await User.findOne({ email: email.toLowerCase() });

        if (!userToAdd) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if already a member
        if (project.members.includes(userToAdd._id)) {
            return res.status(400).json({ message: 'User is already a member' });
        }

        project.members.push(userToAdd._id);
        await project.save();

        const updatedProject = await Project.findById(project._id)
            .populate('owner', 'name email avatar')
            .populate('members', 'name email avatar');

        res.json(updatedProject);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private
export const removeMember = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is owner
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only project owner can remove members' });
        }

        // Can't remove owner
        if (project.owner.toString() === req.params.userId) {
            return res.status(400).json({ message: 'Cannot remove project owner' });
        }

        project.members = project.members.filter(
            member => member.toString() !== req.params.userId
        );
        await project.save();

        const updatedProject = await Project.findById(project._id)
            .populate('owner', 'name email avatar')
            .populate('members', 'name email avatar');

        res.json(updatedProject);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

