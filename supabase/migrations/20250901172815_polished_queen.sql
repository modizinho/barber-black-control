/*
  # Adicionar coluna created_at à tabela atendimento

  1. Alterações na Tabela
    - Adicionar coluna `created_at` (timestamptz) à tabela `atendimento`
    - Definir valor padrão como `now()` para registros futuros
    - Atualizar registros existentes com timestamp atual

  2. Notas
    - Esta migração é segura e não afeta dados existentes
    - Todos os registros existentes receberão o timestamp atual
    - Novos registros terão timestamp automático
*/

-- Adicionar a coluna created_at se ela não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'atendimento' AND column_name = 'created_at'
  ) THEN
    ALTER TABLE atendimento ADD COLUMN created_at timestamptz DEFAULT now();
    
    -- Atualizar registros existentes que não têm created_at
    UPDATE atendimento SET created_at = now() WHERE created_at IS NULL;
  END IF;
END $$;