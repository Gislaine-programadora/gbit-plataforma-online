// ============================================
// GBIT-HUB - MAIN APPLICATION
// ============================================

// Supabase Configuration
const SUPABASE_URL = 'https://lxipnvoevcktdlbxuegk.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4aXBudm9ldmNrdGRsYnh1ZWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4MzczMDYsImV4cCI6MjA3NzQxMzMwNn0.Rob3F55Q-jBgL3anzdAjKwcqHjRiS2YIGvgYVUvHPBc';

// Initialize Supabase Client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Global State
let currentUser = null;
let posts = [];
let currentFilter = 'all';

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Gbit-Hub iniciando...');
    
    // Initialize Highlight.js
    hljs.highlightAll();
    
    // Check authentication
    await checkAuth();
    
    // Load posts
    await loadPosts();
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup navbar scroll
    setupNavbarScroll();
    
    console.log('✅ Gbit-Hub pronto!');
});

// ============================================
// AUTHENTICATION
// ============================================

async function checkAuth() {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
            currentUser = session.user;
            updateUIForAuthenticatedUser();
            console.log('👤 Usuário autenticado:', currentUser.email);
        } else {
            updateUIForGuest();
            console.log('👤 Usuário não autenticado');
        }
    } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        updateUIForGuest();
    }
}

function updateUIForAuthenticatedUser() {
    // Hide auth buttons
    const authButtons = document.getElementById('authButtons');
    if (authButtons) authButtons.style.display = 'none';
    
    // Show user section
    const userSection = document.getElementById('userSection');
    if (userSection) userSection.style.display = 'flex';
    
    // Update user info
    const displayName = document.getElementById('userDisplayName');
    const displayEmail = document.getElementById('userDisplayEmail');
    
    if (displayName) displayName.textContent = currentUser.user_metadata?.full_name || 'Usuário';
    if (displayEmail) displayEmail.textContent = currentUser.email;
    
    // Enable create post
    const createPostInput = document.getElementById('createPostInput');
    if (createPostInput) {
        createPostInput.removeAttribute('readonly');
        createPostInput.style.cursor = 'text';
    }
}

function updateUIForGuest() {
    // Show auth buttons
    const authButtons = document.getElementById('authButtons');
    if (authButtons) authButtons.style.display = 'flex';
    
    // Hide user section
    const userSection = document.getElementById('userSection');
    if (userSection) userSection.style.display = 'none';
    
    // Disable create post
    const createPostInput = document.getElementById('createPostInput');
    if (createPostInput) {
        createPostInput.setAttribute('readonly', 'true');
        createPostInput.style.cursor = 'pointer';
    }
}

async function handleSignup(email, password, fullName) {
    try {
        // First, create the auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });
        
        if (authError) throw authError;
        
        showToast('✅ Conta criada com sucesso!');
        closeModal('authModal');
        
        // Update UI
        currentUser = authData.user;
        updateUIForAuthenticatedUser();
        
        return { success: true };
    } catch (error) {
        console.error('Erro ao criar conta:', error);
        showToast('❌ ' + error.message);
        return { success: false, error };
    }
}

async function handleLogin(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });
        
        if (error) throw error;
        
        showToast('✅ Login realizado com sucesso!');
        closeModal('authModal');
        
        // Update UI
        currentUser = data.user;
        updateUIForAuthenticatedUser();
        
        // Reload posts
        await loadPosts();
        
        return { success: true };
    } catch (error) {
        console.error('Erro ao fazer login:', error);
        showToast('❌ ' + error.message);
        return { success: false, error };
    }
}

async function handleLogout() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        
        showToast('✅ Logout realizado com sucesso!');
        
        // Update UI
        currentUser = null;
        updateUIForGuest();
        
        // Reload posts
        await loadPosts();
        
    } catch (error) {
        console.error('Erro ao fazer logout:', error);
        showToast('❌ Erro ao sair');
    }
}

// ============================================
// POSTS CRUD
// ============================================

