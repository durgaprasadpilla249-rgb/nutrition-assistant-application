import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import SmartLogger from './components/SmartLogger';
import FoodDatabase from './components/FoodDatabase';
import MealPlanner from './components/MealPlanner';
import AuthGate from './components/AuthGate';

// Starting demo data to make the app feel alive and premium
const INITIAL_LOGS = [
  { id: 'start-1', name: 'Oatmeal (Cooked) (250g)', meal: 'Breakfast', calories: 170, protein: 6.0, carbs: 30.0, fats: 3.5, fiber: 4.2, timestamp: '08:15 AM' },
  { id: 'start-2', name: 'Greek Yogurt (Plain, 2%) (170g)', meal: 'Breakfast', calories: 124, protein: 17.0, carbs: 6.1, fats: 3.4, fiber: 0, timestamp: '08:30 AM' },
  { id: 'start-3', name: 'Banana (Medium) (120g)', meal: 'Snacks', calories: 107, protein: 1.3, carbs: 27.6, fats: 0.4, fiber: 3.1, timestamp: '10:45 AM' }
];

const DIET_PROFILES = {
  balanced: { calorieGoal: 2000, proteinGoal: 130, carbsGoal: 220, fatsGoal: 65, fiberGoal: 30, label: 'Balanced Nutrition' },
  keto: { calorieGoal: 1800, proteinGoal: 140, carbsGoal: 30, fatsGoal: 128, fiberGoal: 25, label: 'High Protein / Keto' },
  vegan: { calorieGoal: 1900, proteinGoal: 100, carbsGoal: 280, fatsGoal: 50, fiberGoal: 40, label: 'Vegan / Plant-Based' }
};

