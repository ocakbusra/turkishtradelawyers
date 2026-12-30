/* ==========================================================================
   Turkish Trade Lawyers — Editorial Homepage Interactions
   1. Lombard Odier-Inspired Vertical Editorial Tabs (Desktop) & Accordion (Mobile)
   2. Configurable International Reach World Map Regions
   3. Restrained Content Reveal & Subtle Hero Scroll Fade
   ========================================================================== */

(function () {
    'use strict';

    function initEditorialTabs() {
        var tablist = document.querySelector('.ed-tablist');
        if (!tablist) return;

        var tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        var panels = tabs.map(function (tab) {
            return document.getElementById(tab.getAttribute('aria-controls'));
        });

        var activeIndex = 0;
        var transitionToken = 0;
        var rafId = null;

        function activateTab(nextIndex, shouldFocus) {
            if (nextIndex < 0 || nextIndex >= tabs.length) return;

            transitionToken += 1;
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }

            tabs.forEach(function (tab, idx) {
                var selected = idx === nextIndex;
                tab.setAttribute('aria-selected', String(selected));
                tab.setAttribute('tabindex', selected ? '0' : '-1');
            });

            if (shouldFocus) {
                tabs[nextIndex].focus();
            }

            var nextPanel = panels[nextIndex];
            panels.forEach(function (panel, idx) {
                if (!panel) return;
                if (idx !== nextIndex) {
                    panel.hidden = true;
                    panel.classList.remove('is-fading');
                }
            });

            if (nextPanel) {
                var currentToken = transitionToken;
                nextPanel.hidden = false;
                if (nextIndex !== activeIndex) {
                    nextPanel.classList.add('is-fading');
                    rafId = window.requestAnimationFrame(function () {
                        rafId = window.requestAnimationFrame(function () {
                            if (currentToken === transitionToken) {
                                nextPanel.classList.remove('is-fading');
                            }
                        });
                    });
                } else {
                    nextPanel.classList.remove('is-fading');
                }
            }

            activeIndex = nextIndex;
        }

        tabs.forEach(function (tab, idx) {
            tab.addEventListener('click', function () {
                activateTab(idx, false);
            });

            tab.addEventListener('keydown', function (event) {
                var targetIdx = null;
                if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                    targetIdx = (idx + 1) % tabs.length;
                } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                    targetIdx = (idx - 1 + tabs.length) % tabs.length;
                } else if (event.key === 'Home') {
                    targetIdx = 0;
                } else if (event.key === 'End') {
                    targetIdx = tabs.length - 1;
                }
                if (targetIdx !== null) {
                    event.preventDefault();
                    activateTab(targetIdx, true);
                }
            });
        });
    }

    function initMobileAccordion() {
        var container = document.querySelector('.ed-tabs-mobile');
        if (!container) return;

        var triggers = Array.from(container.querySelectorAll('.ed-accordion-trigger'));
        triggers.forEach(function (trigger) {
            trigger.addEventListener('click', function () {
                var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
                var nextState = !isExpanded;

                triggers.forEach(function (other) {
                    var body = document.getElementById(other.getAttribute('aria-controls'));
                    var icon = other.querySelector('.ed-accordion-icon');
                    var open = other === trigger ? nextState : false;
                    other.setAttribute('aria-expanded', String(open));
                    if (icon) icon.textContent = open ? '−' : '+';
                    if (body) body.hidden = !open;
                });
            });
        });
    }

    function initConfigurableWorldMap() {
        var stage = document.querySelector('.ed-reach-map-stage');
        if (!stage) return;

        var raw = stage.getAttribute('data-highlighted-regions') || '';
        var activeRegions = raw
            .split(',')
            .map(function (item) { return item.trim().toLowerCase(); })
            .filter(Boolean);

        var regionPaths = stage.querySelectorAll('[data-map-region]');
        regionPaths.forEach(function (path) {
            var code = (path.getAttribute('data-map-region') || '').toLowerCase();
            if (code && code !== 'turkiye' && code !== 'other') {
                path.classList.toggle('is-highlighted', activeRegions.indexOf(code) !== -1);
            }
        });
    }

    function initEditorialScrollEffects() {
        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var hero = document.querySelector('.ed-hero, .ed-people-photo-hero, .ed-ind-hero');
        var heroCopy = document.querySelector('.ed-hero-copy, .ed-people-photo-hero .ed-container, .ed-ind-hero .ed-container');
        var scrollLine = document.querySelector('.ed-hero-scroll-line');
        var ticking = false;

        function updateHeroParallax() {
            ticking = false;
            if (reduceMotion || !hero || !heroCopy) return;
            var scrollY = window.scrollY || window.pageYOffset || 0;
            var heroHeight = hero.offsetHeight || window.innerHeight;
            var ratio = Math.min(1, Math.max(0, scrollY / (heroHeight * 0.85)));
            heroCopy.style.transform = 'translate3d(0, ' + (-ratio * 22).toFixed(1) + 'px, 0)';
            heroCopy.style.opacity = String((1 - ratio * 0.55).toFixed(3));
            if (hero.classList.contains('ed-people-photo-hero') || hero.classList.contains('ed-ind-hero')) {
                hero.style.backgroundPosition = 'center ' + (48 + ratio * 16).toFixed(1) + '%';
            }
            if (scrollLine) {
                scrollLine.style.opacity = String(Math.max(0, 0.45 - ratio * 0.9).toFixed(3));
            }
        }

        if (!reduceMotion && hero && heroCopy) {
            window.addEventListener('scroll', function () {
                if (!ticking) {
                    ticking = true;
                    window.requestAnimationFrame(updateHeroParallax);
                }
            }, { passive: true });
            updateHeroParallax();
        }

        var revealTargets = [
            { selector: '.ed-intro-measure', stagger: 0 },
            { selector: '.ed-emblem-divider', stagger: 0 },
            { selector: '#what-we-do .ed-section-top', stagger: 0 },
            { selector: '#what-we-do .ed-tabs-desktop, #what-we-do .ed-tabs-mobile', stagger: 90 },
            { selector: '#insights .ed-section-top', stagger: 0 },
            { selector: '.ed-insight-entry', stagger: 90 },
            { selector: '.ed-insights-footer', stagger: 0 },
            { selector: '.ed-people-intro', stagger: 0 },
            { selector: '.ed-partner', stagger: 110 },
            { selector: '.ed-founder-article', stagger: 120 },
            { selector: '.ed-credential-item', stagger: 65 },
            { selector: '.ed-founder-actions', stagger: 80 },
            { selector: '.ed-reach-header', stagger: 0 },
            { selector: '.ed-reach-map-stage', stagger: 80 },
            { selector: '.ed-ind-intro-grid', stagger: 0 },
            { selector: '.ed-ledger-item', stagger: 55 },
            { selector: '.ed-ind-profiles .ed-section-heading, .ed-ind-faq .ed-section-heading, .ed-ind-related .ed-section-heading', stagger: 0 },
            { selector: '.ed-ind-profiles-grid > div', stagger: 120 },
            { selector: '.ed-ind-faq-item', stagger: 40 },
            { selector: '.ed-ind-related-link', stagger: 40 },
            { selector: '.ed-ind-inquiry-copy, .ed-ind-inquiry-form-wrap', stagger: 90 },
            { selector: '.ed-ind-cta-inner', stagger: 0 }
        ];

        var elements = [];
        revealTargets.forEach(function (group) {
            var matched = document.querySelectorAll(group.selector);
            matched.forEach(function (el, idx) {
                el.setAttribute('data-ed-reveal', '');
                if (group.stagger && idx > 0) {
                    var delay = el.classList.contains('ed-dir-item')
                        ? (idx % 3) * 45
                        : Math.min(idx * group.stagger, 360);
                    el.style.setProperty('--ed-delay', delay + 'ms');
                }
                elements.push(el);
            });
        });

        if (reduceMotion || !('IntersectionObserver' in window)) {
            elements.forEach(function (el) {
                el.classList.add('is-visible');
            });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.05,
            rootMargin: '0px 0px -10px 0px'
        });

        elements.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.92) {
                el.classList.add('is-visible');
            } else {
                observer.observe(el);
            }
        });
    }

    function initProfileHashDisclosure() {
        function openTargetFromHash() {
            var hash = (window.location && window.location.hash) ? window.location.hash.slice(1) : '';
            if (!hash) return;
            var article = document.getElementById(hash);
            if (!article || !article.classList.contains('ed-founder-article')) return;
            var details = article.querySelector('.ed-bio-disclosure');
            if (details) details.open = true;
            window.requestAnimationFrame(function () {
                article.scrollIntoView({ behavior: 'auto', block: 'start' });
            });
        }

        openTargetFromHash();
        window.addEventListener('hashchange', openTargetFromHash);
    }

    function initEditorialLedger() {
        var ledgers = document.querySelectorAll('.ed-ledger');
        if (!ledgers.length) return;

        ledgers.forEach(function (ledger) {
            var items = Array.prototype.slice.call(ledger.querySelectorAll('.ed-ledger-item'));
            items.forEach(function (item) {
                var trigger = item.querySelector('.ed-ledger-trigger');
                var panel = item.querySelector('.ed-ledger-panel');
                if (!trigger || !panel) return;

                trigger.addEventListener('click', function () {
                    var willOpen = !item.classList.contains('is-open');
                    items.forEach(function (other) {
                        var oTrigger = other.querySelector('.ed-ledger-trigger');
                        var oPanel = other.querySelector('.ed-ledger-panel');
                        var open = (other === item) ? willOpen : false;
                        other.classList.toggle('is-open', open);
                        if (oTrigger) oTrigger.setAttribute('aria-expanded', String(open));
                        if (oPanel) oPanel.setAttribute('aria-hidden', String(!open));
                    });
                });
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            initEditorialTabs();
            initMobileAccordion();
            initEditorialLedger();
            initConfigurableWorldMap();
            initEditorialScrollEffects();
            initProfileHashDisclosure();
        });
    } else {
        initEditorialTabs();
        initMobileAccordion();
        initEditorialLedger();
        initConfigurableWorldMap();
        initEditorialScrollEffects();
        initProfileHashDisclosure();
    }
}());

