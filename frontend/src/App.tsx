import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom'; // ✅ senza BrowserRouter qui!
import './App.css';
import Calendar from './Calendar';
import Login from './Login';
import ResetRequest from './ResetRequest';
import ResetPassword from './ResetPassword';
import '@fortawesome/fontawesome-free/css/all.min.css';

import Modal from './Modal';
import EntryModal from './modals/EntryModal';


function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState<React.ReactNode>(null);

  const openModal = (content: React.ReactNode) => {
    setModalContent(content);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setModalContent(null);
  };




  const [userData, setUserData] = useState<{
    username: string;
    user_level: string;
    user_id: number;
    user_file: string;
    user_clients?: string;
    user_clients_list?: { id: string; name: string }[]; // 👈 AGGIUNTA QUI
  } | null>(null);

  const clientList = userData?.user_clients_list || [];

  // settta il cookie del cleitne se non esiste
  useEffect(() => {
    if (!document.cookie.includes('cal_selected_client') && clientList.length > 0) {
      const defaultClient = clientList[0].id;
      document.cookie = `cal_selected_client=${defaultClient}; path=/; max-age=31536000`;
      setSelectedClient(defaultClient);
    }
  }, [clientList]);



  const [selectedClient, setSelectedClient] = useState(() => {
    const match = document.cookie.match(/cal_selected_client=([^;]+)/);
    return match ? match[1] : (clientList[0]?.id ?? '');
  });

  const API_URL = process.env.REACT_APP_API_URL;

  const handleLogout = async () => {
    await fetch(`${API_URL}/backend/logout.php`, {
      credentials: 'include',
    });
    setIsLoggedIn(false);
  };

  useEffect(() => {
    fetch(`${API_URL}/backend/check-auth.php`, {
      credentials: 'include',
    })
      .then(res => res.json())
      .then(data => {
        console.log('✅ Dati ricevuti da check-auth:', data);
        setIsLoggedIn(data.loggedIn);
        if (data.loggedIn) setUserData(data); // salvo tutti i dati
      })
      .catch(err => console.error('❌ Errore check-auth:', err))
      .finally(() => setLoading(false));
  }, []);



  if (loading) return null;

  return (
    <Routes>
      <Route path="/reset" element={<ResetRequest />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/"
        element={
          isLoggedIn ? (
            <div className="app">

              <aside className="main-sidebar">
                <a href="../index3.html" className="brand-link">
                  <img src="/img/Cal-Logo.png" alt="CAl Logo" className="brand-image img-circle elevation-3" />
                  <span className="brand-text font-weight-light">Calendar</span> </a>
                {userData?.user_file && (
                  <img
                    src={`/img/users/${userData.user_file}`}
                    alt="Avatar"
                    className="avatar"
                  />
                )}


                <div className="sidebar">
                  <nav>
                    <ul className="nav nav-sidebar">
                      <li className="nav-item">
                        <a href="#" className="nav-link">
                          <i className="nav-icon fas fa-calendar-alt"></i>
                          <span className="nav-label">Calendario</span>
                        </a>
                      </li>

                    </ul>
                  </nav>
                </div>
              </aside>

              <div className="content">
                {userData && (
                  <div className="topbar">
                    <span>Benvenuto {userData.username} ({userData.user_level})</span>

                    <select
                      value={selectedClient}
                      onChange={(e) => {
                        const newClient = e.target.value;
                        setSelectedClient(newClient);
                        document.cookie = `cal_selected_client=${newClient}; path=/; max-age=31536000`;
                      }}
                    >
                      {clientList.map((client: { id: string; name: string }) => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                        </option>
                      ))}
                    </select>

                    <button onClick={handleLogout}>Logout</button>
                  </div>
                )}


                <h1>
                  Calendario di {new Date().toLocaleString('default', { month: 'long' })}{' '}
                  {new Date().getFullYear()}
                </h1>
                <Calendar
                  month={
                    (() => {
                      const match = document.cookie.match(/cal_mese=([^;]+)/);
                      return match ? parseInt(match[1], 10) : new Date().getMonth();
                    })()
                  }
                  year={
                    (() => {
                      const match = document.cookie.match(/cal_anno=([^;]+)/);
                      return match ? parseInt(match[1], 10) : new Date().getFullYear();
                    })()
                  }
                  clientId={selectedClient}
                   openModal={openModal}
                />
                <Modal visible={modalVisible} onClose={closeModal}>
                  {modalContent}
                </Modal>



              </div>


            </div>


          ) : (
            <Login onLogin={() => setIsLoggedIn(true)} />
          )
        }
      />
    </Routes>

  );
}

export default App;
