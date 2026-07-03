/* ===================================
   محمد الورافي - الإمبراطور متعهد حفلات
   Script with Audio Player
   =================================== */

// ===== Configuration =====
const CONFIG = {
    siteName: 'محمد الورافي - الإمبراطور متعهد حفلات للشيلات',
    siteUrl: window.location.href,
    phone: '+967775552267',
    social: {
        twitter: 'alambrator_8',
        instagram: 'alambrator_8',
        facebook: 'alambrator.events',
    }
};

// ===== Default Shilat Data =====
const DEFAULT_SHILAT = [
    { id: 1, name: 'شيلة عيد ميلاد', year: '2026', duration: '4:32', listens: '12K', isNew: true, videoUrl: null },
    { id: 2, name: 'شيلة مدح', year: '2026', duration: '3:45', listens: '8.5K', isNew: true, videoUrl: null },
    { id: 3, name: 'شيلة رثاء', year: '2025', duration: '5:10', listens: '15K', isNew: false, videoUrl: null },
    { id: 4, name: 'شيلة أعراس', year: '2025', duration: '6:20', listens: '25K', isNew: true, videoUrl: null },
];

// ===== State =====
let shilatData = [];
let currentAudio = null;
let currentPlayingId = null;

// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
    loadShilatData();
    renderGallery();
    initNavbar();
    initMobileMenu();
    initScrollAnimations();
    initParticles();
    initCounters();
    initSmoothScroll();
    initAdminTrigger();
    initAdminForms();
});

// ===== Load Shilat Data from Firestore (real-time) =====
function loadShilatData() {
    // Show loading state
    const grid = document.getElementById('galleryGrid');
    if (grid) grid.innerHTML = '<div style="text-align:center;padding:40px;color:var(--gold)"><i class="fas fa-spinner fa-spin fa-2x"></i><p style="margin-top:15px">جاري تحميل الشيلات...</p></div>';

    // Listen for real-time updates from Firestore
    shilatCollection.orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
        if (snapshot.empty) {
            // Seed default data if Firestore is empty
            seedDefaultData();
            return;
        }
        shilatData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        renderGallery();
        // Update admin list if open
        if (document.getElementById('adminOverlay')?.classList.contains('active')) {
            renderAdminList();
        }
    }, (error) => {
        console.error('Firestore error:', error);
        showToast('⚠️ يتعذر الاتصال بقاعدة البيانات، جاري استخدام البيانات المحلية');
        // Fallback to localStorage
        const saved = localStorage.getItem('shilatData');
        if (saved) {
            shilatData = JSON.parse(saved);
        } else {
            shilatData = [...DEFAULT_SHILAT];
        }
        renderGallery();
    });
}

