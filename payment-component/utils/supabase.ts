import { PaymentData } from '../types';

export class SupabaseService {
  private supabaseUrl: string;
  private supabaseKey: string;

  constructor(supabaseUrl: string, supabaseKey: string) {
    this.supabaseUrl = supabaseUrl;
    this.supabaseKey = supabaseKey;
  }

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      'apikey': this.supabaseKey,
      'Authorization': `Bearer ${this.supabaseKey}`,
      'Prefer': 'return=representation'
    };
  }

  async createPayment(payment: Omit<PaymentData, 'data'>): Promise<boolean> {
    try {
      const response = await fetch(`${this.supabaseUrl}/rest/v1/atendimento`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payment)
      });

      return response.ok;
    } catch (error) {
      console.error('Erro ao criar pagamento:', error);
      return false;
    }
  }

  async getDailyPayments(): Promise<PaymentData[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const response = await fetch(
        `${this.supabaseUrl}/rest/v1/atendimento?data=gte.${today}T00:00:00.000Z&data=lt.${today}T23:59:59.999Z`,
        {
          headers: this.getHeaders()
        }
      );

      if (response.ok) {
        const data = await response.json();
        return Array.isArray(data) ? data : [];
      }
      
      throw new Error(`Erro ${response.status}: ${await response.text()}`);
    } catch (error) {
      console.error('Erro ao buscar pagamentos diários:', error);
      throw error;
    }
  }

  async getMonthlyPayments(): Promise<PaymentData[]> {
    try {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      const startDate = firstDay.toISOString().split('T')[0];
      const endDate = lastDay.toISOString().split('T')[0];
      
      const response = await fetch(
        `${this.supabaseUrl}/rest/v1/atendimento?data=gte.${startDate}T00:00:00.000Z&data=lte.${endDate}T23:59:59.999Z`,
        {
          headers: this.getHeaders()
        }
      );

      if (response.ok) {
        const data = await response.json();
        return Array.isArray(data) ? data : [];
      }
      
      throw new Error(`Erro ${response.status}: ${await response.text()}`);
    } catch (error) {
      console.error('Erro ao buscar pagamentos mensais:', error);
      throw error;
    }
  }
}