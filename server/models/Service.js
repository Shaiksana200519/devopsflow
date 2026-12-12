const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: [true, 'Service name is required'], trim: true },
  provider: { type: String, enum: ['AWS', 'GCP', 'Azure'], default: 'AWS' },
  region: { type: String, default: 'us-east-1' },
  version: { type: String, default: 'v1.0.0', trim: true },
  healthUrl: {
    type: String,
    required: [true, 'Health endpoint URL is required'],
    match: [/^https?:\/\/.+/, 'Must be a valid http or https URL']
  },
  environments: {
    type: [String],
    default: ['prod', 'staging', 'dev']
  },
  status: {
    type: String,
    enum: ['RUNNING', 'STOPPED', 'DEGRADED'],
    default: 'RUNNING'
  },
  monthlyCost: { type: Number, default: 0 },
  latencyMs: { type: Number, default: 0 },
  lastCheckedAt: { type: Date, default: Date.now }
}, { timestamps: true });

serviceSchema.index({ userId: 1, provider: 1 });

module.exports = mongoose.model('Service', serviceSchema);