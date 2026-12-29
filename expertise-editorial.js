(function () {
    'use strict';

    var root = document.querySelector('[data-ttl-expertise]');
    if (!root) return;

    document.documentElement.classList.add('js-ready');

    var adviseSection = root.querySelector('[data-ex-advise]');
    if (adviseSection) {
        var tabs = Array.prototype.slice.call(adviseSection.querySelectorAll('.ed-exp-tab'));
        var mobileTriggers = Array.prototype.slice.call(adviseSection.querySelectorAll('.ed-exp-mobile-trigger'));
        var panels = Array.prototype.slice.call(adviseSection.querySelectorAll('.ed-exp-panel'));
        var activeId = tabs[0] ? tabs[0].getAttribute('data-service-id') : '01';

        function isMobile() {
            return window.innerWidth < 768;
        }

        function setPanel(id, allowMobileCollapse) {
            if (allowMobileCollapse && isMobile() && id === activeId) {
                activeId = null;
            } else {
                activeId = id;
            }

            tabs.forEach(function (tab) {
                var match = tab.getAttribute('data-service-id') === activeId;
                tab.setAttribute('aria-selected', match ? 'true' : 'false');
                tab.setAttribute('tabindex', match ? '0' : '-1');
            });

            mobileTriggers.forEach(function (btn) {
                var match = btn.getAttribute('data-service-id') === activeId;
                btn.setAttribute('aria-expanded', match ? 'true' : 'false');
            });

            panels.forEach(function (panel) {
                panel.hidden = panel.getAttribute('data-service-id') !== activeId;
            });
        }

        tabs.forEach(function (tab, index) {
            tab.addEventListener('click', function () {
                setPanel(tab.getAttribute('data-service-id'), false);
            });
            tab.addEventListener('keydown', function (e) {
                var next = null;
                if (e.key === 'ArrowDown') next = (index + 1) % tabs.length;
                else if (e.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
                else if (e.key === 'Home') next = 0;
                else if (e.key === 'End') next = tabs.length - 1;
                if (next !== null) {
                    e.preventDefault();
                    tabs[next].focus();
                    setPanel(tabs[next].getAttribute('data-service-id'), false);
                }
            });
        });

        mobileTriggers.forEach(function (btn) {
            btn.addEventListener('click', function () {
                setPanel(btn.getAttribute('data-service-id'), true);
            });
        });

        window.addEventListener('resize', function () {
            if (!isMobile() && !activeId && tabs[0]) {
                setPanel(tabs[0].getAttribute('data-service-id'), false);
            }
        }, { passive: true });

        setPanel(activeId, false);
    }

    /* Scroll-reveal for Expertise sections (uses shared [data-ed-reveal] / .is-visible CSS) */
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var revealGroups = [
        { selector: '.ed-exp-crest-divider', stagger: 0 },
        { selector: '.ed-exp-advise .ed-section-top', stagger: 0 },
        { selector: '.ed-exp-advise-grid', stagger: 80 },
        { selector: '.ed-exp-swiss-mirror-media, .ed-exp-swiss-mirror-right', stagger: 90 },
        { selector: '.ed-exp-considerations .ed-section-top', stagger: 0 },
        { selector: '.ed-exp-considerations .ed-exp-split > div', stagger: 90 },
        { selector: '.ed-exp-quad-item', stagger: 80 },
        { selector: '.ed-exp-model-intro', stagger: 0 },
        { selector: '.ed-exp-model-item', stagger: 55 },
        { selector: '.ed-exp-impl-pillars .ed-section-top', stagger: 0 },
        { selector: '.ed-exp-impl-card', stagger: 70 },
        { selector: '.ed-exp-docs-grid > div', stagger: 90 },
        { selector: '.ed-exp-surface .ed-exp-copy', stagger: 0 },
        { selector: '.ed-exp-surface .ed-exp-rule-list li', stagger: 45 },
        { selector: '.ed-exp-process .ed-section-top', stagger: 0 },
        { selector: '.ed-exp-step', stagger: 80 },
        { selector: '.ed-exp-contact-inner', stagger: 0 }
    ];

    var revealEls = [];
    revealGroups.forEach(function (group) {
        var matched = root.querySelectorAll(group.selector);
        matched.forEach(function (el, idx) {
            el.setAttribute('data-ed-reveal', '');
            if (group.stagger && idx > 0) {
                el.style.setProperty('--ed-delay', (idx * group.stagger) + 'ms');
            }
            revealEls.push(el);
        });
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(function (el) {
            el.classList.add('is-visible');
        });
    } else {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -32px 0px'
        });

        revealEls.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.95) {
                el.classList.add('is-visible');
            } else {
                revealObserver.observe(el);
            }
        });
    }

    function revealHashTarget() {
        var hash = window.location.hash;
        if (!hash || hash.length < 2) return;
        var target = document.getElementById(hash.slice(1));
        if (!target) return;

        var panel = target.closest('.ed-exp-panel');
        if (panel && adviseSection) {
            var sid = panel.getAttribute('data-service-id');
            var matchingTab = adviseSection.querySelector('.ed-exp-tab[data-service-id="' + sid + '"]');
            if (matchingTab) matchingTab.click();
        }

        var detailsEl = target.closest('details');
        if (detailsEl) detailsEl.open = true;

        requestAnimationFrame(function () {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    window.addEventListener('DOMContentLoaded', revealHashTarget);
    window.addEventListener('hashchange', revealHashTarget);
})();
