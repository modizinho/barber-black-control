import React from 'react';
import type { User } from '../types';
import { X, Receipt, Smartphone, DollarSign, CreditCard } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import type { DailyReport } from '../types';

interface DailyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: DailyReport;
  user: User;
}

const DailyReportModal: React.FC<DailyReportModalProps> = ({ isOpen, onClose, report, user }) => {
  if (!isOpen) return null;

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'pix': return <Smartphone className="w-5 h-5 text-emerald-400" />;
      case 'dinheiro': return <DollarSign className="w-5 h-5 text-green-400" />;
      case 'cartao_credito': return <CreditCard className="w-5 h-5 text-orange-400" />;
      case 'cartao_debito': return <CreditCard className="w-5 h-5 text-blue-400" />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-6 w-full max-w-md mx-4 border border-gray-700 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">Meu Relatório do Dia</h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="mb-6 p-3 bg-indigo-50 rounded-lg">
          <p className="text-sm text-indigo-700">
            <strong>Usuário:</strong> {user.nome}
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="bg-blue-600/20 rounded-xl p-4 border border-blue-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Receipt className="w-5 h-5 text-blue-400" />
              <span className="text-gray-300 text-sm font-medium">Total de Clientes</span>
            </div>
            <p className="text-2xl font-bold text-white">{report.totalClientes}</p>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-white font-semibold mb-3">Formas de Pagamento</h4>
            
            <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div className="flex items-center gap-3">
                {getPaymentMethodIcon('pix')}
                <span className="text-gray-300 font-medium">PIX</span>
              </div>
              <span className="text-white font-semibold">{formatCurrency(report.totalPix)}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div className="flex items-center gap-3">
                {getPaymentMethodIcon('dinheiro')}
                <span className="text-gray-300 font-medium">Dinheiro</span>
              </div>
              <span className="text-white font-semibold">{formatCurrency(report.totalDinheiro)}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div className="flex items-center gap-3">
                {getPaymentMethodIcon('cartao_credito')}
                <span className="text-gray-300 font-medium">Cartão de Crédito</span>
              </div>
              <span className="text-white font-semibold">{formatCurrency(report.totalCredito)}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div className="flex items-center gap-3">
                {getPaymentMethodIcon('cartao_debito')}
                <span className="text-gray-300 font-medium">Cartão de Débito</span>
              </div>
              <span className="text-white font-semibold">{formatCurrency(report.totalDebito)}</span>
            </div>
          </div>
          
          <div className="bg-green-600/20 rounded-xl p-4 border border-green-500/30 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-300 font-medium">Total Geral</span>
              <span className="text-2xl font-bold text-green-400">{formatCurrency(report.totalGeral)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyReportModal;