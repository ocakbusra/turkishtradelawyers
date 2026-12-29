// Mobile Navigation Toggle
const COOKIE_CONSENT_KEY = 'ttl_cookie_consent_v1';
const ANALYTICS_MEASUREMENT_ID = window.TTL_ANALYTICS_ID || 'G-9FX7T07VPM';
const GOOGLE_ADS_TAG_ID = 'AW-18437766591';
const CLARITY_PROJECT_ID = window.TTL_CLARITY_ID || 'vv2a5uwdk0';
let analyticsInitialized = false;
let clarityInitialized = false;
let engagementTrackingInitialized = false;

function getCookieConsent() {
    try {
        return localStorage.getItem(COOKIE_CONSENT_KEY);
    } catch {
        return null;
    }
}

function setCookieConsent(value) {
    try {
        localStorage.setItem(COOKIE_CONSENT_KEY, value);
    } catch {
        // Ignore storage errors and continue with in-session behavior.
    }
}

function clearCookieConsent() {
    try {
        localStorage.removeItem(COOKIE_CONSENT_KEY);
    } catch {
        // Ignore storage errors and continue.
    }
}

function loadScriptOnce(src, attributeName) {
    if (document.querySelector(`script[${attributeName}="true"]`)) {
        return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    script.setAttribute(attributeName, 'true');
    document.head.appendChild(script);
}

function enableAnalytics() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
    }

    if (!analyticsInitialized && ANALYTICS_MEASUREMENT_ID) {
        loadScriptOnce(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ANALYTICS_MEASUREMENT_ID)}`, 'data-ttl-analytics');
        if (typeof window.gtag === 'function') {
            window.gtag('js', new Date());
            window.gtag('config', ANALYTICS_MEASUREMENT_ID);
            window.gtag('config', GOOGLE_ADS_TAG_ID);
        }
        analyticsInitialized = true;
        initEngagementTracking();
    }
}

function initEngagementTracking() {
    if (engagementTrackingInitialized || !analyticsInitialized) return;
    engagementTrackingInitialized = true;

    const checkpointInterval = 15000;
    let timer = null;
    let activeSince = null;
    let pendingActiveTime = 0;
    const isForeground = () => document.visibilityState === 'visible' && document.hasFocus();

    const checkpoint = reason => {
        if (activeSince !== null) {
            const now = performance.now();
            pendingActiveTime += Math.max(0, now - activeSince);
            activeSince = now;
        }
        if (pendingActiveTime < 1000) return;

        // The Google tag attaches its own incremental engagement_time_msec.
        // Do not manufacture durations, page views, key events or user_engagement.
        window.gtag('event', 'engagement_checkpoint', {
            send_to: ANALYTICS_MEASUREMENT_ID,
            checkpoint_reason: reason
        });
        pendingActiveTime = 0;
    };

    const pause = reason => {
        checkpoint(reason);
        activeSince = null;
        if (timer !== null) window.clearTimeout(timer);
        timer = null;
    };

    const schedule = () => {
        timer = window.setTimeout(() => {
            timer = null;
            if (!isForeground()) {
                pause('background');
                return;
            }
            checkpoint('interval');
            schedule();
        }, checkpointInterval);
    };

    const resume = () => {
        if (activeSince !== null || !isForeground()) return;
        activeSince = performance.now();
        schedule();
    };

    document.addEventListener('visibilitychange', () => {
        if (isForeground()) resume();
        else pause('hidden');
    });
    window.addEventListener('blur', () => pause('focus_lost'));
    window.addEventListener('focus', resume);
    window.addEventListener('pagehide', () => pause('page_exit'));
    window.addEventListener('pageshow', resume);
    resume();
}

// Start the existing tag as soon as this deferred shared script executes.
// Waiting for all images, chat widgets and browser idle time loses short visits.
enableAnalytics();

function enableClarity() {
    if (clarityInitialized || !CLARITY_PROJECT_ID) return;
    loadScriptOnce(`https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_PROJECT_ID)}`, 'data-ttl-clarity');
    clarityInitialized = true;
}

function initCookieConsent() {
    const activateTracking = () => {
        enableAnalytics();
        enableClarity();
    };

    // Keep the homepage's first paint clear of tag initialization. The head
    // stub queues gtag calls until the existing tags are loaded.
    if (!document.querySelector('section#home.hero')) {
        activateTracking();
        return;
    }

    let trackingStarted = false;
    const startTracking = () => {
        if (trackingStarted) return;
        trackingStarted = true;
        activateTracking();
    };
    const startWhenIdle = () => {
        if (trackingStarted) return;
        if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(startTracking, { timeout: 3000 });
        } else {
            window.setTimeout(startTracking, 300);
        }
    };

    if (document.readyState === 'complete') {
        startWhenIdle();
    } else {
        window.addEventListener('load', startWhenIdle, { once: true });
    }
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(event => {
        window.addEventListener(event, startTracking, { once: true, passive: true });
    });
}

window.TTL_resetCookieConsent = function () {
    // No-op: banner is disabled.
};

function initFloatingWhatsAppButton() {
    if (!document.body || document.querySelector('.floating-whatsapp-button')) return;

    const whatsappButton = document.createElement('a');
    whatsappButton.href = 'https://wa.me/message/4EFUGRGODJRZM1';
    whatsappButton.target = '_blank';
    whatsappButton.rel = 'noopener noreferrer';
    whatsappButton.className = 'floating-whatsapp-button';
    whatsappButton.title = 'WhatsApp Business';
    whatsappButton.setAttribute('aria-label', 'Contact us on WhatsApp Business');
    whatsappButton.innerHTML = '<svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M16.004 3C8.824 3 3 8.824 3 16.004c0 2.52.718 4.98 2.076 7.094L3.02 29l6.08-1.99A12.94 12.94 0 0 0 16.004 29C23.184 29 29 23.176 29 16.004 29 8.824 23.184 3 16.004 3zm0 23.62c-2.176 0-4.302-.636-6.122-1.832l-.438-.278-3.608 1.18 1.21-3.516-.296-.454a10.56 10.56 0 0 1-1.636-5.716c0-5.844 4.756-10.6 10.6-10.6 5.844 0 10.6 4.756 10.6 10.6 0 5.844-4.756 10.616-10.31 10.616zm5.816-7.932c-.318-.16-1.884-.93-2.176-1.036-.292-.106-.504-.16-.716.16-.212.318-.822 1.036-1.008 1.248-.186.212-.372.238-.69.08-.318-.16-1.344-.496-2.56-1.58-.946-.844-1.584-1.886-1.77-2.204-.186-.318-.02-.49.14-.648.144-.144.318-.372.478-.558.16-.186.212-.318.318-.53.106-.212.054-.398-.026-.558-.08-.16-.716-1.724-.982-2.362-.258-.622-.522-.538-.716-.548l-.61-.01c-.212 0-.558.08-.85.398-.292.318-1.114 1.088-1.114 2.652 0 1.564 1.14 3.076 1.3 3.288.16.212 2.244 3.428 5.436 4.806.76.328 1.352.524 1.814.67.762.242 1.456.208 2.004.126.612-.092 1.884-.77 2.15-1.514.266-.744.266-1.38.186-1.514-.08-.132-.292-.212-.61-.372z"/></svg>';

    document.body.appendChild(whatsappButton);
}

function initMobileNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu') || document.querySelector('.navbar .nav-menu');

    if (!navToggle || !navMenu) return;
    if (!navMenu.id) navMenu.id = 'navMenu';

    const setMobileNavOpen = isOpen => {
        navMenu.classList.toggle('active', isOpen);
        navToggle.classList.toggle('active', isOpen);
        navToggle.setAttribute('aria-controls', navMenu.id);
        navToggle.setAttribute('aria-expanded', String(isOpen));
    };

    setMobileNavOpen(navMenu.classList.contains('active'));

    navToggle.addEventListener('click', () => {
        setMobileNavOpen(!navMenu.classList.contains('active'));
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (link.closest('.nav-services')) return;
            setMobileNavOpen(false);
        });
    });
}

// Resolve shared header assets from this script so local file previews and nested pages work.
const SITE_ASSET_BASE_URL = new URL('./', document.currentScript.src);

// The shared header menus are added after the static navigation.
loadScriptOnce(new URL('header-navigation.js?v=20261229-ip1', SITE_ASSET_BASE_URL).href, 'data-ttl-header-navigation');

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileNavigation, { once: true });
} else {
    initMobileNavigation();
}

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;

        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            if (window.location.hash !== href) {
                window.history.pushState(null, '', href);
            }
            const offsetTop = target.offsetTop - 70;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Active Navigation Link on Scroll
const sections = document.querySelectorAll('section[id]');

function activateNavLink() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLink?.classList.add('active');
        } else {
            navLink?.classList.remove('active');
        }
    });
}

window.addEventListener('scroll', activateNavLink);

// Navbar Shadow & Rothschild-style Scroll Behavior
const navbar = document.getElementById('navbar');
let lastNavbarScrollY = window.scrollY;

function handleNavbarScroll() {
    if (!navbar) return;
    const currentY = window.scrollY;
    if (currentY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    if (document.body.classList.contains('ttl-editorial-home') || document.body.classList.contains('ttl-home-roths')) {
        const hasOpenPanel = Boolean(navbar.querySelector('.nav-services.is-open, .nav-menu.active'));
        if (currentY > 120 && currentY > lastNavbarScrollY && !hasOpenPanel) {
            navbar.classList.add('navbar-hidden');
        } else {
            navbar.classList.remove('navbar-hidden');
        }
    }
    lastNavbarScrollY = currentY;
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll();

// Scroll Animation for Elements
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);

// Observe service cards and why-us items
document.addEventListener('DOMContentLoaded', () => {
    const serviceCards = document.querySelectorAll('.service-card');
    const whyUsItems = document.querySelectorAll('.why-us-item');
    const contactItems = document.querySelectorAll('.contact-item');
    const heroFeatures = document.querySelectorAll('.hero-feature');
    const heroBadges = document.querySelectorAll('.hero-badge');
    const teamCards = document.querySelectorAll('.team-card');
    const homeScrollSections = document.querySelectorAll(
        '.practice-areas, .contact-inline, .about-v2, .internal-links, .why-us, .team, .testimonials-v2'
    );

    if (document.querySelector('.hero')) {
        homeScrollSections.forEach((section, index) => {
            section.classList.add('index-scroll-reveal');
            section.style.transitionDelay = `${Math.min(index * 0.06, 0.3)}s`;
            observer.observe(section);
        });
    }

    serviceCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `opacity 0.6s ease-out ${index * 0.1}s, transform 0.6s ease-out ${index * 0.1}s`;
        observer.observe(card);
    });

    whyUsItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = `opacity 0.6s ease-out ${index * 0.1}s, transform 0.6s ease-out ${index * 0.1}s`;
        observer.observe(item);
    });

    contactItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = `opacity 0.6s ease-out ${index * 0.15}s, transform 0.6s ease-out ${index * 0.15}s`;
        observer.observe(item);
    });

    heroFeatures.forEach((feature, index) => {
        feature.style.opacity = '0';
        feature.style.transform = 'translateY(30px)';
        feature.style.transition = `opacity 0.6s ease-out ${index * 0.08}s, transform 0.6s ease-out ${index * 0.08}s`;
        observer.observe(feature);
    });

    heroBadges.forEach((badge, index) => {
        badge.style.opacity = '0';
        badge.style.transform = 'translateY(20px)';
        badge.style.transition = `opacity 0.5s ease-out ${index * 0.1}s, transform 0.5s ease-out ${index * 0.1}s`;
        observer.observe(badge);
    });

    teamCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(40px)';
        card.style.transition = `opacity 0.7s ease-out ${index * 0.15}s, transform 0.7s ease-out ${index * 0.15}s`;
        observer.observe(card);
    });
});

// Intersection Observer callback for adding active class
const intersectionCallback = (entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
};

const intersectionObserver = new IntersectionObserver(intersectionCallback, observerOptions);

// Observe all animated elements
// Observe all animated elements
setTimeout(() => {
    document.querySelectorAll('.service-card, .why-us-item, .contact-item, .hero-feature, .hero-badge, .team-card, .founder-card, .partner-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        intersectionObserver.observe(el);
    });
}, 100);

// Prevent scroll jump on page load
window.addEventListener('beforeunload', () => {
    window.scrollTo(0, 0);
});

// Dynamic Hero Title & Team Page Card Expansion
document.addEventListener('DOMContentLoaded', () => {
    // Dynamic Hero Title
    const keywords = [
        "Market Entry", "Financial Interests", "Compliance Standards",
        "Strategic Moves", "Contracts", "Transactions",
        "Cross-Border Deals", "Supply Chain", "Trade Flows",
        "Business Operations", "Investments", "Intellectual Assets", "Legal Rights"
    ];
    const dynamicKeywordSpan = document.getElementById('dynamic-keyword');
    let currentIndex = 0;

    const heroTitle = document.querySelector('.hero-title');
    if (dynamicKeywordSpan && heroTitle) {
        setInterval(() => {
            dynamicKeywordSpan.style.opacity = '0';

            setTimeout(() => {
                currentIndex = (currentIndex + 1) % keywords.length;
                const newKeyword = keywords[currentIndex];
                dynamicKeywordSpan.textContent = newKeyword;
                dynamicKeywordSpan.style.opacity = '1';
            }, 500);
        }, 3000);
    }

});

// Footer Injection
document.addEventListener('DOMContentLoaded', () => {
    const scriptEl = document.querySelector('script[src*="script.js"]');
    const basePath = scriptEl?.getAttribute('src')?.replace(/script\.js(?:\?.*)?$/, '') || '';
    const footerContent = `
        <div class="container footer-container">
            <div class="footer-top">
                <div class="footer-brand">
                    <a href="${basePath}index.html#home" class="footer-logo">
                        <img src="${basePath}logo.webp" srcset="${basePath}logo-128.webp 128w, ${basePath}logo.webp 487w" sizes="56px" width="487" height="513" loading="lazy" decoding="async" alt="Turkish Trade Lawyers Logo" class="footer-logo-icon">
                        <span class="footer-logo-text">
                            <span class="footer-logo-main">Turkish Trade Lawyers</span>
                            <span class="footer-logo-tagline">Legal Excellence in Turkey</span>
                        </span>
                    </a>
                    <p class="footer-description">Business-focused legal counsel for international trade, corporate structuring, compliance, and dispute resolution in Türkiye.</p>
                    <div class="footer-badges">
                        <span class="footer-badge"><i class="fas fa-scale-balanced"></i> Turkish Commercial Law</span>
                        <span class="footer-badge"><i class="fas fa-globe"></i> Cross-Border Advisory</span>
                        <span class="footer-badge"><i class="fas fa-shield-halved"></i> Compliance & Risk</span>
                    </div>
                </div>

                <div class="footer-contact-card">
                    <span class="footer-eyebrow">Contact</span>
                    <a href="tel:+908503046995" class="footer-contact-link">+90 850 304 6995</a>
                    <a href="mailto:hi@turkishtradelawyers.com" class="footer-contact-link">hi@turkishtradelawyers.com</a>
                    <p class="footer-contact-copy">Eclipse Maslak Business, Anka Sk. No:5, C-22 · Maslak, Sarıyer / İSTANBUL</p>
                    <div class="footer-social-links">
                        <a href="https://wa.me/message/4EFUGRGODJRZM1" target="_blank"
                            rel="noopener noreferrer" aria-label="WhatsApp" class="footer-social-link">
                            <i class="fab fa-whatsapp"></i>
                        </a>
                        <a href="https://www.linkedin.com/company/turkish-trade-lawyers" target="_blank"
                            rel="noopener noreferrer" aria-label="LinkedIn" class="footer-social-link">
                            <i class="fab fa-linkedin-in"></i>
                        </a>
                        <a href="https://www.youtube.com/@TurkishTradeLawyers" target="_blank"
                            rel="noopener noreferrer" aria-label="YouTube" class="footer-social-link">
                            <i class="fab fa-youtube"></i>
                        </a>
                        <a href="https://www.facebook.com/turkishtradelawyers/" target="_blank"
                            rel="noopener noreferrer" aria-label="Facebook" class="footer-social-link">
                            <i class="fab fa-facebook-f"></i>
                        </a>
                    </div>
                </div>
            </div>

            <div class="footer-grid" role="navigation" aria-label="Footer">
                <div class="footer-col">
                    <h4>Services</h4>
                    <a href="${basePath}setup-a-business-in-turkey.html">Setup a Business in Turkey</a>
                    <a href="${basePath}international-trade-customs-services-turkey.html">International Trade and Customs Services in Turkey</a>
                    <a href="${basePath}commercial-contract-services-turkey.html">Commercial Contract Services in Turkey</a>
                    <a href="${basePath}compliance-data-protection-services-turkey.html">Compliance and Data Protection Services in Turkey</a>
                    <a href="${basePath}dispute-resolution-in-turkey.html">Dispute Resolution in Turkey</a>
                    <a href="${basePath}employment-mobility-services-turkey.html">Employment and Mobility Services in Turkey</a>
                </div>

                <div class="footer-col">
                    <h4>Resources</h4>
                    <a href="${basePath}guides.html">Insights</a>
                    <a href="${basePath}knowledge-base.html">Video Library</a>
                    <a href="${basePath}glossary.html">Legal Glossary</a>
                    <a href="${basePath}monitor.html">TTL Monitor</a>
                    <a href="${basePath}regions.html">Countries</a>
                    <a href="${basePath}industries.html">Industries</a>
                </div>

                <div class="footer-col">
                    <h4>Company</h4>
                    <a href="${basePath}index.html#about">About Turkish Trade Lawyers</a>
                    <a href="${basePath}index.html#why-us">Why Choose Us</a>
                    <a href="${basePath}contact.html">Contact</a>
                </div>

                <div class="footer-col">
                    <h4>Legal</h4>
                    <a href="${basePath}privacy-notice.html">Privacy Notice</a>
                    <a href="${basePath}cookie-policy.html">Cookie Policy</a>
                    <a href="${basePath}disclaimer.html">Disclaimer</a>
                </div>
            </div>

            <p class="footer-legal">&copy; 2026 Turkish Trade Lawyers. All rights reserved.</p>
        </div>
    `;

    const globalFooterPlaceholder = document.getElementById('global-footer');
    if (globalFooterPlaceholder) {
        const footerElement = document.createElement('footer');
        footerElement.className = 'footer';
        footerElement.innerHTML = footerContent;
        globalFooterPlaceholder.parentNode.replaceChild(footerElement, globalFooterPlaceholder);
    } else {
        const existingFooter = document.querySelector('footer.footer');
        if (existingFooter) {
            existingFooter.innerHTML = footerContent;
        }
    }
});

// Breadcrumb Injection (site-wide)
document.addEventListener('DOMContentLoaded', () => {
    const existingBreadcrumb = document.querySelector('nav.breadcrumb, nav.ed-articles-breadcrumb, .ed-articles-breadcrumb, .breadcrumb-nav, .breadcrumb-inline, nav.page-breadcrumb');
    const path = (window.location && window.location.pathname) ? window.location.pathname : '';
    const fileName = path.split('/').filter(Boolean).pop() || '';

    const isHome = fileName === '' || fileName === 'index.html' || fileName === '404.html' || path === '/zh' || path === '/zh/';
    const disableAutoBreadcrumb = document.body && document.body.hasAttribute('data-disable-auto-breadcrumb');
    if (isHome || existingBreadcrumb || disableAutoBreadcrumb) {
        // Still ensure breadcrumb schema is present when breadcrumb markup exists.
        if (existingBreadcrumb) {
            tryAddBreadcrumbSchemaFromMarkup();
        }
        return;
    }

    const h1 = document.querySelector('h1');
    const fallbackTitle = (document.title || '').split('|')[0].trim();
    const currentLabel = (h1?.textContent || fallbackTitle || fileName.replace(/\.html$/i, '')).trim();

    const crumbs = [{ name: 'Home', href: '/' }];

    const isCountries = path.includes('/countries/');
    const isIndustries = path.includes('/industries/');
    const isGlossary = path.includes('/glossary/');
    const isMonitor = fileName === 'monitor.html' || fileName.startsWith('monitor-');
    const isServicePage = Boolean(document.querySelector('.service-landing-hero'));

    if (isCountries) {
        crumbs.push({ name: 'Regions', href: '/regions.html' });
        crumbs.push({ name: currentLabel });
    } else if (isIndustries) {
        crumbs.push({ name: 'Industries', href: '/industries.html' });
        crumbs.push({ name: currentLabel });
    } else if (isGlossary) {
        crumbs.push({ name: 'Legal Glossary', href: '/glossary.html' });
        crumbs.push({ name: currentLabel });
    } else if (fileName === 'guides.html') {
        crumbs.push({ name: 'Insights' });
    } else if (fileName === 'services.html') {
        crumbs.push({ name: 'Expertise' });
    } else if (isServicePage) {
        crumbs.push({ name: 'Expertise', href: '/services.html' });
        crumbs.push({ name: currentLabel });
    } else if (fileName === 'contact.html') {
        crumbs.push({ name: 'Contact' });
    } else if (fileName === 'ourexperts.html') {
        crumbs.push({ name: 'Our People' });
    } else if (fileName === 'industries.html') {
        crumbs.push({ name: 'Industries' });
    } else if (fileName === 'regions.html') {
        crumbs.push({ name: 'Regions' });
    } else if (fileName === 'glossary.html') {
        crumbs.push({ name: 'Legal Glossary' });
    } else if (isMonitor) {
        crumbs.push({ name: 'TTL Monitor', href: '/monitor.html' });
        if (fileName !== 'monitor.html') crumbs.push({ name: currentLabel });
    } else {
        crumbs.push({ name: 'Insights', href: '/guides.html' });
        crumbs.push({ name: currentLabel });
    }

    const breadcrumbEl = document.createElement('nav');
    breadcrumbEl.className = 'breadcrumb';
    breadcrumbEl.setAttribute('aria-label', 'Breadcrumb');

    const navEl = document.createElement('div');
    navEl.className = 'breadcrumb-nav';

    crumbs.forEach((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        if (crumb.href && !isLast) {
            const a = document.createElement('a');
            a.href = crumb.href;
            a.textContent = crumb.name;
            navEl.appendChild(a);
        } else {
            const span = document.createElement('span');
            span.className = 'current';
            span.textContent = crumb.name;
            navEl.appendChild(span);
        }

        if (!isLast) {
            const sep = document.createElement('span');
            sep.className = 'separator';
            sep.textContent = '›';
            navEl.appendChild(sep);
        }
    });

    breadcrumbEl.appendChild(navEl);

    const navbarEl = document.querySelector('nav.navbar');
    if (navbarEl) {
        navbarEl.insertAdjacentElement('afterend', breadcrumbEl);
    } else {
        document.body.insertAdjacentElement('afterbegin', breadcrumbEl);
    }

    tryAddBreadcrumbSchemaFromMarkup();
});

function tryAddBreadcrumbSchemaFromMarkup() {
    const hasBreadcrumbSchema = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
        .some(s => (s.textContent || '').includes('"BreadcrumbList"') || (s.textContent || '').includes('"@type":"BreadcrumbList"'));
    if (hasBreadcrumbSchema) return;
    try {
        generateBreadcrumbSchema();
    } catch {
        // no-op
    }
}

// Related Articles Injection (blog/article pages)
document.addEventListener('DOMContentLoaded', () => {
    const articleEl = document.querySelector('article');
    if (!articleEl) return;

    const articleWideFollowups = document.querySelector('.advertising-article-followups');

    const path = (window.location && window.location.pathname) ? window.location.pathname : '';
    const slug = (path.split('/').filter(Boolean).pop() || '').replace(/\.html$/i, '');
    if (!slug || slug === 'index' || slug === 'guides' || slug === 'services' || slug === 'monitor') return;

    if (articleEl.hasAttribute('data-disable-auto-article-sections')) return;

    injectEEATSignals(articleEl, slug);

    // Full-width post-article sections may live outside <article>. Check the
    // whole page so the automatic injector does not create a duplicate above
    // the assistance CTA.
    if (document.querySelector('.related-articles')) return;

    // Project rule: every article must show six related article cards.
    const related = pickRelatedArticles(slug, 6);
    if (related.length === 0) return;

    const scriptEl = document.querySelector('script[src*="script.js"]');
    const basePath = scriptEl?.getAttribute('src')?.replace(/script\.js(?:\?.*)?$/, '') || '';

    const section = document.createElement('section');
    section.className = 'related-articles';
    section.innerHTML = `
        <h3>Related Articles</h3>
        <div class="related-grid">
            ${related.map(item => `
                <a href="${basePath}${item.slug}.html" class="related-card">
                    <span class="related-category">${item.category}</span>
                    <h4 style="text-transform: capitalize;">${String(item.title).replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase())}</h4>
                    <p>${item.description}</p>
                </a>
            `).join('')}
        </div>
    `;

    if (articleWideFollowups) {
        const videoSlot = articleWideFollowups.querySelector('.advertising-article-video-slot');
        const sourcesBox = articleWideFollowups.querySelector('.sources-box');
        if (videoSlot) articleWideFollowups.insertBefore(section, videoSlot);
        else if (sourcesBox) articleWideFollowups.insertBefore(section, sourcesBox);
        else articleWideFollowups.appendChild(section);
    }
    else articleEl.appendChild(section);
});

function injectEEATSignals(articleEl, slug) {
    const articleText = (articleEl.textContent || '').toLowerCase();

    // 1) Legal disclaimer (skip if already present)
    const hasDisclaimer = articleText.includes('does not constitute legal advice')
        || articleText.includes('informational purposes only')
        || !!document.querySelector('.legal-disclaimer');

    // 2) Sources / citations
    const hasSources = !!document.querySelector('.sources-box');

    // 3) Author / contributors
    const hasAuthorBox = !!articleEl.querySelector('.author-box') || !!articleEl.querySelector('.expert-contributors');

    const insertBeforeEl = articleEl.querySelector('.related-articles') || null;
    const articleWideFollowups = document.querySelector('.advertising-article-followups');

    const scriptEl = document.querySelector('script[src*="script.js"]');
    const basePath = scriptEl?.getAttribute('src')?.replace(/script\.js(?:\?.*)?$/, '') || '';

    if (!hasDisclaimer) {
        const disclaimer = document.createElement('div');
        disclaimer.className = 'legal-disclaimer';
        disclaimer.innerHTML = `
            <strong>Disclaimer:</strong> This content is for informational purposes only and does not constitute legal advice.
            For advice on your specific situation, please <a href="${basePath}contact.html">contact us</a> or review our
            <a href="${basePath}disclaimer.html">full disclaimer</a>.
        `;

        if (insertBeforeEl) articleEl.insertBefore(disclaimer, insertBeforeEl);
        else articleEl.appendChild(disclaimer);
    }

    if (!hasSources) {
        const sources = getAuthoritativeSources(slug);
        if (sources.length > 0) {
            const sourcesSection = document.createElement('section');
            sourcesSection.className = 'sources-box';
            sourcesSection.innerHTML = `
                <h3>Sources & Authorities</h3>
                <p class="sources-note">Statutory framework and official guidance relevant to this topic.</p>
                <ul class="sources-list">
                    ${sources.map(s => `
                        <li>
                            <a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a>
                        </li>
                    `).join('')}
                </ul>
            `;

            if (articleWideFollowups) articleWideFollowups.appendChild(sourcesSection);
            else if (insertBeforeEl) articleEl.insertBefore(sourcesSection, insertBeforeEl);
            else articleEl.appendChild(sourcesSection);
        }
    }

    if (!hasAuthorBox) {
        const contributors = document.createElement('section');
        contributors.className = 'expert-contributors';
        contributors.innerHTML = `
            <h3>Expert Contributors</h3>
            <div class="expert-grid">
                <div class="expert-card" itemscope itemtype="https://schema.org/Person">
                    <img src="${basePath}busraocak.png" alt="Büşra Ocak" class="expert-photo" itemprop="image">
                    <div class="expert-info">
                        <h4 itemprop="name">Büşra Ocak</h4>
                        <p class="expert-title" itemprop="jobTitle">Co-Founder & Managing Partner</p>
                        <p class="expert-desc" itemprop="description">Focus areas include contract law, KVKK/GDPR compliance,
                            employment disputes, and commercial litigation.</p>
                        <p class="expert-cred">LL.B. Ankara University Faculty of Law · Union of Turkish Bar Associations · Istanbul Bar Association</p>
                        <a class="expert-link" href="${basePath}ourexperts.html">Full bio</a>
                    </div>
                </div>
                <div class="expert-card" itemscope itemtype="https://schema.org/Person">
                    <img src="${basePath}basakcavusogullari.png" alt="Başak Çavuşoğulları" class="expert-photo" itemprop="image">
                    <div class="expert-info">
                        <h4 itemprop="name">Başak Çavuşoğulları</h4>
                        <p class="expert-title" itemprop="jobTitle">Co-Founder & Senior Partner</p>
                        <p class="expert-desc" itemprop="description">Advises on commercial law, regulatory compliance,
                            and cross-border transactions; leads corporate and immigration-related services.</p>
                        <p class="expert-cred">LL.B. Istanbul University Faculty of Law · Union of Turkish Bar Associations · Bursa Bar Association</p>
                        <a class="expert-link" href="${basePath}ourexperts.html">Full bio</a>
                    </div>
                </div>
            </div>
        `;

        if (insertBeforeEl) articleEl.insertBefore(contributors, insertBeforeEl);
        else articleEl.appendChild(contributors);
    }
}

const RELATED_ARTICLES_INDEX = {
    'real-estate-commercial-lease-services-turkey': { title: 'Commercial Lease Support in Türkiye', category: 'Real Estate & Leases', description: 'Lease review, notices, rent and dispute options for commercial premises.' },

    'establishing-limited-liability-company-turkey': {
        title: 'Establishing a Limited Liability Company (LLC) in Turkey',
        category: 'Company Formation',
        description: 'A step-by-step overview of incorporation, governance, and practical setup considerations.'
    },
    'llc-or-joint-stock-company-turkey': {
        title: 'LLC vs Joint Stock Company in Turkey',
        category: 'Corporate Structuring',
        description: 'Compare capital, governance, investor readiness, and operational flexibility.'
    },
    'liaison-office-vs-branch-office-turkey': {
        title: 'Liaison Office vs Branch Office in Turkey',
        category: 'Market Entry',
        description: 'A practical comparison of permitted activities, setup steps, and compliance obligations.'
    },
    'how-to-enter-turkish-market': {
        title: 'How to Enter the Turkish Market',
        category: 'Market Entry',
        description: 'Strategic legal roadmap for market entry, structuring, and operational risk management.'
    },
    'mergers-acquisitions-legal-due-diligence-turkey': {
        title: 'Mergers & Acquisitions Legal Due Diligence in Turkey',
        category: 'M&A',
        description: 'Key legal workstreams, red flags, and how to structure diligence for cross-border deals.'
    },
    'corporate-tax-vat-withholding-turkey': {
        title: 'Corporate Tax, VAT, and Withholding Tax in Turkey',
        category: 'Tax',
        description: 'A high-level guide to common tax topics affecting trading and investing in Türkiye.'
    },
    'investment-incentives-turkiye-2026-guide': {
        title: 'Investment Incentives in Türkiye (2026 Guide)',
        category: 'Investment',
        description: 'Overview of incentives, eligibility, and practical compliance considerations.'
    },
    'kvkk-compliance-checklist': {
        title: 'Hotel KVKK Compliance Checklist',
        category: 'Data Privacy (KVKK)',
        description: 'Hotel steps for the identity-copying restriction and guest-data handling.'
    },
    'data-controller-representative-kvkk-turkey': {
        title: 'Data Controller Representative (KVKK) in Turkey',
        category: 'Data Privacy (KVKK)',
        description: 'When it is required, how to appoint, and what obligations to expect in practice.'
    },
    'no-more-id-photocopies-at-hotels-turkey-aligns-with-eu': {
        title: 'No More ID Photocopies at Hotels: Turkey Aligns with EU Standards',
        category: 'Data Privacy (KVKK)',
        description: 'What the KVKK ruling changes and the compliance steps hospitality businesses should take.'
    },
    'local-trade-regulations-vs-international-agreements-turkish-law': {
        title: 'Local Trade Regulations vs International Trade Agreements under Turkish Law',
        category: 'International Trade',
        description: 'How conflicts are resolved in practice, including Article 90 dynamics and remedies.'
    },
    'how-to-avoid-legal-penalties-in-import-export-operations': {
        title: 'How to Avoid Legal Penalties in Import-Export Operations',
        category: 'Customs & Compliance',
        description: 'Risk reduction measures for classifications, valuation, origin rules, and documentation.'
    },
    'presidential-decision-amending-implementation-turkish-customs-law': {
        title: 'Presidential Decision Amending Implementation of Turkish Customs Law',
        category: 'Customs & Compliance',
        description: 'Practical implications for compliance teams and cross-border operations.'
    },
    'key-legal-risks-in-cross-border-trade-and-how-to-mitigate-them': {
        title: 'Key Legal Risks in Cross-Border Trade and How to Mitigate Them',
        category: 'International Trade',
        description: 'Payment, delivery, compliance, and dispute resolution risks with mitigation strategies.'
    },
    'enforcing-foreign-arbitral-awards-turkey': {
        title: 'Enforcing Foreign Arbitral Awards in Turkey',
        category: 'Dispute Resolution',
        description: 'Recognition, enforcement pathways, and common obstacles in Turkish courts.'
    },
    'strategic-asset-protection-in-turkiye-securing-your-claims-before-international-arbitration': {
        title: 'Strategic Asset Protection in Türkiye Before International Arbitration',
        category: 'Dispute Resolution',
        description: 'How to secure claims early and protect enforcement leverage in cross-border disputes.'
    },
    'employment-law-hiring-terminating-turkey': {
        title: 'Employment Law in Turkey: Hiring and Termination',
        category: 'Employment',
        description: 'Key rules, documentation, and practical termination risk management considerations.'
    },
    'most-important-contracts-for-the-business-have': {
        title: 'What Are the Most Important Contracts for a Business to Have?',
        category: 'Contract Law',
        description: 'A practical view of core contracts businesses rely on for day-to-day risk management.'
    },
    'drafting-valid-power-of-attorney-turkey': {
        title: 'Drafting a Valid Power of Attorney in Turkey',
        category: 'Contract Law',
        description: 'Key drafting requirements, scope considerations, and common validity pitfalls.'
    },
    'trademark-registration-turkey': {
        title: 'Trademark Registration in Turkey',
        category: 'IP',
        description: 'Filing strategy, opposition timelines, and practical brand-protection steps.'
    }
};

function pickRelatedArticles(currentSlug, maxCount) {
    const keywordMeta = document.querySelector('meta[name="keywords"]')?.content || '';
    const haystack = `${currentSlug} ${keywordMeta}`.toLowerCase();

    const clusters = [
        { match: /(llc|limited|joint|stock|liaison|branch|market entry|incorpor)/, slugs: ['establishing-limited-liability-company-turkey', 'llc-or-joint-stock-company-turkey', 'liaison-office-vs-branch-office-turkey', 'how-to-enter-turkish-market'] },
        { match: /(customs|import|export|trade|wto|fta|origin|valuation|penalt)/, slugs: ['how-to-avoid-legal-penalties-in-import-export-operations', 'local-trade-regulations-vs-international-agreements-turkish-law', 'presidential-decision-amending-implementation-turkish-customs-law', 'key-legal-risks-in-cross-border-trade-and-how-to-mitigate-them'] },
        { match: /(kvkk|privacy|data|gdpr|controller|representative)/, slugs: ['kvkk-compliance-checklist', 'data-controller-representative-kvkk-turkey', 'no-more-id-photocopies-at-hotels-turkey-aligns-with-eu'] },
        { match: /(arbit|dispute|enforce|attachment|litigat)/, slugs: ['enforcing-foreign-arbitral-awards-turkey', 'strategic-asset-protection-in-turkiye-securing-your-claims-before-international-arbitration', 'key-legal-risks-in-cross-border-trade-and-how-to-mitigate-them'] },
        { match: /(merger|acquis|due diligence|m&a)/, slugs: ['mergers-acquisitions-legal-due-diligence-turkey', 'most-important-contracts-for-the-business-have', 'corporate-tax-vat-withholding-turkey'] },
        { match: /(lease|rent-adjustment)/, slugs: ['real-estate-commercial-lease-services-turkey', 'commercial-contract-services-turkey', 'dispute-resolution-in-turkey'] },
        { match: /(employment|hiring|termination-employment|hr)/, slugs: ['employment-law-hiring-terminating-turkey', 'most-important-contracts-for-the-business-have', 'kvkk-compliance-checklist'] },
        { match: /(contract|agreement|power of attorney|poa)/, slugs: ['most-important-contracts-for-the-business-have', 'drafting-valid-power-of-attorney-turkey', 'kvkk-compliance-checklist'] },
        { match: /(tax|vat|withholding|incentive)/, slugs: ['corporate-tax-vat-withholding-turkey', 'investment-incentives-turkiye-2026-guide', 'establishing-limited-liability-company-turkey'] },
        { match: /(trademark|ip|brand)/, slugs: ['trademark-registration-turkey', 'most-important-contracts-for-the-business-have', 'how-to-enter-turkish-market'] }
    ];

    const cluster = clusters.find(c => c.match.test(haystack));
    const candidateSlugs = cluster ? cluster.slugs : Object.keys(RELATED_ARTICLES_INDEX);

    const unique = [];
    for (const candidate of candidateSlugs) {
        if (candidate === currentSlug) continue;
        if (!RELATED_ARTICLES_INDEX[candidate]) continue;
        unique.push({ slug: candidate, ...RELATED_ARTICLES_INDEX[candidate] });
        if (unique.length >= maxCount) break;
    }

    // Fallback to popular articles if cluster is too small or current not indexed.
    if (unique.length < Math.min(3, maxCount)) {
        // Keep filling from the complete index so the six-card rule is met
        // even when a topic cluster contains fewer than six candidates.
        const fallback = Object.keys(RELATED_ARTICLES_INDEX);
        for (const candidate of fallback) {
            if (candidate === currentSlug) continue;
            if (!RELATED_ARTICLES_INDEX[candidate]) continue;
            if (unique.some(u => u.slug === candidate)) continue;
            unique.push({ slug: candidate, ...RELATED_ARTICLES_INDEX[candidate] });
            if (unique.length >= maxCount) break;
        }
    }

    return unique;
}

const PAGE_AUTHORITIES = {
    "employment-law-hiring-terminating-turkey": [
        {
            "label": "Labour Law No. 4857",
            "url": "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.4857.pdf"
        }
    ],
    "most-important-contracts-for-the-business-have": [
        {
            "label": "Turkish Code of Obligations No. 6098",
            "url": "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6098.pdf"
        }
    ],
    "contract-law-turkey": [
        {
            "label": "Turkish Code of Obligations No. 6098",
            "url": "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6098.pdf"
        }
    ],
    "kvkk-compliance-checklist": [
        {
            "label": "KVKK: Law No. 6698",
            "url": "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6698.pdf"
        }
    ]
};

function getAuthoritativeSources(slug) {
    return PAGE_AUTHORITIES[slug] || [];
}

/* =========================================
   SEO Enhancement Functions
   Programmatic SEO & UX Improvements
   ========================================= */

// Reading Progress Bar for Articles
function initReadingProgress() {
    const progressBar = document.querySelector('.reading-progress');
    if (!progressBar) return;

    const article = document.querySelector('article, .article-content, main');
    if (!article) return;

    function updateProgress() {
        const articleRect = article.getBoundingClientRect();
        const articleTop = articleRect.top + window.pageYOffset;
        const articleHeight = article.offsetHeight;
        const windowHeight = window.innerHeight;
        const scrollTop = window.pageYOffset;

        const start = articleTop - windowHeight;
        const end = articleTop + articleHeight;
        const current = scrollTop - start;
        const total = end - start;

        const progress = Math.min(Math.max((current / total) * 100, 0), 100);
        progressBar.style.width = `${progress}%`;
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
}

// Lazy Loading Observer for Images
function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');

    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.01
        });

        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        lazyImages.forEach(img => img.classList.add('loaded'));
    }
}

// Auto-generate Table of Contents from H2 headings
function generateTableOfContents() {
    const tocContainer = document.querySelector('.article-nav ul');
    if (!tocContainer) return;

    const article = document.querySelector('article, .article-content');
    if (!article) return;

    const headings = article.querySelectorAll('h2[id]');
    if (headings.length === 0) return;

    tocContainer.innerHTML = '';

    headings.forEach(heading => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${heading.id}`;
        a.textContent = heading.textContent;
        li.appendChild(a);
        tocContainer.appendChild(li);
    });

    // Highlight active section on scroll
    function highlightActiveSection() {
        const scrollPos = window.scrollY + 150;

        headings.forEach((heading) => {
            const section = heading;
            const sectionTop = section.offsetTop;
            const link = tocContainer.querySelector(`a[href="#${heading.id}"]`);

            if (link) {
                if (scrollPos >= sectionTop) {
                    tocContainer.querySelectorAll('a').forEach(a => a.classList.remove('active'));
                    link.classList.add('active');
                }
            }
        });
    }

    window.addEventListener('scroll', highlightActiveSection, { passive: true });
    highlightActiveSection();
}

