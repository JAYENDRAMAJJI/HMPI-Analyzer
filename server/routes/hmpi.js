import express from 'express';
import { body, validationResult } from 'express-validator';
import HMPICalculation from '../models/HMPICalculation.js';
import { authenticate } from '../middleware/auth.js';
import multer from 'multer';
import { parse } from 'csv-parse';

const router = express.Router();

// Configure multer for CSV file uploads
const upload = multer({ 
  storage: multer.memoryStorage(), 
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @desc    Test endpoint to verify server is working
// @route   GET /api/hmpi/test
// @access  Public
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'HMPI API is working correctly',
    timestamp: new Date().toISOString(),
    server: 'Node.js + Express',
    database: 'MongoDB Atlas'
  });
});

// @desc    Save HMPI calculation
// @route   POST /api/hmpi/calculate
// @access  Public (can be used without authentication)
router.post('/calculate', [
  body('samples').isArray({ min: 1 }).withMessage('At least one sample is required'),
  body('samples.*.location').notEmpty().withMessage('Sample location is required'),
  body('samples.*.hmpi').isNumeric().withMessage('HMPI value must be numeric'),
  body('samples.*.classification').notEmpty().withMessage('Classification is required'),
  body('samples.*.metalResults').isArray().withMessage('Metal results must be an array')
], async (req, res) => {
  try {
    console.log('🔍 HMPI Calculate endpoint hit');
    console.log('📊 Request body:', JSON.stringify(req.body, null, 2));
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { samples, title, description } = req.body;
    const calculationId = `hmpi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    console.log('🆔 Generated calculation ID:', calculationId);

    // Process samples to ensure proper data types
    const allowedClasses = ['Low pollution', 'Moderate pollution', 'High pollution', 'Very high pollution'];
    const normalizeClass = (val) => {
      const t = (val ?? '').toString().trim();
      return allowedClasses.includes(t) ? t : 'Low pollution';
    };

    const toNum = (v) => {
      const n = typeof v === 'number' ? v : parseFloat(v);
      return Number.isFinite(n) ? n : 0;
    };

    const processedSamples = samples.map(sample => ({
      sampleId: sample.id || sample.sampleId || `sample_${Date.now()}`,
      location: (sample.location || '').toString().trim() || 'Unknown Location',
      latitude: sample.latitude !== undefined && sample.latitude !== '' ? toNum(sample.latitude) : undefined,
      longitude: sample.longitude !== undefined && sample.longitude !== '' ? toNum(sample.longitude) : undefined,
      hmpi: toNum(sample.hmpi),
      classification: normalizeClass(sample.classification),
      metalResults: Array.isArray(sample.metalResults) ? sample.metalResults.map(metal => ({
        name: (metal.name || '').toString().trim(),
        concentration: toNum(metal.concentration),
        standard: toNum(metal.standard),
        weightage: toNum(metal.weightage),
        qi: toNum(metal.qi),
        weightedQi: toNum(metal.weightedQi)
      })) : []
    }));

    console.log('✅ Processed samples:', processedSamples.length);

    // Compute metadata on server to satisfy required schema fields
    const hmpiValues = processedSamples.map(s => toNum(s.hmpi)).filter(n => Number.isFinite(n));
    const safeAvg = hmpiValues.length > 0 ? hmpiValues.reduce((a, b) => a + b, 0) / hmpiValues.length : 0;
    const safeMax = hmpiValues.length > 0 ? Math.max(...hmpiValues) : 0;
    const safeMin = hmpiValues.length > 0 ? Math.min(...hmpiValues) : 0;

    const metadata = {
      totalSamples: processedSamples.length,
      averageHMPI: Number(safeAvg.toFixed(2)),
      maxHMPI: Number(safeMax.toFixed(2)),
      minHMPI: Number(safeMin.toFixed(2))
    };

    const hmpiCalculation = new HMPICalculation({
      calculationId,
      userId: req.user ? req.user._id : null,
      title: title || 'HMPI Calculation',
      description: description || '',
      samples: processedSamples,
      metadata
    });

    console.log('💾 Attempting to save to database...');
    await hmpiCalculation.save();
    console.log('✅ Successfully saved to database');

    res.status(201).json({
      success: true,
      message: 'HMPI calculation saved successfully',
      data: {
        calculationId,
        calculation: hmpiCalculation
      }
    });
  } catch (error) {
    console.error('❌ Error saving HMPI calculation:', error);
    console.error('📋 Error details:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error saving calculation',
      error: error.message
    });
  }
});

// @desc    Get all HMPI calculations
// @route   GET /api/hmpi/calculations
// @access  Public
router.get('/calculations', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const calculations = await HMPICalculation.find()
      .select('-samples.metalResults') // Exclude detailed metal results for list view
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await HMPICalculation.countDocuments();

    res.json({
      success: true,
      data: {
        calculations,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching calculations',
      error: error.message
    });
  }
});

// @desc    Get HMPI calculation by ID
// @route   GET /api/hmpi/calculations/:id
// @access  Public
router.get('/calculations/:id', async (req, res) => {
  try {
    const calculation = await HMPICalculation.findOne({
      $or: [
        { _id: req.params.id },
        { calculationId: req.params.id }
      ]
    });

    if (!calculation) {
      return res.status(404).json({
        success: false,
        message: 'Calculation not found'
      });
    }

    res.json({
      success: true,
      data: {
        calculation
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching calculation',
      error: error.message
    });
  }
});

// @desc    Get user's HMPI calculations
// @route   GET /api/hmpi/my-calculations
// @access  Private
router.get('/my-calculations', authenticate, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const calculations = await HMPICalculation.find({ userId: req.user._id })
      .select('-samples.metalResults')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await HMPICalculation.countDocuments({ userId: req.user._id });

    res.json({
      success: true,
      data: {
        calculations,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user calculations',
      error: error.message
    });
  }
});

// @desc    Delete HMPI calculation
// @route   DELETE /api/hmpi/calculations/:id
// @access  Private
router.delete('/calculations/:id', authenticate, async (req, res) => {
  try {
    const calculation = await HMPICalculation.findOne({
      $or: [
        { _id: req.params.id },
        { calculationId: req.params.id }
      ]
    });

    if (!calculation) {
      return res.status(404).json({
        success: false,
        message: 'Calculation not found'
      });
    }

    // Check if user owns this calculation or is admin
    if (calculation.userId && calculation.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await HMPICalculation.findByIdAndDelete(calculation._id);

    res.json({
      success: true,
      message: 'Calculation deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting calculation',
      error: error.message
    });
  }
});

// @desc    Get HMPI statistics
// @route   GET /api/hmpi/statistics
// @access  Public
router.get('/statistics', async (req, res) => {
  try {
    const totalCalculations = await HMPICalculation.countDocuments();
    
    const stats = await HMPICalculation.aggregate([
      {
        $group: {
          _id: null,
          totalSamples: { $sum: '$metadata.totalSamples' },
          avgHMPI: { $avg: '$metadata.averageHMPI' },
          maxHMPI: { $max: '$metadata.maxHMPI' },
          minHMPI: { $min: '$metadata.minHMPI' }
        }
      }
    ]);

    const pollutionLevels = await HMPICalculation.aggregate([
      { $unwind: '$samples' },
      {
        $group: {
          _id: '$samples.classification',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalCalculations,
        totalSamples: stats[0]?.totalSamples || 0,
        averageHMPI: stats[0]?.avgHMPI || 0,
        maxHMPI: stats[0]?.maxHMPI || 0,
        minHMPI: stats[0]?.minHMPI || 0,
        pollutionLevels: pollutionLevels.reduce((acc, level) => {
          acc[level._id] = level.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

// CSV Upload: POST /api/hmpi/upload-csv
// Accepts a CSV with columns: location, latitude, longitude, "Arsenic (As)", "Lead (Pb)", "Cadmium (Cd)", "Mercury (Hg)", "Chromium (Cr)", "Copper (Cu)"
// OR detailed CSV with all calculated values (HMPI, Qi, weightages, etc.)
// Returns parsed results in the same shape as Calculator.tsx expects and saves the calculation
router.post('/upload-csv', upload.single('file'), async (req, res) => {
  try {
    console.log('📁 CSV Upload endpoint hit');
    console.log('📎 File received:', req.file ? `${req.file.originalname} (${req.file.size} bytes)` : 'No file');
    console.log('📋 Import mode:', req.body.importMode || 'basic');
    
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded. Please attach a CSV file in the "file" field.' 
      });
    }

    const importMode = req.body.importMode || 'basic';
    const csvString = req.file.buffer.toString('utf-8');
    console.log('📄 CSV content preview:', csvString.substring(0, 200) + '...');

    // Parse CSV
    const records = await new Promise((resolve, reject) => {
      parse(csvString, { 
        columns: true, 
        skip_empty_lines: true, 
        trim: true 
      }, (err, output) => {
        if (err) return reject(err);
        resolve(output);
      });
    });

    console.log('📊 Parsed records:', records.length);
    console.log('📋 First record:', records[0]);

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'CSV appears to be empty or malformed.' 
      });
    }

    let results;

    if (importMode === 'detailed') {
      // Handle detailed import - parse comprehensive CSV with all calculated values
      results = await processDetailedCSV(records);
    } else {
      // Handle basic import - calculate HMPI from metal concentrations
      results = await processBasicCSV(records);
    }

    console.log('✅ Processed results:', results.length);

    // Prepare samples for DB (convert to schema requirements)
    const processedSamples = results.map(r => ({
      sampleId: r.id,
      location: r.location,
      latitude: r.latitude === '' ? undefined : toNum(r.latitude),
      longitude: r.longitude === '' ? undefined : toNum(r.longitude),
      hmpi: toNum(r.hmpi),
      classification: r.classification,
      metalResults: r.metalResults.map(m => ({
        name: m.name,
        concentration: toNum(m.concentration),
        standard: toNum(m.standard),
        weightage: toNum(m.weightage),
        qi: toNum(m.qi),
        weightedQi: toNum(m.weightedQi)
      }))
    }));

    // Compute metadata
    const hmpiValues = processedSamples.map(s => s.hmpi);
    const metadata = {
      totalSamples: processedSamples.length,
      averageHMPI: Number((hmpiValues.reduce((a, b) => a + b, 0) / (hmpiValues.length || 1)).toFixed(2)),
      maxHMPI: Number((hmpiValues.length ? Math.max(...hmpiValues) : 0).toFixed(2)),
      minHMPI: Number((hmpiValues.length ? Math.min(...hmpiValues) : 0).toFixed(2))
    };

    // Save to DB
    const calculationId = `hmpi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const hmpiCalculation = new HMPICalculation({
      calculationId,
      userId: req.user ? req.user._id : null,
      title: `HMPI Calculation (${importMode === 'detailed' ? 'Detailed ' : ''}CSV) - ${new Date().toLocaleDateString()}`,
      description: `Uploaded ${processedSamples.length} sample(s) via ${importMode} CSV import: ${req.file.originalname}`,
      samples: processedSamples,
      metadata
    });
    
    console.log('💾 Saving to database...');
    await hmpiCalculation.save();
    console.log('✅ Saved successfully');

    res.status(201).json({
      success: true,
      message: `CSV processed and calculation saved successfully (${importMode} mode)`,
      data: {
        calculationId,
        results: results.map(r => ({
          ...r,
          // Ensure frontend shape: hmpi as string with 2 decimals like Calculator.tsx uses
          hmpi: r.hmpi.toFixed(2),
          metalResults: r.metalResults.map(m => ({
            ...m,
            qi: m.qi.toFixed(2),
            weightedQi: m.weightedQi.toFixed(2)
          }))
        }))
      }
    });
  } catch (error) {
    console.error('❌ Error processing CSV:', error);
    console.error('📋 Error stack:', error.stack);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to process CSV', 
      error: error.message 
    });
  }
});