// Seed default shilat into Firestore
async function seedDefaultData() {
    try {
        for (const shilat of DEFAULT_SHILAT) {
            await shilatCollection.add({
                name: shilat.name,
                year: shilat.year,
                duration: shilat.duration,
                listens: shilat.listens,
                isNew: shilat.isNew,
                videoUrl: null,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
    } catch (e) {
        console.error('Error seeding data:', e);
    }
}

// Save is no longer needed as a batch - each operation writes directly to Firestore

function getNextId() {
    if (shilatData.length === 0) return 1;
    return Math.max(...shilatData.map(s => s.id)) + 1;
}

// ===== Extract YouTube Video ID from URL =====
function extractYouTubeId(url) {
    if (!url) return null;
    const patterns = [
        /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
        /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
    ];
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }
    return null;
}

// ===== Render Gallery from Data =====
function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    // Stop any currently playing audio
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
        currentPlayingId = null;
    }

    grid.innerHTML = '';

    if (shilatData.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align:center; padding:60px 20px; color:var(--text-secondary)">
                <i class="fas fa-music" style="font-size:3rem; color:var(--gold); margin-bottom:15px; display:block;"></i>
                <p>لا توجد شيلات حالياً</p>
            </div>
        `;
        return;
    }

    shilatData.forEach(shilat => {
        const card = createShilatCard(shilat);
        grid.appendChild(card);
    });

    // Re-init scroll animations for new cards
    initScrollAnimations();
}

function generateWaveformBars() {
    const heights = [];
    for (let i = 0; i < 20; i++) {
        heights.push(8 + Math.floor(Math.random() * 28));
    }
    return heights.map(h => `<span style="height:${h}px"></span>`).join('');
}

function createShilatCard(shilat) {
    const card = document.createElement('div');
    card.className = 'shilat-card animate-on-scroll';
    card.dataset.id = shilat.id;

    const newBadge = shilat.isNew ? '<span class="new-badge">جديد</span>' : '';
    const escapedName = escapeHtml(shilat.name);
    const shareText = `استمع ل${escapedName} من الإمبراطور متعهد حفلات - محمد الورافي`;

    // Video section - YouTube embed or waveform placeholder
    let videoSection;
    const youtubeId = extractYouTubeId(shilat.videoUrl);
    if (youtubeId) {
        videoSection = `
            <div class="shilat-video">
                <iframe 
                    src="https://www.youtube.com/embed/${youtubeId}" 
                    frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowfullscreen
                    loading="lazy"
                    title="${escapedName}">
                </iframe>
            </div>
        `;
    } else {
        videoSection = `
            <div class="shilat-thumbnail">
                <div class="shilat-waveform">
                    ${generateWaveformBars()}
                </div>
                <div class="no-video-overlay">
                    <i class="fab fa-youtube" style="font-size:2.5rem; color:#FF0000;"></i>
                    <p>لم يتم إضافة فيديو بعد</p>
                </div>
            </div>
        `;
    }

    card.innerHTML = `
        ${newBadge}
        ${videoSection}
        <div class="shilat-info">
            <h3 class="shilat-title">${escapedName}</h3>
            <div class="shilat-meta">
                <span><i class="fas fa-calendar-alt"></i> ${escapeHtml(shilat.year)}</span>
                <span><i class="fas fa-clock"></i> ${escapeHtml(shilat.duration)}</span>
                <span><i class="fas fa-headphones"></i> ${escapeHtml(shilat.listens)}</span>
            </div>
            <div class="shilat-actions">
                <button class="share-btn twitter" onclick="shareContent('twitter', '${escapedName}', '${shareText}')">
                    <i class="fab fa-x-twitter"></i> مشاركة
                </button>
                <button class="share-btn facebook" onclick="shareContent('facebook', '${escapedName}', '${shareText}')">
                    <i class="fab fa-facebook-f"></i> مشاركة
                </button>
                <button class="share-btn whatsapp" onclick="shareContent('whatsapp', '${escapedName}', '${shareText}')">
                    <i class="fab fa-whatsapp"></i> مشاركة
                </button>
                <button class="share-btn instagram" onclick="shareContent('instagram', '${escapedName}', '${shareText}')">
                    <i class="fab fa-instagram"></i> مشاركة
                </button>
                <button class="share-btn tiktok" onclick="shareContent('tiktok', '${escapedName}', '${shareText}')">
                    <i class="fab fa-tiktok"></i> مشاركة
                </button>
                <button class="share-btn telegram" onclick="shareContent('telegram', '${escapedName}', '${shareText}')">
                    <i class="fab fa-telegram-plane"></i> مشاركة
                </button>
                <button class="share-btn snapchat" onclick="shareContent('snapchat', '${escapedName}', '${shareText}')">
                    <i class="fab fa-snapchat-ghost"></i> مشاركة
                </button>
                <button class="share-btn youtube" onclick="shareContent('youtube', '${escapedName}', '${shareText}')">
                    <i class="fab fa-youtube"></i> مشاهدة
                </button>
            </div>
        </div>
    `;

    return card;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Audio Player Functions =====
function toggleAudio(id) {
    const shilat = shilatData.find(s => s.id === id);
    if (!shilat || !shilat.audioUrl) {
        showToast('⚠️ لم يتم رفع ملف صوتي لهذه الشيلة');
        return;
    }

    // If clicking on the same shilat that's currently playing
    if (currentPlayingId === id && currentAudio) {
        if (currentAudio.paused) {
            currentAudio.play();
            updatePlayIcons(id, true);
        } else {
            currentAudio.pause();
            updatePlayIcons(id, false);
        }
        return;
    }

    // Stop any currently playing audio
    if (currentAudio) {
        currentAudio.pause();
        updatePlayIcons(currentPlayingId, false);
    }

    // Create new audio
    currentAudio = new Audio(shilat.audioUrl);
    currentPlayingId = id;

    // Set up events
    currentAudio.addEventListener('loadedmetadata', () => {
        const totalEl = document.getElementById(`totalTime-${id}`);
        if (totalEl) totalEl.textContent = formatTime(currentAudio.duration);
    });

    currentAudio.addEventListener('timeupdate', () => {
        const progressFill = document.getElementById(`progressFill-${id}`);
        const currentTimeEl = document.getElementById(`currentTime-${id}`);
        
        if (progressFill && currentAudio.duration) {
            const percent = (currentAudio.currentTime / currentAudio.duration) * 100;
            progressFill.style.width = percent + '%';
        }
        if (currentTimeEl) {
            currentTimeEl.textContent = formatTime(currentAudio.currentTime);
        }
    });

    currentAudio.addEventListener('ended', () => {
        updatePlayIcons(id, false);
        const progressFill = document.getElementById(`progressFill-${id}`);
        if (progressFill) progressFill.style.width = '0%';
        const currentTimeEl = document.getElementById(`currentTime-${id}`);
        if (currentTimeEl) currentTimeEl.textContent = '0:00';
        currentPlayingId = null;
    });

    currentAudio.play();
    updatePlayIcons(id, true);
    showToast(`🎤 جاري تشغيل: ${shilat.name}`);
}

function seekAudio(event, id) {
    if (!currentAudio || currentPlayingId !== id) return;
    
    const bar = event.currentTarget;
    const rect = bar.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percent = clickX / rect.width;
    currentAudio.currentTime = percent * currentAudio.duration;
}

function updatePlayIcons(id, isPlaying) {
    const icon = isPlaying ? 'fa-pause' : 'fa-play';
    const removeIcon = isPlaying ? 'fa-play' : 'fa-pause';

    // Update player button
    const playBtn = document.getElementById(`playBtn-${id}`);
    if (playBtn) {
        const btnIcon = playBtn.querySelector('i');
        if (btnIcon) { btnIcon.classList.remove(removeIcon); btnIcon.classList.add(icon); }
    }

    // Update overlay button
    const overlayIcon = document.getElementById(`overlayIcon-${id}`);
    if (overlayIcon) { overlayIcon.classList.remove(removeIcon); overlayIcon.classList.add(icon); }
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ===== Admin Trigger: Click on navbar name to open login =====
function initAdminTrigger() {
    const navLogoSpan = document.querySelector('.nav-logo span');
    if (!navLogoSpan) return;

    let clickCount = 0;
    let clickTimer = null;

    navLogoSpan.style.cursor = 'pointer';
    navLogoSpan.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clickCount++;

        if (clickTimer) clearTimeout(clickTimer);
        clickTimer = setTimeout(() => { clickCount = 0; }, 2000);

        if (clickCount >= 3) {
            clickCount = 0;
            clearTimeout(clickTimer);
            // Check if already logged in
            if (auth.currentUser) {
                openAdmin();
            } else {
                openLogin();
            }
        }
    });

    // Login form submit
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            const submitBtn = document.getElementById('loginSubmitBtn');
            const errorDiv = document.getElementById('loginError');
            const errorMsg = document.getElementById('loginErrorMsg');

            // Hide previous errors
            errorDiv.style.display = 'none';
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحقق...';

            try {
                await auth.signInWithEmailAndPassword(email, password);
                closeLogin();
                openAdmin();
                showToast('✅ تم تسجيل الدخول بنجاح!');
                loginForm.reset();
            } catch (error) {
                errorDiv.style.display = 'flex';
                switch (error.code) {
                    case 'auth/user-not-found':
                        errorMsg.textContent = 'البريد الإلكتروني غير مسجل';
                        break;
                    case 'auth/wrong-password':
                        errorMsg.textContent = 'كلمة المرور غير صحيحة';
                        break;
                    case 'auth/invalid-email':
                        errorMsg.textContent = 'البريد الإلكتروني غير صحيح';
                        break;
                    case 'auth/too-many-requests':
                        errorMsg.textContent = 'محاولات كثيرة، حاول لاحقاً';
                        break;
                    default:
                        errorMsg.textContent = 'خطأ في تسجيل الدخول: ' + error.message;
                }
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> تسجيل الدخول';
            }
        });
    }
}

// ===== Login Modal =====
function openLogin() {
    document.getElementById('loginOverlay').classList.add('active');
    document.getElementById('loginError').style.display = 'none';
    setTimeout(() => document.getElementById('loginEmail').focus(), 300);
}

function closeLogin() {
    document.getElementById('loginOverlay').classList.remove('active');
}

function togglePasswordVisibility() {
    const input = document.getElementById('loginPassword');
    const icon = document.querySelector('.toggle-password i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

function adminLogout() {
    auth.signOut().then(() => {
        closeAdmin();
        showToast('👋 تم تسجيل الخروج');
    });
}

// ===== Admin Panel =====
function openAdmin() {
    // Only allow if authenticated
    if (!auth.currentUser) {
        openLogin();
        return;
    }
    const overlay = document.getElementById('adminOverlay');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    renderAdminList();
}

function closeAdmin() {
    const overlay = document.getElementById('adminOverlay');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function renderAdminList() {
    const list = document.getElementById('adminShilatList');
    if (!list) return;

    if (shilatData.length === 0) {
        list.innerHTML = `
            <div class="admin-empty">
                <i class="fas fa-music"></i>
                <p>لا توجد شيلات حالياً. أضف شيلة جديدة!</p>
            </div>
        `;
        return;
    }

    list.innerHTML = shilatData.map(shilat => `
        <div class="admin-shilat-item" data-id="${shilat.id}">
            <div class="admin-shilat-info">
                <span class="name">
                    ${shilat.isNew ? '<i class="fas fa-star" style="color:var(--gold);font-size:0.7rem;margin-left:4px"></i>' : ''}
                    ${escapeHtml(shilat.name)}
                    ${shilat.videoUrl ? '<i class="fab fa-youtube" style="color:#FF0000;font-size:0.7rem;margin-right:5px" title="يحتوي على فيديو"></i>' : '<i class="fab fa-youtube" style="color:var(--text-muted);font-size:0.7rem;margin-right:5px" title="بدون فيديو"></i>'}
                </span>
                <span class="meta">${shilat.year} • ${shilat.duration} • ${shilat.listens} استماع</span>
            </div>
            <div class="admin-shilat-actions">
                <button class="admin-action-btn edit-btn" onclick="openEditModal('${shilat.id}')" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="admin-action-btn delete-btn" onclick="deleteShilat('${shilat.id}')" title="حذف">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function initAdminForms() {
    // Add form
    const addForm = document.getElementById('addShilatForm');
    if (addForm) {
        addForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('shilatName').value.trim();
            const year = document.getElementById('shilatYear').value.trim() || '2026';
            const duration = document.getElementById('shilatDuration').value.trim() || '0:00';
            const listens = document.getElementById('shilatListens').value.trim() || '0';
            const isNew = document.getElementById('shilatIsNew').checked;
            const videoUrl = document.getElementById('shilatVideo').value.trim();

            if (!name) {
                showToast('❌ يرجى إدخال اسم الشيلة');
                return;
            }

            // Validate YouTube URL if provided
            if (videoUrl && !extractYouTubeId(videoUrl)) {
                showToast('❌ رابط يوتيوب غير صحيح! تأكد من الرابط');
                return;
            }

            // Show loading indicator
            const submitBtn = addForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإضافة...';
            submitBtn.disabled = true;

            try {
                await shilatCollection.add({
                    name,
                    year,
                    duration,
                    listens,
                    isNew,
                    videoUrl: videoUrl || null,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });

                // Reset form
                addForm.reset();
                document.getElementById('shilatIsNew').checked = true;
                document.getElementById('shilatYear').value = '2026';

                showToast(`✅ تم إضافة "${name}" بنجاح!`);
            } catch (err) {
                console.error('Error adding shilat:', err);
                showToast('❌ حدث خطأ أثناء الإضافة: ' + err.message);
            }

            // Restore button
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        });
    }

    // Edit form
    const editForm = document.getElementById('editShilatForm');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const id = document.getElementById('editShilatId').value;
            const name = document.getElementById('editShilatName').value.trim();
            const year = document.getElementById('editShilatYear').value.trim();
            const duration = document.getElementById('editShilatDuration').value.trim();
            const listens = document.getElementById('editShilatListens').value.trim();
            const isNew = document.getElementById('editShilatIsNew').checked;
            const videoUrl = document.getElementById('editShilatVideo').value.trim();

            if (!name) {
                showToast('❌ يرجى إدخال اسم الشيلة');
                return;
            }

            // Validate YouTube URL if provided
            if (videoUrl && !extractYouTubeId(videoUrl)) {
                showToast('❌ رابط يوتيوب غير صحيح! تأكد من الرابط');
                return;
            }

            // Show loading indicator
            const submitBtn = editForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التعديل...';
            submitBtn.disabled = true;

            try {
                await shilatCollection.doc(id).update({
                    name, year, duration, listens, isNew,
                    videoUrl: videoUrl || null
                });
                closeEditModal();
                showToast(`✅ تم تعديل "${name}" بنجاح!`);
            } catch (err) {
                console.error('Error updating shilat:', err);
                showToast('❌ حدث خطأ أثناء التعديل: ' + err.message);
            }

            // Restore button
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        });
    }
}

