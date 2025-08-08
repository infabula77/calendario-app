import React, { useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL;

const ResetRequest = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch(`${API_URL}/backend/request-reset.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });

    const data = await res.json();
    setMessage(data.message || 'Controlla la tua email.');
    console.log(data);
  };

  return (
    <div className="login-container">
      <h2>Reset Password</h2>
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="Inserisci la tua email" value={email} onChange={e => setEmail(e.target.value)} required />
        <button type="submit">Invia link</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
};

export default ResetRequest;
