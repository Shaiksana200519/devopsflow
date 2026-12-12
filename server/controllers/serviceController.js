const Service = require('../models/Service');
const DeploymentLog = require('../models/DeploymentLog');
const { probeService } = require('../utils/healthProbe');

exports.getDashboardData = async (req, res, next) => {
  try {
    const services = await Service.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const logs = await DeploymentLog.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(15);
    res.json({ success: true, services, logs });
  } catch (err) {
    next(err);
  }
};

exports.createService = async (req, res, next) => {
  try {
    const { name, provider, region, version, healthUrl, monthlyCost } = req.body;
    const service = await Service.create({
      userId: req.user.id,
      name,
      provider: provider || 'AWS',
      region: region || 'us-east-1',
      version: version || 'v1.0.0',
      healthUrl,
      monthlyCost: Number(monthlyCost) || 0
    });

    await DeploymentLog.create({
      userId: req.user.id,
      serviceId: service._id,
      serviceName: service.name,
      actionType: 'DEPLOY',
      version: service.version,
      message: `deployed to ${service.provider} ${service.region}`
    });

    const probed = await probeService(service);
    res.status(201).json({ success: true, service: probed });
  } catch (err) {
    next(err);
  }
};

exports.runHealthCheck = async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, userId: req.user.id });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    const updated = await probeService(service);
    res.json({ success: true, service: updated });
  } catch (err) {
    next(err);
  }
};

exports.deployVersion = async (req, res, next) => {
  try {
    const { version } = req.body;
    if (!version) return res.status(400).json({ success: false, message: 'Target version is required' });

    const service = await Service.findOne({ _id: req.params.id, userId: req.user.id });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    service.version = version;
    await service.save();

    await DeploymentLog.create({
      userId: req.user.id,
      serviceId: service._id,
      serviceName: service.name,
      actionType: 'DEPLOY',
      version,
      message: `deployed ${version} to ${service.provider} ${service.region}`
    });

    const probed = await probeService(service);
    res.json({ success: true, service: probed });
  } catch (err) {
    next(err);
  }
};

exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    await DeploymentLog.deleteMany({ serviceId: service._id });
    res.json({ success: true, message: 'Service removed' });
  } catch (err) {
    next(err);
  }
};