// Generate Breadcrumb Schema dynamically
function generateBreadcrumbSchema() {
    const breadcrumbNav = document.querySelector('.breadcrumb-nav');
    if (!breadcrumbNav) return;

    // Do not append a second breadcrumb schema when a page already provides
    // its canonical BreadcrumbList markup.
    const hasBreadcrumbSchema = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
        .some(s => (s.textContent || '').includes('"BreadcrumbList"') || (s.textContent || '').includes('"@type":"BreadcrumbList"'));
    if (hasBreadcrumbSchema) return;

    const items = [];
    const links = breadcrumbNav.querySelectorAll('a');
    const current = breadcrumbNav.querySelector('.current');

    links.forEach((link, index) => {
        items.push({
            "@type": "ListItem",
            "position": index + 1,
            "name": link.textContent.trim(),
            "item": link.href
        });
    });

    if (current) {
        items.push({
            "@type": "ListItem",
            "position": items.length + 1,
            "name": current.textContent.trim()
        });
    }

    if (items.length > 0) {
        const schema = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": items
        };

        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
    }
}

// Initialize internal link tracking for analytics
function trackInternalLinks() {
    const internalLinks = Array.from(document.querySelectorAll('a[href]')).filter(link => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
        try {
            return new URL(href, window.location.href).origin === window.location.origin;
        } catch {
            return false;
        }
    });

    internalLinks.forEach(link => {
        link.addEventListener('click', function () {
            if (typeof gtag === 'function') {
                gtag('event', 'internal_link_click', {
                    'link_url': this.href,
                    'link_text': this.textContent.trim().substring(0, 50)
                });
            }
        });
    });
}

