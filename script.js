// Blog Platform JavaScript
class BlogPlatform {
    constructor() {
        this.posts = [];
        // Base64 inline avatar (reliable, offline-safe)
        this.defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDI0MCAyNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSByPSI5MCIgY3g9IjEyMCIgY3k9IjEwMCIgZmlsbD0iI2U1ZTdlYiIvPjxjaXJjbGUgY3g9IjEyMCIgY3k9Ijk0IiByPSI0MCIgZmlsbD0iI2ZmZiIvPjxwYXRoIGQ9Ik0xMjAsMTQwYy01MCwwLTkwLDM0LTkwLDc2aDE4MGMwLTQyLTQwLTc2LTkwLTc2WiIgZmlsbD0iI2Q2ZDFkZCIvPjwvc3ZnPg==';

        // Load saved user or use default
        this.currentUser = this.loadCurrentUser() || {
            name: 'Aishu',
            email: 'aishu@example.com',
            bio: 'Blogger',
            avatar: this.generateAvatar('AI', '#ff6b6b'),
            joinDate: new Date().toISOString().split('T')[0],
            postsCount: 0
        };
        this.currentPostId = null;
        this.isMyPostsFilter = false;
        // Load or bootstrap quick users list
        this.quickUsers = this.loadQuickUsers();
        this.init();
    }

    init() {
        this.clearOldData(); // Clear any existing sample data
        this.loadPosts();
        this.setupEventListeners();
        this.initializeDarkMode();
        this.setupScrollToTop();
        this.setupMobileMenu();
        this.setupContactForm();
        this.setupCreatePostForm();
        this.loadCurrentPost();
        this.setupSmoothScrolling();
        this.setupProfileDropdown();
        this.updateUserStats();
        this.applyCurrentUserToUI();
        this.renderQuickUsers();
    }

    // Clear any old sample data from localStorage
    clearOldData() {
        const storedVersion = localStorage.getItem('postsVersion');
        // If there's any version marker, it means there was sample data - clear it
        if (storedVersion) {
            localStorage.removeItem('blogPosts');
            localStorage.removeItem('postsVersion');
        }
    }

    // Generate avatar with initials and color
    generateAvatar(initials, color) {
        const svg = `<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="50" fill="${color}"/>
            <text x="50" y="50" text-anchor="middle" dy="0.35em" fill="white" font-family="Arial, sans-serif" font-size="24" font-weight="bold">${initials}</text>
        </svg>`;
        return 'data:image/svg+xml;base64,' + btoa(svg);
    }

    // Save current user to localStorage
    saveCurrentUser() {
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }

    // Load current user from localStorage
    loadCurrentUser() {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    }

    // Switch to a different user
    switchUser(name, email, color) {
        if (!name) {
            this.showNotification('Please enter a name', 'error');
            return;
        }
        // Generate email if not provided
        if (!email) {
            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30) || 'user';
            email = `${slug}@example.com`;
        }
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
        const avatar = this.generateAvatar(initials, color);
        
        this.currentUser = {
            name: name,
            email: email,
            bio: 'Blogger',
            avatar: avatar,
            joinDate: new Date().toISOString().split('T')[0],
            postsCount: 0
        };
        
