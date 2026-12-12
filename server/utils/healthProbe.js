const DeploymentLog = require('../models/DeploymentLog');

const probeService = async (service) => {
  const start = Date.now();
  let status = 'STOPPED';
  let latencyMs = 0;
  let errorDetail = '';

  try {
    const response = await fetch(service.healthUrl, {
      method: 'GET',
      signal: AbortSignal.timeout(5000)
    });
    latencyMs = Date.now() - start;

    if (response.ok) {
      status = 'RUNNING';
    } else {
      status = 'STOPPED';
      errorDetail = `HTTP ${response.status} ${response.statusText}`;
    }
  } catch (err) {
    latencyMs = Date.now() - start;
    status = 'STOPPED';
    errorDetail = err.name === 'TimeoutError' ? 'Request timed out (>5000ms)' : err.message;
  }

  service.status = status;
  service.latencyMs = latencyMs;
  service.lastCheckedAt = new Date();
  await service.save();

  if (status === 'STOPPED') {
    const existingOpen = await DeploymentLog.findOne({
      serviceId: service._id,
      actionType: 'INCIDENT',
      resolved: false
    });

    if (!existingOpen) {
      await DeploymentLog.create({
        userId: service.userId,
        serviceId: service._id,
        serviceName: service.name,
        actionType: 'INCIDENT',
        version: service.version,
        message: `stopped — health check failed (${errorDetail})`,
        resolved: false
      });
    }
  }

  return service;
};

module.exports = { probeService };