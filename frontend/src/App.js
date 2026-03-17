import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';

import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import ApplySeller from './screens/ApplySeller';
import DetailScreen from './screens/DetailScreen';
import HomeScreen from './screens/HomeScreen';
import OrderScreen from './screens/OrderScreen';
import SellerDashboard from './screens/SellerDashboard';
import SignIn from './screens/SignIn';
import SignUp from './screens/SignUp';
import SubscriptionList from './screens/SubscriptionList';
import SubscriptionScreen from './screens/SubscriptionScreen';
import UserProfile from './screens/UserProfile';
import UserScreen from './screens/UserScreen';

function App() {
  return (
    <div className="app-shell">
      <Header />
      <main className="container py-4 content-shell">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/service/:id" element={<DetailScreen />} />

          <Route
            path="/order/:id"
            element={
              <ProtectedRoute role="User">
                <OrderScreen />
              </ProtectedRoute>
            }
          />

          <Route path="/login" element={<SignIn />} />
          <Route path="/register" element={<SignUp />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute role={['User', 'Seller', 'Admin']}>
                <UserProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/subscription"
            element={
              <ProtectedRoute role="User">
                <SubscriptionScreen />
              </ProtectedRoute>
            }
          />

          <Route
            path="/apply-seller"
            element={
              <ProtectedRoute role="User">
                <ApplySeller />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/users"
            element={
              <ProtectedRoute role="Admin">
                <UserScreen />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/subscriptions"
            element={
              <ProtectedRoute role="Admin">
                <SubscriptionList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/seller/dashboard"
            element={
              <ProtectedRoute role="Seller">
                <SellerDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