function trackConversionEvent(eventName, parameters = {}) {
    if (typeof gtag !== 'function') return;
    gtag('event', eventName, {
        page_path: window.location.pathname,
        page_title: document.title,
        ...parameters
    });
}

function initSecurityQuestionValidation() {
    document.querySelectorAll('form').forEach(form => {
        const securityInput = form.querySelector('[name="security-answer"]');
        if (!securityInput) return;

        form.addEventListener('submit', event => {
            if (securityInput.value.trim() === '7') return;
            event.preventDefault();
            securityInput.setCustomValidity('Please provide the correct answer to 3 + 4.');
            securityInput.reportValidity();
            securityInput.focus();
            trackConversionEvent('form_validation_error', {
                form_id: form.dataset.formId || form.id || 'contact-form',
                field_name: 'security-answer'
            });
        });

        securityInput.addEventListener('input', () => securityInput.setCustomValidity(''));
    });
}

function initBusinessFormContext() {
    const form = document.querySelector('[data-form-id="business-setup-main"]');
    if (!form) return;

    const sourceInput = form.querySelector('[name="source_page"]');
    const entitySelect = form.querySelector('[name="entity_type"]');
    const params = new URLSearchParams(window.location.search);
    const sourceParam = params.get('source');
    let source = sourceParam || '';

    if (!source && document.referrer) {
        try {
            const referrer = new URL(document.referrer);
            if (referrer.origin === window.location.origin) source = referrer.pathname.split('/').pop() || 'internal-page';
        } catch {
            source = '';
        }
    }

    const contextMap = {
        'limited-company': 'Limited Şirket',
        'establishing-limited-liability-company-turkey.html': 'Limited Şirket',
        'llc-vs-jsc': 'Not sure',
        'llc-or-joint-stock-company-turkey.html': 'Not sure',
        'liaison-branch': 'Liaison Office',
        'liaison-office-vs-branch-office-turkey.html': 'Liaison Office',
        'liaison-office': 'Liaison Office',
        'branch-office': 'Branch Office',
        'joint-stock-company': 'Anonim Şirket',
        'company-formation': 'Not sure',
        'market-entry': 'Not sure',
        'uk-company-formation': 'Not sure'
    };

    if (sourceInput && source) sourceInput.value = `Setup a Business in Turkey | Source: ${source}`;
    if (entitySelect && contextMap[source]) entitySelect.value = contextMap[source];
}

