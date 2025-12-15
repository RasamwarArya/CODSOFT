import Job from '../models/Job.js';
import Application from '../models/Application.js';

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
export const getJobs = async (req, res) => {
    try {
        const {
            search,
            location,
            type,
            experience,
            minSalary,
            maxSalary,
            skills,
            page = 1,
            limit = 10
        } = req.query;

        const query = { status: 'active' };

        // Search functionality
        if (search) {
            query.$text = { $search: search };
        }

        // Filters
        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }
        if (type) {
            query.type = type;
        }
        if (experience) {
            query.experience = experience;
        }
        if (minSalary || maxSalary) {
            query.$or = [];
            if (minSalary) {
                query.$or.push({ 'salary.max': { $gte: parseInt(minSalary) } });
            }
            if (maxSalary) {
                query.$or.push({ 'salary.min': { $lte: parseInt(maxSalary) } });
            }
        }
        if (skills) {
            const skillsArray = skills.split(',').map(skill => skill.trim());
            query.skills = { $in: skillsArray };
        }

        const jobs = await Job.find(query)
            .populate('employer', 'name email company')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Job.countDocuments(query);

        res.json({
            jobs,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
export const getJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate('employer', 'name email company phone')
            .populate('applications');

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create job
// @route   POST /api/jobs
// @access  Private/Employer
export const createJob = async (req, res) => {
    try {
        const job = await Job.create({
            ...req.body,
            employer: req.user._id
        });

        res.status(201).json(job);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private/Employer
export const updateJob = async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Make sure user is job owner
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        job = await Job.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.json(job);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private/Employer
export const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Make sure user is job owner
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await job.deleteOne();
        res.json({ message: 'Job removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get employer's jobs
// @route   GET /api/jobs/employer/my-jobs
// @access  Private/Employer
export const getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ employer: req.user._id })
            .populate('applications')
            .sort({ createdAt: -1 });

        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