// ===== Edit Modal =====
function openEditModal(id) {
    const shilat = shilatData.find(s => s.id === id);
    if (!shilat) return;

    document.getElementById('editShilatId').value = shilat.id;
    document.getElementById('editShilatName').value = shilat.name;
    document.getElementById('editShilatYear').value = shilat.year;
    document.getElementById('editShilatDuration').value = shilat.duration;
    document.getElementById('editShilatListens').value = shilat.listens;
    document.getElementById('editShilatIsNew').checked = shilat.isNew;
    document.getElementById('editShilatVideo').value = shilat.videoUrl || '';
    
    // Show video status
    const audioStatus = document.getElementById('editAudioStatus');
    if (audioStatus) {
        audioStatus.textContent = shilat.videoUrl ? '🎬 يوجد فيديو حالي (يمكنك تغيير الرابط)' : '⚠️ لا يوجد فيديو';
    }

    document.getElementById('editOverlay').classList.add('active');
}

function closeEditModal() {
    document.getElementById('editOverlay').classList.remove('active');
}

// ===== Delete Shilat =====
async function deleteShilat(id) {
    const shilat = shilatData.find(s => s.id === id);
    if (!shilat) return;

    if (confirm(`هل أنت متأكد من حذف "${shilat.name}"؟`)) {
        // Stop audio if this shilat is playing
        if (currentPlayingId === id && currentAudio) {
            currentAudio.pause();
            currentAudio = null;
            currentPlayingId = null;
        }

        try {
            // Delete from Firestore
            await shilatCollection.doc(id).delete();
            showToast(`🗑️ تم حذف "${shilat.name}"`);
        } catch (err) {
            console.error('Error deleting shilat:', err);
            showToast('❌ حدث خطأ أثناء الحذف: ' + err.message);
        }
    }
}