function initHashLandingCorrection() {
    if (!window.location.hash) return;

    const correctPosition = () => {
        const targetId = decodeURIComponent(window.location.hash.slice(1));
        const target = document.getElementById(targetId);
        if (!target) return;
        target.scrollIntoView({ block: 'start' });
    };

    window.addEventListener('load', () => {
        window.requestAnimationFrame(correctPosition);
        window.setTimeout(correctPosition, 350);
    }, { once: true });
}

function initConversionForms() {
    document.querySelectorAll('[data-conversion-event]').forEach(element => {
        element.addEventListener('click', () => {
            trackConversionEvent(element.dataset.conversionEvent || 'conversion_cta_click', {
                conversion_label: element.dataset.conversionLabel || element.textContent.trim().substring(0, 80),
                link_url: element.href || ''
            });
        });
    });

    const viewTargets = document.querySelectorAll('.conversion-article-cta, .service-page-cta');
    if (viewTargets.length && 'IntersectionObserver' in window) {
        const viewed = new WeakSet();
        const viewObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting || viewed.has(entry.target)) return;
                viewed.add(entry.target);
                trackConversionEvent('conversion_cta_view', {
                    conversion_id: entry.target.id || entry.target.className
                });
            });
        }, { threshold: 0.35 });
        viewTargets.forEach(target => viewObserver.observe(target));
    }

    document.querySelectorAll('form[data-conversion-form]').forEach(form => {
        const formId = form.dataset.formId || form.id || 'conversion-form';
        const status = form.querySelector('.form-status');
        let started = false;
        let submitting = false;

        const trackStart = () => {
            if (started) return;
            started = true;
            trackConversionEvent('form_start', { form_id: formId });
        };
        form.addEventListener('input', trackStart);
        form.addEventListener('change', trackStart);

        form.addEventListener('submit', async event => {
            if (event.defaultPrevented || !form.action.includes('formspree.io')) return;
            event.preventDefault();
            if (submitting) return;
            submitting = true;

            let sourceInput = form.querySelector('[name="source_page"]');
            if (!sourceInput) {
                sourceInput = document.createElement('input');
                sourceInput.type = 'hidden';
                sourceInput.name = 'source_page';
                form.appendChild(sourceInput);
            }
            if (!sourceInput.value) sourceInput.value = window.location.pathname;

            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton) submitButton.disabled = true;
            if (status) {
                status.className = 'form-status is-visible';
                status.textContent = 'Sending your request...';
            }
            trackConversionEvent('form_submit_attempt', { form_id: formId });

            try {
                // Match accepted requests to the same non-personal form ID used in GA4.
                const body = new FormData(form);
                body.set('form_id', formId);
                const response = await fetch(form.action, {
                    method: 'POST',
                    body,
                    headers: { Accept: 'application/json' }
                });
                if (!response.ok) throw new Error('Submission failed');

                form.reset();
                if (status) {
                    status.className = 'form-status is-visible is-success';
                    status.textContent = 'Your form has been submitted. We will contact you shortly.';
                }
                if (submitButton && formId === 'advertising-regulation-sidebar') {
                    submitButton.innerHTML = 'Form submitted <i class="fas fa-check" aria-hidden="true"></i>';
                }
                trackConversionEvent('generate_lead', { form_id: formId });
            } catch {
                if (status) {
                    status.className = 'form-status is-visible is-error';
                    status.textContent = 'We could not send the form. Please email hi@turkishtradelawyers.com.';
                }
                trackConversionEvent('form_submit_error', { form_id: formId });
            } finally {
                submitting = false;
                if (submitButton) submitButton.disabled = false;
            }
        });
    });
}

