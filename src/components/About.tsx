import React from 'react';
import { BookOpen, Users, Target, Award } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">About HMPI Analyzer</h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          A scientific tool designed to support environmental research, public health monitoring, 
          and informed decision-making for groundwater quality assessment.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 mb-16">
        <div>
          <div className="flex items-center mb-6">
            <Target className="h-8 w-8 text-blue-600 mr-3" />
            <h3 className="text-2xl font-bold text-gray-900">Our Mission</h3>
          </div>
          <p className="text-gray-700 mb-4">
            To provide researchers, environmental scientists, and policymakers with an accurate, 
            reliable, and user-friendly tool for assessing heavy metal contamination in groundwater systems.
          </p>
          <p className="text-gray-700">
            Our application automates complex calculations, reduces human error, and standardizes 
            the assessment process to support evidence-based environmental monitoring and public health protection.
          </p>
        </div>

        <div>
          <div className="flex items-center mb-6">
            <Users className="h-8 w-8 text-green-600 mr-3" />
            <h3 className="text-2xl font-bold text-gray-900">Target Users</h3>
          </div>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <span><strong>Environmental Scientists:</strong> Conducting groundwater contamination studies</span>
            </li>
            <li className="flex items-start">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <span><strong>Public Health Officials:</strong> Assessing water safety for communities</span>
            </li>
            <li className="flex items-start">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <span><strong>Researchers:</strong> Publishing peer-reviewed studies on water quality</span>
            </li>
            <li className="flex items-start">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <span><strong>Policymakers:</strong> Making informed decisions about water resource management</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 mb-12">
        <div className="flex items-center mb-6">
          <BookOpen className="h-8 w-8 text-purple-600 mr-3" />
          <h3 className="text-2xl font-bold text-gray-900">Scientific Foundation</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Based on Established Research</h4>
            <p className="text-gray-700 mb-4">
              The Heavy Metal Pollution Index (HMPI) methodology is based on extensive scientific research 
              and has been validated through numerous peer-reviewed studies in environmental science and 
              public health journals.
            </p>
            <h4 className="font-semibold text-gray-900 mb-3">WHO Standards Integration</h4>
            <p className="text-gray-700">
              Our calculations use World Health Organization (WHO) drinking water quality standards 
              as reference values, ensuring international compliance and comparability.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Key References</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• WHO Guidelines for Drinking-water Quality (2017)</li>
              <li>• Environmental Protection Agency Standards</li>
              <li>• International Journal of Environmental Research</li>
              <li>• Water Research and Management Studies</li>
              <li>• Public Health Impact Assessment Reports</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-12">
        <div className="text-center">
          <Award className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h4 className="text-xl font-semibold text-gray-900 mb-2">Accurate</h4>
          <p className="text-gray-600">
            Precision calculations based on validated scientific methodologies and WHO standards.
          </p>
        </div>
        <div className="text-center">
          <Target className="h-16 w-16 text-blue-500 mx-auto mb-4" />
          <h4 className="text-xl font-semibold text-gray-900 mb-2">Reliable</h4>
          <p className="text-gray-600">
            Automated calculations eliminate human error and ensure consistent, reproducible results.
          </p>
        </div>
        <div className="text-center">
          <Users className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h4 className="text-xl font-semibold text-gray-900 mb-2">Accessible</h4>
          <p className="text-gray-600">
            User-friendly interface makes complex environmental analysis accessible to all users.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Application Features</h3>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Data Input & Management</h4>
            <ul className="space-y-2 text-gray-700">
              <li>• Multiple sample analysis capability</li>
              <li>• Geospatial coordinate integration</li>
              <li>• Standard heavy metal parameters</li>
              <li>• Customizable sample locations</li>
              <li>• CSV file import functionality</li>
              <li>• Bulk data processing support</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Analysis & Reporting</h4>
            <ul className="space-y-2 text-gray-700">
              <li>• Automated HMPI calculations</li>
              <li>• Real-time pollution classification</li>
              <li>• Detailed result visualization</li>
              <li>• Interactive charts and graphs</li>
              <li>• Statistical summary reports</li>
              <li>• CSV export functionality</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-4">Visualization Features</h4>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-blue-600 font-semibold mb-2">Bar Charts</div>
              <p className="text-sm text-gray-600">HMPI values by sample location with color-coded pollution levels</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-green-600 font-semibold mb-2">Pie Charts</div>
              <p className="text-sm text-gray-600">Distribution of pollution classifications across samples</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-purple-600 font-semibold mb-2">Radar Charts</div>
              <p className="text-sm text-gray-600">Metal concentration comparison and quality index visualization</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};