import React, { useState } from 'react';
import { Plus, Trash2, MapPin, Calculator as CalcIcon } from 'lucide-react';

// Configure API base URL: use Vite env if provided, otherwise default to server on 5002
const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5002';

interface MetalData {
  name: string;
  concentration: string;
  standard: number;
  weightage: number;
}

interface SampleData {
  id: string;
  location: string;
  latitude: string;
  longitude: string;
  metals: MetalData[];
}

interface CalculatorProps {
  onCalculate: (results: any) => void;
}

export const Calculator: React.FC<CalculatorProps> = ({ onCalculate }) => {
  const [samples, setSamples] = useState<SampleData[]>([
    {
      id: '1',
      location: 'Sample Location 1',
      latitude: '',
      longitude: '',
      metals: [
        { name: 'Arsenic (As)', concentration: '', standard: 0.01, weightage: 0.25 },
        { name: 'Lead (Pb)', concentration: '', standard: 0.01, weightage: 0.20 },
        { name: 'Cadmium (Cd)', concentration: '', standard: 0.003, weightage: 0.15 },
        { name: 'Mercury (Hg)', concentration: '', standard: 0.001, weightage: 0.15 },
        { name: 'Chromium (Cr)', concentration: '', standard: 0.05, weightage: 0.10 },
        { name: 'Copper (Cu)', concentration: '', standard: 2.0, weightage: 0.15 }
      ]
    }
  ]);

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [importMode, setImportMode] = useState<'basic' | 'detailed'>('basic');

  const addSample = () => {
    const newSample: SampleData = {
      id: Date.now().toString(),
      location: `Sample Location ${samples.length + 1}`,
      latitude: '',
      longitude: '',
      metals: [
        { name: 'Arsenic (As)', concentration: '', standard: 0.01, weightage: 0.25 },
        { name: 'Lead (Pb)', concentration: '', standard: 0.01, weightage: 0.20 },
        { name: 'Cadmium (Cd)', concentration: '', standard: 0.003, weightage: 0.15 },
        { name: 'Mercury (Hg)', concentration: '', standard: 0.001, weightage: 0.15 },
        { name: 'Chromium (Cr)', concentration: '', standard: 0.05, weightage: 0.10 },
        { name: 'Copper (Cu)', concentration: '', standard: 2.0, weightage: 0.15 }
      ]
    };
    setSamples([...samples, newSample]);
  };

  const removeSample = (id: string) => {
    setSamples(samples.filter(sample => sample.id !== id));
  };

  const updateSample = (id: string, field: string, value: string) => {
    setSamples(samples.map(sample => 
      sample.id === id ? { ...sample, [field]: value } : sample
    ));
  };

  const updateMetalConcentration = (sampleId: string, metalIndex: number, concentration: string) => {
    setSamples(samples.map(sample => 
      sample.id === sampleId 
        ? {
            ...sample,
            metals: sample.metals.map((metal, index) => 
              index === metalIndex ? { ...metal, concentration } : metal
            )
          }
        : sample
    ));
  };

  const calculateHMPI = async () => {
    const results = samples.map(sample => {
      let numerator = 0;
      let denominator = 0;
      const metalResults = [];

      for (const metal of sample.metals) {
        const concentration = parseFloat(metal.concentration) || 0;
        const qi = (concentration / metal.standard) * 100;
        const weightedQi = metal.weightage * qi;
        
        numerator += weightedQi;
        denominator += metal.weightage;
        
        metalResults.push({
          name: metal.name,
          concentration,
          standard: metal.standard,
          qi: qi.toFixed(2),
          weightage: metal.weightage,
          weightedQi: weightedQi.toFixed(2)
        });
      }

      const hmpi = denominator > 0 ? numerator / denominator : 0;
      
      let classification = '';
      let color = '';
      if (hmpi <= 100) {
        classification = 'Low pollution';
        color = 'text-green-600';
      } else if (hmpi <= 200) {
        classification = 'Moderate pollution';
        color = 'text-yellow-600';
      } else if (hmpi <= 300) {
        classification = 'High pollution';
        color = 'text-orange-600';
      } else {
        classification = 'Very high pollution';
        color = 'text-red-600';
      }

      return {
        id: sample.id,
        location: sample.location,
        latitude: sample.latitude,
        longitude: sample.longitude,
        hmpi: hmpi.toFixed(2),
        classification,
        color,
        metalResults
      };
    });

    // Calculate metadata
    const hmpiValues = results.map(r => parseFloat(r.hmpi));
    const metadata = {
      totalSamples: results.length,
      averageHMPI: hmpiValues.reduce((sum, val) => sum + val, 0) / hmpiValues.length,
      maxHMPI: Math.max(...hmpiValues),
      minHMPI: Math.min(...hmpiValues)
    };

    // Save to database
    try {
      console.log('🚀 Attempting to save to database...');
      console.log('📊 Data being sent:', { samples: results, metadata });
      
      const token = localStorage.getItem('hmpi_token');
      const response = await fetch(`${API_BASE}/api/hmpi/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          samples: results,
          metadata,
          title: `HMPI Calculation - ${new Date().toLocaleDateString()}`,
          description: `Calculation performed on ${results.length} sample(s)`
        })
      });

      console.log('📡 Response status:', response.status);
      console.log('📡 Response ok:', response.ok);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('📋 Response data:', data);
      
      if (data.success) {
        console.log('✅ Calculation saved to database:', data.data.calculationId);
        alert(`✅ Calculation saved successfully!\nCalculation ID: ${data.data.calculationId}`);
      } else {
        console.error('❌ Failed to save calculation:', data.message);
        alert(`⚠️ Calculation completed but failed to save to database.\nServer response: ${data.message}`);
      }
    } catch (error) {
      console.error('❌ Error saving to database:', error);
      console.error('📋 Full error details:', error instanceof Error ? error.message : String(error));
      console.error('🌐 Attempting to connect to:', `${API_BASE}/api/hmpi/calculate`);
      
      // Check if it's a network error
      if (error instanceof TypeError && error.message.includes('fetch')) {
        alert(`⚠️ Calculation completed but failed to save to database.\nNetwork Error: Cannot connect to server.\nPlease ensure the backend server is running on port 5002.`);
      } else {
        alert(`⚠️ Calculation completed but failed to save to database.\nError: ${error instanceof Error ? error.message : String(error)}\nPlease check the browser console for more details.`);
      }
    }

    onCalculate(results);
  };

  const handleCSVChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setCsvFile(file);
  };

  const uploadCSV = async () => {
    if (!csvFile) {
      alert('Please select a CSV file first.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', csvFile);
      formData.append('importMode', importMode); // Add import mode to request

      const token = localStorage.getItem('hmpi_token');
      const response = await fetch(`${API_BASE}/api/hmpi/upload-csv`, {
        method: 'POST',
        body: formData,
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        const results = data.data?.results || [];
        const calcId = data.data?.calculationId;
        if (calcId) {
          alert(`CSV processed and saved. Calculation ID: ${calcId}`);
        }
        onCalculate(results);
      } else {
        alert(`Failed to process CSV: ${data.message || 'Unknown error'}`);
      }
    } catch (err: any) {
      alert(`Error uploading CSV: ${err?.message || String(err)}`);
      // Optional: console.error for debugging
      console.error('CSV upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">HMPI Calculator</h2>
        <p className="text-gray-600">
          Enter heavy metal concentrations (mg/L) for your groundwater samples to calculate the Heavy Metal Pollution Index.
        </p>
      </div>

      <div className="space-y-8">
        {/* CSV Upload Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Upload CSV</h3>
          
          {/* Import Mode Toggle */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Import Mode</label>
            <div className="flex bg-gray-100 rounded-lg p-1 w-fit">
              <button
                onClick={() => setImportMode('basic')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  importMode === 'basic'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Basic Import
              </button>
              <button
                onClick={() => setImportMode('detailed')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  importMode === 'detailed'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Detailed Import
              </button>
            </div>
          </div>

          {/* Import Instructions */}
          <div className="mb-4 p-3 bg-blue-50 rounded-md">
            <div className="text-sm text-blue-800">
              {importMode === 'basic' ? (
                <>
                  <strong>Basic Import:</strong> Upload a CSV with columns: <code>location</code>, <code>latitude</code>, <code>longitude</code>,
                  <code> Arsenic (As)</code>, <code>Lead (Pb)</code>, <code>Cadmium (Cd)</code>, <code>Mercury (Hg)</code>,
                  <code> Chromium (Cr)</code>, <code>Copper (Cu)</code>. HMPI will be calculated automatically.
                </>
              ) : (
                <>
                  <strong>Detailed Import:</strong> Upload a comprehensive CSV exported from this application that includes all calculated values 
                  (HMPI, Qi values, weightages, etc.). This preserves all previous calculations.
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleCSVChange}
              className="block w-full text-sm text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <button
              onClick={uploadCSV}
              disabled={!csvFile || uploading}
              className={`px-4 py-2 rounded-lg text-white ${(!csvFile || uploading) ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} transition-colors`}
            >
              {uploading ? 'Processing...' : `${importMode === 'basic' ? 'Upload & Calculate' : 'Import Results'}`}
            </button>
          </div>
        </div>

        {samples.map((sample, sampleIndex) => (
          <div key={sample.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Sample {sampleIndex + 1}</h3>
              {samples.length > 1 && (
                <button
                  onClick={() => removeSample(sample.id)}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Location Information */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Location Name
                </label>
                <input
                  type="text"
                  value={sample.location}
                  onChange={(e) => updateSample(sample.id, 'location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter location name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={sample.latitude}
                  onChange={(e) => updateSample(sample.id, 'latitude', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 40.7128"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={sample.longitude}
                  onChange={(e) => updateSample(sample.id, 'longitude', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., -74.0060"
                />
              </div>
            </div>

            {/* Metal Concentrations */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Heavy Metal Concentrations (mg/L)</h4>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sample.metals.map((metal, metalIndex) => (
                  <div key={metalIndex} className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {metal.name}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={metal.concentration}
                      onChange={(e) => updateMetalConcentration(sample.id, metalIndex, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={`Standard: ${metal.standard} mg/L`}
                    />
                    <div className="mt-1 text-xs text-gray-500">
                      WHO Standard: {metal.standard} mg/L | Weight: {metal.weightage}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={addSample}
            className="flex items-center justify-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Another Sample
          </button>
          <button
            onClick={calculateHMPI}
            className="flex items-center justify-center px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <CalcIcon className="h-5 w-5 mr-2" />
            Calculate HMPI
          </button>
        </div>
      </div>
    </div>
  );
};