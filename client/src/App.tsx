import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar, Footer, ThemeProvider, DashboardLayout } from './components';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { GithubCallback } from './pages/GithubCallback';
import { Repositories } from './pages/Repositories';
import { RepositoryDetails } from './pages/RepositoryDetails';
import { AnalysisDetail } from './pages/AnalysisDetail';
import { Analytics } from './pages/Analytics';
import { Billing } from './pages/Billing';
import { useAuthStore } from './store/authStore';

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <ThemeProvider>
        {/* Conditional layout based on auth state */}
        {!isAuthenticated ? (
          <div className="flex min-h-screen flex-col font-sans antialiased text-foreground bg-background">
            <Navbar />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/github/callback" element={<GithubCallback />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <Footer />
          </div>
        ) : (
          <DashboardLayout>
            <Routes>
              <Route path="/repositories" element={<Repositories />} />
              <Route path="/repositories/:id" element={<RepositoryDetails />} />
              <Route path="/analyses/:id" element={<AnalysisDetail />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/github/callback" element={<GithubCallback />} />
              <Route path="/" element={<Navigate to="/repositories" replace />} />
              <Route path="/login" element={<Navigate to="/repositories" replace />} />
              <Route path="/signup" element={<Navigate to="/repositories" replace />} />
              {/* Fallback for dashboard */}
              <Route path="*" element={<Repositories />} />
            </Routes>
          </DashboardLayout>
        )}
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