function initConversionChatBehavior() {
    const mobileBar = document.querySelector('.mobile-conversion-bar');
    const conversionZones = document.querySelectorAll('.conversion-article-cta, .service-page-cta');
    if (!mobileBar && !conversionZones.length) return;

    window.Tawk_API = window.Tawk_API || {};
    const previousOnLoad = window.Tawk_API.onLoad;

    const configureWidget = () => {
        if (window.matchMedia('(max-width: 768px)').matches && mobileBar) {
            window.Tawk_API.hideWidget?.();
            return;
        }

        if (!conversionZones.length || !('IntersectionObserver' in window)) return;
        const activeZones = new Set();
        const chatObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) activeZones.add(entry.target);
                else activeZones.delete(entry.target);
            });
            if (activeZones.size) window.Tawk_API.hideWidget?.();
            else window.Tawk_API.showWidget?.();
        }, { threshold: 0.15 });
        conversionZones.forEach(zone => chatObserver.observe(zone));
    };

    window.Tawk_API.onLoad = function () {
        if (typeof previousOnLoad === 'function') previousOnLoad();
        configureWidget();
    };
    if (typeof window.Tawk_API.hideWidget === 'function') configureWidget();
}

// Smooth scroll for table of contents links
function initSmoothScrollTOC() {
    const tocLinks = document.querySelectorAll('.article-nav a');

    tocLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const target = document.getElementById(targetId);

            if (target) {
                const offset = 100; // Account for fixed navbar
                const targetPosition = target.offsetTop - offset;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Update URL without triggering scroll
                history.pushState(null, null, `#${targetId}`);
            }
        });
    });
}

