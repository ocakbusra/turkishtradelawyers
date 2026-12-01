// Shared header navigation for English and Chinese pages.
(function () {
    const navMenu = document.getElementById('navMenu') || document.querySelector('.navbar .nav-menu');
    if (!navMenu || navMenu.dataset.ttlHeaderNavigation === 'ready') return;
    if (!navMenu.id) navMenu.id = 'navMenu';
    const navLinks = Array.from(navMenu.querySelectorAll(':scope > li > .nav-link'));
    const linkTo = filename => navLinks.find(link => new URL(link.href).pathname.endsWith('/' + filename));
    const servicesLink = linkTo('services.html');
    const expertsLink = linkTo('ourexperts.html');
    const guidesLink = linkTo('guides.html');
    if (!servicesLink || !expertsLink || !guidesLink) return;
    navMenu.dataset.ttlHeaderNavigation = 'ready';

    navLinks.forEach(link => {
        if (link.hash === '#about' || link.hash === '#why-us') link.parentElement.remove();
    });

    const isChinese = document.documentElement.lang.toLowerCase().startsWith('zh');
    const labels = isChinese ? {
        expertise: '专业领域',
        industries: '行业',
        people: '我们的团队',
        insights: '洞察',
        eyebrow: '服务领域',
        title: '我们的法律服务',
        all: '查看全部服务',
        menu: '服务领域菜单',
        industriesEyebrow: '重点行业',
        industriesTitle: '探索我们服务的行业',
        industriesAll: '查看全部行业',
        industriesMenu: '行业菜单',
        industriesItems: [
            '农业', '汽车', '化工', '建筑施工', '食品生产',
            '进出口', '保险', '物流与供应链', '机械', '医疗器械',
            '可再生能源与环境', '零售', '软件即服务 (SaaS)',
            '纺织', '批发'
        ],
        insightsEyebrow: '法律资源',
        insightsTitle: '阅读与观看',
        insightsMenu: '洞察菜单',
        insightsItems: ['法律文章', 'TTL 动态', '法律术语表', '视频资料库'],
        items: [
            '商业合同', '合规与数据保护', '债务追收', '争议解决',
            '劳动用工与人员流动', '工业外观设计保护', '国际贸易与海关', '专利与技术保护',
            '房地产与商业租赁', '设立企业', '税务与贸易融资协调', '商标与品牌保护'
        ]
    } : {
        expertise: 'Expertise',
        industries: 'Industries',
        people: 'Our People',
        insights: 'Insights',
        eyebrow: 'PRACTICE AREAS',
        title: 'How we can help',
        all: 'View all expertise',
        menu: 'Expertise menu',
        industriesEyebrow: 'KEY INDUSTRIES',
        industriesTitle: 'Sectors we work with',
        industriesAll: 'View all industries',
        industriesMenu: 'Industries menu',
        industriesItems: [
            'Agriculture', 'Automotive', 'Chemicals', 'Construction',
            'Food Production', 'Import & Export', 'Insurance',
            'Logistics & Supply Chain', 'Machinery', 'Medical Devices',
            'Renewables & Environment', 'Retail', 'SaaS', 'Textiles',
            'Wholesale'
        ],
        insightsEyebrow: 'RESOURCES',
        insightsTitle: 'Explore our insights',
        insightsMenu: 'Insights menu',
        insightsItems: ['Legal Articles', 'TTL Monitor', 'Legal Glossary', 'Video Library'],
        items: [
            'Commercial Contracts', 'Compliance and Data Protection',
            'Debt Collection', 'Dispute Resolution', 'Employment and Mobility',
            'Industrial Design Protection', 'International Trade and Customs',
            'Patent & Technology Protection', 'Real Estate and Commercial Leases',
            'Setup a Business', 'Tax and Trade Finance Coordination',
            'Trademark & Brand Protection'
        ]
    };
    servicesLink.textContent = labels.expertise;
    expertsLink.textContent = labels.people;
    guidesLink.textContent = labels.insights;
    const industriesItem = document.createElement('li');
    const industriesLink = document.createElement('a');
    industriesLink.className = 'nav-link';
    industriesLink.href = new URL('industries.html', servicesLink.href).href;
    industriesLink.textContent = labels.industries;
    industriesItem.append(industriesLink);
    servicesLink.parentElement.after(industriesItem);
    const paths = [
        'commercial-contract-services-turkey.html',
        'compliance-data-protection-services-turkey.html',
        'debt-collection-in-turkey.html',
        'dispute-resolution-in-turkey.html',
        'employment-mobility-services-turkey.html',
        'industrial-design-lawyer-turkey.html',
        'international-trade-customs-services-turkey.html',
        'services/patent-services-turkey.html',
        'real-estate-commercial-lease-services-turkey.html',
        'setup-a-business-in-turkey.html',
        'tax-trade-finance-services-turkey.html',
        'services/trademark-lawyer-turkey.html'
    ];

    const panel = document.createElement('div');
    panel.className = 'nav-services-panel';
    panel.id = 'navServicesPanel';
    panel.setAttribute('aria-label', labels.menu);

    const head = document.createElement('div');
    head.className = 'nav-services-head';
    const heading = document.createElement('div');
    heading.className = 'nav-services-heading';
    const eyebrow = document.createElement('span');
    eyebrow.className = 'nav-services-eyebrow';
    eyebrow.textContent = labels.eyebrow;
    const title = document.createElement('strong');
    title.textContent = labels.title;
    heading.append(eyebrow, title);

    const all = document.createElement('a');
    all.className = 'nav-services-all';
    all.href = servicesLink.href;
    all.textContent = labels.all;
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    all.append(arrow);
    head.append(heading, all);

    const grid = document.createElement('div');
    grid.className = 'nav-services-grid';
    labels.items.forEach((name, index) => {
        const link = document.createElement('a');
        link.className = 'nav-services-item';
        link.href = new URL(paths[index], servicesLink.href).href;
        const text = document.createElement('span');
        text.textContent = name;
        const icon = document.createElement('span');
        icon.className = 'nav-services-item-arrow';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = '↗';
        link.append(text, icon);
        grid.append(link);
    });
    panel.append(head, grid);

    const industriesPanel = document.createElement('div');
    industriesPanel.className = 'nav-services-panel nav-industries-panel';
    industriesPanel.id = 'navIndustriesPanel';
    industriesPanel.setAttribute('aria-label', labels.industriesMenu);
    const industriesHead = document.createElement('div');
    industriesHead.className = 'nav-services-head';
    const industriesHeading = document.createElement('div');
    industriesHeading.className = 'nav-services-heading';
    const industriesEyebrow = document.createElement('span');
    industriesEyebrow.className = 'nav-services-eyebrow';
    industriesEyebrow.textContent = labels.industriesEyebrow;
    const industriesTitle = document.createElement('strong');
    industriesTitle.textContent = labels.industriesTitle;
    industriesHeading.append(industriesEyebrow, industriesTitle);
    const industriesAll = document.createElement('a');
    industriesAll.className = 'nav-services-all';
    industriesAll.href = industriesLink.href;
    industriesAll.textContent = labels.industriesAll;
    const industriesAllArrow = document.createElement('span');
    industriesAllArrow.setAttribute('aria-hidden', 'true');
    industriesAllArrow.textContent = '↗';
    industriesAll.append(industriesAllArrow);
    industriesHead.append(industriesHeading, industriesAll);
    const industriesGrid = document.createElement('div');
    industriesGrid.className = 'nav-services-grid';
    const industriesPaths = [
        'agriculture.html', 'automotive.html', 'chemicals.html',
        'construction.html', 'food-production.html', 'import-export.html',
        'insurance.html', 'logistics-supply-chain.html', 'machinery.html',
        'medical-devices.html', 'renewables-environment.html',
        'retail.html', 'saas-law-firm-turkey.html', 'textiles.html',
        'wholesale.html'
    ];
    labels.industriesItems.forEach((name, index) => {
        const link = document.createElement('a');
        link.className = 'nav-services-item';
        link.href = new URL('industries/' + industriesPaths[index], industriesLink.href).href;
        const text = document.createElement('span');
        text.textContent = name;
        const icon = document.createElement('span');
        icon.className = 'nav-services-item-arrow';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = '↗';
        link.append(text, icon);
        industriesGrid.append(link);
    });
    industriesPanel.append(industriesHead, industriesGrid);

    const insightsPanel = document.createElement('div');
    insightsPanel.className = 'nav-services-panel nav-insights-panel';
    insightsPanel.id = 'navInsightsPanel';
    insightsPanel.setAttribute('aria-label', labels.insightsMenu);
    const insightsHead = document.createElement('div');
    insightsHead.className = 'nav-services-head';
    const insightsHeading = document.createElement('div');
    insightsHeading.className = 'nav-services-heading';
    const insightsEyebrow = document.createElement('span');
    insightsEyebrow.className = 'nav-services-eyebrow';
    insightsEyebrow.textContent = labels.insightsEyebrow;
    const insightsTitle = document.createElement('strong');
    insightsTitle.textContent = labels.insightsTitle;
    insightsHeading.append(insightsEyebrow, insightsTitle);
    insightsHead.append(insightsHeading);

    const insightsGrid = document.createElement('div');
    insightsGrid.className = 'nav-services-grid';
    const insightsPaths = [
        'guides.html',
        'monitor.html',
        'glossary.html',
        isChinese ? '/knowledge-base.html' : 'knowledge-base.html'
    ];
    labels.insightsItems.forEach((name, index) => {
        const link = document.createElement('a');
        link.className = 'nav-services-item';
        link.href = new URL(insightsPaths[index], servicesLink.href).href;
        const text = document.createElement('span');
        text.textContent = name;
        const icon = document.createElement('span');
        icon.className = 'nav-services-item-arrow';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = '↗';
        link.append(text, icon);
        insightsGrid.append(link);
    });
    insightsPanel.append(insightsHead, insightsGrid);

    const dropdowns = [];
    function wireDropdown(trigger, dropdownPanel, firstLink) {
        const item = trigger.parentElement;
        item.classList.add('nav-services');
        if (trigger === guidesLink) item.classList.add('nav-insights');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-controls', dropdownPanel.id);
        trigger.insertAdjacentHTML('beforeend', '<span class="nav-services-chevron" aria-hidden="true"></span>');
        dropdownPanel.inert = true;
        item.append(dropdownPanel);

        let closeTimer = null;
        const cancelClose = () => {
            if (closeTimer !== null) window.clearTimeout(closeTimer);
            closeTimer = null;
        };
        const setOpen = open => {
            cancelClose();
            if (open) dropdowns.forEach(dropdown => {
                if (dropdown.item !== item) dropdown.close();
            });
            item.classList.toggle('is-open', open);
            trigger.setAttribute('aria-expanded', String(open));
            dropdownPanel.inert = !open;
        };
        dropdowns.push({ item, close: () => setOpen(false) });

        trigger.addEventListener('click', event => {
            event.preventDefault();
            const canHover = window.matchMedia('(hover: hover) and (min-width: 769px)').matches;
            setOpen(canHover || !item.classList.contains('is-open'));
        });
        item.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 769px)').matches) setOpen(true);
        });
        item.addEventListener('pointerleave', event => {
            if (event.pointerType !== 'mouse') return;
            // Leave a crossing window between the trigger and the floating panel.
            cancelClose();
            closeTimer = window.setTimeout(() => {
                if (!item.matches(':hover') && !dropdownPanel.contains(document.activeElement)) setOpen(false);
            }, 320);
        });
        dropdownPanel.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse') cancelClose();
        });
        item.addEventListener('focusout', event => {
            if (!item.contains(event.relatedTarget)) setOpen(false);
        });
        trigger.addEventListener('keydown', event => {
            if (event.key !== 'ArrowDown') return;
            event.preventDefault();
            setOpen(true);
            firstLink.focus();
        });
        document.addEventListener('pointerdown', event => {
            if (!item.contains(event.target)) setOpen(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || !item.classList.contains('is-open')) return;
            setOpen(false);
            trigger.focus();
        });
        const navToggle = document.getElementById('navToggle');
        if (navToggle) navToggle.addEventListener('click', () => setOpen(false));
        window.addEventListener('resize', () => setOpen(false));
    }

    wireDropdown(servicesLink, panel, all);
    wireDropdown(industriesLink, industriesPanel, industriesAll);
    wireDropdown(guidesLink, insightsPanel, insightsGrid.firstElementChild);
}());
