import React from 'react';
import { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import Header from './components/Header';
import PaymentCard from './components/PaymentCard';
import MonthlyReport from './components/MonthlyReport';
import type { User } from './types';

const SUPABASE_URL = 'https://ffbngtyiccmvfztxxebx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYm5ndHlpY2NtdmZ6dHh4ZWJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2MzYyMjEsImV4cCI6MjA3MTIxMjIyMX0.3XiToXEnnL9ZHibS5GOqiWj7y9QbC4h5l5YAdwmwka0';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Verificar se há usuário logado no localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Erro ao carregar usuário salvo:', error);
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
  };

  // Se não há usuário logado, mostrar tela de login
  if (!currentUser) {
    return (
      <LoginForm 
        onLogin={handleLogin} 
        supabaseUrl={SUPABASE_URL} 
        supabaseKey={SUPABASE_ANON_KEY} 
      />
    );
  }

  // Se há usuário logado, mostrar sistema principal
  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={currentUser} onLogout={handleLogout} />
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <PaymentCard user={currentUser} />
          </div>
          <div>
            <MonthlyReport 
              supabaseUrl={SUPABASE_URL} 
              supabaseKey={SUPABASE_ANON_KEY}
              user={currentUser}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;