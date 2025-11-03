-- ============================================
-- GBIT-HUB - SETUP DO BANCO DE DADOS SUPABASE
-- ============================================
-- 
-- COMO USAR:
-- 1. Acesse: https://lxipnvoevcktdlbxuegk.supabase.co
-- 2. Vá em: SQL Editor > New Query
-- 3. Cole todo este arquivo e clique em RUN
-- 4. Aguarde a execução e verifique se tudo foi criado
-- 5. Recarregue seu site Gbit-Hub e teste!
-- ============================================

-- Criar tabela de posts
CREATE TABLE IF NOT EXISTS posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    user_email TEXT NOT NULL,
    user_name TEXT,
    title TEXT,
    content TEXT,
    code TEXT,
    language TEXT,
    type TEXT DEFAULT 'text' CHECK (type IN ('text', 'code', 'mixed', 'project', 'question')),
    tags TEXT[] DEFAULT '{}',
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- HABILITAR ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLÍTICAS DE SEGURANÇA
-- ============================================

-- Política 1: Qualquer pessoa pode LER posts (SELECT)
DROP POLICY IF EXISTS "Posts públicos para leitura" ON posts;
CREATE POLICY "Posts públicos para leitura"
    ON posts 
    FOR SELECT 
    USING (true);

-- Política 2: Apenas usuários autenticados podem CRIAR posts (INSERT)
DROP POLICY IF EXISTS "Usuários autenticados criam posts" ON posts;
CREATE POLICY "Usuários autenticados criam posts"
    ON posts 
    FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- Política 3: Apenas o AUTOR pode ATUALIZAR seus posts (UPDATE)
DROP POLICY IF EXISTS "Autores atualizam seus posts" ON posts;
CREATE POLICY "Autores atualizam seus posts"
    ON posts 
    FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Política 4: Apenas o AUTOR pode DELETAR seus posts (DELETE)
DROP POLICY IF EXISTS "Autores deletam seus posts" ON posts;
CREATE POLICY "Autores deletam seus posts"
    ON posts 
    FOR DELETE 
    USING (auth.uid() = user_id);

-- ============================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_type ON posts(type);
CREATE INDEX IF NOT EXISTS idx_posts_likes ON posts(likes DESC);

-- ============================================
-- TRIGGER PARA ATUALIZAR updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_posts_updated_at ON posts;
CREATE TRIGGER update_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VERIFICAÇÃO
-- ============================================

-- Listar todas as políticas criadas
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'posts';

-- Verificar se RLS está habilitado
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename = 'posts';

-- ============================================
-- POSTS DE EXEMPLO (OPCIONAL)
-- ============================================

-- Descomente as linhas abaixo se quiser posts de exemplo
-- Substitua 'SEU_USER_ID' pelo seu UUID de usuário

/*
INSERT INTO posts (user_id, user_email, user_name, title, content, type, tags) VALUES
(
    'SEU_USER_ID',
    'seu@email.com',
    'Seu Nome',
    'Bem-vindo ao Gbit-Hub!',
    'Este é um post de exemplo. Aqui você pode compartilhar seus projetos, códigos e ideias com a comunidade!',
    'text',
    ARRAY['exemplo', 'bem-vindo']
),
(
    'SEU_USER_ID',
    'seu@email.com',
    'Seu Nome',
    'Exemplo de Código JavaScript',
    'Aqui está um exemplo de como usar async/await em JavaScript:',
    'mixed',
    ARRAY['javascript', 'async', 'tutorial']
);

UPDATE posts 
SET code = 'async function fetchData() {
  try {
    const response = await fetch("https://api.exemplo.com/data");
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error("Erro:", error);
  }
}

fetchData();',
language = 'javascript'
WHERE title = 'Exemplo de Código JavaScript';
*/

-- ============================================
-- SUCESSO!
-- ============================================

DO $$
BEGIN
    RAISE NOTICE '✅ Tabela "posts" criada com sucesso!';
    RAISE NOTICE '✅ Políticas RLS configuradas!';
    RAISE NOTICE '✅ Índices criados para performance!';
    RAISE NOTICE '';
    RAISE NOTICE '🚀 Seu Gbit-Hub está pronto para usar!';
    RAISE NOTICE '';
    RAISE NOTICE '📝 Próximos passos:';
    RAISE NOTICE '1. Recarregue seu site Gbit-Hub';
    RAISE NOTICE '2. Faça login ou crie uma conta';
    RAISE NOTICE '3. Comece a criar posts!';
END $$;
