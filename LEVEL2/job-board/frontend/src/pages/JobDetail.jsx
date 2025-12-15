import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { JobDetailSkeleton } from '../components/SkeletonLoader';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [application, setApplication] = useState({
    resume: '',
    coverLetter: ''
  });

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const response = await api.get(`/jobs/${id}`);
      setJob(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching job:', error);
      toast.error('Failed to load job details');
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to apply');
      navigate('/login');
      return;
    }

    if (user.role !== 'candidate') {
      toast.error('Only candidates can apply for jobs');
      return;
    }

    try {
      setApplying(true);
      await api.post('/applications', {
        jobId: id,
        resume: application.resume,
        coverLetter: application.coverLetter
      });
      toast.success('Application submitted successfully!');
      setApplication({ resume: '', coverLetter: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <JobDetailSkeleton />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="bg-white rounded-2xl shadow-lg p-12 max-w-md mx-auto">
            <div className="text-6xl mb-4">❌</div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">Job not found</h3>
            <p className="text-gray-500 mb-6">The job you're looking for doesn't exist.</p>
            <Link
              to="/jobs"
              className="inline-block bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              Browse Jobs
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-6 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Back to Jobs
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Job Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 space-y-6"
        >
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                {job.company.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2 gradient-text">{job.title}</h1>
                <p className="text-xl text-gray-600 font-semibold mb-4">{job.company}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-gradient-to-r from-primary-100 to-secondary-100 text-primary-700 px-4 py-2 rounded-full font-medium">
                    {job.type}
                  </span>
                  <span className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full font-medium flex items-center gap-1">
                    📍 {job.location}
                  </span>
                  {job.experience && (
                    <span className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full font-medium">
                      {job.experience}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {job.salary && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-6 mb-6 border border-primary-100"
              >
                <h3 className="text-lg font-semibold mb-2 text-gray-700">💰 Salary Range</h3>
                <p className="text-2xl font-bold text-primary-600">
                  ${job.salary.min?.toLocaleString()} - ${job.salary.max?.toLocaleString()} {job.salary.currency || 'USD'}
                </p>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-6"
            >
              <h3 className="text-2xl font-bold mb-4 text-gray-800">Description</h3>
              <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {job.description}
              </div>
            </motion.div>

            {job.skills && job.skills.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <h3 className="text-2xl font-bold mb-4 text-gray-800">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6 + index * 0.05 }}
                      whileHover={{ scale: 1.1 }}
                      className="bg-gradient-to-r from-secondary-100 to-primary-100 text-secondary-700 px-4 py-2 rounded-full font-medium"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Apply Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-1"
        >
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 sticky top-24 border border-gray-100">
            {user && user.role === 'candidate' ? (
              <form onSubmit={handleApply} className="space-y-4">
                <h2 className="text-2xl font-bold mb-6 gradient-text">Apply for this Job</h2>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-700">
                    Resume URL
                  </label>
                  <input
                    type="url"
                    value={application.resume}
                    onChange={(e) => setApplication({ ...application, resume: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-300 outline-none"
                    placeholder="https://..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-700">
                    Cover Letter
                  </label>
                  <textarea
                    value={application.coverLetter}
                    onChange={(e) => setApplication({ ...application, coverLetter: e.target.value })}
                    rows="8"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-300 outline-none resize-none"
                    placeholder="Why are you a good fit for this position?"
                  />
                </div>
                <motion.button
                  type="submit"
                  disabled={applying}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  {applying ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Applying...
                    </span>
                  ) : (
                    'Submit Application'
                  )}
                </motion.button>
              </form>
            ) : user && user.role === 'employer' ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">👔</div>
                <p className="text-gray-600 mb-4 font-medium">
                  Employers cannot apply for jobs
                </p>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">🔐</div>
                <p className="text-gray-600 mb-6 font-medium">
                  Please login as a candidate to apply
                </p>
                <Link
                  to="/login"
                  className="block w-full bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                >
                  Login Now
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default JobDetail;
