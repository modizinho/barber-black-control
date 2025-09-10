import React, { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import Header from './components/Header';
import PaymentForm from './components/PaymentForm';
import MonthlyReport from './components/MonthlyReport';
import DailyReportModal from './components/DailyReportModal';
import type { DailyReport, PaymentData, User } from './types';
import { Calendar, TrendingUp } from 'lucide-react';
import { formatCurrency } from './utils/currency';

interface PaymentSystemProps {
  supabaseUrl: string;
  supabaseKey: string;
}

export default function PaymentSystem({ supabaseUrl, supabaseKey }: PaymentSystemProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [message, setMessage] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);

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
    setMessage('');
  };

  const generateDailyReport = async () => {
    setIsLoadingReport(true);
    
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const response = await fetch(
        `${supabaseUrl}/rest/v1/atendimento?data=gte.${today}T00:00:00.000Z&data=lt.${today}T23:59:59.999Z&user=eq.${currentUser?.id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Erro ao buscar dados');
      }

      const data: PaymentData[] = await response.json();
      
      const totalValue = data.reduce((sum, payment) => sum + payment.valor, 0);
      const totalCount = data.length;
      
      const report: DailyReport = {
        date: today,
        totalValue,
        totalCount,
        payments: data
      };
      
      setDailyReport(report);
      setShowReport(true);
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      setMessage('Erro ao gerar relatório diário');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setIsLoadingReport(false);
    }
  };

  const handlePaymentAdded = () => {
    setRefreshTrigger(prev => prev + 1);
    setMessage('Atendimento registrado com sucesso!');
    setTimeout(() => setMessage(''), 3000);
  };

  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} supabaseUrl={supabaseUrl} supabaseKey={supabaseKey} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={currentUser} onLogout={handleLogout} />
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8 p-6">
          <div>
            <PaymentForm
              onMessage={setMessage}
              supabaseUrl={supabaseUrl}
              supabaseKey={supabaseKey}
              onPaymentAdded={handlePaymentAdded}
              user={currentUser}
            />
            
            {/* Botão Fechar Dia */}
            <div className="mt-6 p-6 bg-white rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Calendar className="mr-2" size={20} />
                Relatório Diário
              </h3>
              <button
                onClick={generateDailyReport}
                disabled={isLoadingReport}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <TrendingUp className="mr-2" size={20} />
                {isLoadingReport ? 'Gerando...' : 'Fechar Dia'}
              </button>
            </div>

            {/* Mensagem de feedback */}
            {message && (
              <div className="mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                {message}
              </div>
            )}
          </div>

          <div>
            <MonthlyReport 
              supabaseUrl={supabaseUrl} 
              supabaseKey={supabaseKey} 
              user={currentUser}
              refreshTrigger={refreshTrigger}
            />
          </div>
        </div>
      </div>

      {/* Modal do Relatório Diário */}
      {showReport && dailyReport && (
        <DailyReportModal
          report={dailyReport}
          onClose={() => setShowReport(false)}
          isLoading={isLoadingReport}
          user={currentUser}
        />
      )}
    </div>
  );
}

// Exportar componentes individuais também
export { PaymentForm, MonthlyReport };
export type { PaymentComponentProps, PaymentData, DailyReport, MonthlyData } from './types';