async function loadPosts() {
    try {
        const loadingSpinner = document.getElementById('loadingSpinner');
        const postsContainer = document.getElementById('postsContainer');
        
        if (loadingSpinner) loadingSpinner.style.display = 'flex';
        
        // Load posts from Supabase
        const { data, error } = await supabase
            .from('posts')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        posts = data || [];
        console.log('📝 Posts carregados:', posts.length);
        
        renderPosts();
        
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        
    } catch (error) {
        console.error('Erro ao carregar posts:', error);
        
        // If table doesn't exist, show message
        if (error.message.includes('does not exist')) {
            const postsContainer = document.getElementById('postsContainer');
            postsContainer.innerHTML = `
                <div class="post-card" style="text-align: center; padding: 3rem;">
                    <i class="fas fa-database" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <h3>Tabela de posts não encontrada</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
                        Crie a tabela 'posts' no Supabase com os seguintes campos:
                    </p>
                    <div style="text-align: left; max-width: 600px; margin: 0 auto; background: var(--bg-tertiary); padding: 1.5rem; border-radius: var(--radius-md); font-family: var(--font-code); font-size: 0.9rem;">
                        <strong>Tabela: posts</strong><br><br>
                        • id (uuid, primary key, default: gen_random_uuid())<br>
                        • user_id (uuid, references auth.users)<br>
                        • user_email (text)<br>
                        • user_name (text)<br>
                        • title (text, nullable)<br>
                        • content (text, nullable)<br>
                        • code (text, nullable)<br>
                        • language (text, nullable)<br>
                        • type (text, default: 'text')<br>
                        • tags (text[], nullable)<br>
                        • likes (int4, default: 0)<br>
                        • comments (int4, default: 0)<br>
                        • created_at (timestamptz, default: now())<br>
                        • updated_at (timestamptz, default: now())
                    </div>
                    <br>
                    <p style="color: var(--text-secondary);">
                        <strong>RLS (Row Level Security):</strong><br>
                        Enable RLS e adicione políticas:<br>
                        • SELECT: habilitado para todos (true)<br>
                        • INSERT: habilitado para usuários autenticados<br>
                        • UPDATE: apenas o autor (auth.uid() = user_id)<br>
                        • DELETE: apenas o autor (auth.uid() = user_id)
                    </p>
                </div>
            `;
        } else {
            showToast('❌ Erro ao carregar posts');
        }
        
        const loadingSpinner = document.getElementById('loadingSpinner');
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

function renderPosts() {
    const postsContainer = document.getElementById('postsContainer');
    
    // Filter posts
    let filteredPosts = posts;
    if (currentFilter !== 'all') {
        filteredPosts = posts.filter(post => post.type === currentFilter);
    }
    
    if (filteredPosts.length === 0) {
        postsContainer.innerHTML = `
            <div class="post-card" style="text-align: center; padding: 3rem;">
                <i class="fas fa-inbox" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <h3>Nenhum post encontrado</h3>
                <p style="color: var(--text-secondary);">
                    ${currentUser ? 'Seja o primeiro a postar!' : 'Faça login para criar o primeiro post!'}
                </p>
            </div>
        `;
        return;
    }
    
    // Render posts
    postsContainer.innerHTML = filteredPosts.map(post => createPostHTML(post)).join('');
    
    // Re-apply syntax highlighting
    document.querySelectorAll('pre code').forEach(block => {
        hljs.highlightElement(block);
    });
    
    // Setup post menu listeners
    setupPostMenuListeners();
}

function createPostHTML(post) {
    const isAuthor = currentUser && currentUser.id === post.user_id;
    const timeAgo = getTimeAgo(post.created_at);
    const tags = post.tags || [];
    
    return `
        <div class="post-card" data-post-id="${post.id}">
            <div class="post-header">
                <div class="post-author">
                    <div class="user-avatar-small">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="post-author-info">
                        <div class="post-author-name">${post.user_name || 'Desenvolvedor'}</div>
                        <div class="post-author-email">${post.user_email || ''}</div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <span class="post-time">${timeAgo}</span>
                    ${isAuthor ? `
                        <div class="post-actions-menu">
                            <button class="post-menu-btn" data-post-id="${post.id}">
                                <i class="fas fa-ellipsis-v"></i>
                            </button>
                            <div class="post-menu-dropdown" id="menu-${post.id}">
                                <button class="post-menu-item" onclick="editPost('${post.id}')">
                                    <i class="fas fa-edit"></i> Editar
                                </button>
                                <button class="post-menu-item danger" onclick="deletePost('${post.id}')">
                                    <i class="fas fa-trash"></i> Excluir
                                </button>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
            
            ${post.title ? `<h3 class="post-title">${escapeHTML(post.title)}</h3>` : ''}
            
            ${post.content ? `<div class="post-content">${escapeHTML(post.content).replace(/\n/g, '<br>')}</div>` : ''}
            
            ${post.code ? `
                <div class="post-code">
                    <pre><code class="language-${post.language || 'javascript'}">${escapeHTML(post.code)}</code></pre>
                </div>
            ` : ''}
            
            ${tags.length > 0 ? `
                <div class="post-tags">
                    ${tags.map(tag => `<span class="tag">${escapeHTML(tag)}</span>`).join('')}
                </div>
            ` : ''}
            
            <div class="post-footer">
                <button class="post-action" onclick="toggleLike('${post.id}')">
                    <i class="fas fa-heart"></i>
                    <span>${post.likes || 0}</span>
                </button>
                <button class="post-action" onclick="showComments('${post.id}')">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments || 0}</span>
                </button>
                <button class="post-action" onclick="sharePost('${post.id}')">
                    <i class="fas fa-share"></i>
                    <span>Compartilhar</span>
                </button>
                <button class="post-action" onclick="exportPostAsImage('${post.id}')">
                    <i class="fas fa-download"></i>
                    <span>Exportar</span>
                </button>
            </div>
        </div>
    `;
}

async function createPost(postData) {
    if (!currentUser) {
        showToast('❌ Você precisa estar logado para criar posts');
        openModal('authModal');
        return;
    }
    
    try {
        console.log('📤 Criando post...', postData);
        
        const { data, error } = await supabase
            .from('posts')
            .insert([{
                user_id: currentUser.id,
                user_email: currentUser.email,
                user_name: currentUser.user_metadata?.full_name || 'Desenvolvedor',
                title: postData.title || null,
                content: postData.content || null,
                code: postData.code || null,
                language: postData.language || null,
                type: postData.type || 'text',
                tags: postData.tags || [],
                likes: 0,
                comments: 0
            }])
            .select();
        
        if (error) {
            console.error('❌ Erro Supabase:', error);
            
            // Check if table doesn't exist
            if (error.message.includes('does not exist') || error.code === '42P01') {
                showToast('⚠️ Tabela "posts" não encontrada. Veja o console para instruções.');
                console.error(`
╔════════════════════════════════════════════════════════════╗
║  ERRO: Tabela "posts" não existe no Supabase              ║
╚════════════════════════════════════════════════════════════╝

📋 PASSOS PARA CRIAR A TABELA:

1. Acesse: https://lxipnvoevcktdlbxuegk.supabase.co/project/_/sql/new

2. Cole e execute este SQL:

CREATE TABLE posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users NOT NULL,
    user_email TEXT NOT NULL,
    user_name TEXT,
    title TEXT,
    content TEXT,
    code TEXT,
    language TEXT,
    type TEXT DEFAULT 'text',
    tags TEXT[],
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY "Posts públicos para leitura"
    ON posts FOR SELECT USING (true);

CREATE POLICY "Usuários autenticados criam posts"
    ON posts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Autores atualizam seus posts"
    ON posts FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Autores deletam seus posts"
    ON posts FOR DELETE
    USING (auth.uid() = user_id);

-- Índices
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);

3. Após criar, recarregue a página e tente novamente!

═══════════════════════════════════════════════════════════
                `);
                return { success: false, error };
            }
            
            // Check if RLS is blocking
            if (error.message.includes('policy') || error.code === '42501') {
                showToast('⚠️ Erro de permissão. Verifique as políticas RLS no Supabase.');
                console.error(`
╔════════════════════════════════════════════════════════════╗
║  ERRO: Política RLS bloqueando INSERT                     ║
╚════════════════════════════════════════════════════════════╝

📋 PASSOS PARA CORRIGIR:

1. Acesse: https://lxipnvoevcktdlbxuegk.supabase.co/project/_/auth/policies

2. Verifique se existe a política "Usuários autenticados criam posts"

3. Se não existir, execute no SQL Editor:

CREATE POLICY "Usuários autenticados criam posts"
    ON posts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

4. Certifique-se de que você está logado corretamente.

═══════════════════════════════════════════════════════════
                `);
                return { success: false, error };
            }
            
            throw error;
        }
        
        console.log('✅ Post criado:', data);
        showToast('✅ Post criado com sucesso!');
        
        // Reload posts
        await loadPosts();
        
        return { success: true, data };
    } catch (error) {
        console.error('❌ Erro ao criar post:', error);
        showToast('❌ Erro: ' + error.message);
        return { success: false, error };
    }
}

async function deletePost(postId) {
    if (!currentUser) {
        showToast('❌ Você precisa estar logado');
        return;
    }
    
    if (!confirm('Tem certeza que deseja excluir este post?')) {
        return;
    }
    
    try {
        const { error } = await supabase
            .from('posts')
            .delete()
            .eq('id', postId)
            .eq('user_id', currentUser.id);
        
        if (error) throw error;
        
        showToast('✅ Post excluído com sucesso!');
        
        // Reload posts
        await loadPosts();
        
    } catch (error) {
        console.error('Erro ao excluir post:', error);
        showToast('❌ Erro ao excluir post: ' + error.message);
    }
}

async function toggleLike(postId) {
    if (!currentUser) {
        showToast('❌ Você precisa estar logado para curtir');
        return;
    }
    
    try {
        const post = posts.find(p => p.id === postId);
        if (!post) return;
        
        const { error } = await supabase
            .from('posts')
            .update({ likes: (post.likes || 0) + 1 })
            .eq('id', postId);
        
        if (error) throw error;
        
        // Update local state
        post.likes = (post.likes || 0) + 1;
        renderPosts();
        
    } catch (error) {
        console.error('Erro ao curtir post:', error);
    }
}

// ============================================
// UI INTERACTIONS
// ============================================

function setupEventListeners() {
    // Auth buttons
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const getStartedBtn = document.getElementById('getStartedBtn');
    const ctaSignupBtn = document.getElementById('ctaSignupBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (loginBtn) loginBtn.addEventListener('click', () => openModal('authModal', 'login'));
    if (signupBtn) signupBtn.addEventListener('click', () => openModal('authModal', 'signup'));
    if (getStartedBtn) getStartedBtn.addEventListener('click', () => openModal('authModal', 'signup'));
    if (ctaSignupBtn) ctaSignupBtn.addEventListener('click', () => openModal('authModal', 'signup'));
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    
    // Auth modal
    const modalClose = document.getElementById('modalClose');
    const switchToSignup = document.getElementById('switchToSignup');
    const switchToLogin = document.getElementById('switchToLogin');
    const loginFormElement = document.getElementById('loginFormElement');
    const signupFormElement = document.getElementById('signupFormElement');
    
    if (modalClose) modalClose.addEventListener('click', () => closeModal('authModal'));
    if (switchToSignup) switchToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthForm('signup');
    });
    if (switchToLogin) switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthForm('login');
    });
    
    if (loginFormElement) {
        loginFormElement.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            await handleLogin(email, password);
        });
    }
    
    if (signupFormElement) {
        signupFormElement.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            await handleSignup(email, password, name);
        });
    }
    
    // User dropdown
    const userAvatar = document.getElementById('userAvatar');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userAvatar) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('active');
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        if (userDropdown) userDropdown.classList.remove('active');
    });
    
    // Create post
    const createPostCard = document.getElementById('createPostCard');
    const createPostInput = document.getElementById('createPostInput');
    const createPostModalClose = document.getElementById('createPostModalClose');
    const cancelPostBtn = document.getElementById('cancelPostBtn');
    const createPostFormElement = document.getElementById('createPostFormElement');
    
    if (createPostCard) {
        createPostCard.addEventListener('click', () => {
            if (!currentUser) {
                showToast('❌ Você precisa estar logado para criar posts');
                openModal('authModal', 'login');
            } else {
                openModal('createPostModal');
            }
        });
    }
    
    if (createPostInput) {
        createPostInput.addEventListener('click', () => {
            if (!currentUser) {
                showToast('❌ Você precisa estar logado para criar posts');
                openModal('authModal', 'login');
            } else {
                openModal('createPostModal');
            }
        });
    }
    
    if (createPostModalClose) createPostModalClose.addEventListener('click', () => closeModal('createPostModal'));
    if (cancelPostBtn) cancelPostBtn.addEventListener('click', () => closeModal('createPostModal'));
    
    // Post type tabs
    const postTypeTabs = document.querySelectorAll('.post-type-tab');
    postTypeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            postTypeTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            updatePostFormForType(tab.dataset.type);
        });
    });
    
    // Create post form
    if (createPostFormElement) {
        createPostFormElement.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const activeTab = document.querySelector('.post-type-tab.active');
            const type = activeTab ? activeTab.dataset.type : 'text';
            
            const postData = {
                title: document.getElementById('postTitle').value.trim(),
                content: document.getElementById('postContent').value.trim(),
                code: document.getElementById('postCode').value.trim(),
                language: document.getElementById('postLanguage').value,
                type: type,
                tags: document.getElementById('postTags').value.split(',').map(t => t.trim()).filter(t => t)
            };
            
            // Validate
            if (type === 'text' && !postData.content) {
                showToast('❌ Digite um conteúdo para o post');
                return;
            }
            
            if (type === 'code' && !postData.code) {
                showToast('❌ Cole um código para o post');
                return;
            }
            
            if (type === 'mixed' && !postData.content && !postData.code) {
                showToast('❌ Digite um conteúdo ou cole um código');
                return;
            }
            
            await createPost(postData);
            
            // Reset form
            createPostFormElement.reset();
            closeModal('createPostModal');
        });
    }
    
    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderPosts();
        });
    });
    
    // Copy buttons
    const copyBtns = document.querySelectorAll('.btn-copy');
    copyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const text = btn.dataset.copy;
            navigator.clipboard.writeText(text);
            showToast('✅ Comando copiado!');
        });
    });
    
    // Mobile menu
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navLinks = document.getElementById('navLinks');
    
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // Modal overlay close
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const overlay = modal.querySelector('.modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                closeModal(modal.id);
            });
        }
    });
}

function setupPostMenuListeners() {
    const menuBtns = document.querySelectorAll('.post-menu-btn');
    
    menuBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const postId = btn.dataset.postId;
            const dropdown = document.getElementById(`menu-${postId}`);
            
            // Close other dropdowns
            document.querySelectorAll('.post-menu-dropdown').forEach(d => {
                if (d.id !== `menu-${postId}`) {
                    d.classList.remove('active');
                }
            });
            
            dropdown.classList.toggle('active');
        });
    });
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.post-menu-dropdown').forEach(d => {
            d.classList.remove('active');
        });
    });
}

function setupNavbarScroll() {
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function updatePostFormForType(type) {
    const textContentGroup = document.getElementById('textContentGroup');
    const codeContentGroup = document.getElementById('codeContentGroup');
    
    if (type === 'text') {
        textContentGroup.style.display = 'block';
        codeContentGroup.style.display = 'none';
    } else if (type === 'code') {
        textContentGroup.style.display = 'none';
        codeContentGroup.style.display = 'block';
    } else if (type === 'mixed') {
        textContentGroup.style.display = 'block';
        codeContentGroup.style.display = 'block';
    }
}

function openModal(modalId, form = null) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        if (modalId === 'authModal' && form) {
            showAuthForm(form);
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function showAuthForm(formType) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (formType === 'login') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// ============================================
// POST ACTIONS
// ============================================

function editPost(postId) {
    showToast('🚧 Funcionalidade em desenvolvimento');
}

function showComments(postId) {
    showToast('🚧 Comentários em desenvolvimento');
}

function sharePost(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    showToast('✅ Link copiado para a área de transferência!');
}

async function exportPostAsImage(postId) {
    const postCard = document.querySelector(`[data-post-id="${postId}"]`);
    if (!postCard) return;
    
    try {
        showToast('📸 Gerando imagem...');
        
        // Clone the element
        const clone = postCard.cloneNode(true);
        
        // Remove action buttons
        const footer = clone.querySelector('.post-footer');
        if (footer) footer.remove();
        
        const menu = clone.querySelector('.post-actions-menu');
        if (menu) menu.remove();
        
        // Style for export
        clone.style.position = 'absolute';
        clone.style.left = '-9999px';
        clone.style.maxWidth = '600px';
        document.body.appendChild(clone);
        
        // Generate image
        const canvas = await html2canvas(clone, {
            backgroundColor: '#1a1a2e',
            scale: 2
        });
        
        // Download
        const link = document.createElement('a');
        link.download = `gbit-hub-post-${postId}.png`;
        link.href = canvas.toDataURL();
        link.click();
        
        // Cleanup
        document.body.removeChild(clone);
        
        showToast('✅ Imagem baixada com sucesso!');
        
    } catch (error) {
        console.error('Erro ao exportar imagem:', error);
        showToast('❌ Erro ao exportar imagem');
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now - past) / 1000);
    
    if (diffInSeconds < 60) {
        return 'agora mesmo';
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes}min atrás`;
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours}h atrás`;
    } else if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days}d atrás`;
    } else {
        return past.toLocaleDateString('pt-BR');
    }
}

// ============================================
// SMOOTH SCROLL
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
