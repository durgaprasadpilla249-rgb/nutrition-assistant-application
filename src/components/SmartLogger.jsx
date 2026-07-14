import React, { useState, useEffect } from 'react';

// Demo food photo presets for the AI scan
const DEMO_PLATES = [
  { id: 'plate1', name: 'Avocado Toast & Poached Egg', image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=500&auto=format&fit=crop&q=60', calories: 340, protein: 12, carbs: 28, fats: 20, fiber: 6, label: 'Avocado Toast & Egg', box: { top: '25%', left: '15%', width: '70%', height: '60%' } },
  { id: 'plate2', name: 'Salmon Salad Bowl', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60', calories: 480, protein: 35, carbs: 12, fats: 32, fiber: 4, label: 'Salmon Salad Bowl', box: { top: '10%', left: '10%', width: '80%', height: '80%' } },
  { id: 'plate3', name: 'Acai Berry Protein Bowl', image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=500&auto=format&fit=crop&q=60', calories: 290, protein: 15, carbs: 45, fats: 8, fiber: 9, label: 'Acai Protein Bowl', box: { top: '20%', left: '20%', width: '60%', height: '60%' } }
];

// Barcode simulation products
const BARCODE_PRODUCTS = [
  { code: '074312002244', name: 'FitLife Whey Protein Shake', calories: 140, protein: 25, carbs: 3, fats: 1.5, fiber: 0, brand: 'FitLife Nutrition' },
  { code: '085000574102', name: 'Keto Nut Butter Bar', calories: 210, protein: 8, carbs: 14, fats: 17, fiber: 6, brand: 'KetoLabs' },
  { code: '002840007056', name: 'Oat Energy Crisp', calories: 180, protein: 4, carbs: 26, fats: 6, fiber: 3, brand: 'OatCore' }
];

// Voice preset prompts
const VOICE_PRESETS = [
  { text: "I ate a large banana and a handful of almonds", parsed: [{ name: 'Banana (Medium)', calories: 89, protein: 1.1, carbs: 23, fats: 0.3, fiber: 2.6 }, { name: 'Almonds (Handful)', calories: 579, protein: 21, carbs: 22, fats: 49, fiber: 12 }] },
  { text: "For breakfast I had scrambled eggs and two pieces of toast", parsed: [{ name: 'Scrambled Eggs (2 large)', calories: 143, protein: 10, carbs: 1.2, fats: 11, fiber: 0 }, { name: 'Whole Wheat Bread (1 slice)', calories: 247, protein: 13, carbs: 41, fats: 3.4, fiber: 7 }] },
  { text: "I just had a grilled chicken breast and steamed broccoli", parsed: [{ name: 'Grilled Chicken Breast', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0 }, { name: 'Steamed Broccoli', calories: 35, protein: 2.4, carbs: 7, fats: 0.4, fiber: 3.3 }] }
];

export default function SmartLogger({ onLogFood, triggerToast }) {
  const [activeTab, setActiveTab] = useState('photo'); // photo, barcode, voice
  const [selectedMeal, setSelectedMeal] = useState('Breakfast');

  // AI Photo state
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [scannedPhotoResult, setScannedPhotoResult] = useState(null);
  const [customPhotoFile, setCustomPhotoFile] = useState(null);
  const [activePlateId, setActivePlateId] = useState(null);

  // Edit preview states
  const [scannedName, setScannedName] = useState('');
  const [scannedCalories, setScannedCalories] = useState('');
  const [scannedProtein, setScannedProtein] = useState('');
  const [scannedCarbs, setScannedCarbs] = useState('');
  const [scannedFats, setScannedFats] = useState('');
  const [scannedFiber, setScannedFiber] = useState('');

  // Sync edit state variables with scannedPhotoResult updates
  useEffect(() => {
    if (scannedPhotoResult) {
      setScannedName(scannedPhotoResult.name || '');
      setScannedCalories(scannedPhotoResult.calories !== undefined ? scannedPhotoResult.calories : '');
      setScannedProtein(scannedPhotoResult.protein !== undefined ? scannedPhotoResult.protein : '');
      setScannedCarbs(scannedPhotoResult.carbs !== undefined ? scannedPhotoResult.carbs : '');
      setScannedFats(scannedPhotoResult.fats !== undefined ? scannedPhotoResult.fats : '');
      setScannedFiber(scannedPhotoResult.fiber !== undefined ? scannedPhotoResult.fiber : '');
    } else {
      setScannedName('');
      setScannedCalories('');
      setScannedProtein('');
      setScannedCarbs('');
      setScannedFats('');
      setScannedFiber('');
    }
  }, [scannedPhotoResult]);

  // Barcode state
  const [scanningBarcode, setScanningBarcode] = useState(false);
  const [scannedBarcodeResult, setScannedBarcodeResult] = useState(null);
  const [barcodeInput, setBarcodeInput] = useState('');

  // Voice state
  const [listeningVoice, setListeningVoice] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [parsedVoiceResult, setParsedVoiceResult] = useState(null);

  // Reset results on tab change
  useEffect(() => {
    setScannedPhotoResult(null);
    setScannedBarcodeResult(null);
    setParsedVoiceResult(null);
    setVoiceText('');
    setActivePlateId(null);
    setCustomPhotoFile(null);
  }, [activeTab]);

  // AI Photo Scan Actions
  const handleSelectDemoPlate = (plate) => {
    if (analyzingPhoto) return;
    setActivePlateId(plate.id);
    setCustomPhotoFile(null);
    setAnalyzingPhoto(true);
    setScannedPhotoResult(null);

    setTimeout(() => {
      setAnalyzingPhoto(false);
      setScannedPhotoResult(plate);
      triggerToast(`AI Auto-detected: ${plate.name}!`);
    }, 2500);
  };

  const handleCustomPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setCustomPhotoFile(URL.createObjectURL(file));
    setActivePlateId(null);
    setAnalyzingPhoto(true);
    setScannedPhotoResult(null);

    const fileNameLower = file.name.toLowerCase();
    
    // Default fallback
    let detectedFood = {
      name: 'Custom Healthy Bowl (Analyzed)',
      calories: 390,
      protein: 24,
      carbs: 35,
      fats: 16,
      fiber: 5,
      label: 'Healthy Bowl (85% confidence)',
      box: { top: '15%', left: '15%', width: '70%', height: '70%' }
    };

    // Keyword matching
    if (fileNameLower.includes('chicken')) {
      detectedFood = {
        name: 'Grilled Chicken Breast',
        calories: 248,
        protein: 46.5,
        carbs: 0,
        fats: 5.4,
        fiber: 0,
        label: 'Chicken Breast (98% confidence)',
        box: { top: '20%', left: '20%', width: '60%', height: '60%' }
      };
    } else if (fileNameLower.includes('salad')) {
      detectedFood = {
        name: 'Salmon Salad Bowl',
        calories: 480,
        protein: 35,
        carbs: 12,
        fats: 32,
        fiber: 4,
        label: 'Salmon Salad Bowl (95% confidence)',
        box: { top: '10%', left: '10%', width: '80%', height: '80%' }
      };
    } else if (fileNameLower.includes('toast') || fileNameLower.includes('egg') || fileNameLower.includes('eggs')) {
      detectedFood = {
        name: 'Avocado Toast & Poached Egg',
        calories: 340,
        protein: 12,
        carbs: 28,
        fats: 20,
        fiber: 6,
        label: 'Avocado Toast & Egg (92% confidence)',
        box: { top: '25%', left: '15%', width: '70%', height: '60%' }
      };
    } else if (fileNameLower.includes('banana')) {
      detectedFood = {
        name: 'Banana (Medium)',
        calories: 89,
        protein: 1.1,
        carbs: 23,
        fats: 0.3,
        fiber: 2.6,
        label: 'Banana (99% confidence)',
        box: { top: '30%', left: '30%', width: '40%', height: '40%' }
      };
    } else if (fileNameLower.includes('apple')) {
      detectedFood = {
        name: 'Apple (Medium)',
        calories: 52,
        protein: 0.3,
        carbs: 14,
        fats: 0.2,
        fiber: 2.4,
        label: 'Apple (99% confidence)',
        box: { top: '30%', left: '30%', width: '40%', height: '40%' }
      };
    } else if (fileNameLower.includes('acai') || fileNameLower.includes('berry') || fileNameLower.includes('bowl')) {
      detectedFood = {
        name: 'Acai Berry Protein Bowl',
        calories: 290,
        protein: 15,
        carbs: 45,
        fats: 8,
        fiber: 9,
        label: 'Acai Protein Bowl (94% confidence)',
        box: { top: '20%', left: '20%', width: '60%', height: '60%' }
      };
    } else if (fileNameLower.includes('rice')) {
      detectedFood = {
        name: 'White Rice (Cooked, 200g)',
        calories: 260,
        protein: 5.4,
        carbs: 56,
        fats: 0.6,
        fiber: 0.8,
        label: 'White Rice (97% confidence)',
        box: { top: '25%', left: '25%', width: '50%', height: '50%' }
      };
    } else if (fileNameLower.includes('yogurt')) {
      detectedFood = {
        name: 'Greek Yogurt (Plain, 2%) (170g)',
        calories: 124,
        protein: 17.0,
        carbs: 6.1,
        fats: 3.4,
        fiber: 0,
        label: 'Greek Yogurt (96% confidence)',
        box: { top: '20%', left: '20%', width: '60%', height: '60%' }
      };
    }

    // Simulate AI scanning on custom file upload
    setTimeout(() => {
      setAnalyzingPhoto(false);
      setScannedPhotoResult(detectedFood);
      triggerToast('AI analysis completed on uploaded photo!');
    }, 2500);
  };

  const handleLogPhotoResult = () => {
    if (!scannedName) return;
    const foodItem = {
      id: Date.now().toString(),
      name: scannedName,
      meal: selectedMeal,
      calories: parseInt(scannedCalories) || 0,
      protein: parseFloat(scannedProtein) || 0,
      carbs: parseFloat(scannedCarbs) || 0,
      fats: parseFloat(scannedFats) || 0,
      fiber: parseFloat(scannedFiber) || 0,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onLogFood(foodItem);
    setScannedPhotoResult(null);
    setActivePlateId(null);
    setCustomPhotoFile(null);
    triggerToast(`Logged scanned plate to ${selectedMeal}`);
  };

  // Barcode actions
  const handleBarcodeSelect = (product) => {
    setScanningBarcode(true);
    setScannedBarcodeResult(null);
    
    setTimeout(() => {
      setScanningBarcode(false);
      setScannedBarcodeResult(product);
      triggerToast(`Barcode Scanned: ${product.name}`);
    }, 2000);
  };

  const handleManualBarcodeSubmit = (e) => {
    e.preventDefault();
    if (!barcodeInput) return;
    
    const found = BARCODE_PRODUCTS.find(p => p.code === barcodeInput);
    setScanningBarcode(true);
    setScannedBarcodeResult(null);

    setTimeout(() => {
      setScanningBarcode(false);
      if (found) {
        setScannedBarcodeResult(found);
        triggerToast(`Product Found: ${found.name}`);
      } else {
        // Generate a random product for testing arbitrary barcodes
        const randomProduct = {
          code: barcodeInput,
          name: `Unregistered Protein Shake (${barcodeInput.substring(0,4)})`,
          calories: 180,
          protein: 20,
          carbs: 8,
          fats: 4,
          fiber: 1,
          brand: 'Imported Brand'
        };
        setScannedBarcodeResult(randomProduct);
        triggerToast('Barcode analyzed as generic nutrition product.');
      }
    }, 1500);
  };

  const handleLogBarcodeResult = () => {
    if (!scannedBarcodeResult) return;
    const foodItem = {
      id: Date.now().toString(),
      name: `${scannedBarcodeResult.name} (${scannedBarcodeResult.brand})`,
      meal: selectedMeal,
      calories: scannedBarcodeResult.calories,
      protein: scannedBarcodeResult.protein,
      carbs: scannedBarcodeResult.carbs,
      fats: scannedBarcodeResult.fats,
      fiber: scannedBarcodeResult.fiber,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onLogFood(foodItem);
    setScannedBarcodeResult(null);
    setBarcodeInput('');
    triggerToast(`Logged barcode item to ${selectedMeal}`);
  };

  // Voice actions
  const handleVoiceDemo = (preset) => {
    setVoiceText(preset.text);
    setListeningVoice(true);
    setParsedVoiceResult(null);

    setTimeout(() => {
      setListeningVoice(false);
      setParsedVoiceResult(preset.parsed);
      triggerToast('Voice parsed successfully!');
    }, 2200);
  };

  const handleVoiceSubmit = () => {
    if (!voiceText) return;
    setListeningVoice(true);
    setParsedVoiceResult(null);

    // Dynamic simple parser based on query input keywords
    setTimeout(() => {
      setListeningVoice(false);
      const items = [];
      const lowerText = voiceText.toLowerCase();

      if (lowerText.includes('chicken') || lowerText.includes('meat')) {
        items.push({ name: 'Grilled Chicken Breast (150g)', calories: 248, protein: 46.5, carbs: 0, fats: 5.4, fiber: 0 });
      }
      if (lowerText.includes('rice')) {
        items.push({ name: 'White Rice (Cooked, 200g)', calories: 260, protein: 5.4, carbs: 56, fats: 0.6, fiber: 0.8 });
      }
      if (lowerText.includes('egg') || lowerText.includes('eggs')) {
        items.push({ name: 'Scrambled Eggs (2 large)', calories: 143, protein: 10, carbs: 1.2, fats: 11, fiber: 0 });
      }
      if (lowerText.includes('banana')) {
        items.push({ name: 'Banana (Medium)', calories: 89, protein: 1.1, carbs: 23, fats: 0.3, fiber: 2.6 });
      }
      if (lowerText.includes('apple')) {
        items.push({ name: 'Apple (Medium)', calories: 52, protein: 0.3, carbs: 14, fats: 0.2, fiber: 2.4 });
      }

      if (items.length === 0) {
        // Fallback guess
        items.push({ name: `Voice Logged: "${voiceText}"`, calories: 320, protein: 18, carbs: 30, fats: 12, fiber: 3 });
      }

      setParsedVoiceResult(items);
      triggerToast('AI NLP natural language parsing complete.');
    }, 2500);
  };

  const handleLogVoiceResult = () => {
    if (!parsedVoiceResult) return;
    parsedVoiceResult.forEach((item, idx) => {
      const foodItem = {
        id: `${Date.now()}-${idx}`,
        name: item.name,
        meal: selectedMeal,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fats: item.fats,
        fiber: item.fiber || 0,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      onLogFood(foodItem);
    });

    setParsedVoiceResult(null);
    setVoiceText('');
    triggerToast(`Logged ${parsedVoiceResult.length} item(s) to ${selectedMeal}`);
  };

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display)' }}>Smart AI Food Logging</h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Log target:</span>
          <select 
            className="input-glass" 
            value={selectedMeal} 
            onChange={(e) => setSelectedMeal(e.target.value)}
            style={{ width: '130px', padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: 'var(--bg-darkest)' }}
          >
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
            <option value="Snacks">Snacks</option>
          </select>
        </div>
      </div>

      <div className="tabs-container">
        <button className={`tab-btn ${activeTab === 'photo' ? 'active' : ''}`} onClick={() => setActiveTab('photo')}>
          AI Photo Scan
        </button>
        <button className={`tab-btn ${activeTab === 'barcode' ? 'active' : ''}`} onClick={() => setActiveTab('barcode')}>
          Barcode Scanner
        </button>
        <button className={`tab-btn ${activeTab === 'voice' ? 'active' : ''}`} onClick={() => setActiveTab('voice')}>
          Voice Input
        </button>
      </div>

      {/* AI PHOTO SCANNER */}
      {activeTab === 'photo' && (
        <div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Snap a picture of your plate. Our computer vision model will auto-detect portions, foods, and macros instantly.
          </p>

          <div className="camera-viewfinder" onClick={() => document.getElementById('camera-upload').click()}>
            <input 
              type="file" 
              id="camera-upload" 
              accept="image/*" 
              style={{ display: 'none' }} 
              onChange={handleCustomPhotoUpload} 
            />
            {analyzingPhoto && <div className="laser-scanner"></div>}
            
            {activePlateId && (
              <img 
                className="photo-preview-img" 
                src={DEMO_PLATES.find(p => p.id === activePlateId).image} 
                alt="Scanning..." 
              />
            )}

            {customPhotoFile && (
              <img 
                className="photo-preview-img" 
                src={customPhotoFile} 
                alt="Uploaded..." 
              />
            )}

            {!analyzingPhoto && scannedPhotoResult && (
              <div 
                className="scanner-overlay-box"
                style={{
                  top: scannedPhotoResult.box.top,
                  left: scannedPhotoResult.box.left,
                  width: scannedPhotoResult.box.width,
                  height: scannedPhotoResult.box.height
                }}
              >
                {scannedPhotoResult.label}
              </div>
            )}

            {!analyzingPhoto && !scannedPhotoResult && !customPhotoFile && (
              <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>📷</span>
                <span style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>Click to Upload/Camera</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>or select a demo meal below</span>
              </div>
            )}

            {analyzingPhoto && (
              <div style={{ position: 'absolute', background: 'rgba(0,0,0,0.6)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.8rem', color: 'var(--color-primary)' }}>
                🤖 AI analyzing plate details...
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
              Select a Demo Meal to Test AI Detection:
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              {DEMO_PLATES.map(plate => (
                <div 
                  key={plate.id} 
                  onClick={() => handleSelectDemoPlate(plate)}
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    position: 'relative',
                    height: '80px',
                    border: activePlateId === plate.id ? '2px solid var(--color-primary)' : '1px solid var(--border-light)',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <img src={plate.image} alt={plate.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0.25rem', background: 'rgba(0,0,0,0.6)', fontSize: '0.65rem', color: '#fff', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {plate.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {scannedPhotoResult && (
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', border: '1px solid var(--color-primary)', borderRadius: '16px', animation: 'slide-in 0.3s ease-out', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ padding: '0.3rem 0.6rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-primary)', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 600, alignSelf: 'flex-start' }}>
                🤖 AI Scan Results (Click any value to adjust)
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.2rem' }}>Detected Food Name</label>
                  <input 
                    type="text" 
                    className="input-glass" 
                    value={scannedName}
                    onChange={(e) => setScannedName(e.target.value)}
                    style={{ fontSize: '0.9rem', padding: '0.4rem 0.6rem' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.2rem' }}>Calories (kcal)</label>
                  <input 
                    type="number" 
                    className="input-glass" 
                    value={scannedCalories}
                    onChange={(e) => setScannedCalories(e.target.value)}
                    style={{ fontSize: '0.9rem', padding: '0.4rem 0.6rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.4rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Protein (g)</span>
                  <input 
                    type="number" 
                    step="0.1"
                    className="input-glass" 
                    value={scannedProtein}
                    onChange={(e) => setScannedProtein(e.target.value)}
                    style={{ fontSize: '0.85rem', padding: '0.25rem 0.4rem', textAlign: 'center', color: 'var(--color-protein)', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'transparent', width: '100%' }}
                  />
                </div>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.4rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Carbs (g)</span>
                  <input 
                    type="number" 
                    step="0.1"
                    className="input-glass" 
                    value={scannedCarbs}
                    onChange={(e) => setScannedCarbs(e.target.value)}
                    style={{ fontSize: '0.85rem', padding: '0.25rem 0.4rem', textAlign: 'center', color: 'var(--color-carbs)', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'transparent', width: '100%' }}
                  />
                </div>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.4rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Fats (g)</span>
                  <input 
                    type="number" 
                    step="0.1"
                    className="input-glass" 
                    value={scannedFats}
                    onChange={(e) => setScannedFats(e.target.value)}
                    style={{ fontSize: '0.85rem', padding: '0.25rem 0.4rem', textAlign: 'center', color: 'var(--color-fats)', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'transparent', width: '100%' }}
                  />
                </div>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.4rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Fiber (g)</span>
                  <input 
                    type="number" 
                    step="0.1"
                    className="input-glass" 
                    value={scannedFiber}
                    onChange={(e) => setScannedFiber(e.target.value)}
                    style={{ fontSize: '0.85rem', padding: '0.25rem 0.4rem', textAlign: 'center', color: 'var(--color-primary)', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'transparent', width: '100%' }}
                  />
                </div>
              </div>
              
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.25rem' }} onClick={handleLogPhotoResult}>
                Log Scanned Meal
              </button>
            </div>
          )}
        </div>
      )}

      {/* BARCODE SCANNER */}
      {activeTab === 'barcode' && (
        <div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Simulate scanning pre-packaged food barcodes or enter one manually to sync macro metrics.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '1.25rem' }}>
            <div 
              style={{
                height: '180px',
                border: '1px solid var(--border-light)',
                borderRadius: '16px',
                background: 'rgba(0,0,0,0.4)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}
            >
              {scanningBarcode && (
                <div 
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: '#ef4444',
                    boxShadow: '0 0 10px #ef4444',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 5
                  }}
                ></div>
              )}
              {scanningBarcode ? (
                <span style={{ fontSize: '0.8rem', color: '#ef4444', zIndex: 10, background: 'rgba(0,0,0,0.7)', padding: '0.3rem 0.6rem', borderRadius: '10px' }}>
                  Scanning barcode...
                </span>
              ) : (
                <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  📸 Viewfinder simulation ready.<br/>Choose a product code on the right to scan.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <h4 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Quick Preset Products
              </h4>
              {BARCODE_PRODUCTS.map(product => (
                <button 
                  key={product.code}
                  className="btn"
                  style={{ justifyContent: 'flex-start', padding: '0.5rem 0.75rem', fontSize: '0.75rem', width: '100%' }}
                  onClick={() => handleBarcodeSelect(product)}
                  disabled={scanningBarcode}
                >
                  📟 {product.name}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleManualBarcodeSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <input 
              type="text" 
              className="input-glass" 
              placeholder="Or enter barcode manually (e.g. 074312002244)" 
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
            />
            <button type="submit" className="btn" disabled={scanningBarcode}>Locate</button>
          </form>

          {scannedBarcodeResult && (
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', border: '1px solid var(--color-cyan)', borderRadius: '16px', animation: 'slide-in 0.3s ease-out' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <h4 style={{ fontWeight: 700 }}>{scannedBarcodeResult.name}</h4>
                <span style={{ color: 'var(--color-cyan)', fontWeight: 700 }}>{scannedBarcodeResult.calories} kcal</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                Brand: {scannedBarcodeResult.brand} | EAN: {scannedBarcodeResult.code}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center', marginBottom: '1.25rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ color: 'var(--color-protein)', fontWeight: 700 }}>{scannedBarcodeResult.protein}g</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Protein</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ color: 'var(--color-carbs)', fontWeight: 700 }}>{scannedBarcodeResult.carbs}g</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Carbs</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ color: 'var(--color-fats)', fontWeight: 700 }}>{scannedBarcodeResult.fats}g</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Fats</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{scannedBarcodeResult.fiber}g</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Fiber</div>
                </div>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, var(--color-cyan), var(--color-water))' }} onClick={handleLogBarcodeResult}>
                Log Barcode Product
              </button>
            </div>
          )}
        </div>
      )}

      {/* VOICE LOGGER */}
      {activeTab === 'voice' && (
        <div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Dictate what you ate in natural language. The AI parser automatically identifies food entities and lists macro portions.
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            {VOICE_PRESETS.map((preset, i) => (
              <button 
                key={i} 
                className="badge-tag"
                onClick={() => handleVoiceDemo(preset)}
                disabled={listeningVoice}
              >
                💬 Prompt Preset {i + 1}
              </button>
            ))}
          </div>

          <div className="voice-wave-container" style={{ display: 'flex', gap: '4px' }}>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
            <div className="voice-wave-bar"></div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <input 
              type="text" 
              className="input-glass" 
              placeholder="Say or type e.g. 'I had a cup of Greek yogurt and an apple'" 
              value={voiceText}
              onChange={(e) => setVoiceText(e.target.value)}
              disabled={listeningVoice}
            />
            <button className="btn btn-primary" onClick={handleVoiceSubmit} disabled={listeningVoice || !voiceText}>
              {listeningVoice ? 'Parsing...' : 'Analyze'}
            </button>
          </div>

          {parsedVoiceResult && (
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', border: '1px solid var(--color-cyan)', borderRadius: '16px', animation: 'slide-in 0.3s ease-out' }}>
              <h4 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.75rem', color: 'var(--color-cyan)' }}>
                NLP Analysis Result:
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {parsedVoiceResult.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.85rem' }}>
                    <span>✅ {item.name}</span>
                    <span style={{ fontWeight: 600 }}>{item.calories} kcal (P: {item.protein}g C: {item.carbs}g F: {item.fats}g)</span>
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, var(--color-cyan), var(--color-primary))' }} onClick={handleLogVoiceResult}>
                Log All Identified Foods
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
