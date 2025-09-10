# Sistema de Atendimento com Login

Sistema completo de atendimento com login de usuários, registro de pagamentos e relatórios individuais.

## 📋 Funcionalidades

- ✅ Registro de pagamentos (PIX, Dinheiro, Cartão de Crédito/Débito)
- ✅ Relatório diário ("Fechar Dia")
- ✅ Relatório mensal com estatísticas
- ✅ Interface moderna e responsiva
- ✅ Integração completa com Supabase

## Pré-requisitos

1. **Tabela `users`** no Supabase com colunas: `id`, `nome`, `senha`
2. **Tabela `atendimento`** com colunas: `id`, `cliente`, `servico`, `forma_pg`, `valor`, `data`, `user`
3. **Políticas RLS** configuradas para ambas as tabelas

## 🚀 Como usar

### 1. Instalar dependências

```bash
npm install lucide-react
```

### 2. Configurar Tailwind CSS

Certifique-se de que seu projeto tem Tailwind CSS configurado.

### 3. Configurar Supabase

Crie a tabela no seu banco Supabase:

```sql
CREATE TABLE IF NOT EXISTS atendimento (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  valor numeric NOT NULL,
  forma_pg text NOT NULL CHECK (forma_pg IN ('pix', 'dinheiro', 'cartao_credito', 'cartao_debito')),
  data timestamptz DEFAULT now()
);

ALTER TABLE atendimento ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança (ajuste conforme necessário)
CREATE POLICY "Permitir inserção de atendimentos"
  ON atendimento
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Permitir leitura de atendimentos"
  ON atendimento
  FOR SELECT
  TO anon
  USING (true);
```

### 4. Importar e usar

```tsx
import PaymentSystem from './payment-component';

// No seu componente principal
function App() {
  return (
    <PaymentSystem 
      supabaseUrl="sua-url-do-supabase"
      supabaseKey="sua-chave-anonima-do-supabase"
    />
  );
}
```

## Funcionalidades

- ✅ **Login seguro** com verificação de usuário e senha
- ✅ **Sessão persistente** (mantém login após recarregar página)
- ✅ **Relatórios individuais** (cada usuário vê apenas seus dados)
- ✅ **Registro de atendimentos** vinculado ao usuário logado
- ✅ **Relatório diário e mensal** personalizados
- ✅ **Interface responsiva** e moderna

### 5. Usar componentes individuais

```tsx
import { PaymentForm, MonthlyReport } from './payment-component';

function CustomLayout() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <PaymentForm 
        supabaseUrl="sua-url"
        supabaseKey="sua-chave"
      />
      <MonthlyReport 
        supabaseUrl="sua-url"
        supabaseKey="sua-chave"
      />
    </div>
  );
}
```

## 📁 Estrutura

```
payment-component/
├── components/
│   ├── LoginForm.tsx      # Tela de login
│   ├── Header.tsx         # Cabeçalho com info do usuário
│   ├── PaymentForm.tsx      # Formulário de pagamento + relatório diário
│   ├── MonthlyReport.tsx    # Relatório mensal
│   └── DailyReportModal.tsx # Modal do relatório diário
├── types/
│   └── index.ts             # Tipos TypeScript
├── utils/
│   ├── currency.ts          # Formatação de moeda
│   └── supabase.ts          # Serviço do Supabase
├── index.tsx                # Componente principal
└── README.md                # Este arquivo
```

## Configuração do Banco

Certifique-se de que as tabelas `users` e `atendimento` estejam criadas no Supabase com as colunas corretas e políticas RLS configuradas para permitir que cada usuário acesse apenas seus próprios dados.

## 🎨 Personalização

O componente usa Tailwind CSS e pode ser facilmente personalizado:

- Modifique as cores alterando as classes do Tailwind
- Ajuste o layout modificando o grid no componente principal
- Customize os ícones importando outros ícones do lucide-react

## 📊 Relatórios

### Relatório Diário
- Acessível pelo botão "Fechar Dia"
- Mostra vendas do dia atual
- Breakdown por forma de pagamento

### Relatório Mensal
- Carrega automaticamente
- Estatísticas completas do mês
- Média diária e ticket médio
- Botão de atualizar

## 🔧 Requisitos

- React 18+
- TypeScript
- Tailwind CSS
- lucide-react
- Supabase configurado

## 📝 Notas

- Certifique-se de configurar as políticas RLS no Supabase
- O componente assume que a coluna de data se chama `data`
- Todas as consultas são otimizadas para performance