        this.saveCurrentUser();
        this.applyCurrentUserToUI();
        this.renderQuickUsers();
        this.showNotification(`Switched to ${name}`, 'success');
    }

    // Quick users helpers
    getDefaultQuickUsers() {
        return [
            { name: 'Aishu', email: 'aishu@example.com', color: '#ff6b6b' },
            { name: 'Abi', email: 'abi@example.com', color: '#4ecdc4' },
            { name: 'Caty', email: 'caty@example.com', color: '#45b7d1' },
            { name: 'Swetha', email: 'swetha@example.com', color: '#f9ca24' },
            { name: 'Sri', email: 'sri@example.com', color: '#6c5ce7' },
            { name: 'Mathu', email: 'mathu@example.com', color: '#fd79a8' },
            { name: 'Keertana', email: 'keertana@example.com', color: '#00b894' },
            { name: 'Laya', email: 'laya@example.com', color: '#e17055' }
        ];
    }

    loadQuickUsers() {
        const saved = localStorage.getItem('quickUsers');
        const list = saved ? JSON.parse(saved) : this.getDefaultQuickUsers();
        // attach initials for rendering
        return list.map(u => ({
            ...u,
            initials: u.name.split(' ').map(n => n[0]).join('').toUpperCase()
        }));
    }

    saveQuickUsers() {
        const toSave = this.quickUsers.map(({ name, email, color }) => ({ name, email, color }));
        localStorage.setItem('quickUsers', JSON.stringify(toSave));
    }

    getQuickUsers() {
        return this.quickUsers;
    }

    getColorForName(name) {
        // deterministic color pick from a palette
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#fd79a8', '#00b894', '#e17055'];
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
        return colors[hash % colors.length];
    }

    addQuickUser(name, email) {
        if (!name) return;
        // Generate email if missing
        if (!email) {
            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30) || 'user';
            email = `${slug}@example.com`;
        }
        const color = this.getColorForName(name);
        const user = { name: name.trim(), email: email.trim(), color, initials: name.split(' ').map(n => n[0]).join('').toUpperCase() };
        // Remove any existing with same email to avoid duplicates, then add to front
        this.quickUsers = this.quickUsers.filter(u => u.email.toLowerCase() !== user.email.toLowerCase());
        this.quickUsers.unshift(user);
        if (this.quickUsers.length > 12) this.quickUsers.pop();
        this.saveQuickUsers();
        this.renderQuickUsers();
    }

    // Render quick user cards if grid exists on page
    renderQuickUsers() {
        const grid = document.getElementById('quickUsersGrid');
        if (!grid) return;

        // Render cards with data attributes (no inline JS to avoid quoting issues)
        grid.innerHTML = this.quickUsers.map(u => `
            <div class="user-card" data-email="${u.email}">
                <div class="user-avatar" style="background: ${u.color};">${u.initials}</div>
                <div class="user-info">
                    <h4>${u.name}</h4>
                    <p>${u.email}</p>
                </div>
            </div>
        `).join('');

        // Attach a single click handler (event delegation)
        grid.onclick = (e) => {
            const card = e.target.closest('.user-card');
            if (!card) return;
            const email = card.getAttribute('data-email');
            const user = this.quickUsers.find(u => u.email === email);
            if (user) this.switchUser(user.name, user.email, user.color);
        };
    }

    // Sample posts data - now returns empty array
    getSamplePosts() {
        return [];
    }

    // Load posts from localStorage only - no sample data seeding
    loadPosts() {
        const storedPosts = localStorage.getItem('blogPosts');
        if (storedPosts) {
            this.posts = JSON.parse(storedPosts);
        } else {
            this.posts = [];
        }
    }

    // Save posts to localStorage
    savePosts() {
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));
    }

    // Setup event listeners
    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterPosts(e.target.value);
            });
        }

        // Category filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.filterByCategory(e.target.dataset.category);
                this.updateActiveFilter(e.target);
            });
        });

        // Like button
        const likeBtn = document.getElementById('likeBtn');
        if (likeBtn) {
            likeBtn.addEventListener('click', () => {
                this.toggleLike();
            });
        }

        // Dark mode toggle
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle) {
            darkModeToggle.addEventListener('change', (e) => {
                this.toggleDarkMode(e.target.checked);
            });
        }
    }

    // Initialize dark mode
    initializeDarkMode() {
        const savedTheme = localStorage.getItem('theme');
        const darkModeToggle = document.getElementById('darkModeToggle');
        
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            if (darkModeToggle) darkModeToggle.checked = true;
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            if (darkModeToggle) darkModeToggle.checked = false;
        }
    }

    // Toggle dark mode
    toggleDarkMode(isDark) {
        if (isDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        }
    }

    // Setup scroll to top button
    setupScrollToTop() {
        const scrollToTopBtn = document.getElementById('scrollToTop');
        if (scrollToTopBtn) {
            window.addEventListener('scroll', () => {
                if (window.pageYOffset > 300) {
                    scrollToTopBtn.classList.add('visible');
                } else {
                    scrollToTopBtn.classList.remove('visible');
                }
            });

            scrollToTopBtn.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }
    }

    // Setup mobile menu
    setupMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            // Close menu when clicking on a link
            document.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                });
            });
        }
    }

    // Setup contact form
    setupContactForm() {
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleContactForm(e.target);
            });
        }
    }

    // Handle contact form submission
    handleContactForm(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Simple validation
        if (!data.firstName || !data.lastName || !data.email || !data.subject || !data.message) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            this.showNotification('Please enter a valid email address', 'error');
            return;
        }

        // Simulate form submission
        this.showNotification('Message sent successfully!', 'success');
        form.reset();

        // Show success message
        const successMessage = document.getElementById('successMessage');
        if (successMessage) {
            successMessage.style.display = 'block';
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
        }
    }

    // Setup create post form
    setupCreatePostForm() {
        const createPostForm = document.getElementById('createPostForm');
        if (createPostForm) {
            createPostForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCreatePost(e.target);
            });
        }

        // Setup image upload functionality
        this.setupImageUpload();
    }

    // Setup image upload functionality
    setupImageUpload() {
        const uploadFile = document.getElementById('uploadFile');
        const uploadUrl = document.getElementById('uploadUrl');
        const postImageFile = document.getElementById('postImageFile');
        const postImageUrl = document.getElementById('postImageUrl');
        const imagePreview = document.getElementById('imagePreview');
        const previewImg = document.getElementById('previewImg');

        if (!uploadFile || !uploadUrl) return;

        // Handle radio button changes
        uploadFile.addEventListener('change', () => {
            if (uploadFile.checked) {
                postImageFile.disabled = false;
                postImageUrl.disabled = true;
                postImageUrl.value = '';
            }
        });

        uploadUrl.addEventListener('change', () => {
            if (uploadUrl.checked) {
                postImageFile.disabled = true;
                postImageUrl.disabled = false;
                postImageFile.value = '';
                imagePreview.style.display = 'none';
            }
        });

        // Handle file upload
        if (postImageFile) {
            postImageFile.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        previewImg.src = e.target.result;
                        imagePreview.style.display = 'block';
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Handle URL input
        if (postImageUrl) {
            postImageUrl.addEventListener('input', (e) => {
                const url = e.target.value;
                if (url) {
                    previewImg.src = url;
                    imagePreview.style.display = 'block';
                    previewImg.onerror = () => {
                        imagePreview.style.display = 'none';
                    };
                }
            });
        }
    }

    // Handle create post form
    handleCreatePost(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Get image source
        let imageSource = '';
        const imageType = document.querySelector('input[name="imageType"]:checked')?.value;
        
        if (imageType === 'file') {
            const fileInput = document.getElementById('postImageFile');
            if (fileInput.files[0]) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.createPostWithImage(data, e.target.result);
                };
                reader.readAsDataURL(fileInput.files[0]);
                return;
            } else {
                this.showNotification('Please select an image file', 'error');
                return;
            }
        } else {
            imageSource = document.getElementById('postImageUrl').value;
            if (!imageSource) {
                this.showNotification('Please enter an image URL', 'error');
                return;
            }
        }

        this.createPostWithImage(data, imageSource);
    }

    // Create post with image
    createPostWithImage(data, imageSource) {
        // Validation
        if (!data.title || !data.category || !data.description || !data.content) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        // Create new post
        const newPost = {
            id: Date.now(),
            title: data.title,
            description: data.description,
            content: data.content,
            category: data.category,
            image: imageSource,
            author: this.currentUser.name,
            date: new Date().toISOString().split('T')[0],
            likes: 0,
            comments: []
        };

        this.posts.unshift(newPost);
        this.savePosts();

        this.showNotification('Post created successfully!', 'success');
        document.getElementById('createPostForm').reset();
        document.getElementById('imagePreview').style.display = 'none';

        // Redirect to homepage after a short delay
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    // Preview post
    previewPost() {
        const title = document.getElementById('postTitle').value;
        const category = document.getElementById('postCategory').value;
        const image = document.getElementById('postImage').value;
        const description = document.getElementById('postDescription').value;
        const content = document.getElementById('postContent').value;

        if (!title || !category || !image || !description || !content) {
            this.showNotification('Please fill in all fields to preview', 'error');
            return;
        }

        const previewBody = document.getElementById('previewBody');
        const previewModal = document.getElementById('previewModal');

        previewBody.innerHTML = `
            <div class="post-preview">
                <div class="preview-meta">
                    <span class="preview-category">${category}</span>
                    <span class="preview-date">${new Date().toLocaleDateString()}</span>
                </div>
                <h2 class="preview-title">${title}</h2>
                <div class="preview-image">
                    <img src="${image}" alt="Preview" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px;">
                </div>
                <p class="preview-description">${description}</p>
                <div class="preview-content">${content.replace(/\n/g, '<br>')}</div>
            </div>
        `;

        previewModal.classList.add('active');
    }

    // Close preview
    closePreview() {
        const previewModal = document.getElementById('previewModal');
        if (previewModal) {
            previewModal.classList.remove('active');
        }
    }

    // Load current post (for post.html)
    loadCurrentPost() {
        const urlParams = new URLSearchParams(window.location.search);
        const postId = parseInt(urlParams.get('id'));

        if (postId && window.location.pathname.includes('post.html')) {
            const post = this.posts.find(p => p.id === postId);
            if (post) {
                this.currentPostId = postId;
                this.displayPost(post);
                this.loadComments(postId);
                this.loadLikes(postId);
            } else {
                this.showNotification('Post not found', 'error');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            }
        }
    }

    // Display post content
    displayPost(post) {
        document.getElementById('postTitle').textContent = post.title;
        document.getElementById('postCategory').textContent = post.category;
        document.getElementById('postDate').textContent = new Date(post.date).toLocaleDateString();
        document.getElementById('postAuthor').textContent = post.author;
        const postImage = document.getElementById('postImage');
        postImage.src = post.image;
        postImage.onerror = function() {
            this.src = `https://picsum.photos/800/400?random=${post.id}`;
        };
        document.getElementById('postContent').innerHTML = post.content;

        // If current user's post, use their avatar for author image
        const authorAvatar = document.querySelector('.author-avatar');
        if (authorAvatar && post.author === this.currentUser.name) {
            authorAvatar.src = this.currentUser.avatar || this.defaultAvatar;
            authorAvatar.onerror = () => { authorAvatar.src = this.defaultAvatar; };
        }
    }

    // Display posts on homepage
    displayPosts(posts = this.posts) {
        const postsGrid = document.getElementById('postsGrid');
        const noPosts = document.getElementById('noPosts');

        if (!postsGrid) return;

        if (posts.length === 0) {
            postsGrid.style.display = 'none';
            if (noPosts) noPosts.style.display = 'block';
            return;
        }

        postsGrid.style.display = 'grid';
        if (noPosts) noPosts.style.display = 'none';

        postsGrid.innerHTML = posts.map(post => `
            <div class="post-card" onclick="blogPlatform.viewPost(${post.id})">
                <img src="${post.image}" alt="${post.title}" class="post-card-image" onerror="this.src='https://picsum.photos/800/400?random=${post.id}'">
                <div class="post-card-content">
                    <div class="post-card-header">
                        <span class="post-card-category">${post.category}</span>
                        ${post.author === this.currentUser.name ? `
                            <button class="delete-post-btn" onclick="event.stopPropagation(); blogPlatform.deletePost(${post.id})" title="Delete Post">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                    <h3 class="post-card-title">${post.title}</h3>
                    <p class="post-card-description">${post.description}</p>
                    <div class="post-card-meta">
                        <span>By ${post.author} • ${new Date(post.date).toLocaleDateString()}</span>
                        <a href="#" class="read-more" onclick="event.stopPropagation(); blogPlatform.viewPost(${post.id})">Read More</a>
                    </div>
                </div>
            </div>
        `).join('');

        // Add fade-in animation
        const cards = postsGrid.querySelectorAll('.post-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }

    // View post
    viewPost(postId) {
        window.location.href = `post.html?id=${postId}`;
    }

    // Filter posts by search
    filterPosts(searchTerm) {
        const filteredPosts = this.posts.filter(post => {
            const searchLower = searchTerm.toLowerCase();
            return post.title.toLowerCase().includes(searchLower) ||
                   post.description.toLowerCase().includes(searchLower) ||
                   post.content.toLowerCase().includes(searchLower) ||
                   post.author.toLowerCase().includes(searchLower);
        });

        this.displayPosts(filteredPosts);
    }

    // Filter posts by category
    filterByCategory(category) {
        if (category === 'all') {
            this.displayPosts(this.posts);
        } else {
            const filteredPosts = this.posts.filter(post => post.category === category);
            this.displayPosts(filteredPosts);
        }
    }

    // Update active filter button
    updateActiveFilter(activeButton) {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => btn.classList.remove('active'));
        activeButton.classList.add('active');
    }

    // Setup profile page (no dropdown needed)
    setupProfileDropdown() {
        // Profile dropdown removed - now using dedicated profile page
        // This function is kept for compatibility but does nothing
    }

    // Update user stats
    updateUserStats() {
        const userPosts = this.posts.filter(post => post.author === this.currentUser.name);
        this.currentUser.postsCount = userPosts.length;
        
        // Update profile display
        const profileName = document.querySelector('.profile-name');
        if (profileName) {
            profileName.textContent = this.currentUser.name;
        }
    }

    // Apply current user info to UI (avatars, names, emails)
    applyCurrentUserToUI() {
        // Update all profile name elements
        document.querySelectorAll('.profile-name').forEach(el => {
            el.textContent = this.currentUser.name;
        });

        // Update profile page specific elements
        document.querySelectorAll('.profile-name-large').forEach(el => {
            el.textContent = this.currentUser.name;
        });

        document.querySelectorAll('.profile-email').forEach(el => {
            el.textContent = this.currentUser.email;
        });

        // Update all profile avatars
        const setImg = (img) => {
            if (!img) return;
            img.src = this.currentUser.avatar || this.defaultAvatar;
            img.onerror = () => {
                img.src = this.defaultAvatar;
            };
        };

        document.querySelectorAll('img.profile-avatar').forEach(setImg);
        document.querySelectorAll('#profileAvatarLarge').forEach(setImg);

        // Update comment form avatar on post page
        const commentFormAvatar = document.querySelector('.comment-form .comment-avatar');
        setImg(commentFormAvatar);
    }

    // Show my posts
    showMyPosts() {
        this.isMyPostsFilter = !this.isMyPostsFilter;
        if (this.isMyPostsFilter) {
            const myPosts = this.posts.filter(post => post.author === this.currentUser.name);
            this.displayPosts(myPosts);
            this.showNotification(`Showing your ${myPosts.length} posts`, 'info');
        } else {
            this.displayPosts(this.posts);
            this.showNotification('Showing all posts', 'info');
        }
    }

    // Show profile details
    showProfile() {
        this.showNotification('Profile feature coming soon!', 'info');
    }

    // Show settings
    showSettings() {
        this.showNotification('Settings feature coming soon!', 'info');
    }

    // Delete profile functionality
    deleteProfile() {
        if (confirm('Are you sure you want to delete your profile? This will delete all your posts and cannot be undone.')) {
            // Delete all posts by this user
            this.posts = this.posts.filter(post => post.author !== this.currentUser.name);
            this.savePosts();
            
            // Clear user data (in a real app, you'd delete from server)
            localStorage.removeItem('userProfile');
            
            this.showNotification('Profile deleted successfully!', 'success');
            
            // Redirect to homepage and refresh
            setTimeout(() => {
                window.location.href = 'index.html';
                window.location.reload();
            }, 1500);
        }
    }

    // Logout functionality
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            this.showNotification('Logged out successfully!', 'success');
            // In a real app, you would clear user session here
        }
    }

    // Delete post functionality
    deletePost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        if (confirm(`Are you sure you want to delete "${post.title}"? This action cannot be undone.`)) {
            this.posts = this.posts.filter(p => p.id !== postId);
            this.savePosts();
            this.showNotification('Post deleted successfully!', 'success');
            
            // Refresh the display
            if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
                this.displayPosts();
            } else {
                // If on post page, redirect to homepage
                window.location.href = 'index.html';
            }
        }
    }

    // Toggle like
    toggleLike() {
        if (!this.currentPostId) return;

        const post = this.posts.find(p => p.id === this.currentPostId);
        if (!post) return;

        const likeBtn = document.getElementById('likeBtn');
        const likeCount = document.getElementById('likeCount');

        // Toggle like state
        if (likeBtn.classList.contains('liked')) {
            post.likes--;
            likeBtn.classList.remove('liked');
            likeBtn.querySelector('i').classList.remove('fas');
            likeBtn.querySelector('i').classList.add('far');
        } else {
            post.likes++;
            likeBtn.classList.add('liked');
            likeBtn.querySelector('i').classList.remove('far');
            likeBtn.querySelector('i').classList.add('fas');
        }

        likeCount.textContent = post.likes;
        this.savePosts();
    }

    // Load likes
    loadLikes(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        const likeCount = document.getElementById('likeCount');
        if (likeCount) {
            likeCount.textContent = post.likes;
        }
    }

    // Add comment
    addComment() {
        if (!this.currentPostId) return;

        const commentInput = document.getElementById('commentInput');
        const commentText = commentInput.value.trim();

        if (!commentText) {
            this.showNotification('Please enter a comment', 'error');
            return;
        }

        const post = this.posts.find(p => p.id === this.currentPostId);
        if (!post) return;

        const newComment = {
            id: Date.now(),
            author: this.currentUser.name,
            avatar: this.currentUser.avatar,
            text: commentText,
            date: new Date().toISOString()
        };

        post.comments.push(newComment);
        this.savePosts();

        commentInput.value = '';
        this.loadComments(this.currentPostId);
        this.showNotification('Comment added successfully!', 'success');
    }

    // Load comments
    loadComments(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        const commentsList = document.getElementById('commentsList');
        if (!commentsList) return;

        if (post.comments.length === 0) {
            commentsList.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No comments yet. Be the first to comment!</p>';
            return;
        }

        commentsList.innerHTML = post.comments.map(comment => `
            <div class="comment-item">
                <img src="${comment.avatar || this.defaultAvatar}" alt="Commenter" class="comment-avatar" onerror="this.src='${this.defaultAvatar}'">
                <div class="comment-content">
                    <div class="comment-author">${comment.author}</div>
                    <div class="comment-text">${comment.text}</div>
                    <div class="comment-time">${new Date(comment.date).toLocaleDateString()}</div>
                </div>
            </div>
        `).join('');
    }

    // Share post
    sharePost(platform) {
        const post = this.posts.find(p => p.id === this.currentPostId);
        if (!post) return;

        const url = window.location.href;
        const title = post.title;
        const text = post.description;

        let shareUrl = '';

        switch (platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
                break;
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
                break;
            case 'whatsapp':
                shareUrl = `https://wa.me/?text=${encodeURIComponent(title + ' - ' + url)}`;
                break;
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
        }
    }

    // Copy link
    copyLink() {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            this.showNotification('Link copied to clipboard!', 'success');
        }).catch(() => {
            this.showNotification('Failed to copy link', 'error');
        });
    }

    // Setup smooth scrolling
    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                // Ignore plain '#' which is not a valid selector
                if (!href || href === '#') {
                    e.preventDefault();
                    return;
                }
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success-color)' : type === 'error' ? 'var(--danger-color)' : 'var(--primary-color)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Global functions for HTML onclick handlers
function showMyPosts() {
    blogPlatform.showMyPosts();
}

