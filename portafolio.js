// ==========================================
// PORTAFOLIO.JS - MOTOR V12 (TYPO SCALE INTEGRATION)
// ==========================================

// 1. INICIALIZACIÓN DE LIBRERÍAS (Lenis & GSAP)
let lenis;
function initLibraries() {
    try {
        if (typeof Lenis !== 'undefined') {
            lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                smooth: true
            });
            function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
            requestAnimationFrame(raf);
        }
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
        }
    } catch (e) { console.warn("Librerías externas no listas."); }
}

// 2. VISIBILIDAD CRÍTICA
function initPageVisibility() {
    const reveal = () => {
        document.body.classList.add('loaded');
        setTimeout(() => { if(window.ScrollTrigger) ScrollTrigger.refresh(); }, 500);
    };

    const failsafe = setTimeout(reveal, 1000);
    window.addEventListener('load', () => { clearTimeout(failsafe); reveal(); });

    const hamBtn = document.getElementById('hamburgerBtn');
    const mobileNav = document.getElementById('mobileNav');
    if (hamBtn && mobileNav) {
        hamBtn.addEventListener('click', () => {
            const isOpen = hamBtn.classList.toggle('open');
            mobileNav.classList.toggle('active');
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });
    }
}

// 3. ANIMACIONES DE REVELADO
function initScrollAnimations() {
    const elements = document.querySelectorAll('.reveal-element');
    if (elements.length === 0) return;

    elements.forEach(el => {
        ScrollTrigger.create({
            trigger: el,
            start: "top 92%",
            onEnter: () => el.classList.add('active'),
            once: true
        });
    });
}

// 4. GRILLA DE PROYECTOS (Integración Typo Scale)
function initPortfolioGrid() {
    const grid = document.querySelector("#portfolio-grid");
    const selection = document.querySelector("#home-selection");
    if ((!grid && !selection) || typeof DATOS_GLOBALES === 'undefined') return;

    const target = grid || selection;
    const isHome = !!selection;

    const render = (filter = 'all') => {
        target.innerHTML = '';
        let items = filter === 'all' 
            ? DATOS_GLOBALES.proyectos 
            : DATOS_GLOBALES.proyectos.filter(p => p.filtro.includes(filter));

        if (isHome) items = items.slice(0, 4);

        items.forEach((p, i) => {
            const span = (i % 3 === 0) ? "col-span-12" : "col-span-6";
            const el = document.createElement('a');
            el.className = `project-item ${span} reveal-element`;
            el.href = `proyect.html?id=${p.id}`;
            el.innerHTML = `
                <img src="${p.imagen}" alt="${p.titulo}" loading="lazy">
                <div class="project-info">
                    <span class="project-name text-h2" style="color: white; opacity: 1;">${p.titulo}</span>
                    <span class="project-meta text-mono" style="color: var(--color-lime); opacity: 1;">${p.categoria || ''}</span>
                </div>`;
            target.appendChild(el);
        });
        
        initScrollAnimations();
    };

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            render(this.dataset.filter);
        });
    });

    render();
}

