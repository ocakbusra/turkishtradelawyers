(function () {
    'use strict';

    var articles = Array.isArray(window.TTL_ARTICLES) ? window.TTL_ARTICLES.slice() : [];
    if (!articles.length) return;

    var featuredEl = document.getElementById('edFeaturedArticle');
    var latestSection = document.getElementById('edLatestSection');
    var latestHeading = document.getElementById('edLatestHeading');
    var latestGrid = document.getElementById('edLatestGrid');
    var archiveSection = document.getElementById('edArchiveSection');
    var archiveHeading = document.getElementById('edArchiveHeading');
    var archiveList = document.getElementById('edArchiveList');
    var countEl = document.getElementById('edGuidesCount');
    var emptyEl = document.getElementById('edGuidesEmpty');
    var paginationEl = document.getElementById('edPagination');
    var toolbarEl = document.getElementById('edArticlesToolbar');

    var searchInput = document.getElementById('edGuidesSearch');
    var expertiseSelect = document.getElementById('edFilterExpertise');
    var industrySelect = document.getElementById('edFilterIndustry');
    var yearSelect = document.getElementById('edFilterYear');
    var sortSelect = document.getElementById('edSortOrder');
    var resetBtn = document.getElementById('edResetFiltersBtn');

    var PAGE1_LATEST = 6;
    var PAGE1_ARCHIVE = 12;
    var PAGE1_TOTAL = PAGE1_LATEST + PAGE1_ARCHIVE; // 18 non-featured on page 1
    var PER_PAGE_ARCHIVE = 18;

    var FALLBACK_IMAGES = [
        'images/insights-istanbul-business-district.webp',
        'images/insights-bosphorus-commercial-shipping.webp',
        'images/insights-istanbul-financial-center.webp',
        'images/company-formation-insights.webp',
        'images/contracts-insights.webp',
        'images/trade-insights.webp',
        'images/tax-insights.webp',
        'images/dispute-resolution-insights.webp',
        'images/privacy-insights.webp',
        'images/employment-insights.webp',
        'images/product-insights.webp',
        'images/food-beverages-insights.webp'
    ];

    var state = {
        q: '',
        expertise: 'all',
        industry: 'all',
        year: 'all',
        sort: 'newest',
        page: 1
    };

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function populateYears() {
        if (!yearSelect) return;
        var yearsMap = {};
        articles.forEach(function (a) {
            if (a.year) yearsMap[a.year] = true;
        });
        var years = Object.keys(yearsMap).sort(function (a, b) {
            return Number(b) - Number(a);
        });
        years.forEach(function (y) {
            var opt = document.createElement('option');
            opt.value = y;
            opt.textContent = y;
            yearSelect.appendChild(opt);
        });
    }

    function readUrlState() {
        var params = new URLSearchParams(window.location.search);
        var p = parseInt(params.get('page'), 10);
        state.page = (!isNaN(p) && p >= 1) ? p : 1;
        state.q = params.get('q') || '';
        state.expertise = params.get('expertise') || 'all';
        state.industry = params.get('industry') || 'all';
        state.year = params.get('year') || 'all';
        state.sort = params.get('sort') === 'oldest' ? 'oldest' : 'newest';

        if (searchInput) searchInput.value = state.q;
        if (expertiseSelect) expertiseSelect.value = state.expertise;
        if (industrySelect) industrySelect.value = state.industry;
        if (yearSelect) yearSelect.value = state.year;
        if (sortSelect) sortSelect.value = state.sort;
    }

    function buildPageUrl(pageNum) {
        var params = new URLSearchParams();
        if (state.q.trim()) params.set('q', state.q.trim());
        if (state.expertise !== 'all') params.set('expertise', state.expertise);
        if (state.industry !== 'all') params.set('industry', state.industry);
        if (state.year !== 'all') params.set('year', state.year);
        if (state.sort !== 'newest') params.set('sort', state.sort);
        if (pageNum > 1) params.set('page', String(pageNum));
        var qs = params.toString();
        return 'guides.html' + (qs ? '?' + qs : '');
    }

    function syncUrl(push) {
        var nextUrl = buildPageUrl(state.page);
        if (window.history && window.history.replaceState) {
            if (push) {
                window.history.pushState(null, '', nextUrl);
            } else {
                window.history.replaceState(null, '', nextUrl);
            }
        }
    }

    function isFiltered() {
        return Boolean(
            state.q.trim() ||
            state.expertise !== 'all' ||
            state.industry !== 'all' ||
            state.year !== 'all' ||
            state.sort !== 'newest'
        );
    }

    function getFeaturedArticle() {
        for (var i = 0; i < articles.length; i++) {
            if (articles[i].featured) return articles[i];
        }
        return articles[0];
    }

    function getFilteredArticles(excludeUrl) {
        var q = state.q.trim().toLowerCase();
        var list = articles.filter(function (a) {
            if (excludeUrl && a.url === excludeUrl) return false;
            if (state.expertise !== 'all') {
                var rel = Array.isArray(a.relatedExpertise) ? a.relatedExpertise : [];
                if (a.primaryExpertise !== state.expertise && rel.indexOf(state.expertise) === -1) {
                    return false;
                }
            }
            if (state.industry !== 'all' && a.industry !== state.industry) {
                return false;
            }
            if (state.year !== 'all' && a.year !== state.year) {
                return false;
            }
            if (q) {
                var haystack = (
                    a.title + ' ' +
                    a.description + ' ' +
                    a.primaryExpertise + ' ' +
                    (a.relatedExpertise ? a.relatedExpertise.join(' ') : '') + ' ' +
                    a.industry
                ).toLowerCase();
                if (haystack.indexOf(q) === -1) return false;
            }
            return true;
        });

        list.sort(function (a, b) {
            if (state.sort === 'oldest') {
                return a.date.localeCompare(b.date);
            }
            return b.date.localeCompare(a.date);
        });

        return list;
    }

    function renderFeatured(article) {
        if (!featuredEl || !article) return;
        featuredEl.innerHTML =
            '<div class="ed-container">' +
                '<div class="ed-featured-grid">' +
                    '<a href="' + escapeHtml(article.url) + '" class="ed-featured-media">' +
                        '<img src="' + escapeHtml(article.image) + '" alt="' + escapeHtml(article.title) + '" loading="eager">' +
                    '</a>' +
                    '<div class="ed-featured-body">' +
                        '<span class="ed-featured-eyebrow">Featured Article</span>' +
                        '<div class="ed-featured-meta">' + escapeHtml(article.primaryExpertise) + ' · ' + escapeHtml(article.dateDisplay) + '</div>' +
                        '<h2><a href="' + escapeHtml(article.url) + '">' + escapeHtml(article.title) + '</a></h2>' +
                        '<p>' + escapeHtml(article.description) + '</p>' +
                        '<a href="' + escapeHtml(article.url) + '" class="ed-read-link">Read article <span aria-hidden="true">↗</span></a>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    function assignDistinctImages(items) {
        var used = {};
        return items.map(function (item) {
            var img = item.image || FALLBACK_IMAGES[0];
            if (used[img]) {
                for (var i = 0; i < FALLBACK_IMAGES.length; i++) {
                    if (!used[FALLBACK_IMAGES[i]]) {
                        img = FALLBACK_IMAGES[i];
                        break;
                    }
                }
            }
            used[img] = true;
            return { item: item, img: img };
        });
    }

    function renderLatestCards(items) {
        if (!latestGrid) return;
        var withImgs = assignDistinctImages(items);
        latestGrid.innerHTML = withImgs.map(function (entry) {
            var a = entry.item;
            return (
                '<a href="' + escapeHtml(a.url) + '" class="ed-article-card">' +
                    '<div class="ed-article-card-media">' +
                        '<img src="' + escapeHtml(entry.img) + '" alt="' + escapeHtml(a.title) + '" loading="lazy">' +
                    '</div>' +
                    '<div class="ed-article-card-meta">' + escapeHtml(a.primaryExpertise) + ' · ' + escapeHtml(a.dateDisplay) + '</div>' +
                    '<h3 class="ed-article-card-title">' + escapeHtml(a.title) + '</h3>' +
                    '<p class="ed-article-card-desc">' + escapeHtml(a.description) + '</p>' +
                    '<span class="ed-article-card-link">Read article <span aria-hidden="true">↗</span></span>' +
                '</a>'
            );
        }).join('');
    }

    function renderArchiveRows(items) {
        if (!archiveList) return;
        archiveList.innerHTML = items.map(function (a) {
            return (
                '<a href="' + escapeHtml(a.url) + '" class="ed-archive-row">' +
                    '<div class="ed-archive-row-main">' +
                        '<div class="ed-archive-row-meta">' +
                            '<span>' + escapeHtml(a.primaryExpertise) + '</span>' +
                            '<span class="ed-archive-row-date">' + escapeHtml(a.dateDisplay) + '</span>' +
                        '</div>' +
                        '<h3 class="ed-archive-row-title">' + escapeHtml(a.title) + '</h3>' +
                    '</div>' +
                    '<span class="ed-archive-row-arrow" aria-hidden="true">↗</span>' +
                '</a>'
            );
        }).join('');
    }

    function renderPagination(totalPages) {
        if (!paginationEl) return;
        if (totalPages <= 1) {
            paginationEl.hidden = true;
            paginationEl.innerHTML = '';
            return;
        }
        paginationEl.hidden = false;

        var parts = [];
        // Previous
        if (state.page > 1) {
            parts.push('<a href="' + escapeHtml(buildPageUrl(state.page - 1)) + '" class="ed-page-btn" data-page="' + (state.page - 1) + '">← Previous</a>');
        } else {
            parts.push('<span class="ed-page-btn disabled" aria-disabled="true">← Previous</span>');
        }

        var pages = [];
        if (totalPages <= 7) {
            for (var i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (state.page > 3) pages.push('…');
            var start = Math.max(2, state.page - 1);
            var end = Math.min(totalPages - 1, state.page + 1);
            for (var j = start; j <= end; j++) pages.push(j);
            if (state.page < totalPages - 2) pages.push('…');
            pages.push(totalPages);
        }

        pages.forEach(function (p) {
            if (p === '…') {
                parts.push('<span class="ed-page-ellipsis" aria-hidden="true">…</span>');
            } else if (p === state.page) {
                parts.push('<span class="ed-page-btn active" aria-current="page">' + p + '</span>');
            } else {
                parts.push('<a href="' + escapeHtml(buildPageUrl(p)) + '" class="ed-page-btn" data-page="' + p + '">' + p + '</a>');
            }
        });

        // Next
        if (state.page < totalPages) {
            parts.push('<a href="' + escapeHtml(buildPageUrl(state.page + 1)) + '" class="ed-page-btn" data-page="' + (state.page + 1) + '">Next →</a>');
        } else {
            parts.push('<span class="ed-page-btn disabled" aria-disabled="true">Next →</span>');
        }

        paginationEl.innerHTML = parts.join('');
    }

    function render() {
        var filtered = isFiltered();
        var featured = getFeaturedArticle();
        var showFeatured = !filtered && state.page === 1;

        var pool = getFilteredArticles(showFeatured && featured ? featured.url : null);
        var totalDisplayCount = showFeatured ? pool.length + 1 : pool.length;

        var totalPages = 1;
        if (pool.length > PAGE1_TOTAL) {
            totalPages = 1 + Math.ceil((pool.length - PAGE1_TOTAL) / PER_PAGE_ARCHIVE);
        }
        if (state.page > totalPages) {
            state.page = totalPages;
        }

        if (featuredEl) {
            if (showFeatured && featured) {
                renderFeatured(featured);
                featuredEl.hidden = false;
            } else {
                featuredEl.hidden = true;
            }
        }

        if (countEl) {
            countEl.textContent = totalDisplayCount + ' ' + (totalDisplayCount === 1 ? 'article' : 'articles');
        }

        if (pool.length === 0 && !showFeatured) {
            if (latestSection) latestSection.hidden = true;
            if (archiveSection) archiveSection.hidden = true;
            if (paginationEl) paginationEl.hidden = true;
            if (emptyEl) emptyEl.hidden = false;
            return;
        }

        if (emptyEl) emptyEl.hidden = true;

        if (state.page === 1) {
            var latestItems = pool.slice(0, PAGE1_LATEST);
            var archiveItems = pool.slice(PAGE1_LATEST, PAGE1_TOTAL);

            if (latestSection) {
                latestSection.hidden = latestItems.length === 0;
                if (latestHeading) {
                    latestHeading.textContent = filtered ? 'Matching articles' : 'Latest articles';
                }
                renderLatestCards(latestItems);
            }

            if (archiveSection) {
                archiveSection.hidden = archiveItems.length === 0;
                if (archiveHeading) {
                    archiveHeading.textContent = 'Article archive';
                }
                renderArchiveRows(archiveItems);
            }
        } else {
            if (latestSection) latestSection.hidden = true;
            var offset = PAGE1_TOTAL + (state.page - 2) * PER_PAGE_ARCHIVE;
            var pageItems = pool.slice(offset, offset + PER_PAGE_ARCHIVE);

            if (archiveSection) {
                archiveSection.hidden = pageItems.length === 0;
                if (archiveHeading) {
                    archiveHeading.textContent = 'Article archive · Page ' + state.page;
                }
                renderArchiveRows(pageItems);
            }
        }

        renderPagination(totalPages);
    }

    function onFilterChange() {
        state.page = 1;
        syncUrl(false);
        render();
    }

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            state.q = searchInput.value;
            onFilterChange();
        });
    }
    if (expertiseSelect) {
        expertiseSelect.addEventListener('change', function () {
            state.expertise = expertiseSelect.value;
            onFilterChange();
        });
    }
    if (industrySelect) {
        industrySelect.addEventListener('change', function () {
            state.industry = industrySelect.value;
            onFilterChange();
        });
    }
    if (yearSelect) {
        yearSelect.addEventListener('change', function () {
            state.year = yearSelect.value;
            onFilterChange();
        });
    }
    if (sortSelect) {
        sortSelect.addEventListener('change', function () {
            state.sort = sortSelect.value;
            onFilterChange();
        });
    }
    if (resetBtn) {
        resetBtn.addEventListener('click', function () {
            state.q = '';
            state.expertise = 'all';
            state.industry = 'all';
            state.year = 'all';
            state.sort = 'newest';
            state.page = 1;
            if (searchInput) searchInput.value = '';
            if (expertiseSelect) expertiseSelect.value = 'all';
            if (industrySelect) industrySelect.value = 'all';
            if (yearSelect) yearSelect.value = 'all';
            if (sortSelect) sortSelect.value = 'newest';
            syncUrl(false);
            render();
        });
    }
    if (paginationEl) {
        paginationEl.addEventListener('click', function (e) {
            var link = e.target.closest('a[data-page]');
            if (!link) return;
            e.preventDefault();
            var nextPage = parseInt(link.getAttribute('data-page'), 10);
            if (isNaN(nextPage) || nextPage < 1) return;
            state.page = nextPage;
            syncUrl(true);
            render();
            if (toolbarEl) {
                toolbarEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    window.addEventListener('popstate', function () {
        readUrlState();
        render();
    });

    populateYears();
    readUrlState();
    render();
})();
