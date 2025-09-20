import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Overview } from './components/Overview';
import { Calculator } from './components/Calculator';
import { Results } from './components/Results';
import { About } from './components/About';
import { Login } from './components/Login';
import { Register } from './components/Register';

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [user, setUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('hmpi_token');
    const savedUser = localStorage.getItem('hmpi_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
        setActiveTab('overview');
      } catch {
        setUser(null);
        setActiveTab('register');
      }
    } else {
      // No logged-in user: start at Register as requested
      setActiveTab('register');
    }
  }, []);

  const handleCalculate = (calculationResults: any[]) => {
    setResults(calculationResults);
    setActiveTab('results');
  };

  const handleLoginSuccess = (u: any, t: string) => {
    setUser(u);
    setToken(t);
    // After login, go to main page (Overview)
    setActiveTab('overview');
  };

  const handleRegistered = () => {
    // After successful registration, redirect to Login page
    setActiveTab('login');
  };

  const handleLogout = () => {
    localStorage.removeItem('hmpi_token');
    localStorage.removeItem('hmpi_user');
    setUser(null);
    setToken(null);
    // After logout, go to Login page
    setActiveTab('login');
  };

  const handleNavigateToLogin = () => {
    setActiveTab('login');
  };

  const handleNavigateToRegister = () => {
    setActiveTab('register');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview />;
      case 'calculator':
        return <Calculator onCalculate={handleCalculate} />;
      case 'results':
        return <Results results={results} />;
      case 'about':
        return <About />;
      case 'login':
        return <Login onSuccess={handleLoginSuccess} onNavigateToRegister={handleNavigateToRegister} />;
      case 'register':
        return <Register onRegistered={handleRegistered} onNavigateToLogin={handleNavigateToLogin} />;
      default:
        return <Overview />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        user={user}
        onLogout={handleLogout}
      />
      <main className="pb-8">
        {renderContent()}
      </main>
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-gray-600">
            <p className="mb-2">HMPI Analyzer - Heavy Metal Pollution Index Calculator</p>
            <p className="text-sm">
              Built for environmental research and public health monitoring. 
              Based on WHO standards and established scientific methodologies.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;