// 5. DETALLE DE PROYECTO (Refactorización Semántica)
function initProjectDetail() {
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get('id');
    const container = document.getElementById('dyn-narrative-container');
    
    if (!projectId || !container || typeof DATOS_GLOBALES === 'undefined') return;

    const project = DATOS_GLOBALES.proyectos.find(p => p.id === projectId);
    if (!project) return;

    document.title = `${project.titulo} | Isabel Puelma`;
    
    // Aplicar clases de escala tipográfica a elementos estáticos
    const safeSet = (id, val, className) => { 
        const el = document.getElementById(id); 
        if(el) {
            el.textContent = val;
            if(className) el.className = className;
        }
    };

    safeSet('dyn-title', project.titulo, 'display-text');
    safeSet('dyn-desc', project.descripcion, 'text-body');
    safeSet('dyn-client', project.cliente, 'text-body');
    safeSet('dyn-year', project.year, 'text-body');
    if (project.servicios) safeSet('dyn-services', project.servicios.join(', '), 'text-body');

    const hero = document.getElementById('dyn-hero-img'); 
    if(hero) hero.src = project.imagen;

    container.innerHTML = '';

    if (project.galeria) {
        project.galeria.forEach((item) => {
            const block = document.createElement('div');
            const config = typeof item === 'object' ? item : { src: item, layout: 'full' };

            // LAYOUT: LIVE PORTAL
            if (config.layout === 'live-portal') {
                block.className = 'col-span-12 reveal-element';
                block.innerHTML = `
                    <div class="browser-mockup" style="margin: 10vh auto;">
                        <div class="browser-top-bar"><div class="dot red"></div><div class="dot yellow"></div><div class="dot green"></div><div class="browser-address text-mono">${config.src}</div></div>
                        <div class="browser-screen-container" style="position: relative; height: 75vh; background: #000; overflow: hidden;">
                            <img src="${project.imagen}" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.6;">
                            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 10;">
                                <a href="${config.src}" target="_blank" class="btn-explore text-mono">Explorar sitio en vivo ↗</a>
                            </div>
                        </div>
                    </div>`;
            } 
            // LAYOUT: EDITORIAL SLIDER
            else if (config.layout === 'editorial-slider') {
                block.className = 'col-span-12 horizontal-slider-section';
                const pgs = config.pages.map(p => `<div class="editorial-page"><img src="${p}"></div>`).join('');
                block.innerHTML = `<div class="horizontal-container">${pgs}</div>`;
            } 
            // LAYOUT: STATEMENT QUOTE (Integración display-text)
            else if (config.layout === 'statement-quote') {
                block.className = 'col-span-12 reveal-element';
                block.style.cssText = 'background: var(--color-lime); color: var(--color-bg); padding: 15vh var(--spacing-margin); text-align: center; margin: 8vh 0;';
                block.innerHTML = `
                    <p class="text-mono" style="margin-bottom: 2rem; color: var(--color-bg); opacity: 0.6;">CONCEPTO ESTRATÉGICO</p>
                    <h2 class="display-text" style="color: var(--color-bg); font-size: clamp(2rem, 6vw, 5rem);">"${config.text}"</h2>
                    ${config.author ? `<p class="text-mono" style="margin-top: 2rem; color: var(--color-bg); font-weight: 700;">— ${config.author}</p>` : ''}`;
            }
            // LAYOUT: BENTO GALLERY
            else if (config.layout === 'bento-gallery') {
                block.className = 'col-span-12 reveal-element';
                block.style.padding = '8vh var(--spacing-margin)';
                const imgs = config.images.map((img, idx) => {
                    const span = idx === 0 ? 'col-span-8' : 'col-span-4';
                    return `<div class="${span}" style="height: 55vh; margin-bottom: 20px; overflow: hidden; border-radius: 4px;"><img src="${img}" style="width: 100%; height: 100%; object-fit: cover;"></div>`;
                }).join('');
                block.innerHTML = `<div class="bento-grid" style="border:none;">${imgs}</div>`;
            }
            // LAYOUT: IMAGE TICKER
            else if (config.layout === 'image-ticker') {
                block.className = 'col-span-12 reveal-element';
                const trackItems = config.images.map(img => `<img src="${img}" style="height: 220px; width: auto; margin-right: 80px; filter: grayscale(1); opacity: 0.8;">`).join('');
                block.innerHTML = `
                    <div style="overflow: hidden; width: 100%; background: rgba(255,255,255,0.02); padding: 80px 0; margin: 5vh 0; border-top: 1px solid var(--grid-line-color); border-bottom: 1px solid var(--grid-line-color);">
                        <div class="ticker-track" style="display: flex; width: fit-content; animation: ticker-scroll 40s linear infinite;">
                            ${trackItems} ${trackItems}
                        </div>
                    </div>`;
            }
            // LAYOUT: COMPARISON SLIDER
            else if (config.layout === 'comparison-slider') {
                block.className = 'col-span-12 reveal-element';
                block.style.padding = '8vh var(--spacing-margin)';
                block.innerHTML = `
                    <div class="comparison-container" style="position: relative; width: 100%; height: 80vh; overflow: hidden; border-radius: 8px;">
                        <div style="position: absolute; width: 100%; height: 100%;"><img src="${config.after}" style="width: 100vw; height: 80vh; object-fit: cover;"></div>
                        <div class="comp-before" style="position: absolute; width: 50%; height: 100%; overflow: hidden; border-right: 2px solid var(--color-lime); z-index: 2;">
                            <img src="${config.before}" style="width: 100vw; height: 80vh; object-fit: cover;">
                        </div>
                    </div>`;
            }
            // LAYOUT: ESTÁNDAR
            else {
                block.className = `narrative-block layout-${config.layout || 'full'} reveal-element`;
                if (config.layout === 'full') {
                    block.innerHTML = `<img src="${config.src}" style="width: 100%; height: auto;">`;
                } else {
                    block.innerHTML = `<div class="narrative-image-side"><img src="${config.src}"></div>
                                       <div class="narrative-text-side"><div class="narrative-description text-body">${config.text || ''}</div></div>`;
                }
            }
            container.appendChild(block);
        });
    }

    const nextLink = document.getElementById('next-project-link');
    if (nextLink) {
        const currentIndex = DATOS_GLOBALES.proyectos.findIndex(p => p.id === projectId);
        const nextProject = DATOS_GLOBALES.proyectos[(currentIndex + 1) % DATOS_GLOBALES.proyectos.length];
        nextLink.href = `proyect.html?id=${nextProject.id}`;
        const nextName = document.getElementById('next-project-name');
        if (nextName) {
            nextName.textContent = nextProject.titulo;
            nextName.className = 'display-text';
        }
    }

    initHorizontalScroll();
    initComparisonSliders();
    initScrollAnimations();
}

