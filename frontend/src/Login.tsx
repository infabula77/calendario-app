import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import './Login.css';


type LoginProps = {
  onLogin: () => void;
};

const API_URL = process.env.REACT_APP_API_URL;

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    console.log('⏳ Invio richiesta login...');
    console.time('Login request');

    try {
      const res = await fetch(`${API_URL}/backend/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // ✅ obbligatorio per inviare cookie
        body: JSON.stringify({ email, password, remember }),
      });


      console.timeEnd('Login request');
      const text = await res.text();
      console.log('📥 Risposta grezza dal server:', text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('❌ Risposta non JSON valida');
      }

      if (res.ok) {
        console.log('✅ Login riuscito');
        console.log(data);
        onLogin(); // chiama setIsLoggedIn(true)
      } else {
        console.warn('⚠️ Login fallito:', data.error);
        setError(data.error || 'Errore di login');
      }
    } catch (err) {
      console.error('🚫 Errore di rete o parsing:', err);
      setError('Errore di rete');
    }
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Email o username" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <label>
          <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
          Ricordami
        </label>
        <button type="submit">Accedi</button>
      </form>
      <Link to="/reset">Password dimenticata?</Link>
    </div>
  );
};

export default Login;
