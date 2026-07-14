import React, { useState, useRef, useEffect } from 'react';

// Default mock account
const DEFAULT_ACCOUNT = {
  name: 'John Doe',
  email: 'john@nutralife.com',
  phone: '555-0199',
  password: 'password123'
};

export default function AuthGate({ onLogin, triggerToast }) {
  const [mode, setMode] = useState('login'); // login, register, forgot, verify, reset
  const cardRef = useRef(null);

  // 3D Tilt State
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  // Input States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration Inputs
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password Recovery Inputs
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [generatedPin] = useState('7492'); // Fixed simple mock PIN
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Handle 3D Mouse Tilt
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    
    // Get mouse positions relative to the center of the card
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    // Calculate rotation angles (cap rotation at max 12 degrees)
    const rotateX = -(y / (rect.height / 2)) * 12;
    const rotateY = (x / (rect.width / 2)) * 12;

    setTilt({ rotateX, rotateY });
  };

  // Reset 3D position when cursor exits
  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  // Actions
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      triggerToast('⚠️ Please enter both email and password.');
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        triggerToast(`❌ ${data.error || 'Invalid credentials'}`);
        if (cardRef.current) {
          cardRef.current.style.animation = 'none';
          void cardRef.current.offsetWidth;
          cardRef.current.style.animation = 'pulse-glow 0.4s ease';
        }
        return;
      }

      localStorage.setItem('nutralife_token', data.token);
      triggerToast(`👋 Welcome back, ${data.user.name}!`);
      onLogin(data.user);
    } catch (error) {
      console.error('Login error:', error);
      triggerToast('❌ Server error during sign in.');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password || !confirmPassword) {
      triggerToast('⚠️ Please fill out all fields.');
      return;
    }

    if (password !== confirmPassword) {
      triggerToast('⚠️ Passwords do not match.');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password })
      });

      const data = await response.json();
      if (!response.ok) {
        triggerToast(`⚠️ ${data.error || 'Registration failed'}`);
        return;
      }

      triggerToast('🎉 Account created successfully! Please sign in.');
      setEmail(email);
      setPassword('');
      setMode('login');
    } catch (error) {
      console.error('Registration error:', error);
      triggerToast('❌ Server error during registration.');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!recoveryEmail) {
      triggerToast('⚠️ Please provide your email address.');
      return;
    }

    try {
      const response = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoveryEmail })
      });

      const data = await response.json();
      if (!response.ok) {
        triggerToast(`⚠️ ${data.error || 'Failed to request code'}`);
        return;
      }

      setMode('verify');
      triggerToast(`📩 Verification code generated. Check recovery display!`);
    } catch (error) {
      console.error('Forgot error:', error);
      triggerToast('❌ Server error during forgot request.');
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoveryEmail, pin: pinInput })
      });

      const data = await response.json();
      if (!response.ok) {
        triggerToast(`❌ ${data.error || 'Incorrect PIN'}`);
        return;
      }

      setMode('reset');
      triggerToast('✅ PIN verified. Please establish a new password.');
    } catch (error) {
      console.error('Verify PIN error:', error);
      triggerToast('❌ Server error during verification.');
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || !confirmNewPassword) {
      triggerToast('⚠️ Please enter and confirm your password.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      triggerToast('⚠️ Passwords do not match.');
      return;
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoveryEmail, pin: pinInput, password: newPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        triggerToast(`⚠️ ${data.error || 'Failed to reset password'}`);
        return;
      }

      triggerToast('🔑 Password updated successfully! Redirecting to login.');
      setEmail(recoveryEmail);
      setPassword(newPassword);
      setMode('login');
    } catch (error) {
      console.error('Reset password error:', error);
      triggerToast('❌ Server error during reset.');
    }
  };

  return (
    <div className="auth-wrapper">
      {/* Dynamic Floating Orbs for 3D Layering */}
      <div className="orb-container">
        <div className="floating-orb orb-emerald"></div>
        <div className="floating-orb orb-cyan"></div>
        <div className="floating-orb orb-rose"></div>
      </div>

      <div className="auth-3d-perspective">
        <div 
          ref={cardRef}
          className="auth-card-3d"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          }}
        >
          {/* LOGIN SCREEN */}
          {mode === 'login' && (
            <div className="auth-fade-active">
              <div className="depth-header">
                <h2>Welcome</h2>
                <p>Track macros & calories in 3D space</p>
              </div>

              <form onSubmit={handleLoginSubmit} className="depth-body">
                <div className="auth-input-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    className="input-glass" 
                    placeholder="john@nutralife.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-input-group">
                  <label>Password</label>
                  <input 
                    type="password" 
                    className="input-glass" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <a href="#forgot" className="forgot-link" onClick={() => setMode('forgot')}>
                    Forgot Password?
                  </a>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
                  Sign In
                </button>
              </form>

              <div className="depth-footer">
                Don't have an account? 
                <a href="#register" onClick={() => setMode('register')}>Create Account</a>
              </div>

              {/* Helper badge to test instantly */}
              <div style={{ marginTop: '1.5rem', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                💡 Test Account: <strong>john@nutralife.com</strong> / <strong>password123</strong>
              </div>
            </div>
          )}

          {/* REGISTRATION SCREEN */}
          {mode === 'register' && (
            <div className="auth-fade-active">
              <div className="depth-header">
                <h2>Join NutraLife</h2>
                <p>Register to start smart tracking</p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="depth-body">
                <div className="auth-input-group">
                  <label>Full Name</label>
                  <input 
                    type="text" 
                    className="input-glass" 
                    placeholder="John Doe" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-input-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    className="input-glass" 
                    placeholder="john@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-input-group">
                  <label>Mobile Number</label>
                  <input 
                    type="tel" 
                    className="input-glass" 
                    placeholder="555-0199" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="auth-input-group">
                    <label>Password</label>
                    <input 
                      type="password" 
                      className="input-glass" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="auth-input-group">
                    <label>Confirm</label>
                    <input 
                      type="password" 
                      className="input-glass" 
                      placeholder="••••••••" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
                  Create Account
                </button>
              </form>

              <div className="depth-footer">
                Already have an account? 
                <a href="#login" onClick={() => setMode('login')}>Sign In</a>
              </div>
            </div>
          )}

          {/* FORGOT PASSWORD SCREEN */}
          {mode === 'forgot' && (
            <div className="auth-fade-active">
              <div className="depth-header">
                <h2>Forgot Password</h2>
                <p>Recover your credentials</p>
              </div>

              <form onSubmit={handleForgotSubmit} className="depth-body">
                <div className="auth-input-group">
                  <label>Your Account Email</label>
                  <input 
                    type="email" 
                    className="input-glass" 
                    placeholder="john@nutralife.com" 
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
                  Send Recovery PIN
                </button>
              </form>

              <div className="depth-footer">
                Remember your password? 
                <a href="#login" onClick={() => setMode('login')}>Sign In</a>
              </div>
            </div>
          )}

          {/* PIN VERIFICATION SCREEN */}
          {mode === 'verify' && (
            <div className="auth-fade-active">
              <div className="depth-header">
                <h2>Enter PIN Code</h2>
                <p>Check your email for the recovery code</p>
              </div>

              <form onSubmit={handleVerifySubmit} className="depth-body">
                <div className="auth-input-group">
                  <label>4-Digit Verification Code</label>
                  <input 
                    type="text" 
                    maxLength="4"
                    className="input-glass" 
                    placeholder="0000" 
                    style={{ textAlign: 'center', letterSpacing: '8px', fontSize: '1.25rem' }}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    required
                  />
                </div>

                {/* Helper PIN display to bypass real email requirement in client mock */}
                <div style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '10px', fontSize: '0.75rem', textAlign: 'center', margin: '0.5rem 0 1rem 0', color: 'var(--color-primary)' }}>
                  🔓 Simulated email code: <strong>{generatedPin}</strong>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                  Verify Code
                </button>
              </form>

              <div className="depth-footer">
                <a href="#cancel" onClick={() => setMode('login')}>Cancel Recovery</a>
              </div>
            </div>
          )}

          {/* PASSWORD RESET SCREEN */}
          {mode === 'reset' && (
            <div className="auth-fade-active">
              <div className="depth-header">
                <h2>New Password</h2>
                <p>Update credentials for {recoveryEmail}</p>
              </div>

              <form onSubmit={handleResetSubmit} className="depth-body">
                <div className="auth-input-group">
                  <label>New Password</label>
                  <input 
                    type="password" 
                    className="input-glass" 
                    placeholder="••••••••" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-input-group">
                  <label>Confirm New Password</label>
                  <input 
                    type="password" 
                    className="input-glass" 
                    placeholder="••••••••" 
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
                  Update Password
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