function addComment() {
    blogPlatform.addComment();
}

function sharePost(platform) {
    blogPlatform.sharePost(platform);
}

function copyLink() {
    blogPlatform.copyLink();
}

function previewPost() {
    blogPlatform.previewPost();
}

function closePreview() {
    blogPlatform.closePreview();
}

// User switching global functions
function switchUser(name, email, color) {
    if (blogPlatform) {
        blogPlatform.switchUser(name, email, color);
    }
}

function setCustomUser() {
    const name = document.getElementById('customUserName').value.trim();
    const email = document.getElementById('customUserEmail').value.trim();
    
    if (!name) {
        if (blogPlatform) {
            blogPlatform.showNotification('Please enter a name', 'error');
        }
        return;
    }
    
    if (window.blogPlatform) {
        // Add to quick users and switch - email is optional
        blogPlatform.addQuickUser(name, email || '');
        blogPlatform.switchUser(name, email || '', blogPlatform.getColorForName(name));
        
        // Clear form
        document.getElementById('customUserName').value = '';
        document.getElementById('customUserEmail').value = '';
    }
}

function clearAllPosts() {
    if (blogPlatform) {
        if (confirm('Are you sure you want to delete ALL posts? This cannot be undone.')) {
            blogPlatform.posts = [];
            blogPlatform.savePosts();
            blogPlatform.showNotification('All posts deleted', 'success');
        }
    }
}

// Initialize the blog platform when DOM is loaded
let blogPlatform;
document.addEventListener('DOMContentLoaded', () => {
    blogPlatform = new BlogPlatform();
    window.blogPlatform = blogPlatform;
    
    // Display posts on homepage
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        blogPlatform.displayPosts();
    }

    // Ensure user info applied after initial render
    setTimeout(() => {
        blogPlatform.applyCurrentUserToUI();
    }, 0);
});

// Handle page visibility change to refresh data
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && blogPlatform) {
        blogPlatform.loadPosts();
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
            blogPlatform.displayPosts();
        }
    }
});
