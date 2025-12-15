import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { JobCardSkeleton } from '../components/SkeletonLoader';

const JobListings = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    type: '',
    experience: '',
    skills: ''
  });

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          params.append(key, filters[key]);
        }
      });

      const response = await api.get(`/jobs?${params.toString()}`);
      setJobs(response.data.jobs);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl font-bold mb-8 gradient-text"
      >
        Job Listings
      </motion.h1>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 mb-8 border border-gray-100"
      >
        <h3 className="text-lg font-semibold mb-4 text-gray-700">Search & Filter</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <input
            type="text"
            name="search"
            placeholder="🔍 Search jobs..."
            value={filters.search}
            onChange={handleFilterChange}
            className="border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-300 outline-none"
          />
          <input
            type="text"
            name="location"
            placeholder="📍 Location"
            value={filters.location}
            onChange={handleFilterChange}
            className="border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-300 outline-none"
          />
          <select
            name="type"
            value={filters.type}
            onChange={handleFilterChange}
            className="border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-300 outline-none cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
          </select>
          <select
            name="experience"
            value={filters.experience}
            onChange={handleFilterChange}
            className="border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-300 outline-none cursor-pointer"
          >
            <option value="">All Levels</option>
            <option value="Entry Level">Entry Level</option>
            <option value="Mid Level">Mid Level</option>
            <option value="Senior Level">Senior Level</option>
          </select>
          <input
            type="text"
            name="skills"
            placeholder="💼 Skills"
            value={filters.skills}
            onChange={handleFilterChange}
            className="border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all duration-300 outline-none"
          />
        </div>
      </motion.div>

      {/* Job Listings */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {[...Array(6)].map((_, i) => (
              <JobCardSkeleton key={i} />
            ))}
          </motion.div>
        ) : jobs.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-16"
          >
            <div className="bg-white rounded-2xl shadow-lg p-12 max-w-md mx-auto">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">No jobs found</h3>
              <p className="text-gray-500">Try adjusting your filters to find more opportunities.</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="jobs"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {jobs.map((job, index) => (
              <motion.div
                key={job._id}
                variants={itemVariants}
                whileHover={{ scale: 1.02, x: 8 }}
                className="group"
              >
                <Link
                  to={`/jobs/${job._id}`}
                  className="block bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-primary-300"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-3">
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                          {job.company.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold mb-1 group-hover:text-primary-600 transition-colors">
                            {job.title}
                          </h3>
                          <p className="text-gray-600 font-semibold mb-1">{job.company}</p>
                          <p className="text-gray-500 text-sm mb-3 flex items-center gap-2">
                            <span>📍</span> {job.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-gradient-to-r from-primary-100 to-secondary-100 text-primary-700 px-4 py-1.5 rounded-full text-sm font-medium">
                          {job.type}
                        </span>
                        {job.experience && (
                          <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium">
                            {job.experience}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right ml-6">
                      {job.salary && (
                        <p className="text-lg font-bold text-primary-600 mb-2">
                          ${job.salary.min?.toLocaleString()} - ${job.salary.max?.toLocaleString()}
                        </p>
                      )}
                      <p className="text-sm text-gray-500 mb-4">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </p>
                      <span className="inline-flex items-center text-primary-600 font-semibold group-hover:translate-x-1 transition-transform">
                        View Details →
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JobListings;
