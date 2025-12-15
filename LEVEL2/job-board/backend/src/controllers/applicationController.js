import Application from '../models/Application.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import nodemailer from 'nodemailer';

// Email transporter configuration (only if email is configured)
const getTransporter = () => {
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return null;
    }
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Helper function to send email (gracefully handles errors)
const sendEmail = async (mailOptions) => {
    try {
        const transporter = getTransporter();
        if (!transporter) {
            console.log('⚠️  Email not configured - skipping email send. Check EMAIL_HOST, EMAIL_USER, EMAIL_PASS in .env');
            return;
        }
        await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully to:', mailOptions.to);
    } catch (error) {
        console.error('❌ Error sending email (non-critical):', error.message);
        if (error.code === 'EAUTH') {
            console.error('   → Authentication failed. Check your EMAIL_USER and EMAIL_PASS (use App Password for Gmail)');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('   → Connection refused. Check EMAIL_HOST and EMAIL_PORT settings');
        }
        // Don't throw error - email is optional
    }
};

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private/Candidate
export const createApplication = async (req, res) => {
    try {
        const { jobId, resume, coverLetter } = req.body;

        // Check if job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Check if already applied
        const existingApplication = await Application.findOne({
            job: jobId,
            candidate: req.user._id
        });

        if (existingApplication) {
            return res.status(400).json({ message: 'You have already applied for this job' });
        }

        // Create application
        const application = await Application.create({
            job: jobId,
            candidate: req.user._id,
            resume,
            coverLetter
        });

        // Add application to job
        job.applications.push(application._id);
        await job.save();

        // Send email notification to employer (optional)
        const employer = await User.findById(job.employer);
        if (employer && employer.email) {
            await sendEmail({
                from: process.env.EMAIL_USER || 'noreply@jobboard.com',
                to: employer.email,
                subject: `New Application for ${job.title}`,
                html: `
                    <h2>New Job Application</h2>
                    <p><strong>Job:</strong> ${job.title}</p>
                    <p><strong>Candidate:</strong> ${req.user.name}</p>
                    <p><strong>Email:</strong> ${req.user.email}</p>
                    <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/employer/applications/${application._id}">View Application</a></p>
                `
            });
        }

        res.status(201).json(application);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get candidate's applications
// @route   GET /api/applications/my-applications
// @access  Private/Candidate
export const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ candidate: req.user._id })
            .populate('job', 'title company location type')
            .sort({ createdAt: -1 });

        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get applications for a job (employer)
// @route   GET /api/applications/job/:jobId
// @access  Private/Employer
export const getJobApplications = async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Check if user is the employer
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const applications = await Application.find({ job: req.params.jobId })
            .populate('candidate', 'name email phone resume')
            .sort({ createdAt: -1 });

        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private/Employer
export const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const application = await Application.findById(req.params.id)
            .populate('job candidate');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // Check if user is the employer
        if (application.job.employer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        application.status = status;
        await application.save();

        // Send email notification to candidate (optional)
        if (application.candidate && application.candidate.email) {
            await sendEmail({
                from: process.env.EMAIL_USER || 'noreply@jobboard.com',
                to: application.candidate.email,
                subject: `Update on your application for ${application.job.title}`,
                html: `
                    <h2>Application Status Update</h2>
                    <p>Your application for <strong>${application.job.title}</strong> at <strong>${application.job.company}</strong> has been ${status}.</p>
                `
            });
        }

        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

