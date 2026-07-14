import React, { useState } from 'react';

// Pre-defined food database with nutritional info per 100g
export const INITIAL_FOOD_DATABASE = [
  { id: '1', name: 'Grilled Chicken Breast', category: 'Protein', tags: ['High Protein', 'Keto'], calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, unit: 'g', defaultServing: 150 },
  { id: '2', name: 'Salmon Fillet (Baked)', category: 'Protein', tags: ['High Protein', 'Keto', 'Gluten-Free'], calories: 206, protein: 22, carbs: 0, fats: 13, fiber: 0, unit: 'g', defaultServing: 150 },
  { id: '3', name: 'Scrambled Eggs (2 large)', category: 'Protein', tags: ['High Protein', 'Keto', 'Vegetarian'], calories: 143, protein: 10, carbs: 1.2, fats: 11, fiber: 0, unit: 'g', defaultServing: 100 },
  { id: '4', name: 'White Rice (Cooked)', category: 'Carbs', tags: ['Gluten-Free', 'Vegan'], calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, unit: 'g', defaultServing: 200 },
  { id: '5', name: 'Sweet Potato (Baked)', category: 'Carbs', tags: ['Gluten-Free', 'Vegan', 'High Fiber'], calories: 90, protein: 2, carbs: 21, fats: 0.2, fiber: 3.3, unit: 'g', defaultServing: 150 },
  { id: '6', name: 'Oatmeal (Cooked)', category: 'Carbs', tags: ['Vegan', 'High Fiber', 'Vegetarian'], calories: 68, protein: 2.4, carbs: 12, fats: 1.4, fiber: 1.7, unit: 'g', defaultServing: 250 },
  { id: '7', name: 'Avocado (Whole)', category: 'Fats', tags: ['Keto', 'Vegan', 'High Fiber', 'Gluten-Free'], calories: 160, protein: 2, carbs: 9, fats: 15, fiber: 7, unit: 'g', defaultServing: 100 },
  { id: '8', name: 'Greek Yogurt (Plain, 2%)', category: 'Protein', tags: ['High Protein', 'Vegetarian'], calories: 73, protein: 10, carbs: 3.6, fats: 2, fiber: 0, unit: 'g', defaultServing: 170 },
  { id: '9', name: 'Almonds (Handful)', category: 'Fats', tags: ['Keto', 'Vegan', 'High Protein', 'High Fiber'], calories: 579, protein: 21, carbs: 22, fats: 49, fiber: 12, unit: 'g', defaultServing: 30 },
  { id: '10', name: 'Steamed Broccoli', category: 'Vegetable', tags: ['Vegan', 'Low Carb', 'High Fiber', 'Gluten-Free'], calories: 35, protein: 2.4, carbs: 7, fats: 0.4, fiber: 3.3, unit: 'g', defaultServing: 120 },
  { id: '11', name: 'Banana (Medium)', category: 'Fruit', tags: ['Vegan', 'Gluten-Free'], calories: 89, protein: 1.1, carbs: 23, fats: 0.3, fiber: 2.6, unit: 'g', defaultServing: 120 },
  { id: '12', name: 'Apple (Medium)', category: 'Fruit', tags: ['Vegan', 'Gluten-Free', 'High Fiber'], calories: 52, protein: 0.3, carbs: 14, fats: 0.2, fiber: 2.4, unit: 'g', defaultServing: 150 },
  { id: '13', name: 'Peanut Butter', category: 'Fats', tags: ['Keto', 'Vegetarian', 'High Protein'], calories: 588, protein: 25, carbs: 20, fats: 50, fiber: 6, unit: 'g', defaultServing: 32 },
  { id: '14', name: 'Whey Protein Powder', category: 'Protein', tags: ['High Protein', 'Vegetarian', 'Gluten-Free'], calories: 400, protein: 80, carbs: 6, fats: 6, fiber: 0, unit: 'g', defaultServing: 30 },
  { id: '15', name: 'Olive Oil', category: 'Fats', tags: ['Keto', 'Vegan', 'Gluten-Free'], calories: 884, protein: 0, carbs: 0, fats: 100, fiber: 0, unit: 'ml', defaultServing: 15 },
  { id: '16', name: 'Whole Wheat Bread (1 slice)', category: 'Carbs', tags: ['Vegetarian', 'High Fiber'], calories: 247, protein: 13, carbs: 41, fats: 3.4, fiber: 7, unit: 'g', defaultServing: 40 }
];