// Add social share functionality
function initShareButtons() {
    const shareButtons = document.querySelectorAll('.share-btn');

    shareButtons.forEach(btn => {
        btn.addEventListener('click', function (e) {
            const platform = this.classList.contains('linkedin') ? 'LinkedIn' :
                this.classList.contains('twitter') ? 'Twitter' : 'Email';

            if (typeof gtag === 'function') {
                gtag('event', 'share', {
                    'method': platform,
                    'content_type': 'article'
                });
            }
        });
    });
}

// Performance: Defer non-critical scripts
function deferNonCriticalScripts() {
    // Defer Tawk.to loading until user interaction or after 5 seconds
    let tawkLoaded = false;

    function loadTawk() {
        if (tawkLoaded) return;
        tawkLoaded = true;

        // Tawk script is already handled separately
    }

    // Load on first interaction
    ['mousedown', 'touchstart', 'scroll', 'keydown'].forEach(event => {
        document.addEventListener(event, loadTawk, { once: true, passive: true });
    });

    // Or after 5 seconds
    setTimeout(loadTawk, 5000);
}

// Initialize all SEO enhancements
document.addEventListener('DOMContentLoaded', () => {
    initCookieConsent();
    initFloatingWhatsAppButton();

    // Check if we're on an article page
    const isArticlePage = document.querySelector('.article-section, .article-content, article');

    if (isArticlePage) {
        initReadingProgress();
        generateTableOfContents();
        initSmoothScrollTOC();
        initShareButtons();
    }

    // These run on all pages
    initLazyLoading();
    generateBreadcrumbSchema();
    trackInternalLinks();
    initSecurityQuestionValidation();
    initBusinessFormContext();
    initHashLandingCorrection();
    initConversionForms();
    initConversionChatBehavior();
    deferNonCriticalScripts();
});

