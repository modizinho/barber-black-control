import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import type { PaymentData } from '../types';
import { Calendar, TrendingUp, Users, DollarSign, RefreshCw, BarChart3 } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface MonthlyReportProps {
  supabaseUrl: string;
  supabaseKey: string;
  user: User;
  refreshTrigger: number;
}

export default function MonthlyReport({ supabaseUrl, supabaseKey, user, refreshTrigger }: MonthlyReportProps) {
  const [monthlyData, setMonthlyData] = useState<PaymentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMonthlyData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const startOfMonth = new Date(year, month, 1);
      const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

      const response = await fetch(
        `${supabaseUrl}/rest/v1/atendimento?data=gte.${startOfMonth.toISOString()}&data=lte.${endOfMonth.toISOString()}&user=eq.${user.id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Prefer': 'return=representation'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      const data = await response.json();
      
      const formattedData: PaymentData[] = data.map((item: any) => ({
        id: item.id,
        cliente: item.cliente,
        valor: parseFloat(item.valor),
        forma_pg: item.forma_pg,
        data: item.data
      }));

      setMonthlyData(formattedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMonthlyData();
  }, [refreshTrigger]);

  const totalClientes = monthlyData.length;
  const totalFaturamento = monthlyData.reduce((sum, item) => sum + item.valor, 0);
  const totalPix = monthlyData.filter(item => item.forma_pg === 'pix').reduce((sum, item) => sum + item.valor, 0);
  const totalDinheiro = monthlyData.filter(item => item.forma_pg === 'dinheiro').reduce((sum, item) => sum + item.valor, 0);
  const totalCredito = monthlyData.filter(item => item.forma_pg === 'cartao_credito').reduce((sum, item) => sum + item.valor, 0);
  const totalDebito = monthlyData.filter(item => item.forma_pg === 'cartao_debito').reduce((sum, item) => sum + item.valor, 0);

  const uniqueDays = new Set(
    monthlyData.map(item => new Date(item.data).toDateString())
  ).size;

  const mediaVendaDiaria = uniqueDays > 0 ? totalFaturamento / uniqueDays : 0;
  const ticketMedio = totalClientes > 0 ? totalFaturamento / totalClientes : 0;

  const currentMonth = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-indigo-600" />
          <h2 className="text-xl font-bold text-gray-800">Meu Relatório Mensal</h2>
        </div>
        <button
          onClick={loadMonthlyData}
          disabled={isLoading}
          className="p-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-white ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="text-center mb-6">
        <p className="text-gray-600 text-lg font-medium capitalize">{currentMonth}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="ml-3 text-gray-600">Carregando relatório...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Cards principais */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Total de Clientes</p>
                  <p className="text-2xl font-bold">{totalClientes}</p>
                </div>
                <Users className="w-8 h-8 text-blue-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Faturamento Total</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalFaturamento)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Ticket Médio</p>
                  <p className="text-2xl font-bold">{formatCurrency(ticketMedio)}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-200" />
              </div>
            </div>
          </div>

          {/* Formas de pagamento */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Formas de Pagamento</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">PIX</p>
                <p className="text-lg font-bold text-emerald-600">{formatCurrency(totalPix)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Dinheiro</p>
                <p className="text-lg font-bold text-green-600">{formatCurrency(totalDinheiro)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Crédito</p>
                <p className="text-lg font-bold text-orange-600">{formatCurrency(totalCredito)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Débito</p>
                <p className="text-lg font-bold text-blue-600">{formatCurrency(totalDebito)}</p>
              </div>
            </div>
          </div>

          {/* Estatísticas adicionais */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Estatísticas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Dias com vendas:</span>
                <span className="font-semibold">{uniqueDays}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Média por dia:</span>
                <span className="font-semibold">{formatCurrency(mediaVendaDiaria)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}