/* Shared custom editorial select handler across Industries & Expertise */
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-ex-select]').forEach(function (selectWrap) {
        if (selectWrap.dataset.exSelectBound) return;
        selectWrap.dataset.exSelectBound = '1';

        var trigger = selectWrap.querySelector('.ed-ex-select-trigger');
        var valueLabel = selectWrap.querySelector('[data-ex-select-value]');
        var hiddenInput = selectWrap.querySelector('input[type="hidden"]');
        var menu = selectWrap.querySelector('.ed-ex-select-menu');
        var options = Array.prototype.slice.call(selectWrap.querySelectorAll('.ed-ex-select-option'));
        if (!trigger || !menu || !options.length) return;

        function closeMenu() {
            menu.hidden = true;
            trigger.setAttribute('aria-expanded', 'false');
        }

        function openMenu() {
            menu.hidden = false;
            trigger.setAttribute('aria-expanded', 'true');
        }

        function selectOption(opt) {
            var val = opt.getAttribute('data-value');
            if (hiddenInput) hiddenInput.value = val;
            if (valueLabel) valueLabel.textContent = opt.textContent.trim();
            options.forEach(function (o) {
                o.setAttribute('aria-selected', o === opt ? 'true' : 'false');
            });
            closeMenu();
        }

        trigger.addEventListener('click', function () {
            if (menu.hidden) openMenu();
            else closeMenu();
        });

        options.forEach(function (opt, idx) {
            opt.addEventListener('click', function () {
                selectOption(opt);
                trigger.focus();
            });
            opt.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    options[(idx + 1) % options.length].focus();
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    options[(idx - 1 + options.length) % options.length].focus();
                } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectOption(opt);
                    trigger.focus();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    closeMenu();
                    trigger.focus();
                }
            });
        });

        document.addEventListener('click', function (e) {
            if (!selectWrap.contains(e.target)) closeMenu();
        });
    });
});