// ===== Navbar Scroll Effect =====
function initNavbar() {
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link
        const sections = document.querySelectorAll('section[id]');
        sections.forEach(section => {
            const top = section.offsetTop - 100;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            
            if (currentScroll >= top && currentScroll < top + height) {
                document.querySelectorAll('.nav-links a').forEach(a => {
                    a.classList.remove('active');
                    if (a.getAttribute('href') === '#' + id) {
                        a.classList.add('active');
                    }
                });
            }
        });
    });
}

// ===== Mobile Menu =====
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    btn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        btn.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            btn.classList.remove('active');
        });
    });

    document.addEventListener('click', (e) => {
        if (!navLinks.contains(e.target) && !btn.contains(e.target)) {
            navLinks.classList.remove('active');
            btn.classList.remove('active');
        }
    });
}

// ===== Scroll Animations =====
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.animate-on-scroll:not(.visible)').forEach(el => {
        observer.observe(el);
    });
}

// ===== Floating Particles =====
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    for (let i = 0; i < 25; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (4 + Math.random() * 4) + 's';
        particle.style.width = (2 + Math.random() * 4) + 'px';
        particle.style.height = particle.style.width;
        particle.style.opacity = 0.1 + Math.random() * 0.3;
        container.appendChild(particle);
    }
}

