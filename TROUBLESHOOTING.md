# 🔧 Troubleshooting - Gbit-Hub

Guia completo para resolver problemas comuns no Gbit-Hub.

---

## 🚨 Problema: "Não consigo publicar posts"

### Sintoma
- Clico em "Publicar" no modal de criar post
- Nada acontece ou aparece erro
- Toast mostra "Erro ao criar post"

### Causa
A tabela `posts` não existe no banco de dados Supabase.

### ✅ Solução

**Opção 1 - Guia Visual (Mais Fácil)**
1. Abra o arquivo `SETUP_GUIDE.html` no navegador
2. Siga os 5 passos com instruções visuais
3. Clique nos botões para copiar SQL
4. Execute no Supabase
5. Recarregue o site

**Opção 2 - Manual**
1. Acesse: https://lxipnvoevcktdlbxuegk.supabase.co/project/_/sql/new
2. Abra o arquivo `SETUP_SUPABASE.sql`
3. Copie TODO o conteúdo
4. Cole no SQL Editor do Supabase
5. Clique em "RUN"
6. Aguarde "Success. No rows returned"
7. Recarregue o site Gbit-Hub

---

## 🔒 Problema: "Erro de permissão" ou "Policy violation"

### Sintoma
- Consigo fazer login
- Mas ao criar post aparece erro de política/permissão
- Console mostra erro "policy" ou "permission denied"

### Causa
As políticas RLS (Row Level Security) não foram criadas ou estão incorretas.

### ✅ Solução

1. **Verifique se executou o script completo**
   - O arquivo `SETUP_SUPABASE.sql` deve ser executado POR COMPLETO
   - Não execute apenas parte do script

2. **Verifique as políticas no Supabase**
   - Acesse: https://lxipnvoevcktdlbxuegk.supabase.co/project/_/auth/policies
   - Clique na tabela `posts`
   - Deve ter 4 políticas:
     - ✅ "Posts públicos para leitura" (SELECT)
     - ✅ "Usuários autenticados criam posts" (INSERT)
     - ✅ "Autores atualizam seus posts" (UPDATE)
     - ✅ "Autores deletam seus posts" (DELETE)

3. **Se faltar alguma política, execute este SQL:**

```sql
-- Habilitar RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Recriar todas as políticas
DROP POLICY IF EXISTS "Posts públicos para leitura" ON posts;
CREATE POLICY "Posts públicos para leitura"
    ON posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Usuários autenticados criam posts" ON posts;
CREATE POLICY "Usuários autenticados criam posts"
    ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Autores atualizam seus posts" ON posts;
CREATE POLICY "Autores atualizam seus posts"
    ON posts FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Autores deletam seus posts" ON posts;
CREATE POLICY "Autores deletam seus posts"
    ON posts FOR DELETE USING (auth.uid() = user_id);
```

---

## 👤 Problema: "Não consigo fazer login"

### Sintoma
- Crio uma conta mas não consigo fazer login
- Ou aparece erro ao fazer login

### Possíveis Causas e Soluções

**1. Senha muito curta**
- ✅ Use no mínimo 6 caracteres na senha

**2. Email já existe**
- ✅ Use outro email ou tente fazer login ao invés de cadastrar

**3. Confirmação de email ativada**
- ✅ Vá em: https://lxipnvoevcktdlbxuegk.supabase.co/project/_/auth/users
- ✅ Clique em Settings
- ✅ Desabilite "Enable email confirmations" para desenvolvimento

---

## 🗑️ Problema: "Não consigo deletar posts"

### Sintoma
- Não aparece botão de deletar no meu post
- Ou aparece mas dá erro ao clicar

### Causa
Você não é o autor do post ou há problema com a política RLS.

### ✅ Solução

**1. Verifique se você é o autor**
- O botão de deletar SÓ aparece nos posts que VOCÊ criou
- Posts de outros usuários não podem ser deletados

**2. Verifique a política de DELETE**
- Execute este SQL:

```sql
-- Recriar política de DELETE
DROP POLICY IF EXISTS "Autores deletam seus posts" ON posts;
CREATE POLICY "Autores deletam seus posts"
    ON posts FOR DELETE 
    USING (auth.uid() = user_id);
```

**3. Limpe o cache e recarregue**
- Pressione Ctrl+Shift+R (Windows/Linux)
- Pressione Cmd+Shift+R (Mac)

---

## 📝 Problema: "Posts não aparecem no feed"

### Sintoma
- Crio posts mas eles não aparecem
- Feed fica vazio

### Possíveis Causas e Soluções

**1. Posts estão sendo criados mas não lidos**
- ✅ Verifique a política de SELECT:

```sql
CREATE POLICY "Posts públicos para leitura"
    ON posts FOR SELECT USING (true);
```

