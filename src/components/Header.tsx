import React from 'react';
import { Droplets, Menu, X } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  user?: any | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  setActiveTab, 
  mobileMenuOpen, 
  setMobileMenuOpen,
  user,
  onLogout
 }) => {
   const tabs = [
     { id: 'overview', label: 'Overview' },
     { id: 'calculator', label: 'HMPI Calculator' },
     { id: 'results', label: 'Results' },
     { id: 'about', label: 'About' },
   ];
 
   return (
     <header className="bg-white shadow-sm border-b border-gray-200">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="flex justify-between items-center h-16">
           <div className="flex items-center space-x-3">
             <div className="bg-blue-600 p-2 rounded-lg">
               <Droplets className="h-6 w-6 text-white" />
             </div>
             <div>
               <h1 className="text-xl font-bold text-gray-900">HMPI Analyzer</h1>
               <p className="text-xs text-gray-500">Heavy Metal Pollution Indices</p>
             </div>
           </div>
 
           {/* Desktop Navigation */}
           <nav className="hidden md:flex items-center space-x-4">
             {tabs.map((tab) => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id)}
                 className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                   activeTab === tab.id
                     ? 'text-blue-600 bg-blue-50'
                     : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                 }`}
               >
                 {tab.label}
               </button>
             ))}
 
             {/* Auth actions (desktop) */}
             {!user ? (
               <div className="flex items-center space-x-2 pl-4 ml-2 border-l border-gray-200">
                 <button
                   onClick={() => setActiveTab('login')}
                   className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'login' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`}
                 >
                   Login
                 </button>
                 <button
                   onClick={() => setActiveTab('register')}
                   className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'register' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'}`}
                 >
                   Register
                 </button>
               </div>
             ) : (
               <div className="flex items-center space-x-3 pl-4 ml-2 border-l border-gray-200">
                 <span className="text-sm text-gray-700">Hi, <span className="font-semibold">{user.name || 'User'}</span></span>
                 <button
                   onClick={() => onLogout && onLogout()}
                   className="px-3 py-2 rounded-md text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100"
                 >
                   Logout
                 </button>
               </div>
             )}
           </nav>
 
           {/* Mobile menu button */}
           <button
             onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
             className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
           >
             {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
           </button>
         </div>
 
         {/* Mobile Navigation */}
         {mobileMenuOpen && (
           <div className="md:hidden py-2 border-t border-gray-200">
             {tabs.map((tab) => (
               <button
                 key={tab.id}
                 onClick={() => {
                   setActiveTab(tab.id);
                   setMobileMenuOpen(false);
                 }}
                 className={`block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                   activeTab === tab.id
                     ? 'text-blue-600 bg-blue-50'
                     : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                 }`}
               >
                 {tab.label}
               </button>
             ))}
 
             {/* Auth actions (mobile) */}
             {!user ? (
               <>
                 <button
                   onClick={() => {
                     setActiveTab('login');
                     setMobileMenuOpen(false);
                   }}
                   className={`block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                     activeTab === 'login' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                   }`}
                 >
                   Login
                 </button>
                 <button
                   onClick={() => {
                     setActiveTab('register');
                     setMobileMenuOpen(false);
                   }}
                   className={`block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                     activeTab === 'register' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                   }`}
                 >
                   Register
                 </button>
               </>
             ) : (
               <button
                 onClick={() => {
                   onLogout && onLogout();
                   setMobileMenuOpen(false);
                 }}
                 className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100"
               >
                 Logout
               </button>
             )}
           </div>
         )}
       </div>
     </header>
   );
 };