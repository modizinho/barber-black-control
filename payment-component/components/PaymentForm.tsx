import React, { useState } from 'react';
import { CreditCard, DollarSign, Smartphone, X, Check, Calendar } from 'lucide-react';
import { SupabaseService } from '../utils/supabase';
import { formatCurrency } from '../utils/currency';
import DailyReportModal from './DailyReportModal';
import type { PaymentComponentProps, DailyReport, PaymentData, User } from '../types';

const PaymentForm: React.FC<PaymentComponentProps & { user: User }> = ({ supabaseUrl, supabaseKey, user }) => {
  const [valor, setValor] = useState<string>('');
  const [formaPagamento, setFormaPagamento] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [showReport, setShowReport] = useState<boolean>(false);
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState<boolean>(false);

  const supabaseService = new SupabaseService(supabaseUrl, supabaseKey);

  const paymentIcons = {
    pix: <Smartphone className="w-5 h-5 text-emerald-400" />,
    dinheiro: <DollarSign className="w-5 h-5 text-green-400" />,
    'cartao_credito': <CreditCard className="w-5 h-5 text-orange-400" />,
    'cartao_debito': <CreditCard className="w-5 h-5 text-blue-400" />
  };

  const handleSubmit = async () => {
    if (!valor || !formaPagamento) {
      setMessage('Por favor, preencha todos os campos');
      return;
    }

    if (isNaN(Number(valor)) || Number(valor) <= 0) {
      setMessage('Por favor, insira um valor válido');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const success = await supabaseService.createPayment({
        valor: Number(valor),
        forma_pg: formaPagamento,
        user: user.id
      });

      if (success) {
        setMessage('Pagamento registrado com sucesso!');
        setValor('');
        setFormaPagamento('');
      } else {
        setMessage('Erro ao registrar pagamento. Tente novamente.');
      }
    } catch (error) {
      setMessage('Erro de conexão. Verifique sua internet.');
    } finally {
      setIsLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleCancel = () => {
    setValor('');
    setFormaPagamento('');
    setMessage('');
  };

  const generateDailyReport = async () => {
    setIsLoadingReport(true);
    
    try {
      const data = await supabaseService.getDailyPayments();
      
      const report: DailyReport = {
        totalClientes: data.length,
        totalPix: data.filter((item: PaymentData) => item.forma_pg === 'pix').reduce((sum: number, item: PaymentData) => sum + Number(item.valor), 0),
        totalDinheiro: data.filter((item: PaymentData) => item.forma_pg === 'dinheiro').reduce((sum: number, item: PaymentData) => sum + Number(item.valor), 0),
        totalCredito: data.filter((item: PaymentData) => item.forma_pg === 'cartao_credito').reduce((sum: number, item: PaymentData) => sum + Number(item.valor), 0),
        totalDebito: data.filter((item: PaymentData) => item.forma_pg === 'cartao_debito').reduce((sum: number, item: PaymentData) => sum + Number(item.valor), 0),
        totalGeral: data.reduce((sum: number, item: PaymentData) => sum + Number(item.valor), 0)
      };

      setDailyReport(report);
      setShowReport(true);
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      if (error instanceof Error) {
        setMessage(`Erro: ${error.message}`);
      } else {
        setMessage('Erro de conexão ao gerar relatório.');
      }
    } finally {
      setIsLoadingReport(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-700 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Registrar Pagamento</h2>
          <DollarSign className="w-6 h-6 text-blue-400" />
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="valor" className="block text-gray-300 text-sm font-medium mb-2">
              Valor (R$)
            </label>
            <input
              id="valor"
              type="number"
              step="0.01"
              min="0"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
              className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="forma-pagamento" className="block text-gray-300 text-sm font-medium mb-2">
              Forma de Pagamento
            </label>
            <div className="relative">
              {formaPagamento && (
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
                  {paymentIcons[formaPagamento as keyof typeof paymentIcons]}
                </div>
              )}
              <select
                id="forma-pagamento"
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value)}
                className={`w-full p-3 ${formaPagamento ? 'pl-12' : ''} bg-gray-800/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer`}
                disabled={isLoading}
              >
                <option value="">Selecione a forma de pagamento</option>
                <option value="pix">PIX</option>
                <option value="dinheiro">Dinheiro</option>
                <option value="cartao_credito">Cartão de Crédito</option>
                <option value="cartao_debito">Cartão de Débito</option>
              </select>
            </div>
          </div>

          {message && (
            <div className={`p-3 rounded-lg text-center font-medium ${
              message.includes('sucesso') 
                ? 'bg-green-900/30 text-green-300 border border-green-500/50' 
                : 'bg-red-900/30 text-red-300 border border-red-500/50'
            }`}>
              {message}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleCancel}
              className="flex-1 flex items-center justify-center gap-2 p-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              <X size={16} />
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 flex items-center justify-center gap-2 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
              disabled={isLoading || !valor || !formaPagamento}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Check size={16} />
              )}
              {isLoading ? 'Processando...' : 'Confirmar'}
            </button>
          </div>
        </div>

        <button
          onClick={generateDailyReport}
          className="w-full mt-4 flex items-center justify-center gap-2 p-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors disabled:opacity-50"
          disabled={isLoadingReport}
        >
          {isLoadingReport ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Calendar size={16} />
          )}
          {isLoadingReport ? 'Gerando...' : 'Fechar Dia'}
        </button>
      </div>

      {dailyReport && (
        <DailyReportModal
          isOpen={showReport}
          onClose={() => setShowReport(false)}
          report={dailyReport}
        />
      )}
    </>
  );
};

export default PaymentForm;