export default function App() {
  const [user, setUser] = useState(null); // Auth Gate wrapper state
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('dashboard');
  const [dailyLog, setDailyLog] = useState([]);
  const [waterIntake, setWaterIntake] = useState(0);
  const [waterGoal, setWaterGoal] = useState(2500); // Dynamic goal loaded from profile
  const [waterStreak, setWaterStreak] = useState(0);
  const [activeProfile, setActiveProfile] = useState('balanced');
  const [userProfile, setUserProfile] = useState(DIET_PROFILES.balanced);
  
  // Toast notifications state
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Helper for authentication headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('nutralife_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  };

  // Try auto login from localStorage token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('nutralife_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data);
          // Setup state from user info
          setActiveProfile(data.activeProfile);
          setUserProfile({
            calorieGoal: data.calorieGoal,
            proteinGoal: data.proteinGoal,
            carbsGoal: data.carbsGoal,
            fatsGoal: data.fatsGoal,
            fiberGoal: data.fiberGoal,
            label: DIET_PROFILES[data.activeProfile]?.label || 'Custom Diet'
          });
          setWaterGoal(data.waterGoal);
        } else {
          localStorage.removeItem('nutralife_token');
        }
      } catch (error) {
        console.error('Auto login error:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Fetch logged food and water data when user is authenticated
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch logs
        const logsRes = await fetch('/api/logs', { headers: getAuthHeaders() });
        if (logsRes.ok) {
          const logsData = await logsRes.json();
          setDailyLog(logsData);
        }

        // Fetch water
        const waterRes = await fetch('/api/water', { headers: getAuthHeaders() });
        if (waterRes.ok) {
          const waterData = await waterRes.json();
          setWaterIntake(waterData.amount);
          setWaterStreak(waterData.streak);
          setWaterGoal(waterData.waterGoal);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchData();
  }, [user]);

  // Sync profile goals when user switches active profile
  const handleProfileChange = async (profileKey) => {
    try {
      const response = await fetch('/api/auth/profile/plan', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ profileKey })
      });

      if (response.ok) {
        const data = await response.json();
        setActiveProfile(data.activeProfile);
        setUserProfile({
          calorieGoal: data.calorieGoal,
          proteinGoal: data.proteinGoal,
          carbsGoal: data.carbsGoal,
          fatsGoal: data.fatsGoal,
          fiberGoal: data.fiberGoal,
          label: DIET_PROFILES[data.activeProfile]?.label
        });
        triggerToast(`Goal Profile updated to: ${DIET_PROFILES[data.activeProfile]?.label}`);
      } else {
        triggerToast('⚠️ Failed to update profile plan.');
      }
    } catch (error) {
      console.error('Error updating plan:', error);
      triggerToast('❌ Server error updating profile.');
    }
  };

  // Toast helper
  const triggerToast = (message) => {
    setToastMessage(message);
    setShowToast(true);
  };

  // Close toast automatically
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  // Logging helpers
  const handleLogFood = async (item) => {
    try {
      const response = await fetch('/api/logs', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(item)
      });

      if (response.ok) {
        const newLog = await response.json();
        setDailyLog(prev => [newLog, ...prev]);
      } else {
        triggerToast('⚠️ Failed to log food on database.');
      }
    } catch (error) {
      console.error('Error logging food:', error);
      triggerToast('❌ Server error logging food.');
    }
  };

  const handleDeleteLogItem = async (id) => {
    try {
      const response = await fetch(`/api/logs/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const item = dailyLog.find(l => l.id === id);
        setDailyLog(prev => prev.filter(item => item.id !== id));
        if (item) {
          triggerToast(`Removed "${item.name}" from logs.`);
        }
      } else {
        triggerToast('⚠️ Failed to delete food log.');
      }
    } catch (error) {
      console.error('Error deleting log item:', error);
      triggerToast('❌ Server error deleting log.');
    }
  };

  const handleImportDayMeals = async (items) => {
    try {
      const response = await fetch('/api/logs/bulk', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ items })
      });

      if (response.ok) {
        const data = await response.json();
        setDailyLog(prev => [...data.items, ...prev]);
        triggerToast(`Imported meals into Today's tracker!`);
      } else {
        triggerToast('⚠️ Failed to import meals.');
      }
    } catch (error) {
      console.error('Error importing day meals:', error);
      triggerToast('❌ Server error importing meals.');
    }
  };

  // Water helpers
  const handleAddWater = async (amount) => {
    try {
      const response = await fetch('/api/water', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ amount })
      });

      if (response.ok) {
        const data = await response.json();
        setWaterIntake(data.amount);
        setWaterStreak(data.streak);
        if (data.streakIncremented) {
          triggerToast('🎯 Hydration goal achieved! Streak extended! 🔥');
        } else {
          triggerToast(`Added ${amount}ml of water.`);
        }
      } else {
        triggerToast('⚠️ Failed to log water.');
      }
    } catch (error) {
      console.error('Error logging water:', error);
      triggerToast('❌ Server error logging water.');
    }
  };

  const handleResetWater = async () => {
    try {
      const response = await fetch('/api/water/reset', {
        method: 'POST',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setWaterIntake(data.amount);
        setWaterStreak(data.streak);
        triggerToast('Water intake reset.');
      } else {
        triggerToast('⚠️ Failed to reset water.');
      }
    } catch (error) {
      console.error('Error resetting water:', error);
      triggerToast('❌ Server error resetting water.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-darkest)', color: '#fff', fontFamily: 'var(--font-display)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', animation: 'pulse-glow 2s ease-in-out infinite' }}>🥑</div>
          <h2 style={{ marginTop: '1rem', fontWeight: 600, letterSpacing: '1px' }}>Loading NutraLife...</h2>
        </div>
      </div>
    );
  }

  // If user is not authenticated, render 3D Auth Portal
  if (!user) {
    return (
      <>
        <AuthGate onLogin={setUser} triggerToast={triggerToast} />
        {showToast && (
          <div className="toast">
            <span>✨</span>
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  // Get initials for profile avatar
  const getInitials = (fullName) => {
    if (!fullName) return 'U';
    return fullName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🥑</div>
          <span>NutraLife</span>
        </div>

        <nav>
          <ul className="nav-menu">
            <li 
              className={`nav-item ${view === 'dashboard' ? 'active' : ''}`}
              onClick={() => setView('dashboard')}
            >
              <span>📊</span> Dashboard
            </li>
            <li 
              className={`nav-item ${view === 'scanner' ? 'active' : ''}`}
              onClick={() => setView('scanner')}
            >
              <span>📸</span> Smart AI Log
            </li>
            <li 
              className={`nav-item ${view === 'database' ? 'active' : ''}`}
              onClick={() => setView('database')}
            >
              <span>🔍</span> Food Library
            </li>
            <li 
              className={`nav-item ${view === 'planner' ? 'active' : ''}`}
              onClick={() => setView('planner')}
            >
              <span>📅</span> Meal Planner
            </li>
          </ul>
        </nav>

        {/* Profile Switcher inside Sidebar */}
        <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600 }}>
            Active Diet Plan:
          </label>
          <select 
            value={activeProfile}
            onChange={(e) => handleProfileChange(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '0.45rem', 
              background: 'var(--bg-darkest)', 
              color: '#fff', 
              border: '1px solid var(--border-light)', 
              borderRadius: '8px',
              fontFamily: 'var(--font-body)',
              fontSize: '0.8rem',
              cursor: 'pointer'
            }}
          >
            <option value="balanced">Balanced (2000 kcal)</option>
            <option value="keto">Keto (1800 kcal)</option>
            <option value="vegan">Vegan (1900 kcal)</option>
          </select>
        </div>

        <div className="sidebar-footer">
          <div className="avatar">{getInitials(user.name)}</div>
          <div className="user-info" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <h4 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' }}>{user.name}</h4>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>📞 {user.phone}</p>
            <button 
              onClick={() => { localStorage.removeItem('nutralife_token'); setUser(null); triggerToast('Logged out successfully.'); }} 
              style={{ 
                background: 'transparent', 
                border: 'none', 
                color: 'var(--color-protein)', 
                fontSize: '0.75rem', 
                cursor: 'pointer', 
                padding: 0, 
                textDecoration: 'underline', 
                marginTop: '0.25rem', 
                textAlign: 'left', 
                display: 'block' 
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main App Content Viewport */}
      <main className="main-content">
        
        {/* Welcome Section */}
        <header className="dashboard-header">
          <div>
            <h1>Hello, {user.name.split(' ')[0]}</h1>
            <p>Track your calories, plan meals, and log plates using AI computer vision.</p>
          </div>
          <div style={{ textTransform: 'uppercase', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '1px', fontWeight: 700 }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </header>

        {/* Dynamic component mounting */}
        {view === 'dashboard' && (
          <Dashboard 
            dailyLog={dailyLog}
            waterIntake={waterIntake}
            waterGoal={waterGoal}
            waterStreak={waterStreak}
            userProfile={userProfile}
            onAddWater={handleAddWater}
            onResetWater={handleResetWater}
            onDeleteLogItem={handleDeleteLogItem}
            setView={setView}
          />
        )}

        {view === 'scanner' && (
          <SmartLogger 
            onLogFood={handleLogFood}
            triggerToast={triggerToast}
          />
        )}

        {view === 'database' && (
          <FoodDatabase 
            onLogFood={handleLogFood}
            triggerToast={triggerToast}
          />
        )}

        {view === 'planner' && (
          <MealPlanner 
            onImportDayMeals={handleImportDayMeals}
            triggerToast={triggerToast}
          />
        )}

      </main>

      {/* Toast popup */}
      {showToast && (
        <div className="toast">
          <span>✨</span>
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
