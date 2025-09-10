import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Users, DollarSign, Smartphone, CreditCard, BarChart3, RefreshCw } from 'lucide-react';
import type { User, PaymentData } from '../types';

interface MonthlyData {
  totalClientes: number;
  totalPix: number;
  totalDinheiro: number;
  totalCredito: number;
  totalDebito: number;
  totalGeral: number;
  mediaVendaDiaria: number;
  diasComVendas: number;
}

interface MonthlyReportProps {
  supabaseUrl: string;
  supabaseKey: string;
  user: User;
}

const MonthlyReport: React.FC<MonthlyReportProps> = ({ supabaseUrl, supabaseKey, user }) => {
  const [monthlyData, setMonthlyData] = useState<MonthlyData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentMonth, setCurrentMonth] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const now = new Date();
    const monthName = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    setCurrentMonth(monthName);
    loadMonthlyReport();
  }, []);

  const loadMonthlyReport = async () => {
    setIsLoading(true);
    setError('');
    
    console.log('Carregando relatório para usuário:', user);
    console.log('ID do usuário:', user.id, 'Tipo:', typeof user.id);
    
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0, 23, 59, 59);
      
      const startDate = firstDay.toISOString().split('T')[0];
      const endDate = lastDay.toISOString().split('T')[0];
      
      const response = await fetch(
        `${supabaseUrl}/rest/v1/atendimentos?data=gte.${startDate}T00:00:00&data=lte.${endDate}T23:59:59&usuario=eq.${user.id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('Dados mensais recebidos:', data);
        
        if (!Array.isArray(data)) {
          throw new Error('Dados inválidos recebidos do servidor');
        }
        
        // Calcular dias únicos com vendas
        const uniqueDays = new Set(
          data.map(item => new Date(item.data).toDateString())
        ).size;
        
        const report: MonthlyData = {
          totalClientes: data.length,
          totalPix: data.filter(item => item.forma_pg === 'pix').reduce((sum, item) => sum + Number(item.valor), 0),
          totalDinheiro: data.filter(item => item.forma_pg === 'dinheiro').reduce((sum, item) => sum + Number(item.valor), 0),
          totalCredito: data.filter(item => item.forma_pg === 'cartao_credito').reduce((sum, item) => sum + Number(item.valor), 0),
          totalDebito: data.filter(item => item.forma_pg === 'cartao_debito').reduce((sum, item) => sum + Number(item.valor), 0),
          totalGeral: data.reduce((sum, item) => sum + Number(item.valor), 0),
          diasComVendas: uniqueDays,
          mediaVendaDiaria: 0
        };
        
        report.mediaVendaDiaria = report.diasComVendas > 0 ? report.totalGeral / report.diasComVendas : 0;
        
        setMonthlyData(report);
      } else {
        const errorText = await response.text();
        console.error('Erro na resposta mensal:', response.status, errorText);
        setError(`Erro ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('Erro ao carregar relatório mensal:', error);
      setError(error instanceof Error ? error.message : 'Erro de conexão');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'pix': return <Smartphone className="w-5 h-5 text-emerald-400" />;
      case 'dinheiro': return <DollarSign className="w-5 h-5 text-green-400" />;
      case 'cartao_credito': return <CreditCard className="w-5 h-5 text-orange-400" />;
      case 'cartao_debito': return <CreditCard className="w-5 h-5 text-blue-400" />;
      default: return <BarChart3 className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-700 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-bold text-white">Meu Relatório Mensal</h2>
        </div>
        <button
          onClick={loadMonthlyReport}
          disabled={isLoading}
          className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-white ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="text-center mb-6">
        <p className="text-gray-300 text-lg font-medium capitalize">{currentMonth}</p>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4 mb-6">
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          <span className="ml-3 text-gray-300">Carregando relatório...</span>
        </div>
      ) : monthlyData ? (
        <div className="space-y-6">
          {/* Resumo Geral */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-r from-blue-600/20 to-blue-500/20 rounded-xl p-4 border border-blue-500/30">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-blue-400" />
                <span className="text-gray-300 text-sm font-medium">Clientes</span>
              </div>
              <p className="text-2xl font-bold text-white">{monthlyData.totalClientes}</p>
            </div>
            
            <div className="bg-gradient-to-r from-green-600/20 to-green-500/20 rounded-xl p-4 border border-green-500/30">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="text-gray-300 text-sm font-medium">Total</span>
              </div>
              <p className="text-2xl font-bold text-white">{formatCurrency(monthlyData.totalGeral)}</p>
            </div>
          </div>

          {/* Formas de Pagamento */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-400" />
              Formas de Pagamento
            </h3>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                <div className="flex items-center gap-3">
                  {getPaymentMethodIcon('pix')}
                  <span className="text-gray-300 font-medium">PIX</span>
                </div>
                <span className="text-white font-semibold">{formatCurrency(monthlyData.totalPix)}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                <div className="flex items-center gap-3">
                  {getPaymentMethodIcon('dinheiro')}
                  <span className="text-gray-300 font-medium">Dinheiro</span>
                </div>
                <span className="text-white font-semibold">{formatCurrency(monthlyData.totalDinheiro)}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                <div className="flex items-center gap-3">
                  {getPaymentMethodIcon('cartao_credito')}
                  <span className="text-gray-300 font-medium">Cartão de Crédito</span>
                </div>
                <span className="text-white font-semibold">{formatCurrency(monthlyData.totalCredito)}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                <div className="flex items-center gap-3">
                  {getPaymentMethodIcon('cartao_debito')}
                  <span className="text-gray-300 font-medium">Cartão de Débito</span>
                </div>
                <span className="text-white font-semibold">{formatCurrency(monthlyData.totalDebito)}</span>
              </div>
            </div>
          </div>

          {/* Estatísticas Adicionais */}
          <div className="bg-gradient-to-r from-purple-600/20 to-purple-500/20 rounded-xl p-4 border border-purple-500/30">
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              Estatísticas
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-300">Dias com vendas:</span>
                <span className="text-white font-medium">{monthlyData.diasComVendas}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Média por dia:</span>
                <span className="text-white font-medium">{formatCurrency(monthlyData.mediaVendaDiaria)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Ticket médio:</span>
                <span className="text-white font-medium">
                  {monthlyData.totalClientes > 0 ? formatCurrency(monthlyData.totalGeral / monthlyData.totalClientes) : 'R$ 0,00'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <BarChart3 className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400">Clique no botão de atualizar para carregar o relatório</p>
        </div>
      )}
    </div>
  );
};

export default MonthlyReport;