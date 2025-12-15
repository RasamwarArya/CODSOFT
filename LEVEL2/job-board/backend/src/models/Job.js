import mongoose from 'mongoose';

const jobSchema = mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a job title'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please provide a job description']
    },
    company: {
        type: String,
        required: [true, 'Please provide a company name'],
        trim: true
    },
    location: {
        type: String,
        required: [true, 'Please provide a location'],
        trim: true
    },
    type: {
        type: String,
        enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
        required: true
    },
    salary: {
        min: {
            type: Number
        },
        max: {
            type: Number
        },
        currency: {
            type: String,
            default: 'USD'
        }
    },
    skills: [{
        type: String,
        trim: true
    }],
    experience: {
        type: String,
        enum: ['Entry Level', 'Mid Level', 'Senior Level'],
        default: 'Entry Level'
    },
    employer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    applications: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application'
    }],
    status: {
        type: String,
        enum: ['active', 'closed'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Index for search functionality
jobSchema.index({ title: 'text', description: 'text', company: 'text', location: 'text', skills: 'text' });

const Job = mongoose.model('Job', jobSchema);

export default Job;

