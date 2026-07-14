import React, { useState, useEffect } from 'react';
import { INITIAL_FOOD_DATABASE } from './FoodDatabase';

const PRESET_PLANS = {
  balanced: {
    name: 'Balanced Nutrition',
    Mon: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Banana (Medium)' },
    Tue: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'White Rice (Cooked)', Snacks: 'Apple (Medium)' },
    Wed: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Almonds (Handful)' },
    Thu: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'White Rice (Cooked)', Dinner: 'Grilled Chicken Breast', Snacks: 'Banana (Medium)' },
    Fri: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Sweet Potato (Baked)', Snacks: 'Apple (Medium)' },
    Sat: { Breakfast: 'Greek Yogurt (Plain, 2%)', Lunch: 'Grilled Chicken Breast', Dinner: 'Sweet Potato (Baked)', Snacks: 'Almonds (Handful)' },
    Sun: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'White Rice (Cooked)', Dinner: 'Steamed Broccoli', Snacks: 'Greek Yogurt (Plain, 2%)' }
  },
  keto: {
    name: 'High Protein / Keto',
    Mon: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Almonds (Handful)' },
    Tue: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Grilled Chicken Breast', Snacks: 'Avocado (Whole)' },
    Wed: { Breakfast: 'Greek Yogurt (Plain, 2%)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Almonds (Handful)' },
    Thu: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'Steamed Broccoli', Snacks: 'Avocado (Whole)' },
    Fri: { Breakfast: 'Greek Yogurt (Plain, 2%)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Almonds (Handful)' },
    Sat: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Avocado (Whole)' },
    Sun: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Almonds (Handful)' }
  },
  plantBased: {
    name: 'Vegan / Plant-Based',
    Mon: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Banana (Medium)' },
    Tue: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'White Rice (Cooked)', Dinner: 'Steamed Broccoli', Snacks: 'Apple (Medium)' },
    Wed: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Avocado (Whole)', Snacks: 'Almonds (Handful)' },
    Thu: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'White Rice (Cooked)', Dinner: 'Steamed Broccoli', Snacks: 'Banana (Medium)' },
    Fri: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Apple (Medium)' },
    Sat: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'White Rice (Cooked)', Dinner: 'Avocado (Whole)', Snacks: 'Almonds (Handful)' },
    Sun: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Banana (Medium)' }
  }
};

