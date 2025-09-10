export interface User {
  id: number;
  nome: string;
  senha: string;
}

export interface PaymentData {
  id?: number;
  valor: number;
  forma_pg: 'pix' | 'dinheiro' | 'cartao_credito' | 'cartao_debito';
  data?: string;
  usuario?: number;
}

export interface DailyReport {
  totalClientes: number;
  totalPix: number;
  totalDinheiro: number;
  totalCredito: number;
  totalDebito: number;
  totalGeral: number;
}