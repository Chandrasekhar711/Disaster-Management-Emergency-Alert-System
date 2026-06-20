import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentService } from '../services/api';
import { toast } from 'react-toastify';

const MyReportsPage = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState(null);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const response = await incidentService.getMyIncidents();
        setIncidents(response.data.data);
      } catch (error) {
        toast.error('Failed to fetch your reported incidents.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  const getVerificationBadge = (verification) => {
    if (!verification || verification.status === 'pending') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-800">
          ⏳ Pending Verification
        </span>
      );
    }
    if (verification.status === 'real') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
          ✅ Verified Real
        </span>
      );
    }
    if (verification.status === 'fake') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-red-100 text-red-800">
          ❌ Marked Fake
        </span>
      );
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#ef4444',
      critical: '#7f1d1d',
    };
    return colors[severity] || '#0ea5e9';
  };

  const getStatusColor = (status) => {
    const colors = {
      reported: '#ef4444',
      admin_review: '#f59e0b',
      authority_review: '#3b82f6',
      responding: '#8b5cf6',
      resolved: '#10b981',
      cancelled: '#6b7280',
    };
    return colors[status] || '#0ea5e9';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📋 My Reported Incidents</h1>
          <p className="text-gray-600">Track the status and verification of your reported incidents</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Total Reports</p>
            <p className="text-2xl font-bold text-gray-900">{incidents.length}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">⏳ Pending</p>
            <p className="text-2xl font-bold text-yellow-600">
              {incidents.filter(i => !i.verification || i.verification.status === 'pending').length}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">✅ Verified Real</p>
            <p className="text-2xl font-bold text-green-600">
              {incidents.filter(i => i.verification?.status === 'real').length}
            </p>
          </div>
          <div className="bg-red-50 rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">❌ Marked Fake</p>
            <p className="text-2xl font-bold text-red-600">
              {incidents.filter(i => i.verification?.status === 'fake').length}
            </p>
          </div>
        </div>

        {incidents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {incidents.map((incident) => (
              <div
                key={incident._id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer"
                onClick={() => navigate(`/incidents/${incident._id}`)}
              >
                <div
                  className="h-2 rounded-t-lg"
                  style={{ backgroundColor: getSeverityColor(incident.severity) }}
                ></div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900 flex-1">
                      {incident.title}
                    </h3>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {incident.description}
                  </p>

                  <div className="mb-4">
                    {getVerificationBadge(incident.verification)}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span
                        className="font-semibold px-2 py-1 rounded text-white text-xs"
                        style={{ backgroundColor: getStatusColor(incident.status) }}
                      >
                        {incident.status?.toUpperCase().replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className="font-semibold">{incident.type?.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Severity:</span>
                      <span
                        className="font-semibold"
                        style={{ color: getSeverityColor(incident.severity) }}
                      >
                        {incident.severity?.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      📅 {new Date(incident.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  {incident.verification?.verificationNotes && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs font-semibold text-gray-700 mb-1">
                        Authority Note:
                      </p>
                      <p className="text-xs text-gray-600">
                        {incident.verification.verificationNotes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-6xl mb-4">📭</p>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Reports Yet</h3>
            <p className="text-gray-600">You have not reported any incidents yet.</p>
          </div>
        )}

        {/* Detail Modal */}
        {selectedIncident && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-start">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {selectedIncident.title}
                  </h2>
                  <div className="mb-2">{getVerificationBadge(selectedIncident.verification)}</div>
                </div>
                <button
                  onClick={() => setSelectedIncident(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold ml-4"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <p className="text-sm font-semibold text-gray-700">Description</p>
                  <p className="text-gray-900">{selectedIncident.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Type</p>
                    <p className="text-gray-900">{selectedIncident.type?.toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Severity</p>
                    <p
                      className="font-semibold"
                      style={{ color: getSeverityColor(selectedIncident.severity) }}
                    >
                      {selectedIncident.severity?.toUpperCase()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Status</p>
                    <span
                      className="inline-block px-3 py-1 rounded text-white text-sm font-semibold"
                      style={{ backgroundColor: getStatusColor(selectedIncident.status) }}
                    >
                      {selectedIncident.status?.toUpperCase().replace('_', ' ')}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Reported</p>
                    <p className="text-gray-900">
                      {new Date(selectedIncident.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {selectedIncident.location && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Location</p>
                    <p className="text-gray-900">📍 {selectedIncident.location.address}</p>
                  </div>
                )}

                {selectedIncident.verification?.verificationNotes && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm font-semibold text-blue-900 mb-2">
                      Authority Verification Notes:
                    </p>
                    <p className="text-sm text-blue-800">
                      {selectedIncident.verification.verificationNotes}
                    </p>
                    {selectedIncident.verification.verifiedAt && (
                      <p className="text-xs text-blue-600 mt-2">
                        Verified on: {new Date(selectedIncident.verification.verifiedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}

                {selectedIncident.verification?.status === 'fake' && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm font-semibold text-red-900 mb-1">
                      ⚠️ This incident was marked as fake by authorities
                    </p>
                    <p className="text-xs text-red-700">
                      The incident has been reviewed and determined to be false or inaccurate.
                    </p>
                  </div>
                )}

                {selectedIncident.verification?.status === 'real' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm font-semibold text-green-900 mb-1">
                      ✅ This incident was verified as real by authorities
                    </p>
                    <p className="text-xs text-green-700">
                      Authorities have confirmed this incident and are taking appropriate action.
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setSelectedIncident(null)}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-lg transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReportsPage;
