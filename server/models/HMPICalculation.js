import mongoose from 'mongoose';

const metalDataSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  concentration: {
    type: Number,
    required: true
  },
  standard: {
    type: Number,
    required: true
  },
  weightage: {
    type: Number,
    required: true
  },
  qi: {
    type: Number,
    required: true
  },
  weightedQi: {
    type: Number,
    required: true
  }
});

const sampleResultSchema = new mongoose.Schema({
  sampleId: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  latitude: {
    type: Number,
    required: false
  },
  longitude: {
    type: Number,
    required: false
  },
  hmpi: {
    type: Number,
    required: true
  },
  classification: {
    type: String,
    required: true,
    enum: ['Low pollution', 'Moderate pollution', 'High pollution', 'Very high pollution']
  },
  metalResults: [metalDataSchema]
});

const hmpiCalculationSchema = new mongoose.Schema({
  calculationId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow anonymous calculations
  },
  title: {
    type: String,
    default: 'HMPI Calculation'
  },
  description: {
    type: String,
    default: ''
  },
  samples: [sampleResultSchema],
  calculatedAt: {
    type: Date,
    default: Date.now
  },
  metadata: {
    totalSamples: {
      type: Number,
      required: true
    },
    averageHMPI: {
      type: Number,
      required: true
    },
    maxHMPI: {
      type: Number,
      required: true
    },
    minHMPI: {
      type: Number,
      required: true
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
hmpiCalculationSchema.index({ calculatedAt: -1 });
hmpiCalculationSchema.index({ userId: 1, calculatedAt: -1 });

// Calculate metadata before saving
hmpiCalculationSchema.pre('save', function(next) {
  if (this.samples && this.samples.length > 0) {
    const hmpiValues = this.samples.map(sample => parseFloat(sample.hmpi));
    
    this.metadata = {
      totalSamples: this.samples.length,
      averageHMPI: hmpiValues.reduce((a, b) => a + b, 0) / hmpiValues.length,
      maxHMPI: Math.max(...hmpiValues),
      minHMPI: Math.min(...hmpiValues)
    };
  }
  next();
});

const HMPICalculation = mongoose.model('HMPICalculation', hmpiCalculationSchema);

export default HMPICalculation;
