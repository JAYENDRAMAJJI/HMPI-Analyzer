import React, { useState } from 'react';
import { Download, MapPin, AlertTriangle, CheckCircle, XCircle, BarChart3, Table } from 'lucide-react';
import { Charts } from './Charts';

interface ResultsProps {
  results: any[];
}

export const Results: React.FC<ResultsProps> = ({ results }) => {
  const [viewMode, setViewMode] = useState<'table' | 'charts'>('table');

  if (!results || results.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <AlertTriangle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Results Available</h3>
          <p className="text-gray-600">
            Please use the HMPI Calculator to analyze your groundwater samples first.
          </p>
        </div>
      </div>
    );
  }

  const exportResults = () => {
    // Create comprehensive CSV with all metal data
    const csvRows = [];
    
    // Add main header
    csvRows.push(['Sample Analysis Results - HMPI Calculator']);
    csvRows.push(['Generated on:', new Date().toLocaleString()]);
    csvRows.push([]); // Empty row for spacing
    
    // Add summary header
    csvRows.push(['Sample Summary']);
    csvRows.push(['Location', 'Latitude', 'Longitude', 'HMPI', 'Classification']);
    
    // Add summary data
    results.forEach(result => {
      csvRows.push([
        result.location,
        result.latitude || 'N/A',
        result.longitude || 'N/A',
        result.hmpi,
        result.classification
      ]);
    });
    
    csvRows.push([]); // Empty row for spacing
    csvRows.push(['Detailed Metal Analysis']);
    csvRows.push([]); // Empty row for spacing
    
    // Add detailed metal data for each sample
    results.forEach((result, sampleIndex) => {
      csvRows.push([`Sample ${sampleIndex + 1}: ${result.location}`]);
      csvRows.push(['HMPI:', result.hmpi, 'Classification:', result.classification]);
      csvRows.push(['Heavy Metal', 'Concentration (mg/L)', 'WHO Standard (mg/L)', 'Sub-Index (Qi)', 'Weightage', 'Weighted Qi']);
      
      // Add metal data for this sample
      result.metalResults.forEach((metal: any) => {
        csvRows.push([
          metal.name,
          metal.concentration,
          metal.standard,
          metal.qi,
          metal.weightage,
          metal.weightedQi
        ]);
      });
      
      csvRows.push([]); // Empty row between samples
    });
    
    // Convert to CSV format
    const csvContent = csvRows.map(row => 
      row.map(cell => {
        // Handle cells that might contain commas by wrapping in quotes
        const cellStr = String(cell || '');
        return cellStr.includes(',') ? `"${cellStr}"` : cellStr;
      }).join(',')
    ).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hmpi_detailed_results_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getStatusIcon = (classification: string) => {
    if (classification === 'Low pollution') {
      return <CheckCircle className="h-6 w-6 text-green-500" />;
    } else if (classification === 'Moderate pollution') {
      return <AlertTriangle className="h-6 w-6 text-yellow-500" />;
    } else {
      return <XCircle className="h-6 w-6 text-red-500" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Analysis Results</h2>
          <p className="text-gray-600">Heavy Metal Pollution Index results for {results.length} samples</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Table className="h-4 w-4 mr-2" />
              Table
            </button>
            <button
              onClick={() => setViewMode('charts')}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'charts'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Charts
            </button>
          </div>
          
          {/* Export Button */}
          <button
            onClick={exportResults}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {viewMode === 'charts' ? (
        <Charts results={results} />
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            {['Low pollution', 'Moderate pollution', 'High pollution', 'Very high pollution'].map((level, index) => {
              const count = results.filter(r => r.classification === level).length;
              const colors = ['bg-green-50 border-green-200', 'bg-yellow-50 border-yellow-200', 'bg-orange-50 border-orange-200', 'bg-red-50 border-red-200'];
              const textColors = ['text-green-800', 'text-yellow-800', 'text-orange-800', 'text-red-800'];
              
              return (
                <div key={level} className={`p-4 rounded-lg border-2 ${colors[index]}`}>
                  <div className={`text-2xl font-bold ${textColors[index]}`}>{count}</div>
                  <div className={`text-sm ${textColors[index]}`}>{level}</div>
                </div>
              );
            })}
          </div>

          {/* Results Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Sample Analysis Results</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sample</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coordinates</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">HMPI</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Classification</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {results.map((result, index) => (
                    <tr key={result.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        Sample {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-900">
                          <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                          {result.location}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {result.latitude && result.longitude ? 
                          `${parseFloat(result.latitude).toFixed(4)}, ${parseFloat(result.longitude).toFixed(4)}` : 
                          'N/A'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-lg font-semibold text-gray-900">{result.hmpi}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          result.classification === 'Low pollution' ? 'bg-green-100 text-green-800' :
                          result.classification === 'Moderate pollution' ? 'bg-yellow-100 text-yellow-800' :
                          result.classification === 'High pollution' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {result.classification}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusIcon(result.classification)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Results for Each Sample */}
          <div className="mt-8 space-y-8">
            <h3 className="text-2xl font-bold text-gray-900">Detailed Analysis</h3>
            {results.map((result, index) => (
              <div key={result.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h4 className="text-xl font-semibold text-gray-900">Sample {index + 1}: {result.location}</h4>
                    <p className="text-gray-600">HMPI: {result.hmpi} - <span className={result.color}>{result.classification}</span></p>
                  </div>
                  {getStatusIcon(result.classification)}
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium text-gray-700">Heavy Metal</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-700">Concentration (mg/L)</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-700">WHO Standard (mg/L)</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-700">Sub-Index (Qi)</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-700">Weightage</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-700">Weighted Qi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {result.metalResults.map((metal: any, metalIndex: number) => (
                        <tr key={metalIndex}>
                          <td className="px-4 py-2 font-medium">{metal.name}</td>
                          <td className="px-4 py-2">{metal.concentration}</td>
                          <td className="px-4 py-2">{metal.standard}</td>
                          <td className="px-4 py-2">{metal.qi}</td>
                          <td className="px-4 py-2">{metal.weightage}</td>
                          <td className="px-4 py-2">{metal.weightedQi}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};