// ===== Counter Animation =====
function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                animateCounter(counter, parseInt(counter.dataset.count));
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 2000 / 60);
}

// ===== Smooth Scroll =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                window.scrollTo({
                    top: targetEl.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== Social Sharing =====
function shareContent(platform, title, description) {
    const url = CONFIG.siteUrl;
    const text = `🎤 ${title}\n${description}\n\n🔗 الإمبراطور متعهد حفلات للشيلات`;
    
    if (navigator.share && /mobile|android|iphone/i.test(navigator.userAgent)) {
        navigator.share({ title, text: description, url }).catch(() => {
            shareToPlatform(platform, title, text, url);
        });
        return;
    }
    shareToPlatform(platform, title, text, url);
}

function shareToPlatform(platform, title, text, url) {
    let shareUrl = '';

    switch (platform) {
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
            break;
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
            break;
        case 'whatsapp':
            shareUrl = `https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`;
            break;
        case 'telegram':
            shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
            break;
        case 'instagram':
            copyToClipboard(url);
            showToast('تم نسخ الرابط! يمكنك لصقه في إنستغرام 📋');
            return;
        case 'tiktok':
            copyToClipboard(url);
            showToast('تم نسخ الرابط! يمكنك لصقه في تيك توك 📋');
            return;
        case 'snapchat':
            copyToClipboard(url);
            showToast('تم نسخ الرابط! يمكنك لصقه في سناب شات 📋');
            return;
        case 'youtube':
            shareUrl = `https://www.youtube.com/@alambrator_r`;
            break;
            return;
        default:
            return;
    }
    window.open(shareUrl, '_blank', 'width=600,height=400,scrollbars=yes');
}

