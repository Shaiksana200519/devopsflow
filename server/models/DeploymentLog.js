const mongoose = require('mongoose');

const deploymentLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  serviceName: { type: String, required: true },
  actionType: {
    type: String,
    enum: ['DEPLOY', 'ROLLBACK', 'INCIDENT', 'RESOLVED'],
    required: true
  },
  version: { type: String, default: '' },
  message: { type: String, required: true },
  resolved: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('DeploymentLog', deploymentLogSchema);