export default function MealPlanner({ onImportDayMeals, triggerToast }) {
  const [activePlanKey, setActivePlanKey] = useState('balanced');
  const [plannerState, setPlannerState] = useState(null);
  const [editingCell, setEditingCell] = useState(null); // { day, meal }
  const [customMealInput, setCustomMealInput] = useState('');

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

  const getAuthHeaders = () => {
    const token = localStorage.getItem('nutralife_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  };

  // Fetch plan from backend whenever activePlanKey changes
  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const response = await fetch(`/api/planner?planKey=${activePlanKey}`, {
          headers: getAuthHeaders()
        });
        if (response.ok) {
          const data = await response.json();
          setPlannerState(data);
        }
      } catch (error) {
        console.error('Error fetching plan:', error);
      }
    };

    fetchPlan();
  }, [activePlanKey]);

  const handlePlanSelect = (key) => {
    setActivePlanKey(key);
    triggerToast(`Switched plan to: ${key === 'balanced' ? 'Balanced Nutrition' : key === 'keto' ? 'High Protein / Keto' : 'Vegan / Plant-Based'}`);
  };

  const handleImportDay = (day) => {
    if (!plannerState || !plannerState[day]) return;
    const dayMeals = plannerState[day];
    const itemsToImport = [];

    meals.forEach(mealType => {
      const foodName = dayMeals[mealType];
      if (!foodName) return;

      // Find in database
      const dbFood = INITIAL_FOOD_DATABASE.find(f => f.name === foodName);
      if (dbFood) {
        const factor = dbFood.defaultServing / 100;
        itemsToImport.push({
          id: `${Date.now()}-${mealType}-${Math.random().toString(36).substr(2, 4)}`,
          name: `${dbFood.name} (${dbFood.defaultServing}${dbFood.unit})`,
          meal: mealType,
          calories: Math.round(dbFood.calories * factor),
          protein: parseFloat((dbFood.protein * factor).toFixed(1)),
          carbs: parseFloat((dbFood.carbs * factor).toFixed(1)),
          fats: parseFloat((dbFood.fats * factor).toFixed(1)),
          fiber: parseFloat((dbFood.fiber * factor).toFixed(1)),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      } else {
        // Fallback custom log
        itemsToImport.push({
          id: `${Date.now()}-${mealType}`,
          name: foodName,
          meal: mealType,
          calories: 250, // Default estimate
          protein: 15,
          carbs: 25,
          fats: 8,
          fiber: 2,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      }
    });

    onImportDayMeals(itemsToImport);
  };

  const handleEditCell = (day, meal) => {
    if (!plannerState || !plannerState[day]) return;
    setEditingCell({ day, meal });
    setCustomMealInput(plannerState[day][meal] || '');
  };

  const handleSaveCell = async () => {
    if (!editingCell) return;
    const { day, meal } = editingCell;

    try {
      const response = await fetch('/api/planner', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          planKey: activePlanKey,
          day,
          meal,
          foodName: customMealInput
        })
      });

      if (response.ok) {
        const updatedPlan = { ...plannerState };
        updatedPlan[day] = { ...updatedPlan[day], [meal]: customMealInput };
        setPlannerState(updatedPlan);
        setEditingCell(null);
        triggerToast(`Updated ${day} ${meal} scheduled item.`);
      } else {
        triggerToast('⚠️ Failed to save plan change.');
      }
    } catch (error) {
      console.error('Error saving plan cell:', error);
      triggerToast('❌ Server error saving plan.');
    }
  };

  if (!plannerState) {
    return (
      <div className="glass-card" style={{ display: 'flex', height: '300px', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        <span style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem', animation: 'pulse-glow 1.5s infinite' }}>📅</span> Loading Weekly Plan...
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Weekly Meal Planner</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Schedule your week and import plans into your daily tracker</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              className={`btn ${activePlanKey === 'balanced' ? 'btn-primary' : ''}`} 
              onClick={() => handlePlanSelect('balanced')}
              style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
            >
              Balanced
            </button>
            <button 
              className={`btn ${activePlanKey === 'keto' ? 'btn-primary' : ''}`} 
              onClick={() => handlePlanSelect('keto')}
              style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
            >
              Keto
            </button>
            <button 
              className={`btn ${activePlanKey === 'plantBased' ? 'btn-primary' : ''}`} 
              onClick={() => handlePlanSelect('plantBased')}
              style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
            >
              Vegan
            </button>
          </div>
        </div>

        {editingCell && (
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-primary)', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', animation: 'slide-in 0.2s ease-out' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>
                Reschedule {editingCell.day} {editingCell.meal}
              </label>
              <select
                className="input-glass"
                value={customMealInput}
                onChange={(e) => setCustomMealInput(e.target.value)}
                style={{ background: 'var(--bg-darkest)' }}
              >
                <option value="">-- Select Food --</option>
                {INITIAL_FOOD_DATABASE.map(food => (
                  <option key={food.id} value={food.name}>{food.name}</option>
                ))}
                <option value="Cheat Day Treat">Cheat Day Treat</option>
                <option value="Homemade Protein Smoothie">Homemade Protein Smoothie</option>
              </select>
            </div>
            <button className="btn btn-primary" onClick={handleSaveCell}>Save</button>
            <button className="btn" onClick={() => setEditingCell(null)}>Cancel</button>
          </div>
        )}

        <div className="planner-grid">
          {days.map(day => (
            <div key={day} className="planner-day-col">
              <div className="planner-day-name">{day}</div>
              {meals.map(meal => {
                const foodName = plannerState[day]?.[meal] || 'Empty';
                const isEmpty = foodName === 'Empty' || !foodName;
                return (
                  <div 
                    key={meal} 
                    className="planner-meal-slot"
                    onClick={() => handleEditCell(day, meal)}
                  >
                    <div className="planner-meal-type">{meal}</div>
                    <div 
                      className="planner-meal-title" 
                      style={{ color: isEmpty ? 'var(--text-muted)' : '#fff', fontStyle: isEmpty ? 'italic' : 'normal' }}
                    >
                      {foodName}
                    </div>
                  </div>
                );
              })}
              
              <button 
                className="btn btn-primary" 
                style={{ padding: '0.4rem 0.5rem', fontSize: '0.7rem', marginTop: 'auto', width: '100%', borderRadius: '8px' }}
                onClick={() => handleImportDay(day)}
              >
                Track Day
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
