// Retail Space Planning - NVIDIA Omniverse Integration
// Interactive functionality and UI enhancements

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeWorkspace();
    initializeViewportControls();
    initializePropertyControls();
    initializeProjectManagement();
    addScrollEffects();
    initializeCTAButtons();
});

// Navigation functionality
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Navbar background on scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 14, 39, 0.95)';
        } else {
            navbar.style.background = 'rgba(10, 14, 39, 0.8)';
        }
    });
}

// Workspace initialization
function initializeWorkspace() {
    const viewport = document.querySelector('.viewport');

    if (viewport) {
        // Simulate viewport activity
        viewport.addEventListener('mouseenter', function() {
            this.style.borderColor = 'rgba(118, 185, 0, 0.3)';
        });

        viewport.addEventListener('mouseleave', function() {
            this.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        });

        // Initialize viewport button
        const initButton = document.querySelector('.placeholder-content .btn-primary');
        if (initButton) {
            initButton.addEventListener('click', function() {
                initializeOmniverseViewport();
            });
        }
    }
}

// Viewport controls functionality
function initializeViewportControls() {
    const controlBtns = document.querySelectorAll('.control-btn');

    controlBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons in the same group
            const group = this.closest('.control-group');
            if (group) {
                group.querySelectorAll('.control-btn').forEach(b => {
                    b.classList.remove('active');
                });
            }

            // Add active class to clicked button
            this.classList.add('active');

            // Log the action (in production, this would trigger actual tool behavior)
            const title = this.getAttribute('title');
            console.log(`Activated tool: ${title}`);
            updateViewportStats();
        });
    });
}

// Property controls functionality
function initializePropertyControls() {
    const propertyInputs = document.querySelectorAll('.property-field input');

    propertyInputs.forEach(input => {
        input.addEventListener('change', function() {
            const label = this.parentElement.querySelector('label');
            const axis = label ? label.textContent : '';
            const value = this.value;

            console.log(`Property changed: ${axis} = ${value}`);
            updateViewportStats();

            // Add visual feedback
            this.style.borderColor = 'var(--primary)';
            setTimeout(() => {
                this.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            }, 300);
        });

        // Handle increment/decrement with arrow keys
        input.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                const step = parseFloat(this.step) || 1;
                const currentValue = parseFloat(this.value) || 0;

                if (e.key === 'ArrowUp') {
                    this.value = (currentValue + step).toFixed(2);
                } else {
                    this.value = (currentValue - step).toFixed(2);
                }

                this.dispatchEvent(new Event('change'));
            }
        });
    });
}

// Project management functionality
function initializeProjectManagement() {
    const projectItems = document.querySelectorAll('.project-item');

    projectItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all projects
            projectItems.forEach(p => p.classList.remove('active'));

            // Add active class to clicked project
            this.classList.add('active');

            // Get project info
            const projectName = this.querySelector('.project-name').textContent;
            console.log(`Loaded project: ${projectName}`);

            // Animate viewport to show loading
            loadProject(projectName);
        });
    });

    // Asset category selection
    const categoryItems = document.querySelectorAll('.category-item');
    categoryItems.forEach(item => {
        item.addEventListener('click', function() {
            const category = this.textContent;
            console.log(`Loading assets: ${category}`);
            loadAssetCategory(category);
        });
    });
}

// Load project functionality
function loadProject(projectName) {
    const viewport = document.querySelector('.viewport');
    const stats = document.querySelectorAll('.viewport-stats .stat span');

    // Show loading animation
    viewport.style.opacity = '0.5';

    setTimeout(() => {
        viewport.style.opacity = '1';

        // Update stats based on project
        if (stats.length >= 4) {
            stats[0].textContent = Math.floor(Math.random() * 50 + 20); // Objects
            stats[1].textContent = (Math.random() * 5 + 1).toFixed(1) + 'M'; // Triangles
            stats[2].textContent = '60'; // FPS
            stats[3].textContent = 'RTX ON'; // Render mode
        }

        console.log(`Project "${projectName}" loaded successfully`);
    }, 500);
}

// Load asset category
function loadAssetCategory(category) {
    console.log(`Displaying ${category} assets from Omniverse Nucleus`);

    // In a real implementation, this would:
    // 1. Query Omniverse Nucleus for assets in the category
    // 2. Display asset thumbnails
    // 3. Allow drag-and-drop into the viewport

    // Show visual feedback
    const categoryElement = event.target;
    categoryElement.style.transform = 'scale(0.95)';
    setTimeout(() => {
        categoryElement.style.transform = 'scale(1)';
    }, 100);
}

// Update viewport statistics
function updateViewportStats() {
    const stats = document.querySelectorAll('.viewport-stats .stat span');

    if (stats.length >= 4) {
        // Simulate minor changes in stats
        const objects = parseInt(stats[0].textContent) || 24;
        stats[0].textContent = objects + Math.floor(Math.random() * 3 - 1);

        // Keep FPS at 60
        stats[2].textContent = '60';
    }
}

