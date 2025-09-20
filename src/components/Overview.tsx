import React from 'react';
import { AlertTriangle, Shield, TrendingUp, Users } from 'lucide-react';

export const Overview: React.FC = () => {
  const features = [
    {
      icon: <TrendingUp className="h-8 w-8 text-blue-600" />,
      title: 'Automated Calculations',
      description: 'Eliminate manual computation errors with automated HMPI calculations using standard scientific formulas.'
    },
    {
      icon: <Shield className="h-8 w-8 text-green-600" />,
      title: 'Quality Classification',
      description: 'Automatically classify groundwater quality based on established pollution level thresholds.'
    },
    {
      icon: <Users className="h-8 w-8 text-purple-600" />,
      title: 'Research-Ready',
      description: 'Designed for scientists, researchers, and policymakers with comprehensive data visualization.'
    },
    {
      icon: <AlertTriangle className="h-8 w-8 text-orange-600" />,
      title: 'Health Risk Assessment',
      description: 'Understand potential health implications of heavy metal contamination in drinking water.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Heavy Metal Pollution Index Calculator
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          A comprehensive tool for analyzing heavy metal contamination in groundwater, 
          providing accurate pollution indices and health risk assessments for environmental monitoring.
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
        {features.map((feature, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="mb-4">{feature.icon}</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Background Information */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 mb-12">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Understanding Heavy Metal Pollution</h3>
            <p className="text-gray-700 mb-4">
              Heavy metals in groundwater pose significant environmental and health risks. These toxic elements, 
              including lead, mercury, cadmium, and arsenic, can accumulate in the human body and cause various 
              health problems ranging from neurological disorders to cancer.
            </p>
            <p className="text-gray-700">
              The Heavy Metal Pollution Index (HMPI) provides a standardized method to assess the overall 
              contamination level of water bodies, enabling effective monitoring and decision-making for 
              public health protection.
            </p>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Health Risks</h3>
            <div className="space-y-3">
              {[
                { metal: 'Lead (Pb)', risk: 'Neurological damage, especially in children' },
                { metal: 'Mercury (Hg)', risk: 'Brain and kidney damage' },
                { metal: 'Cadmium (Cd)', risk: 'Kidney damage, bone disease' },
                { metal: 'Arsenic (As)', risk: 'Cancer, skin lesions' },
                { metal: 'Chromium (Cr)', risk: 'Liver and kidney damage' }
              ].map((item, index) => (
                <div key={index} className="flex flex-col sm:flex-row sm:justify-between bg-white p-3 rounded-lg">
                  <span className="font-medium text-gray-900">{item.metal}</span>
                  <span className="text-gray-600 text-sm">{item.risk}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* HMPI Formula */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">HMPI Calculation Formula</h3>
        <div className="bg-gray-50 p-6 rounded-lg mb-6">
          <div className="text-center">
            <p className="text-lg font-mono text-gray-800 mb-2">
              HMPI = Σ(Wi × Qi) / Σ Wi
            </p>
            <p className="text-sm text-gray-600">
              Where: Wi = weightage of each metal, Qi = sub-index of each metal
            </p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Classification Levels:</h4>
            <div className="space-y-2">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-500 rounded mr-3"></div>
                <span className="text-sm"><strong>Low pollution:</strong> HMPI ≤ 100</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-yellow-500 rounded mr-3"></div>
                <span className="text-sm"><strong>Moderate pollution:</strong> 100 &lt; HMPI ≤ 200</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-orange-500 rounded mr-3"></div>
                <span className="text-sm"><strong>High pollution:</strong> 200 &lt; HMPI ≤ 300</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-red-500 rounded mr-3"></div>
                <span className="text-sm"><strong>Very high pollution:</strong> HMPI &gt; 300</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Standard Weightages (Wi):</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Arsenic (As):</span> <span className="font-mono">0.25</span>
              </div>
              <div className="flex justify-between">
                <span>Lead (Pb):</span> <span className="font-mono">0.20</span>
              </div>
              <div className="flex justify-between">
                <span>Cadmium (Cd):</span> <span className="font-mono">0.15</span>
              </div>
              <div className="flex justify-between">
                <span>Mercury (Hg):</span> <span className="font-mono">0.15</span>
              </div>
              <div className="flex justify-between">
                <span>Chromium (Cr):</span> <span className="font-mono">0.10</span>
              </div>
              <div className="flex justify-between">
                <span>Others:</span> <span className="font-mono">0.15</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};