// 6. CURSOR Y EFECTOS
function initCustomCursor() {
    if (window.matchMedia("(max-width: 900px)").matches) return;
    const dot = document.querySelector(".cursor-dot");
    const outline = document.querySelector(".cursor-outline");
    if (!dot || !outline) return;

    window.addEventListener("mousemove", (e) => {
        gsap.to(dot, { x: e.clientX, y: e.clientY, duration: 0.1 });
        gsap.to(outline, { x: e.clientX, y: e.clientY, duration: 0.4, ease: "power2.out" });
    });

    document.querySelectorAll('a, button, .project-item, .service-header').forEach(el => {
        el.addEventListener("mouseenter", () => document.body.classList.add("hovering"));
        el.addEventListener("mouseleave", () => document.body.classList.remove("hovering"));
    });
}

function initHoverReveal() {
    const hoverItems = document.querySelectorAll('.service-accordion-item');
    const revealContainer = document.getElementById('hover-reveal');
    const revealImg = document.getElementById('hover-reveal-img');
    if (!revealContainer || !revealImg) return;

    hoverItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            const imgPath = item.getAttribute('data-img');
            if (imgPath) { revealImg.src = imgPath; revealContainer.classList.add('active'); }
        });
        item.addEventListener('mouseleave', () => revealContainer.classList.remove('active'));
        item.addEventListener('mousemove', (e) => {
            gsap.to(revealContainer, { x: e.clientX + 20, y: e.clientY + 20, duration: 0.4 });
        });
    });
}

function initHorizontalScroll() {
    document.querySelectorAll('.horizontal-slider-section').forEach(section => {
        const container = section.querySelector('.horizontal-container');
        if (!container) return;
        gsap.to(container, {
            x: -(container.scrollWidth - window.innerWidth + 150),
            ease: "none",
            scrollTrigger: { trigger: section, pin: true, scrub: 1, start: "center center", end: () => "+=" + container.scrollWidth }
        });
    });
}

function initComparisonSliders() {
    document.querySelectorAll('.comparison-container').forEach(cont => {
        const before = cont.querySelector('.comp-before');
        if(!before) return;
        cont.addEventListener('mousemove', (e) => {
            const rect = cont.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            gsap.to(before, { width: `${x}%`, duration: 0.1 });
        });
    });
}

function initHeaderContrast() {
    const header = document.querySelector('.header');
    if (!header) return;
    const check = () => {
        if (window.scrollY > 50) header.classList.add('is-scrolled');
        else header.classList.remove('is-scrolled');
        
        let isOverLight = false;
        document.querySelectorAll('.bg-lime, [style*="--color-lime"]').forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= 50 && rect.bottom >= 50) isOverLight = true;
        });

        if (isOverLight && !header.classList.contains('is-scrolled')) header.classList.add('is-glass');
        else header.classList.remove('is-glass');
    };
    window.addEventListener('scroll', check);
    check();
}

// INICIALIZACIÓN GLOBAL
document.addEventListener('DOMContentLoaded', () => {
    initLibraries();
    initPageVisibility();
    
    setTimeout(() => {
        initCustomCursor();
        initScrollAnimations();
        initPortfolioGrid();
        initProjectDetail();
        initHoverReveal();
        initHeaderContrast();
        
        document.querySelectorAll('.service-header, .accordion-header').forEach(h => {
            h.addEventListener('click', () => {
                h.parentElement.classList.toggle('active');
                setTimeout(() => { if(window.ScrollTrigger) ScrollTrigger.refresh(); }, 500);
            });
        });
    }, 150);
});