// Initialize Omniverse viewport
function initializeOmniverseViewport() {
    const placeholderContent = document.querySelector('.placeholder-content');
    const viewport = document.querySelector('.viewport');

    // Show loading state
    placeholderContent.innerHTML = `
        <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" opacity="0.3"/>
            <path d="M12 2 A 10 10 0 0 1 22 12" stroke="currentColor" stroke-width="2">
                <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 12 12"
                    to="360 12 12"
                    dur="1s"
                    repeatCount="indefinite"/>
            </path>
        </svg>
        <h3>Connecting to Omniverse...</h3>
        <p>Initializing USD stage and RTX renderer</p>
    `;

    // Simulate connection delay
    setTimeout(() => {
        placeholderContent.innerHTML = `
            <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2"/>
                <path d="M2 17L12 22L22 17M2 12L12 17L22 12" stroke="currentColor" stroke-width="2"/>
            </svg>
            <h3>Omniverse Viewport Active</h3>
            <p>Real-time RTX rendering enabled</p>
            <div style="margin-top: 1rem; color: var(--primary); font-weight: 600;">
                ✓ Connected to Nucleus
            </div>
        `;

        viewport.style.borderColor = 'rgba(118, 185, 0, 0.5)';

        console.log('Omniverse viewport initialized successfully');
    }, 2000);
}

// Scroll effects and animations
function addScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe feature cards
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s`;
        observer.observe(card);
    });

    // Observe tool cards
    const toolCards = document.querySelectorAll('.tool-card');
    toolCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s`;
        observer.observe(card);
    });
}

// CTA buttons functionality
function initializeCTAButtons() {
    const ctaButtons = document.querySelectorAll('.cta-buttons .btn-primary, .cta-buttons .btn-secondary');
    const heroButtons = document.querySelectorAll('.hero-buttons .btn-primary, .hero-buttons .btn-secondary');

    const allButtons = [...ctaButtons, ...heroButtons];

    allButtons.forEach(button => {
        button.addEventListener('click', function() {
            const buttonText = this.textContent.trim();

            switch(buttonText) {
                case 'Launch Omniverse':
                case 'Get Started':
                case 'Start Free Trial':
                    launchOmniverse();
                    break;
                case 'Watch Demo':
                    playDemo();
                    break;
                case 'Schedule Demo':
                    scheduleDemo();
                    break;
                default:
                    console.log(`Button clicked: ${buttonText}`);
            }
        });
    });
}

// Launch Omniverse functionality
function launchOmniverse() {
    console.log('Launching NVIDIA Omniverse...');

    // In production, this would:
    // 1. Check if Omniverse is installed
    // 2. Launch the Omniverse application
    // 3. Open the retail space planning extension
    // 4. Establish connection with Nucleus server

    alert('In a production environment, this would launch NVIDIA Omniverse with the Retail Space Planning extension.');
}

// Play demo functionality
function playDemo() {
    console.log('Playing demonstration video...');

    // In production, this would:
    // 1. Open a modal with embedded video
    // 2. Play demonstration of features

    alert('Demo video would play here, showcasing Omniverse retail planning features.');
}

// Schedule demo functionality
function scheduleDemo() {
    console.log('Opening demo scheduler...');

    // In production, this would:
    // 1. Open a scheduling interface
    // 2. Allow user to book a live demo session

    alert('Demo scheduling interface would appear here.');
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + S to save (prevent default browser behavior)
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveProject();
    }

    // Ctrl/Cmd + Z to undo
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        undo();
    }

    // Ctrl/Cmd + Shift + Z to redo
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z') {
        e.preventDefault();
        redo();
    }

    // Delete key to remove selected object
    if (e.key === 'Delete' || e.key === 'Backspace') {
        const activeElement = document.activeElement;
        if (activeElement.tagName !== 'INPUT' && activeElement.tagName !== 'TEXTAREA') {
            e.preventDefault();
            deleteSelectedObject();
        }
    }
});

// Save project
function saveProject() {
    console.log('Saving project to Omniverse Nucleus...');

    // Show save confirmation
    const notification = createNotification('Project saved successfully', 'success');
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Undo functionality
function undo() {
    console.log('Undo last action');
    updateViewportStats();
}

// Redo functionality
function redo() {
    console.log('Redo last action');
    updateViewportStats();
}

// Delete selected object
function deleteSelectedObject() {
    console.log('Delete selected object');
    updateViewportStats();
}

// Create notification
function createNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: ${type === 'success' ? 'var(--primary)' : 'var(--dark-card)'};
        color: var(--white);
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;

    return notification;
}

// Add slide-in animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Performance monitoring
let lastFrameTime = performance.now();
let frameCount = 0;

function monitorPerformance() {
    const currentTime = performance.now();
    frameCount++;

    if (currentTime >= lastFrameTime + 1000) {
        const fps = Math.round(frameCount * 1000 / (currentTime - lastFrameTime));

        // Update FPS display
        const fpsDisplay = document.querySelector('.viewport-stats .stat:nth-child(3) span');
        if (fpsDisplay) {
            fpsDisplay.textContent = fps;
        }

        frameCount = 0;
        lastFrameTime = currentTime;
    }

    requestAnimationFrame(monitorPerformance);
}

// Start performance monitoring
monitorPerformance();

// Console welcome message
console.log('%c🚀 Retail Space Planning - NVIDIA Omniverse', 'font-size: 16px; font-weight: bold; color: #76B900;');
console.log('%cPowered by NVIDIA Omniverse Platform', 'font-size: 12px; color: #8B92A7;');
console.log('%cKeyboard Shortcuts:', 'font-size: 14px; font-weight: bold; margin-top: 10px;');
console.log('Ctrl/Cmd + S: Save project');
console.log('Ctrl/Cmd + Z: Undo');
console.log('Ctrl/Cmd + Shift + Z: Redo');
console.log('Delete/Backspace: Delete selected object');
