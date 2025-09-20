import React from 'react';
import { Chart, registerables } from 'chart.js';
import { Bar, Pie, Radar } from 'react-chartjs-2';

// Register all Chart.js components
Chart.register(...registerables);

interface ChartsProps {
  results: any[];
}

export const Charts: React.FC<ChartsProps> = ({ results }) => {
  if (!results || results.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No data available for charts
      </div>
    );
  }

  // HMPI Bar Chart Data
  const hmpiBarData = {
    labels: results.map((result, index) => result.location || `Sample ${index + 1}`),
    datasets: [
      {
        label: 'HMPI Values',
        data: results.map(result => parseFloat(result.hmpi)),
        backgroundColor: results.map(result => {
          const hmpi = parseFloat(result.hmpi);
          if (hmpi <= 100) return 'rgba(16, 185, 129, 0.8)'; // Emerald Green - Low pollution
          if (hmpi <= 200) return 'rgba(245, 158, 11, 0.8)'; // Amber - Moderate pollution  
          if (hmpi <= 300) return 'rgba(251, 146, 60, 0.8)'; // Orange - High pollution
          return 'rgba(248, 113, 113, 0.8)'; // Rose Red - Very high pollution
        }),
        borderColor: results.map(result => {
          const hmpi = parseFloat(result.hmpi);
          if (hmpi <= 100) return 'rgba(16, 185, 129, 1)'; // Emerald Green border
          if (hmpi <= 200) return 'rgba(245, 158, 11, 1)'; // Amber border
          if (hmpi <= 300) return 'rgba(251, 146, 60, 1)'; // Orange border
          return 'rgba(248, 113, 113, 1)'; // Rose Red border
        }),
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false,
      },
    ],
  };

  const hmpiBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'HMPI Values by Sample Location',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        callbacks: {
          afterLabel: (context: any) => {
            const hmpi = context.parsed.y;
            if (hmpi <= 100) return 'Classification: Low pollution';
            if (hmpi <= 200) return 'Classification: Moderate pollution';
            if (hmpi <= 300) return 'Classification: High pollution';
            return 'Classification: Very high pollution';
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'HMPI Value',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Sample Locations',
        },
        ticks: {
          maxRotation: 45,
        },
      },
    },
  };

  // Pollution Level Pie Chart Data
  const pollutionCounts = results.reduce((acc, result) => {
    acc[result.classification] = (acc[result.classification] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = {
    labels: Object.keys(pollutionCounts),
    datasets: [
      {
        label: 'Number of Samples',
        data: Object.values(pollutionCounts),
        backgroundColor: [
          'rgba(16, 185, 129, 0.9)', // Emerald Green - Low pollution
          'rgba(245, 158, 11, 0.9)', // Amber - Moderate pollution
          'rgba(251, 146, 60, 0.9)', // Orange - High pollution
          'rgba(248, 113, 113, 0.9)', // Rose Red - Very high pollution
        ],
        borderColor: [
          'rgba(16, 185, 129, 1)', // Emerald Green border
          'rgba(245, 158, 11, 1)', // Amber border
          'rgba(251, 146, 60, 1)', // Orange border
          'rgba(248, 113, 113, 1)', // Rose Red border
        ],
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: 'Distribution of Pollution Levels',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
    },
  };

  // Metal Concentration Radar Chart (using first sample as example)
  const firstSample = results[0];
  const metalNames = firstSample.metalResults.map((metal: any) => metal.name.replace(' (', '\n('));
  
  const radarData = {
    labels: metalNames,
    datasets: results.slice(0, 3).map((result, index) => {
      // Use pollution level colors for radar chart datasets
      const hmpi = parseFloat(result.hmpi);
      let baseColor;
      if (hmpi <= 100) baseColor = [16, 185, 129]; // Emerald Green
      else if (hmpi <= 200) baseColor = [245, 158, 11]; // Amber
      else if (hmpi <= 300) baseColor = [251, 146, 60]; // Orange
      else baseColor = [248, 113, 113]; // Rose Red
      
      // Add slight variation for multiple datasets
      const colorVariation = index * 15;
      const adjustedColor = baseColor.map(c => Math.max(0, Math.min(255, c + colorVariation)));
      
      return {
        label: result.location || `Sample ${index + 1}`,
        data: result.metalResults.map((metal: any) => parseFloat(metal.qi)),
        backgroundColor: `rgba(${adjustedColor[0]}, ${adjustedColor[1]}, ${adjustedColor[2]}, 0.25)`,
        borderColor: `rgba(${adjustedColor[0]}, ${adjustedColor[1]}, ${adjustedColor[2]}, 1)`,
        borderWidth: 3,
        pointBackgroundColor: `rgba(${adjustedColor[0]}, ${adjustedColor[1]}, ${adjustedColor[2]}, 1)`,
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      };
    }),
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Metal Quality Index (Qi) Comparison',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Quality Index (Qi)',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
  };

  return (
    <div className="space-y-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Data Visualization</h3>
      
      {/* HMPI Bar Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="h-96">
          <Bar data={hmpiBarData} options={hmpiBarOptions} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Pollution Level Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="h-80">
            <Pie data={pieData} options={pieOptions} />
          </div>
        </div>

        {/* Metal Concentration Radar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="h-80">
            <Radar data={radarData} options={radarOptions} />
          </div>
          {results.length > 3 && (
            <p className="text-sm text-gray-500 mt-2 text-center">
              Showing first 3 samples for clarity
            </p>
          )}
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Statistical Summary</h4>
        <div className="grid md:grid-cols-4 gap-4">
          {(() => {
            const hmpiValues = results.map(r => parseFloat(r.hmpi));
            const avgHMPI = hmpiValues.reduce((a, b) => a + b, 0) / hmpiValues.length;
            const maxHMPI = Math.max(...hmpiValues);
            const minHMPI = Math.min(...hmpiValues);
            const stdDev = Math.sqrt(
              hmpiValues.reduce((acc, val) => acc + Math.pow(val - avgHMPI, 2), 0) / hmpiValues.length
            );

            return [
              { label: 'Average HMPI', value: avgHMPI.toFixed(2), color: 'text-blue-600' },
              { label: 'Maximum HMPI', value: maxHMPI.toFixed(2), color: 'text-red-600' },
              { label: 'Minimum HMPI', value: minHMPI.toFixed(2), color: 'text-green-600' },
              { label: 'Standard Deviation', value: stdDev.toFixed(2), color: 'text-purple-600' },
            ].map((stat, index) => (
              <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ));
          })()}
        </div>
      </div>
    </div>
  );
};
