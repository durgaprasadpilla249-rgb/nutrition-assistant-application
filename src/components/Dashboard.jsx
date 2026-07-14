import React from 'react';

export default function Dashboard({ 
  dailyLog, 
  waterIntake, 
  waterGoal, 
  waterStreak, 
  userProfile, 
  onAddWater, 
  onResetWater,
  onDeleteLogItem, 
  setView 
}) {
  
  // Calculate today's totals
  const totals = dailyLog.reduce((acc, item) => {
    acc.calories += item.calories;
    acc.protein += item.protein;
    acc.carbs += item.carbs;
    acc.fats += item.fats;
    acc.fiber += item.fiber || 0;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 });

  // Rounded values
  const calSum = totals.calories;
  const proteinSum = parseFloat(totals.protein.toFixed(1));
  const carbsSum = parseFloat(totals.carbs.toFixed(1));
  const fatsSum = parseFloat(totals.fats.toFixed(1));
  const fiberSum = parseFloat(totals.fiber.toFixed(1));

  // Progress Ring Calculation
  const radius = 55;
  const circumference = 2 * Math.PI * radius; // 345.57
  const calPercent = Math.min(calSum / userProfile.calorieGoal, 1);
  const strokeDashoffset = circumference - calPercent * circumference;

  // Meal categorization
  const meals = {
    Breakfast: dailyLog.filter(item => item.meal === 'Breakfast'),
    Lunch: dailyLog.filter(item => item.meal === 'Lunch'),
    Dinner: dailyLog.filter(item => item.meal === 'Dinner'),
    Snacks: dailyLog.filter(item => item.meal === 'Snacks' || item.meal === 'Snack')
  };

  // Safe percentage helper
  const getPercent = (value, target) => {
    return Math.min(Math.round((value / target) * 100), 100);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Top Cards Hero Row */}
      <div className="tracker-hero">
        
        {/* Calorie Card */}
        <div className="glass-card calorie-card" style={{ flex: 2 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700 }}>Daily Calories</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Target: <strong>{userProfile.calorieGoal} kcal</strong></p>
            <div style={{ marginTop: '0.75rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>{calSum} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>kcal</span></div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {userProfile.calorieGoal - calSum > 0 
                  ? `${userProfile.calorieGoal - calSum} kcal remaining` 
                  : `${Math.abs(userProfile.calorieGoal - calSum)} kcal over limit`}
              </div>
            </div>
          </div>

          <div className="progress-ring-container">
            <svg width="130" height="130">
              <circle
                cx="65"
                cy="65"
                r={radius}
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                className="progress-ring-circle"
                cx="65"
                cy="65"
                r={radius}
                stroke="url(#emeraldGradient)"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
              <defs>
                <linearGradient id="emeraldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--color-primary)" />
                  <stop offset="100%" stopColor="var(--color-cyan)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="progress-ring-text">
              <span className="progress-ring-val">{Math.round(calPercent * 100)}%</span>
              <span className="progress-ring-lbl">Goal</span>
            </div>
          </div>
        </div>

        {/* Water Hydration Widget */}
        <div className="glass-card water-widget" style={{ flex: 1 }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>Hydration</h3>
            <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'rgba(14, 165, 233, 0.15)', borderRadius: '10px', color: 'var(--color-water)', fontWeight: 700 }}>
              🔥 {waterStreak} Day Streak
            </span>
          </div>

          <div className="water-visualizer">
            <div 
              className="water-level" 
              style={{ height: `${Math.min((waterIntake / waterGoal) * 100, 100)}%` }}
            >
              <div className="water-wave"></div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-water)' }}>
              {waterIntake} <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>/ {waterGoal} ml</span>
            </div>
          </div>

          <div className="water-actions">
            <button className="btn btn-primary" style={{ background: 'var(--color-water-glow)', color: '#fff', border: '1px solid var(--color-water)' }} onClick={() => onAddWater(250)}>
              +250ml
            </button>
            <button className="btn btn-primary" style={{ background: 'linear-gradient(135deg, var(--color-water), #0284c7)' }} onClick={() => onAddWater(500)}>
              +500ml
            </button>
            <button className="btn" style={{ padding: '0.5rem' }} onClick={onResetWater} title="Reset Water Intake">
              🔄
            </button>
          </div>
        </div>

      </div>

      {/* Macros Tracker Box */}
      <div className="glass-card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '1.25rem' }}>Macronutrients</h3>
        <div className="macro-grid">
          
          <div className="macro-box protein">
            <div className="macro-title">Protein</div>
            <div className="macro-value">{proteinSum}g <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ {userProfile.proteinGoal}g</span></div>
            <div className="macro-bar-outer">
              <div className="macro-bar-inner" style={{ width: `${getPercent(proteinSum, userProfile.proteinGoal)}%`, background: 'var(--color-protein)' }}></div>
            </div>
          </div>

          <div className="macro-box carbs">
            <div className="macro-title">Carbohydrates</div>
            <div className="macro-value">{carbsSum}g <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ {userProfile.carbsGoal}g</span></div>
            <div className="macro-bar-outer">
              <div className="macro-bar-inner" style={{ width: `${getPercent(carbsSum, userProfile.carbsGoal)}%`, background: 'var(--color-carbs)' }}></div>
            </div>
          </div>

          <div className="macro-box fats">
            <div className="macro-title">Fats</div>
            <div className="macro-value">{fatsSum}g <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ {userProfile.fatsGoal}g</span></div>
            <div className="macro-bar-outer">
              <div className="macro-bar-inner" style={{ width: `${getPercent(fatsSum, userProfile.fatsGoal)}%`, background: 'var(--color-fats)' }}></div>
            </div>
          </div>

          <div className="macro-box fiber">
            <div className="macro-title">Dietary Fiber</div>
            <div className="macro-value">{fiberSum}g <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ {userProfile.fiberGoal}g</span></div>
            <div className="macro-bar-outer">
              <div className="macro-bar-inner" style={{ width: `${getPercent(fiberSum, userProfile.fiberGoal)}%`, background: 'var(--color-primary)' }}></div>
            </div>
          </div>

        </div>
      </div>

      {/* Main Grid: Food Logger & Logs */}
      <div className="dashboard-grid">
        
        {/* Left Column: Today's meal log sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {Object.keys(meals).map(mealKey => {
            const mealList = meals[mealKey];
            const mealCals = mealList.reduce((sum, item) => sum + item.calories, 0);
            return (
              <div key={mealKey} className="glass-card" style={{ padding: '1.25rem' }}>
                <div className="log-section-header">
                  <h3>
                    <span>🍴</span> {mealKey}
                  </h3>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 700 }}>
                    {mealCals} kcal
                  </span>
                </div>

                <div>
                  {mealList.length > 0 ? (
                    mealList.map(item => (
                      <div key={item.id} className="log-item">
                        <div className="log-item-info">
                          <h4>{item.name}</h4>
                          <p>
                            {item.timestamp} | P: {item.protein}g C: {item.carbs}g F: {item.fats}g
                          </p>
                        </div>
                        <div className="log-item-macros">
                          <span className="log-item-cals">{item.calories} kcal</span>
                          <button 
                            className="btn-icon-delete" 
                            onClick={() => onDeleteLogItem(item.id)}
                            title="Remove item"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                      No items logged. Click 'Smart AI Log' or search database to add food.
                    </div>
                  )}
                </div>
              </div>
            );
          })}

        </div>

        {/* Right Column: Quick Tips & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Quick Logger</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.85rem' }} 
                onClick={() => setView('scanner')}
              >
                📸 Smart AI Log
              </button>
              <button 
                className="btn" 
                style={{ width: '100%', padding: '0.85rem' }} 
                onClick={() => setView('database')}
              >
                🔍 Search Food Database
              </button>
              <button 
                className="btn" 
                style={{ width: '100%', padding: '0.85rem' }} 
                onClick={() => setView('planner')}
              >
                📅 Weekly Meal Planner
              </button>
            </div>
          </div>

          {/* Premium AI Nutrition Tip */}
          <div className="glass-card" style={{ border: '1px solid rgba(16, 185, 129, 0.25)', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.04), rgba(6, 182, 212, 0.04))' }}>
            <h4 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span>💡</span> Coach Recommendation
            </h4>
            <p style={{ fontSize: '0.85rem', lineHeight: '1.45', color: 'var(--text-secondary)' }}>
              {totals.protein < userProfile.proteinGoal / 2 
                ? "Your protein intake is looking a bit low for today. Consider adding a grilled chicken breast, some salmon, or greek yogurt to your next meal to hit your daily requirement."
                : totals.carbs > userProfile.carbsGoal 
                ? "You have reached your target carbohydrate intake. For the remainder of the day, prioritize lean proteins and healthy fats (such as avocados or nuts) to keep energy stable."
                : "You are doing an excellent job hitting your nutritional metrics today! Remember to log at least 500ml more water before dinner to maintain optimal cellular hydration."}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
