import { successResponse, errorResponse, paginatedResponse } from '../utils/responseHandler.js';
import * as incidentService from '../services/incidentService.js';
import { sendSMS } from '../services/smsService.js';

// ──────────────────────────────────────────────────────────────────────────────
// TEMPORARY: Demo citizen phone numbers for SMS alerts.
// TODO: Replace with database-driven citizen lookup or nearby-user query once
//       the citizen notification system is fully implemented.
// ──────────────────────────────────────────────────────────────────────────────
const DEMO_CITIZEN_PHONES = [
  '+918099735590',
  '+918106464623',
  '+918332828877',
  '+919121329772',
  '+917794052909'
];

/**
 * Build a formatted WhatsApp alert body for a verified incident.
 */
const buildAlertMessage = (incident) => {
  const type = (incident.type || 'Unknown').toUpperCase();
  const severity = (incident.severity || 'medium').toUpperCase();
  const location = incident.location?.address || 'Unknown location';
  const title = incident.title || 'Emergency Incident';
  const description = incident.description
    ? incident.description.substring(0, 150)
    : 'No details available';
  const time = new Date(incident.createdAt || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

  const severityBar =
    severity === 'CRITICAL' ? '🔴🔴🔴 CRITICAL'
    : severity === 'HIGH'   ? '🔴🔴 HIGH'
    : severity === 'MEDIUM' ? '🟡 MEDIUM'
    :                         '🟢 LOW';

  return (
    `🚨 *EMERGENCY ALERT* 🚨\n` +
    `━━━━━━━━━━━━━━━━━━━━━\n\n` +
    `🆘 *${title}*\n\n` +
    `📌 *Type:* ${type}\n` +
    `📍 *Location:* ${location}\n` +
    `⏰ *Reported:* ${time}\n` +
    `🔺 *Severity:* ${severityBar}\n\n` +
    `━━━━━━━━━━━━━━━━━━━━━\n` +
    `🛡️ *Safety Instructions:*\n` +
    `• Stay calm and move to a safe area\n` +
    `• Follow local authority instructions\n` +
    `• Avoid the affected zone\n` +
    `• Call 112 for emergencies\n\n` +
    `_This alert has been verified by an authorized official._`
  );
};

/**
 * Send SMS alerts to all demo citizens. Runs as fire-and-forget so that
 * individual or total failure never blocks incident creation.
 */
const notifyDemoCitizens = async (incident) => {
  const message = buildAlertMessage(incident);

  const results = await Promise.allSettled(
    DEMO_CITIZEN_PHONES.map((phone) => sendSMS(phone, message)),
  );

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      console.log(`SMS alert sent to ${DEMO_CITIZEN_PHONES[index]} for incident ${incident._id}`);
    } else {
      console.error(
        `SMS alert failed for ${DEMO_CITIZEN_PHONES[index]} (incident ${incident._id}):`,
        result.reason?.message || result.reason,
      );
    }
  });
};

export const createIncident = async (req, res, next) => {
  try {
    const incident = await incidentService.createIncident(req.body, req.user.id);
    
    // Emit Socket.IO event for new incident
    const io = req.app.get('io');
    const rooms = req.app.get('socketRooms');
    if (io) {
      io.to(rooms.incidentUpdates).emit('incident-created', incident);
      io.to(rooms.liveMap).emit('incident-created', incident);
    }

    return successResponse(res, incident, 'Incident reported successfully', 201);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const getIncidentById = async (req, res, next) => {
  try {
    const incident = await incidentService.getIncidentById(req.params.id);
    return successResponse(res, incident, 'Incident retrieved successfully');
  } catch (error) {
    return errorResponse(res, error.message, 404);
  }
};

export const getAllIncidents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const filters = {
      type: req.query.type,
      status: req.query.status,
      severity: req.query.severity,
      isSOS: req.query.isSOS === 'true',
    };

    // Admin users can see all incidents without restrictions
    const userRole = req.user?.role;
    
    console.log('getAllIncidents called - filters:', filters);
    console.log('getAllIncidents - page:', page, 'limit:', limit);
    console.log('getAllIncidents - userRole:', userRole);
    
    const result = await incidentService.getAllIncidents(filters, page, limit, userRole);

    console.log('getAllIncidents - total incidents:', result.total);
    console.log('getAllIncidents - returned incidents:', result.incidents.length);

    return paginatedResponse(
      res,
      result.incidents,
      result.page,
      result.limit,
      result.total,
      'Incidents retrieved successfully'
    );
  } catch (error) {
    console.error('getAllIncidents error:', error);
    return errorResponse(res, error.message, 400);
  }
};