// Helper function to process detailed CSV files
async function processDetailedCSV(records) {
  console.log('🔍 Processing detailed CSV...');
  
  const toNum = (v) => {
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  const classify = (hmpi) => {
    if (hmpi <= 100) return { classification: 'Low pollution', color: 'text-green-600' };
    if (hmpi <= 200) return { classification: 'Moderate pollution', color: 'text-yellow-600' };
    if (hmpi <= 300) return { classification: 'High pollution', color: 'text-orange-600' };
    return { classification: 'Very high pollution', color: 'text-red-600' };
  };

  // Look for sample summary rows in the detailed CSV
  const sampleSummaryRows = records.filter(row => 
    row.Location && row.HMPI && row.Classification && 
    !row.Location.includes('Sample Analysis Results') &&
    !row.Location.includes('Generated on') &&
    !row.Location.includes('Sample Summary') &&
    !row.Location.includes('Detailed Metal Analysis')
  );

  if (sampleSummaryRows.length === 0) {
    throw new Error('No valid sample data found in detailed CSV. Please ensure the CSV was exported from this application.');
  }

  // For detailed import, we need to reconstruct the metal results
  // Since the detailed CSV has metal data in separate sections, we'll use default metal configuration
  // and extract HMPI values directly from the summary
  const METALS = [
    { key: 'Arsenic (As)', standard: 0.01, weightage: 0.25 },
    { key: 'Lead (Pb)', standard: 0.01, weightage: 0.20 },
    { key: 'Cadmium (Cd)', standard: 0.003, weightage: 0.15 },
    { key: 'Mercury (Hg)', standard: 0.001, weightage: 0.15 },
    { key: 'Chromium (Cr)', standard: 0.05, weightage: 0.10 },
    { key: 'Copper (Cu)', standard: 2.0, weightage: 0.15 }
  ];

  const results = sampleSummaryRows.map((row, idx) => {
    const hmpi = toNum(row.HMPI);
    const location = row.Location || `Sample ${idx + 1}`;
    const classification = row.Classification || classify(hmpi).classification;
    const { color } = classify(hmpi);

    // For detailed import, create placeholder metal results based on HMPI
    // In a real scenario, you might want to parse the detailed metal sections
    const metalResults = METALS.map(m => {
      // Estimate concentration from HMPI (this is a simplified approach)
      const estimatedQi = hmpi / METALS.length; // Rough estimate
      const concentration = (estimatedQi * m.standard) / 100;
      const qi = (concentration / m.standard) * 100;
      const weightedQi = m.weightage * qi;

      return {
        name: m.key,
        concentration: Number(concentration.toFixed(4)),
        standard: m.standard,
        qi: Number(qi.toFixed(2)),
        weightage: m.weightage,
        weightedQi: Number(weightedQi.toFixed(2))
      };
    });

    return {
      id: String(idx + 1),
      location,
      latitude: row.Latitude !== undefined && row.Latitude !== '' && row.Latitude !== 'N/A' ? String(row.Latitude) : '',
      longitude: row.Longitude !== undefined && row.Longitude !== '' && row.Longitude !== 'N/A' ? String(row.Longitude) : '',
      hmpi,
      classification,
      color,
      metalResults
    };
  });

  return results;
}

// Helper function to process basic CSV files (existing logic)
async function processBasicCSV(records) {
  console.log('🔍 Processing basic CSV...');
  
  // Metal standards and weightages matching the UI defaults
  const METALS = [
    { key: 'Arsenic (As)', standard: 0.01, weightage: 0.25 },
    { key: 'Lead (Pb)', standard: 0.01, weightage: 0.20 },
    { key: 'Cadmium (Cd)', standard: 0.003, weightage: 0.15 },
    { key: 'Mercury (Hg)', standard: 0.001, weightage: 0.15 },
    { key: 'Chromium (Cr)', standard: 0.05, weightage: 0.10 },
    { key: 'Copper (Cu)', standard: 2.0, weightage: 0.15 }
  ];

  const toNum = (v) => {
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  const classify = (hmpi) => {
    if (hmpi <= 100) return { classification: 'Low pollution', color: 'text-green-600' };
    if (hmpi <= 200) return { classification: 'Moderate pollution', color: 'text-yellow-600' };
    if (hmpi <= 300) return { classification: 'High pollution', color: 'text-orange-600' };
    return { classification: 'Very high pollution', color: 'text-red-600' };
  };

  // Build results per row
  const results = records.map((row, idx) => {
    let numerator = 0;
    let denominator = 0;

    const metalResults = METALS.map(m => {
      const concentration = toNum(row[m.key]);
      const qi = (concentration / m.standard) * 100;
      const weightedQi = m.weightage * qi;
      numerator += weightedQi;
      denominator += m.weightage;
      return {
        name: m.key,
        concentration,
        standard: m.standard,
        qi: Number(qi.toFixed(2)),
        weightage: m.weightage,
        weightedQi: Number(weightedQi.toFixed(2))
      };
    });

    const hmpi = denominator > 0 ? numerator / denominator : 0;
    const { classification, color } = classify(hmpi);

    return {
      id: String(idx + 1),
      location: (row.location || `Sample ${idx + 1}`).toString(),
      latitude: row.latitude !== undefined && row.latitude !== '' ? String(row.latitude) : '',
      longitude: row.longitude !== undefined && row.longitude !== '' ? String(row.longitude) : '',
      hmpi: Number(hmpi.toFixed(2)),
      classification,
      color,
      metalResults
    };
  });

  return results;
}

// Helper function (already exists)
const toNum = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export default router;
