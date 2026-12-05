const mongoose = require('mongoose');

const SubscriptionPlanSchema = new mongoose.Schema(
  {
    durationValue: {
      type: Number,
      required: [true, 'Duration number is required'],
      min: [1, 'Duration must be at least 1'],
    },
    durationUnit: {
      type: String,
      enum: ['month', 'year'],
      required: true,
      default: 'month',
    },
    price: {
      type: Number,
      required: [true, 'Plan price is required'],
      min: [0, 'Price cannot be negative'],
    },
    durationLabel: {
      type: String,
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

SubscriptionPlanSchema.pre('validate', function (next) {
  const val = Math.max(1, Math.round(Number(this.durationValue) || 1));
  this.durationValue = val;
  const unit = this.durationUnit === 'year' ? 'year' : 'month';
  this.durationUnit = unit;
  this.durationLabel = `${val} ${unit}${val === 1 ? '' : 's'}`;
  next();
});

module.exports = mongoose.model('SubscriptionPlan', SubscriptionPlanSchema);
