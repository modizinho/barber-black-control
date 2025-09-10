export interface User {
  id: number;
  nome: string;
  senha: string;
}

export interface PaymentData {
  id?: number;
  cliente: string;
  valor: number;
  forma_pg: 'pix' | 'dinheiro' | 'credito' | 'debito';
  new_id: string;
  id: number;
  data?: string;
  user?: string;
}

export interface DailyReport {
  forma_pg: 'pix' | 'dinheiro' | 'cartao_credito' | 'cartao_debito';
}