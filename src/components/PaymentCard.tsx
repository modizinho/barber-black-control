import React, { useState } from 'react';
import { CreditCard, DollarSign, Smartphone, Receipt, X, Check, Calendar } from 'lucide-react';
import type { User, DailyReport, PaymentData } from '../types';
import './PaymentCard.css';

interface PaymentCardProps {
  user: User;
}

const SUPABASE_URL = 'https://ffbngtyiccmvfztxxebx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYm5ndHlpY2NtdmZ6dHh4ZWJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2MzYyMjEsImV4cCI6MjA3MTIxMjIyMX0.3XiToXEnnL9ZHibS5GOqiWj7y9QbC4h5l5YAdwmwka0';

const PaymentCard: React.FC<PaymentCardProps> = ({ user }) => {
  const [valor, setValor] = useState<string>('');
  const [formaPagamento, setFormaPagamento] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [showReport, setShowReport] = useState<boolean>(false);
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState<boolean>(false);

  const paymentIcons = {
    pix: <Smartphone className="payment-icon" />,
    dinheiro: <DollarSign className="payment-icon" />,
    'cartao_credito': <CreditCard className="payment-icon" />,
    'cartao_debito': <CreditCard className="payment-icon" />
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

    console.log('Dados do usuário para cadastro:', user);
    console.log('ID do usuário:', user.id, 'Tipo:', typeof user.id);

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/atendimentos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          valor: Number(valor),
          forma_pg: formaPagamento,
          data: new Date().toISOString(),
          usuario: user.id
        })
      });

      console.log('Resposta do cadastro:', response.status);
      if (response.ok) {
        setMessage('Pagamento registrado com sucesso!');
        setValor('');
        setFormaPagamento('');
      } else {
        const errorText = await response.text();
        console.error('Erro na resposta:', response.status, errorText);
        setMessage(`Erro ao registrar pagamento: ${response.status}`);
      }
    } catch (error) {
      console.error('Erro completo:', error);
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
      const today = new Date().toISOString().split('T')[0];
      
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/atendimentos?data=gte.${today}T00:00:00&data=lte.${today}T23:59:59&usuario=eq.${user.id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        console.log('Dados recebidos:', data);
        
        if (!Array.isArray(data)) {
          throw new Error('Dados inválidos recebidos do servidor');
        }
        
        const report: DailyReport = {
          totalClientes: data.length,
          totalPix: data.filter((item: PaymentData) => item.forma_pg === 'pix').reduce((sum: number, item: PaymentData) => sum + item.valor, 0),
          totalDinheiro: data.filter((item: PaymentData) => item.forma_pg === 'dinheiro').reduce((sum: number, item: PaymentData) => sum + item.valor, 0),
          totalCredito: data.filter((item: PaymentData) => item.forma_pg === 'cartao_credito').reduce((sum: number, item: PaymentData) => sum + item.valor, 0),
          totalDebito: data.filter((item: PaymentData) => item.forma_pg === 'cartao_debito').reduce((sum: number, item: PaymentData) => sum + item.valor, 0),
          totalGeral: data.reduce((sum: number, item: PaymentData) => sum + item.valor, 0)
        };

        setDailyReport(report);
        setShowReport(true);
      } else {
        const errorText = await response.text();
        console.error('Erro na resposta:', response.status, errorText);
        setMessage(`Erro ao gerar relatório: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error('Erro completo:', error);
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
    <div className="payment-container">
      <div className="payment-card">
        <div className="card-header">
          <h2>Registrar Pagamento</h2>
          <DollarSign className="header-icon" />
        </div>

        <div className="form-group">
          <label htmlFor="valor">Valor (R$)</label>
          <input
            id="valor"
            type="number"
            step="0.01"
            min="0"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="0,00"
            className="form-input"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="forma-pagamento">Forma de Pagamento</label>
          <div className="select-wrapper">
            {formaPagamento && paymentIcons[formaPagamento as keyof typeof paymentIcons]}
            <select
              id="forma-pagamento"
              value={formaPagamento}
              onChange={(e) => setFormaPagamento(e.target.value)}
              className="form-select"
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
          <div className={`message ${message.includes('sucesso') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <div className="button-group">
          <button
            onClick={handleCancel}
            className="btn btn-cancel"
            disabled={isLoading}
          >
            <X size={16} />
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="btn btn-confirm"
            disabled={isLoading || !valor || !formaPagamento}
          >
            {isLoading ? (
              <div className="loading-spinner" />
            ) : (
              <Check size={16} />
            )}
            {isLoading ? 'Processando...' : 'Confirmar'}
          </button>
        </div>
      </div>

      <button
        onClick={generateDailyReport}
        className="btn btn-report"
        disabled={isLoadingReport}
      >
        {isLoadingReport ? (
          <div className="loading-spinner" />
        ) : (
          <Calendar size={16} />
        )}
        {isLoadingReport ? 'Gerando...' : 'Fechar Dia'}
      </button>

      {showReport && dailyReport && (
        <div className="report-overlay">
          <div className="report-modal">
            <div className="report-header">
              <h3>Relatório do Dia</h3>
              <button 
                onClick={() => setShowReport(false)}
                className="close-button"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="report-content">
              <div className="report-item highlight">
                <Receipt className="report-icon" />
                <span>Total de Clientes</span>
                <strong>{dailyReport.totalClientes}</strong>
              </div>
              
              <div className="report-section">
                <h4>Formas de Pagamento</h4>
                
                <div className="report-item">
                  <Smartphone className="report-icon pix" />
                  <span>PIX</span>
                  <strong>R$ {dailyReport.totalPix.toFixed(2)}</strong>
                </div>
                
                <div className="report-item">
                  <DollarSign className="report-icon cash" />
                  <span>Dinheiro</span>
                  <strong>R$ {dailyReport.totalDinheiro.toFixed(2)}</strong>
                </div>
                
                <div className="report-item">
                  <CreditCard className="report-icon credit" />
                  <span>Cartão de Crédito</span>
                  <strong>R$ {dailyReport.totalCredito.toFixed(2)}</strong>
                </div>
                
                <div className="report-item">
                  <CreditCard className="report-icon debit" />
                  <span>Cartão de Débito</span>
                  <strong>R$ {dailyReport.totalDebito.toFixed(2)}</strong>
                </div>
              </div>
              
              <div className="report-total">
                <span>Total Geral</span>
                <strong>R$ {dailyReport.totalGeral.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentCard;