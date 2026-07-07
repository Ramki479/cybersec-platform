// script.js

// Sticky Header On Scroll
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Scroll Animation Intersection Observer
function reveal() {
    var reveals = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right');

    for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        var elementVisible = 100; // Trigger distance

        if (elementTop < windowHeight - elementVisible) {
            reveals[i].classList.add('active');
        }
    }
}

// Trigger initial reveal
window.addEventListener('scroll', reveal);
// Run once on load to reveal above-the-fold content immediately
window.addEventListener('load', reveal);


// Mobile menu toggle functionality
const mobileToggle = document.getElementById('mobile-toggle');
const navLinks = document.getElementById('nav-links');

if(mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        
        // Toggle icon between bars and times
        const icon = mobileToggle.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-xmark');
        } else {
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        }
    });

    // Close mobile menu when a link is clicked
    const links = navLinks.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = mobileToggle.querySelector('i');
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        });
    });
}

// Module Syllabus Accordion Logic
const accordions = document.querySelectorAll('.accordion-header');
accordions.forEach(acc => {
    acc.addEventListener('click', function() {
        // Close all other accordions
        accordions.forEach(item => {
            if (item !== this) {
                item.classList.remove('active');
                item.nextElementSibling.style.maxHeight = null;
            }
        });

        // Toggle current
        this.classList.toggle('active');
        const panel = this.nextElementSibling;
        
        if (panel.style.maxHeight) {
            panel.style.maxHeight = null;
        } else {
            panel.style.maxHeight = panel.scrollHeight + "px";
        }
    });
});

// Auth Guard and Dynamic Navigation Logic
document.addEventListener('DOMContentLoaded', () => {
    const role = localStorage.getItem('role');
    const path = window.location.pathname;

    // Protection logic
    if (path.includes('module.html') && !role) {
        window.location.href = 'login.html';
        return;
    }
    if (path.includes('user.html') && role !== 'user' && role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
    if (path.includes('admin.html') && role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }

    // Dynamic Navigation updating on index
    const authContainer = document.getElementById('auth-buttons-container');
    if(authContainer) {
        if (role === 'admin') {
            authContainer.innerHTML = `
                <a href="admin.html" class="btn btn-outline" style="padding: 0.5rem 1rem; border-color: #ff3366; color: #ff3366;">Admin Dashboard</a>
                <a href="#" class="btn btn-primary" id="logoutBtn" style="padding: 0.5rem 1rem;">Logout</a>
            `;
        } else if (role === 'user') {
            authContainer.innerHTML = `
                <a href="user.html" class="btn btn-outline" style="padding: 0.5rem 1rem;">My Dashboard</a>
                <a href="#" class="btn btn-primary" id="logoutBtn" style="padding: 0.5rem 1rem;">Logout</a>
            `;
        }
    }

    // Logout logic
    document.body.addEventListener('click', (e) => {
        const logoutBtn = e.target.closest('#logoutBtn');
        if (logoutBtn) {
            e.preventDefault();
            localStorage.removeItem('role');
            window.location.href = 'index.html';
        }
    });

    // Payment/Enrollment logic
    async function handleEnrollment(plan) {
        // Simple security check: redirect to login if not authenticated
        if (!localStorage.getItem('role')) {
            alert('Please login or create an account to enroll in this module.');
            window.location.href = 'login.html';
            return;
        }

        try {
            const response = await fetch('/api/create-checkout-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(plan),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to initiate payment');
            }

            const { url } = await response.json();
            // Redirect to Stripe Checkout
            if (!url) {
                throw new Error("No checkout URL returned from server");
            }
            window.location.href = url;
        } catch (err) {
            console.error('Payment Error:', err);
            alert('Something went wrong: ' + err.message);
        }
    }

    // Assign click events to all buttons with 'enroll-btn' class
    const enrollBtns = document.querySelectorAll('.enroll-btn');
    enrollBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const plan = {
                planId: btn.dataset.planId,
                planName: btn.dataset.planName,
                amount: parseFloat(btn.dataset.amount),
                currency: btn.dataset.currency || 'USD'
            };
            
            if (plan.planId && plan.amount) {
                e.preventDefault();
                handleEnrollment(plan);
            }
        });
    });
});