export const getNearbyIncidents = async (req, res, next) => {
  try {
    const { longitude, latitude, radius } = req.query;
    const coordinates = [parseFloat(longitude), parseFloat(latitude)];
    const maxDistance = parseInt(radius, 10) || 5000;

    const incidents = await incidentService.getNearbyIncidents(coordinates, maxDistance);
    return successResponse(res, incidents, 'Nearby incidents retrieved successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const updateIncidentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const incident = await incidentService.updateIncidentStatus(
      req.params.id,
      status,
      req.user.id
    );

    // Emit Socket.IO event for status update
    const io = req.app.get('io');
    const rooms = req.app.get('socketRooms');
    if (io) {
      io.to(rooms.incidentUpdates).emit('incident-update', incident);
      io.to(rooms.liveMap).emit('incident-update', incident);
    }

    return successResponse(res, incident, 'Incident status updated successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const assignResponder = async (req, res, next) => {
  try {
    const { userId, department } = req.body;
    const incident = await incidentService.assignResponder(req.params.id, userId, department);

    // Emit Socket.IO event for assignment
    const io = req.app.get('io');
    const rooms = req.app.get('socketRooms');
    if (io) {
      io.to(rooms.incidentUpdates).emit('incident-assigned', incident);
    }

    return successResponse(res, incident, 'Responder assigned successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const { comment } = req.body;
    const incident = await incidentService.addCommentToIncident(
      req.params.id,
      req.user.id,
      comment
    );
    return successResponse(res, incident, 'Comment added successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const triggerSOS = async (req, res, next) => {
  try {
    const incident = await incidentService.triggerSOS(req.params.id, req.user.id);

    // Emit Socket.IO event for SOS alert
    const io = req.app.get('io');
    const rooms = req.app.get('socketRooms');
    if (io) {
      io.to(rooms.sosAlerts).emit('sos-alert', incident);
      io.to(rooms.liveMap).emit('sos-alert', incident);
    }

    return successResponse(res, incident, 'SOS triggered successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const verifyIncident = async (req, res, next) => {
  try {
    const { isReal, notes } = req.body;
    const incident = await incidentService.verifyIncident(
      req.params.id,
      req.user.id,
      isReal,
      notes
    );

    // Emit Socket.IO event for verification
    const io = req.app.get('io');
    const rooms = req.app.get('socketRooms');
    if (io) {
      io.to(rooms.incidentUpdates).emit('incident-verified', incident);
      io.to(rooms.liveMap).emit('incident-verified', incident);
    }

    // Send WhatsApp alerts only when the incident is verified as REAL
    if (isReal) {
      try {
        await notifyDemoCitizens(incident);
      } catch (smsError) {
        console.error(`WhatsApp notification failed for incident ${incident._id}:`, smsError.message);
      }
    }

    return successResponse(res, incident, 'Incident verified successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const getAssignedIncidents = async (req, res, next) => {
  try {
    const incidents = await incidentService.getAssignedIncidents(req.user.id);
    return successResponse(res, incidents, 'Assigned incidents retrieved successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const getIncidentsByReporter = async (req, res, next) => {
  try {
    const incidents = await incidentService.getIncidentsByReporter(req.user.id);
    return successResponse(res, incidents, 'User reported incidents retrieved successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const getStatistics = async (req, res, next) => {
  try {
    const stats = await incidentService.getIncidentStatistics();
    return successResponse(res, stats, 'Statistics retrieved successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const deactivateSOS = async (req, res, next) => {
  try {
    const incident = await incidentService.deactivateSOS(req.params.id, req.user.id);

    // Emit Socket.IO event for SOS deactivation
    const io = req.app.get('io');
    const rooms = req.app.get('socketRooms');
    if (io) {
      io.to(rooms.incidentUpdates).emit('incident:update', incident);
      io.to(rooms.liveMap).emit('incident:update', incident);
    }

    return successResponse(res, incident, 'SOS deactivated successfully');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export default {
  createIncident,
  getIncidentById,
  getAllIncidents,
  getNearbyIncidents,
  updateIncidentStatus,
  assignResponder,
  addComment,
  triggerSOS,
  verifyIncident,
  getAssignedIncidents,
  getIncidentsByReporter,
  getStatistics,
  deactivateSOS,
};