// Add structured data for FAQ sections automatically
function autoGenerateFAQSchema() {
    const faqSection = document.querySelector('#faqs, .faq-section');
    if (!faqSection) return;

    // Prevent duplicate schema if one already exists
    const hasFAQSchema = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
        .some(s => (s.textContent || '').includes('"FAQPage"'));
    if (hasFAQSchema) return;

    const questions = faqSection.querySelectorAll('h4, .faq-question');
    const faqs = [];

    questions.forEach(question => {
        const nextElement = question.nextElementSibling;
        if (nextElement && (nextElement.tagName === 'P' || nextElement.classList.contains('faq-answer'))) {
            faqs.push({
                "@type": "Question",
                "name": question.textContent.trim(),
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": nextElement.textContent.trim()
                }
            });
        }
    });

    if (faqs.length > 0) {
        const schema = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": faqs
        };

        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
    }
}

// Run FAQ schema generation
document.addEventListener('DOMContentLoaded', autoGenerateFAQSchema);

/* ==========================================================================
   Debt Collection Interactive UI Elements Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function() {
    // 1. Legal Tabs Logic
    const tabButtons = document.querySelectorAll('.legal-tab-btn');
    const tabContents = document.querySelectorAll('.legal-tab-content');

    if (tabButtons.length > 0) {
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Remove active class from all
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));

                // Add active class to clicked
                button.classList.add('active');
                const targetId = button.getAttribute('data-tab');
                const targetContent = document.getElementById(targetId);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    }

    // 2. Vertical Timeline Logic
    const timelineHeaders = document.querySelectorAll('.timeline-header');

    if (timelineHeaders.length > 0) {
        timelineHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const parentItem = header.closest('.timeline-item');
                // Toggle active class
                if (parentItem.classList.contains('active')) {
                    parentItem.classList.remove('active');
                } else {
                    // Optional: Close others
                    document.querySelectorAll('.timeline-item').forEach(item => {
                        item.classList.remove('active');
                    });
                    parentItem.classList.add('active');
                }
            });
        });
        // Optional: Open the first one by default
        const firstTimelineItem = document.querySelector('.timeline-item');
        if (firstTimelineItem) firstTimelineItem.classList.add('active');
    }

    // 3. Modal Logic
    const modalTriggers = document.querySelectorAll('[data-modal-target]');
    const modalCloses = document.querySelectorAll('.legal-modal-close');
    const overlays = document.querySelectorAll('.legal-modal-overlay');

    if (modalTriggers.length > 0) {
        modalTriggers.forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = trigger.getAttribute('data-modal-target');
                const modal = document.getElementById(targetId);
                if (modal) {
                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden'; // Prevent background scrolling
                }
            });
        });

        modalCloses.forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                const modal = closeBtn.closest('.legal-modal-overlay');
                if (modal) {
                    modal.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });

        overlays.forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });
    }

    // 4. Accordion Logic
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    if (accordionHeaders.length > 0) {
        accordionHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const parentItem = header.closest('.accordion-item');
                if (parentItem.classList.contains('active')) {
                    parentItem.classList.remove('active');
                } else {
                    // Close others
                    document.querySelectorAll('.accordion-item').forEach(item => {
                        item.classList.remove('active');
                    });
                    parentItem.classList.add('active');
                }
            });
        });
    }
});

// Mobile menu logic for new service pages
document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (mobileMenuToggle && mainNav) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileMenuToggle.classList.toggle('active');
            mainNav.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileMenuToggle.contains(e.target) && !mainNav.contains(e.target)) {
                mobileMenuToggle.classList.remove('active');
                mainNav.classList.remove('active');
            }
        });
    }
});

// TTL language-selector loader
(() => {
    if (document.querySelector('script[data-ttl-language-selector]')) return;
    const selectorScript = document.createElement('script');
    selectorScript.src = new URL('language-selector.js?v=20261023', SITE_ASSET_BASE_URL).href;
    selectorScript.setAttribute('data-ttl-language-selector', 'true');
    document.head.appendChild(selectorScript);
})();
