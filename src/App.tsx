import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';
import { LanguageProvider } from './i18n';
import { ThemeProvider } from './context/ThemeContext';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import AllCalculators from './pages/AllCalculators';
import History from './pages/History';
import LoanCalculator from './components/LoanCalculator';
import ROICalculator from './components/ROICalculator';
import CompoundInterestCalculator from './components/CompoundInterestCalculator';
import TVMCalculator from './components/TVMCalculator';
import RetirementPlanner from './components/RetirementPlanner';
import SavingsGoalCalculator from './components/SavingsGoalCalculator';
import MortgageCalculator from './components/MortgageCalculator';
import CreditCardPayoffCalculator from './components/CreditCardPayoffCalculator';
import DividendYieldCalculator from './components/DividendYieldCalculator';
import StockReturnCalculator from './components/StockReturnCalculator';
import DCASimulator from './components/DCASimulator';

// Component to handle back button within Router context
function BackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleBackButton = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      // If we're on the home page, exit the app
      if (location.pathname === '/') {
        CapacitorApp.exitApp();
      } else {
        // Otherwise, navigate back
        if (canGoBack) {
          navigate(-1);
        } else {
          navigate('/');
        }
      }
    });

    return () => {
      handleBackButton.then(listener => listener.remove());
    };
  }, [navigate, location.pathname]);

  return null;
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
          <BackButtonHandler />
          <div className="min-h-screen bg-gradient-to-b from-primary-50 to-surface-50 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/all-calculators" element={<AllCalculators />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/loan" element={<LoanCalculator />} />
              <Route path="/roi" element={<ROICalculator />} />
              <Route path="/compound" element={<CompoundInterestCalculator />} />
              <Route path="/tvm" element={<TVMCalculator />} />
              <Route path="/retirement" element={<RetirementPlanner />} />
              <Route path="/savings-goal" element={<SavingsGoalCalculator />} />
              <Route path="/mortgage" element={<MortgageCalculator />} />
              <Route path="/credit-card" element={<CreditCardPayoffCalculator />} />
              <Route path="/dividend-yield" element={<DividendYieldCalculator />} />
              <Route path="/stock-return" element={<StockReturnCalculator />} />
              <Route path="/dca" element={<DCASimulator />} />
            </Routes>
          </div>
        </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;