function shareAll() {
    const text = `🎤 الإمبراطور متعهد حفلات للشيلات - محمد الورافي\n\nاستمع لأحدث الشيلات\n\n🔗 ${CONFIG.siteUrl}`;
    
    if (navigator.share) {
        navigator.share({ title: CONFIG.siteName, text: 'استمع لأحدث الشيلات من الإمبراطور متعهد حفلات', url: CONFIG.siteUrl }).catch(() => {
            openAllShareWindows(text);
        });
    } else {
        openAllShareWindows(text);
    }
}

function openAllShareWindows(text) {
    const url = CONFIG.siteUrl;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400');
    setTimeout(() => { window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400'); }, 500);
    setTimeout(() => { window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank', 'width=600,height=400'); }, 1000);
    setTimeout(() => { copyToClipboard(url); showToast('تم النشر على جميع المنصات! 🎉'); }, 1500);
}

function sharePageTo(platform) {
    shareContent(platform, CONFIG.siteName, `استمع لأحدث الشيلات من الإمبراطور متعهد حفلات في اليمن`);
    toggleFloatingShare();
}

// ===== Floating Share Toggle =====
function toggleFloatingShare() {
    document.getElementById('floatingShare').classList.toggle('active');
}

document.addEventListener('click', (e) => {
    const fs = document.getElementById('floatingShare');
    if (fs && !fs.contains(e.target)) fs.classList.remove('active');
});

// ===== Utility =====
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    try { document.execCommand('copy'); } catch(e) {}
    document.body.removeChild(ta);
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const msg = document.getElementById('toastMessage');
    msg.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

// ===== Booking Form =====
function initBookingForm() {
    const bookingForm = document.getElementById('bookingForm');
    if (!bookingForm) return;

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('bookingName').value.trim();
        const phone = document.getElementById('bookingPhone').value.trim();
        const service = document.getElementById('bookingService').value;
        const date = document.getElementById('bookingDate').value;
        const notes = document.getElementById('bookingNotes').value.trim();

        // Build WhatsApp message
        let message = `🎤 *طلب حجز جديد*\n\n`;
        message += `👤 *الاسم:* ${name}\n`;
        message += `📱 *الجوال:* ${phone}\n`;
        message += `🎵 *الخدمة:* ${service}\n`;
        if (date) message += `📅 *التاريخ:* ${date}\n`;
        if (notes) message += `📝 *ملاحظات:* ${notes}\n`;
        message += `\n_تم الإرسال من الموقع الرسمي_`;

        const encodedMsg = encodeURIComponent(message);
        
        // Open two WhatsApp tabs/windows, one for each number
        const whatsappUrl1 = `https://wa.me/967775552267?text=${encodedMsg}`;
        const whatsappUrl2 = `https://wa.me/967770003661?text=${encodedMsg}`;
        
        window.open(whatsappUrl1, '_blank');
        setTimeout(() => {
            window.open(whatsappUrl2, '_blank');
        }, 500);

        showToast('✅ جاري فتح الواتساب...');
        bookingForm.reset();
    });
}

// Initialize booking form
document.addEventListener('DOMContentLoaded', () => {
    initBookingForm();
});

// ===== Close modals =====
document.addEventListener('click', (e) => {
    if (e.target.id === 'adminOverlay') closeAdmin();
    if (e.target.id === 'editOverlay') closeEditModal();
    if (e.target.id === 'loginOverlay') closeLogin();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeAdmin(); closeEditModal(); closeLogin(); }
});