**2. Erro ao carregar posts**
- ✅ Abra o Console (F12)
- ✅ Vá em "Console"
- ✅ Veja se há mensagens de erro
- ✅ O erro indicará o problema específico

**3. Filtro está ativo**
- ✅ No sidebar, clique em "Todos" para ver todos os posts
- ✅ Verifique se não está com filtro ativo

---

## 🖼️ Problema: "Exportar como imagem não funciona"

### Sintoma
- Clico em "Exportar" mas nada acontece
- Ou aparece erro

### Possíveis Causas e Soluções

**1. Biblioteca html2canvas não carregou**
- ✅ Verifique sua conexão com internet
- ✅ A biblioteca é carregada via CDN
- ✅ Recarregue a página (F5)

**2. Navegador bloqueou download**
- ✅ Permita downloads no seu navegador
- ✅ Verifique se não há bloqueador de pop-ups

**3. Post muito grande**
- ✅ Posts muito longos podem demorar para renderizar
- ✅ Aguarde alguns segundos

---

## 🔍 Problema: "Syntax highlighting não funciona"

### Sintoma
- Código aparece sem cores
- Todo código fica branco/cinza

### Causa
Biblioteca Highlight.js não carregou ou código não está marcado corretamente.

### ✅ Solução

**1. Verifique conexão**
- A biblioteca é carregada via CDN
- Verifique sua conexão com internet
- Recarregue a página

**2. Selecione a linguagem correta**
- Ao criar post de código, escolha a linguagem certa
- JavaScript, Python, TypeScript, etc.

**3. Limpe cache**
- Ctrl+Shift+R (Windows/Linux)
- Cmd+Shift+R (Mac)

---

## 📱 Problema: "Site não funciona no mobile"

### Sintoma
- Layout quebrado no celular
- Botões não funcionam
- Menu não abre

### Solução

**1. Use um navegador moderno**
- ✅ Chrome, Firefox, Safari atualizados
- ✅ Evite navegadores antigos

**2. Limpe cache do navegador mobile**
- No Chrome mobile: Menu > Histórico > Limpar dados

**3. Verifique JavaScript**
- Certifique-se de que JavaScript está habilitado

---

## 🐛 Como Debugar Erros

### Use o Console do Navegador

1. **Abra o Console**
   - Pressione F12 (Windows/Linux)
   - Pressione Cmd+Option+I (Mac)
   - Ou clique com botão direito > Inspecionar

2. **Vá na aba Console**
   - Lá você verá TODOS os erros
   - Mensagens em vermelho são erros
   - Mensagens em amarelo são avisos

3. **Erros Específicos do Gbit-Hub**
   - Erros de tabela mostram SQL completo para criar
   - Erros de RLS mostram qual política está faltando
   - Todos os erros têm mensagens claras em português

### Mensagens Úteis no Console

```
🚀 Gbit-Hub iniciando...
✅ Gbit-Hub pronto!
👤 Usuário autenticado: seu@email.com
📝 Posts carregados: 5
📤 Criando post...
✅ Post criado: {id: "...", ...}
```

Se você NÃO vê essas mensagens, há um erro JavaScript.

---

## 🆘 Ainda Com Problemas?

### Checklist Final

- [ ] Executei o arquivo `SETUP_SUPABASE.sql` no Supabase?
- [ ] A tabela `posts` aparece no Table Editor?
- [ ] As 4 políticas RLS estão criadas?
- [ ] RLS está habilitado na tabela?
- [ ] Estou logado no site?
- [ ] Meu navegador está atualizado?
- [ ] JavaScript está habilitado?
- [ ] Internet está funcionando?
- [ ] Limpei o cache do navegador?

### Onde Buscar Ajuda

1. **README.md** - Documentação completa
2. **SETUP_GUIDE.html** - Guia visual de setup
3. **Console do navegador (F12)** - Erros detalhados
4. **Supabase Dashboard** - Verifique logs de erro

---

## 📋 Comandos SQL Úteis

### Ver todas as políticas da tabela posts
```sql
SELECT policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'posts';
```

### Verificar se RLS está habilitado
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'posts';
```

### Ver estrutura da tabela
```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'posts';
```

### Contar posts no banco
```sql
SELECT COUNT(*) FROM posts;
```

### Ver últimos 5 posts
```sql
SELECT id, user_name, title, created_at 
FROM posts 
ORDER BY created_at DESC 
LIMIT 5;
```

### Deletar TODOS os posts (CUIDADO!)
```sql
DELETE FROM posts;
```

### Recriar tabela do zero (CUIDADO!)
```sql
DROP TABLE IF EXISTS posts CASCADE;
-- Depois execute o SETUP_SUPABASE.sql novamente
```

---

**💡 Dica:** Sempre verifique o Console do navegador (F12) primeiro. Os erros do Gbit-Hub são bem detalhados e mostram exatamente o que precisa ser feito!