export default function FoodDatabase({ onLogFood, triggerToast }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [selectedFood, setSelectedFood] = useState(null);
  const [servingSize, setServingSize] = useState(100);
  const [mealCategory, setMealCategory] = useState('Breakfast');

  const tags = ['All', 'High Protein', 'Keto', 'Vegan', 'Low Carb', 'High Fiber', 'Gluten-Free'];

  // Custom food entry states
  const [customName, setCustomName] = useState('');
  const [customCals, setCustomCals] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFats, setCustomFats] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);

  const filteredFoods = INITIAL_FOOD_DATABASE.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          food.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = activeTag === 'All' || food.tags.includes(activeTag) || food.category === activeTag;
    return matchesSearch && matchesTag;
  });

  const handleSelectFood = (food) => {
    setSelectedFood(food);
    setServingSize(food.defaultServing);
  };

  const handleAddFood = () => {
    if (!selectedFood) return;
    
    // Scale nutrients based on serving size (per 100g base)
    const factor = servingSize / 100;
    const foodItem = {
      id: Date.now().toString(),
      name: `${selectedFood.name} (${servingSize}${selectedFood.unit})`,
      meal: mealCategory,
      calories: Math.round(selectedFood.calories * factor),
      protein: parseFloat((selectedFood.protein * factor).toFixed(1)),
      carbs: parseFloat((selectedFood.carbs * factor).toFixed(1)),
      fats: parseFloat((selectedFood.fats * factor).toFixed(1)),
      fiber: parseFloat((selectedFood.fiber * factor).toFixed(1)),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onLogFood(foodItem);
    setSelectedFood(null);
    triggerToast(`Logged ${servingSize}${selectedFood.unit} of ${selectedFood.name} to ${mealCategory}`);
  };

  const handleAddCustomFood = (e) => {
    e.preventDefault();
    if (!customName || !customCals) {
      triggerToast('Please provide a food name and calories.');
      return;
    }

    const customItem = {
      id: Date.now().toString(),
      name: customName,
      meal: mealCategory,
      calories: parseInt(customCals) || 0,
      protein: parseFloat(customProtein) || 0,
      carbs: parseFloat(customCarbs) || 0,
      fats: parseFloat(customFats) || 0,
      fiber: 0,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onLogFood(customItem);
    setCustomName('');
    setCustomCals('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFats('');
    setShowCustomForm(false);
    triggerToast(`Logged custom food "${customItem.name}" to ${mealCategory}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="glass-card">
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Search Food Database</span>
          <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setShowCustomForm(!showCustomForm)}>
            {showCustomForm ? 'Search Database' : '+ Quick Custom Food'}
          </button>
        </h2>

        {showCustomForm ? (
          <form onSubmit={handleAddCustomFood} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Food Name</label>
                <input 
                  type="text" 
                  className="input-glass" 
                  placeholder="e.g. Grandma's Apple Pie" 
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Meal Time</label>
                <select 
                  className="input-glass" 
                  value={mealCategory}
                  onChange={(e) => setMealCategory(e.target.value)}
                  style={{ background: 'var(--bg-darkest)' }}
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Snacks">Snacks</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Calories (kcal)</label>
                <input 
                  type="number" 
                  className="input-glass" 
                  placeholder="0"
                  value={customCals}
                  onChange={(e) => setCustomCals(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Protein (g)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="input-glass" 
                  placeholder="0"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Carbs (g)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="input-glass" 
                  placeholder="0"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Fats (g)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="input-glass" 
                  placeholder="0"
                  value={customFats}
                  onChange={(e) => setCustomFats(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              Log Custom Food
            </button>
          </form>
        ) : (
          <>
            <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
              <input 
                type="text" 
                className="input-glass" 
                placeholder="Search chicken, rice, eggs, banana..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="category-list">
              {tags.map(tag => (
                <button 
                  key={tag} 
                  className={`badge-tag ${activeTag === tag ? 'active' : ''}`}
                  onClick={() => setActiveTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.25rem' }}>
              {filteredFoods.length > 0 ? (
                filteredFoods.map(food => (
                  <div 
                    key={food.id} 
                    className="log-item" 
                    style={{ cursor: 'pointer', border: selectedFood?.id === food.id ? '1px solid var(--color-primary)' : '1px solid var(--border-light)' }}
                    onClick={() => handleSelectFood(food)}
                  >
                    <div>
                      <h4 style={{ fontWeight: '600' }}>{food.name}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        Per 100g: <span style={{ color: 'var(--color-protein)' }}>P: {food.protein}g</span> | <span style={{ color: 'var(--color-carbs)' }}>C: {food.carbs}g</span> | <span style={{ color: 'var(--color-fats)' }}>F: {food.fats}g</span>
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className="log-item-cals" style={{ color: 'var(--color-primary)' }}>{food.calories} kcal</span>
                      <button className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', pointerEvents: 'none' }}>
                        Select
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No foods match your search parameters. Try another keyword or create a Custom Food!
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {selectedFood && (
        <div className="glass-card" style={{ border: '1px solid var(--color-primary)', animation: 'slide-in 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.25rem', color: 'var(--color-primary)' }}>
            Log {selectedFood.name}
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                Serving Size ({selectedFood.unit}): <strong>{servingSize} {selectedFood.unit}</strong>
              </label>
              <input 
                type="range" 
                min="5" 
                max="500" 
                step="5"
                value={servingSize} 
                onChange={(e) => setServingSize(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-primary)', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', height: '6px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                <span>5{selectedFood.unit}</span>
                <span>{selectedFood.defaultServing}{selectedFood.unit} (Default)</span>
                <span>500{selectedFood.unit}</span>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                Meal Type
              </label>
              <select 
                className="input-glass" 
                value={mealCategory} 
                onChange={(e) => setMealCategory(e.target.value)}
                style={{ background: 'var(--bg-darkest)' }}
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snacks">Snacks</option>
              </select>
            </div>
          </div>

          {/* Real-time macro preview based on serving slider */}
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid var(--border-light)' }}>
            <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.75rem' }}>
              Calculated Nutrients
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#fff' }}>
                  {Math.round(selectedFood.calories * (servingSize / 100))}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Calories (kcal)</div>
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-protein)' }}>
                  {(selectedFood.protein * (servingSize / 100)).toFixed(1)}g
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Protein</div>
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-carbs)' }}>
                  {(selectedFood.carbs * (servingSize / 100)).toFixed(1)}g
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Carbs</div>
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-fats)' }}>
                  {(selectedFood.fats * (servingSize / 100)).toFixed(1)}g
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Fats</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleAddFood}>
              Add to Daily Log
            </button>
            <button className="btn" style={{ flex: 1 }} onClick={() => setSelectedFood(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
