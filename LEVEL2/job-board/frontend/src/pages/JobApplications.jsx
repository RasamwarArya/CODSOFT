import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const JobApplications = () => {
  const { id: jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'employer') {
      navigate('/');
      return;
    }
    fetchApplications();
  }, [jobId, user]);

  const fetchApplications = async () => {
    try {
      const [applicationsResponse, jobResponse] = await Promise.all([
        api.get(`/applications/job/${jobId}`),
        api.get(`/jobs/${jobId}`)
      ]);
      setApplications(applicationsResponse.data);
      setJob(jobResponse.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error(error.response?.data?.message || 'Failed to load applications');
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await api.put(`/applications/${applicationId}/status`, { status: newStatus });
      toast.success(`Application ${newStatus} successfully`);
      fetchApplications();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link
          to="/employer/dashboard"
          className="text-blue-600 hover:text-blue-800 mb-2 inline-block"
        >
          ← Back to Dashboard
        </Link>
      </div>

      {job && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold mb-2">{job.title}</h2>
          <p className="text-gray-600">{job.company} • {job.location}</p>
          <p className="text-gray-500 mt-2">
            {applications.length} application{applications.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}

      <h1 className="text-3xl font-bold mb-8">Job Applications</h1>

      {applications.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <p className="text-gray-500 mb-4">No applications for this job yet.</p>
          <Link
            to="/employer/dashboard"
            className="text-blue-600 hover:underline font-semibold"
          >
            Back to Dashboard →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {applications.map((application) => (
            <div key={application._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">
                    {application.candidate?.name || 'Unknown Candidate'}
                  </h3>
                  <div className="space-y-1 text-gray-600">
                    {application.candidate?.email && (
                      <p>
                        <strong>Email:</strong>{' '}
                        <a
                          href={`mailto:${application.candidate.email}`}
                          className="text-blue-600 hover:underline"
                        >
                          {application.candidate.email}
                        </a>
                      </p>
                    )}
                    {application.candidate?.phone && (
                      <p>
                        <strong>Phone:</strong>{' '}
                        <a
                          href={`tel:${application.candidate.phone}`}
                          className="text-blue-600 hover:underline"
                        >
                          {application.candidate.phone}
                        </a>
                      </p>
                    )}
                    {application.resume && (
                      <p>
                        <strong>Resume:</strong>{' '}
                        <a
                          href={application.resume}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View Resume
                        </a>
                      </p>
                    )}
                    <p className="text-sm text-gray-500 mt-2">
                      Applied on {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="ml-4">
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                      application.status
                    )}`}
                  >
                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                  </span>
                </div>
              </div>

              {application.coverLetter && (
                <div className="mb-4 mt-4 pt-4 border-t">
                  <h4 className="font-semibold mb-2">Cover Letter:</h4>
                  <p className="text-gray-700 whitespace-pre-wrap">{application.coverLetter}</p>
                </div>
              )}

              <div className="flex space-x-2 mt-4 pt-4 border-t">
                {application.status !== 'accepted' && (
                  <button
                    onClick={() => handleStatusUpdate(application._id, 'accepted')}
                    className="bg-green-100 text-green-800 px-4 py-2 rounded-md hover:bg-green-200"
                  >
                    Accept
                  </button>
                )}
                {application.status !== 'rejected' && (
                  <button
                    onClick={() => handleStatusUpdate(application._id, 'rejected')}
                    className="bg-red-100 text-red-800 px-4 py-2 rounded-md hover:bg-red-200"
                  >
                    Reject
                  </button>
                )}
                {application.status !== 'reviewed' && application.status !== 'accepted' && application.status !== 'rejected' && (
                  <button
                    onClick={() => handleStatusUpdate(application._id, 'reviewed')}
                    className="bg-blue-100 text-blue-800 px-4 py-2 rounded-md hover:bg-blue-200"
                  >
                    Mark as Reviewed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobApplications;

