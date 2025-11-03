# 🚀 Gbit-Hub - Plataforma Social para Desenvolvedores

![Gbit-Hub](https://img.shields.io/badge/Gbit--Hub-v1.0-ff4747?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-ff8c42?style=for-the-badge)
![Supabase](https://img.shields.io/badge/Supabase-Enabled-3ecf8e?style=for-the-badge)

Uma plataforma social moderna estilo Twitter/Dev.to onde desenvolvedores podem compartilhar projetos, códigos e se conectar com a comunidade tech.

---

## ⚡ Início Rápido

### 🎯 Para começar em 3 passos:

1. **📖 Abra**: `SETUP_GUIDE.html` (guia visual completo)
2. **⚙️ Execute**: Script SQL no Supabase (1 minuto)
3. **🚀 Use**: Abra `index.html` e crie sua conta!

📚 **Navegação**: Veja `INDEX.md` para índice completo de todos os arquivos

### ⚠️ Erro ao Publicar Posts?

Se você está vendo erro ao tentar criar posts, é porque a **tabela do banco de dados ainda não foi criada**. 

**Solução**: Abra o arquivo `SETUP_GUIDE.html` no navegador e siga os 5 passos simples!

---

## ✨ Funcionalidades Implementadas

### 🔐 Autenticação Completa
- ✅ **Cadastro de usuários** com email e senha
- ✅ **Login/Logout** com Supabase Auth
- ✅ **Persistência de sessão** automática
- ✅ **Interface adaptativa** (autenticado/não autenticado)
- ✅ **Perfil de usuário** com dropdown de ações

### 📝 Sistema de Posts (CRUD Completo)
- ✅ **Criar posts** de texto, código ou mistos
- ✅ **Visualizar posts** em feed ordenado
- ✅ **Editar posts** (em desenvolvimento)
- ✅ **Deletar posts** (apenas o autor pode excluir)
- ✅ **Suporte a 10+ linguagens** de programação
- ✅ **Syntax highlighting** automático com Highlight.js
- ✅ **Sistema de tags** para organização

### 💬 Interações Sociais
- ✅ **Curtir posts** com contador em tempo real
- ✅ **Comentários** (UI preparada, backend em desenvolvimento)
- ✅ **Compartilhar posts** via link
- ✅ **Exportar posts como imagem PNG** (funcionalidade exclusiva!)

### 🎨 Design e UX
- ✅ **Tema dark profissional** com gradientes neon (vermelho/laranja)
- ✅ **Totalmente responsivo** para mobile, tablet e desktop
- ✅ **Animações suaves** e micro-interações
- ✅ **Navegação fixa** com scroll spy
- ✅ **Modals elegantes** para login e criação de posts
- ✅ **Sistema de notificações** (toast messages)

### 🛠️ Gbit-Framework
- ✅ **Documentação integrada** no site
- ✅ **Comandos de CLI** prontos para copiar
- ✅ **Exemplos de código** TypeScript/React
- ✅ **Features destacadas** do framework

## 🗄️ Estrutura do Banco de Dados (Supabase)

### Tabela: `posts`

Para o site funcionar corretamente, você precisa criar a tabela `posts` no Supabase:

```sql
-- Criar tabela posts
CREATE TABLE posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users NOT NULL,
    user_email TEXT NOT NULL,
    user_name TEXT,
    title TEXT,
    content TEXT,
    code TEXT,
    language TEXT,
    type TEXT DEFAULT 'text' CHECK (type IN ('text', 'code', 'mixed', 'project', 'question')),
    tags TEXT[],
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar Row Level Security (RLS)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Política: Qualquer pessoa pode ler posts
CREATE POLICY "Posts são públicos para leitura"
    ON posts FOR SELECT
    USING (true);

-- Política: Usuários autenticados podem criar posts
CREATE POLICY "Usuários autenticados podem criar posts"
    ON posts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Política: Apenas o autor pode atualizar seus posts
CREATE POLICY "Autores podem atualizar seus posts"
    ON posts FOR UPDATE
    USING (auth.uid() = user_id);

-- Política: Apenas o autor pode deletar seus posts
CREATE POLICY "Autores podem deletar seus posts"
    ON posts FOR DELETE
    USING (auth.uid() = user_id);

-- Índices para performance
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_posts_type ON posts(type);
```

### Configuração de Autenticação no Supabase

1. Acesse o dashboard do Supabase
2. Vá em **Authentication** > **Settings**
3. Configure:
   - **Email Auth**: Habilitado
   - **Email Confirmations**: Desabilitado (para desenvolvimento)
   - **Secure Password**: Mínimo 6 caracteres

## 🚀 Como Usar

### ⚠️ IMPORTANTE: Setup Obrigatório

**Antes de criar posts, você PRECISA criar a tabela no Supabase!**

### Opção 1: Guia Visual (Recomendado) 🎯

1. **Abra o arquivo**: `SETUP_GUIDE.html` no navegador
2. **Siga os 5 passos** com botões clicáveis
3. **Copie e execute** o SQL automaticamente
4. **Pronto!** Teste o site

### Opção 2: Manual Rápido ⚡

1. **Acesse**: [SQL Editor do Supabase](https://lxipnvoevcktdlbxuegk.supabase.co/project/_/sql/new)
2. **Copie todo o conteúdo** do arquivo `SETUP_SUPABASE.sql`
3. **Cole no SQL Editor** e clique em "RUN"
4. **Verifique** se apareceu "Success. No rows returned"
5. **Recarregue o site** e teste!

### 3. Testar o Site

1. Abra o `index.html` em um navegador
2. Clique em **Cadastrar** para criar uma conta
3. Faça login com suas credenciais
4. Comece a criar posts!

### ❌ Solução de Problemas

**Erro: "Tabela posts não encontrada"**
- ✅ Execute o arquivo `SETUP_SUPABASE.sql` no Supabase
- ✅ Veja instruções detalhadas em `SETUP_GUIDE.html`

**Erro: "Erro de permissão" ou "Policy"**
- ✅ Verifique se as políticas RLS foram criadas
- ✅ Certifique-se de estar logado no site

**Erro ao criar post**
- ✅ Abra o Console do navegador (F12)
- ✅ Veja mensagens detalhadas de erro
- ✅ O console mostrará o SQL necessário

**📖 Para outros problemas, consulte**: `TROUBLESHOOTING.md` (guia completo de resolução de problemas)

## 📋 Tipos de Posts Suportados

### 1. Post de Texto
- Ideal para discussões, perguntas e ideias
- Suporta formatação de linha
- Aceita tags para organização

### 2. Post de Código
- 10+ linguagens suportadas:
  - JavaScript, TypeScript, Python, Java
  - C++, C#, PHP, Ruby, Go, Rust
- Syntax highlighting automático
- Ideal para compartilhar snippets

### 3. Post Misto
- Combine texto e código
- Perfeito para tutoriais
- Documentação de projetos

## 🎯 Funcionalidades em Desenvolvimento

### Próximas Versões

- [ ] **Sistema de comentários completo**
  - Adicionar tabela `comments`
  - Interface de comentários aninhados
  - Notificações de respostas

- [ ] **Edição de posts**
  - Modal de edição
  - Histórico de versões

- [ ] **Perfis de usuários**
  - Página de perfil customizável
  - Estatísticas do usuário
  - Lista de posts do usuário

- [ ] **Sistema de busca**
  - Busca por texto
  - Filtros avançados
  - Busca por tags

- [ ] **Notificações em tempo real**
  - WebSockets com Supabase Realtime
  - Notificações de curtidas
  - Notificações de comentários

- [ ] **Sistema de seguir usuários**
  - Feed personalizado
  - Lista de seguidores/seguindo

- [ ] **Estatísticas e analytics**
  - Visualizações de posts
  - Engajamento
  - Trending posts

## 🛠️ Tecnologias Utilizadas

### Frontend
- **HTML5** - Estrutura semântica
- **CSS3** - Estilos modernos com variáveis CSS
- **JavaScript (ES6+)** - Lógica e interatividade
- **Font Awesome** - Ícones
- **Google Fonts** - Tipografia (Inter + Fira Code)

### Backend/Database
- **Supabase** - Backend as a Service
  - Authentication
  - PostgreSQL Database
  - Row Level Security (RLS)
  - Real-time subscriptions (futuro)

### Bibliotecas
- **Highlight.js** - Syntax highlighting para código
- **html2canvas** - Exportação de posts como imagem
- **@supabase/supabase-js** - Client SDK do Supabase

## 📁 Estrutura do Projeto

```
gbit-hub/
├── index.html              # Página principal
├── css/
│   └── style.css          # Estilos completos
├── js/
│   └── main.js            # Lógica da aplicação
└── README.md              # Documentação
```

## 🎨 Paleta de Cores

```css
/* Cores Principais */
--primary: #ff4747        /* Vermelho neon */
--secondary: #ff8c42      /* Laranja */
--accent: #ffa500         /* Amarelo alaranjado */

/* Gradientes */
--gradient-primary: linear-gradient(135deg, #ff4747 0%, #ff8c42 100%)
--gradient-secondary: linear-gradient(135deg, #ff8c42 0%, #ffa500 100%)

/* Dark Theme */
--bg-primary: #0f0f1e     /* Background escuro */
--bg-secondary: #1a1a2e   /* Cards */
--bg-tertiary: #252538    /* Inputs */
```

## 🔒 Segurança

### Row Level Security (RLS)

O site implementa segurança em nível de linha no Supabase:

- ✅ **Leitura pública**: Todos podem visualizar posts
- ✅ **Criação autenticada**: Apenas usuários logados criam posts
- ✅ **Edição/Exclusão restrita**: Apenas o autor pode modificar/deletar

### Validações

- ✅ Validação de email no frontend
- ✅ Senha mínima de 6 caracteres
- ✅ Sanitização de HTML (escapeHTML)
- ✅ Proteção contra XSS

## 📱 Responsividade

O site é totalmente responsivo com breakpoints:

- **Desktop**: > 768px (layout completo)
- **Tablet**: 768px (sidebar oculta)
- **Mobile**: < 768px (menu hamburger, layout empilhado)

## 🚀 Deploy

### Opções de Deploy

1. **Vercel** (Recomendado)
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Netlify**
   - Arraste a pasta para netlify.com/drop

3. **GitHub Pages**
   - Push para repositório GitHub
   - Habilite Pages nas configurações

4. **Hospedagem Tradicional**
   - Upload via FTP
   - Qualquer servidor web (Apache, Nginx)

### Variáveis de Ambiente

Não há variáveis de ambiente para configurar, pois o Supabase usa chaves públicas (anon key).

## 📝 Comandos do Gbit-Framework

```bash
# Criar novo projeto
npx create-gbit-app "my-projeto"

# Build para produção
npx gbit-build
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Autor

Desenvolvido com ❤️ para a comunidade de desenvolvedores.

---

## 🎉 Recursos Exclusivos

### Exportar Post como Imagem

Uma funcionalidade única que permite exportar qualquer post como uma imagem PNG de alta qualidade:

- 📸 Clique no botão "Exportar" em qualquer post
- 🎨 Imagem gerada com fundo dark profissional
- 💾 Download automático em 2x de resolução
- 🚀 Perfeito para compartilhar nas redes sociais

### Interface Adaptativa

- 🔐 **Visitante**: Visualiza posts, botões de login/cadastro
- 👤 **Logado**: Pode criar, curtir, comentar e exportar posts
- ✏️ **Autor**: Pode editar e deletar apenas seus próprios posts

---

## 🆘 Troubleshooting

### Posts não carregam

**Problema**: Erro "Tabela posts não encontrada"

**Solução**: Execute o script SQL fornecido no Supabase SQL Editor

### Não consigo criar posts

**Problema**: Botão de criar não funciona

**Solução**: 
1. Verifique se está logado
2. Verifique se a política RLS de INSERT está habilitada
3. Veja o console do navegador para erros

### Erro de autenticação

**Problema**: Login/cadastro não funciona

**Solução**:
1. Verifique as credenciais do Supabase em `js/main.js`
2. Verifique se Email Auth está habilitado no Supabase
3. Desabilite confirmação de email (para desenvolvimento)

---

**🌟 Gbit-Hub - Onde desenvolvedores se conectam e compartilham código! 🌟**
