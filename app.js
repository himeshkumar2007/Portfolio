document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    // Note: Lenis is driven only by the GSAP ticker below. A second
    // requestAnimationFrame loop made it step twice per frame (jumpy scroll).
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(hover: none)').matches;
    window.__lenis = lenis;

    // 2. Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Update ScrollTrigger on Lenis scroll
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time)=>{
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    /* ==============================================
       2.5 Custom Robot Cursor
       ============================================== */
    const robotCursor = document.getElementById('cursor-robot');
    if (robotCursor && !isTouch) {
        // High performance setters for smooth following
        const xTo = gsap.quickTo(robotCursor, "x", {duration: 0.5, ease: "power3"});
        const yTo = gsap.quickTo(robotCursor, "y", {duration: 0.5, ease: "power3"});
        
        let isFirstMove = true;
        let lastX = 0;
        
        window.addEventListener("mousemove", (e) => {
            if (isFirstMove) {
                gsap.to(robotCursor, { opacity: 1, duration: 0.5 });
                isFirstMove = false;
            }
            
            xTo(e.clientX);
            yTo(e.clientY);
            
            // Calculate velocity for rotation/tilt to make it feel like a flying drone
            const velX = e.clientX - lastX;
            lastX = e.clientX;
            
            // Subtle tilt based on movement direction
            gsap.to(robotCursor, {
                rotationZ: velX * 0.4,
                duration: 0.3,
                ease: "power2.out",
                overwrite: "auto"
            });
        });
        
        // Expand and pulse when hovering over interactive elements
        const interactables = document.querySelectorAll('a, button, .cap-item, .suggestion-chip');
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                gsap.to(robotCursor, { 
                    scale: 1.5, 
                    filter: "drop-shadow(0 0 15px rgba(74,222,128,1))",
                    duration: 0.3, 
                    ease: "back.out(2)" 
                });
            });
            el.addEventListener('mouseleave', () => {
                gsap.to(robotCursor, { 
                    scale: 1, 
                    filter: "drop-shadow(0 0 8px rgba(74,222,128,0.8))",
                    duration: 0.3, 
                    ease: "power2.out" 
                });
            });
        });
    }

    /* ==============================================
       3. High-End Hero Text Animations (Custom)
       ============================================== */
    
    // A. Text Scramble Effect for Badge
    const scrambleElement = document.getElementById('hero-scramble');
    if (scrambleElement) {
        const originalText = scrambleElement.innerText;
        const chars = '!<>-_\\/[]{}—=+*^?#_';
        let frame = 0;
        let queue = [];
        
        for (let i = 0; i < originalText.length; i++) {
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            queue.push({ char: originalText[i], start, end, charIdx: i });
        }

        const animateScramble = () => {
            let output = '';
            let complete = 0;
            
            for (let i = 0; i < queue.length; i++) {
                let { char, start, end, charIdx } = queue[i];
                if (frame >= end) {
                    complete++;
                    output += char;
                } else if (frame >= start) {
                    output += chars[Math.floor(Math.random() * chars.length)];
                } else {
                    output += '';
                }
            }
            
            scrambleElement.innerText = output;
            
            if (complete !== queue.length) {
                frame++;
                requestAnimationFrame(animateScramble);
            }
        };
        
        // Start scramble slightly after load
        setTimeout(() => {
            gsap.to('#hero-badge', { opacity: 1, duration: 0.5 });
            animateScramble();
        }, 500);
    }

    // B. Staggered Word Reveal (Custom SplitText)
    const titleElement = document.getElementById('hero-title');
    if (titleElement) {
        // Simple word split preserving HTML (the span for the gradient)
        // Since we have a span inside, it's safer to just fade/slide the whole H1 smoothly,
        // but let's do a highly cinematic blur and slide up for the title.
        gsap.set(titleElement, { y: 50, opacity: 0, filter: 'blur(10px)' });
        gsap.to(titleElement, {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1.5,
            ease: "power4.out",
            clearProps: 'filter', // a lingering filter keeps re-rasterising the gradient text (flicker)
            delay: 1.2 // wait for badge scramble
        });
    }

    // C. Fade up desc and buttons
    const desc = document.getElementById('hero-desc');
    const buttons = document.getElementById('hero-buttons');
    const metrics = document.getElementById('hero-metrics');
    if (desc && buttons) {
        const heroParts = [desc, buttons, metrics].filter(Boolean);
        gsap.set(heroParts, { y: 30, opacity: 0 });
        gsap.to(heroParts, {
            y: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out",
            delay: 1.8
        });
    }

    // D. Hero Word Cycle Animation ("Intelligent" → "Autonomous" → "Adaptive" → ...)
    const heroWordCycle = document.getElementById('hero-word-cycle');
    if (heroWordCycle && !prefersReducedMotion) {
        const heroWords = ['Intelligent', 'Autonomous', 'Adaptive', 'Scalable'];
        let heroWordIndex = 0;

        // Reserve the widest word's width so the headline never re-centres
        // while letters scramble (that constant shifting was the flicker).
        const lockWidth = () => {
            heroWordCycle.style.width = '';
            const current = heroWordCycle.textContent;
            let max = 0;
            heroWords.forEach(word => {
                heroWordCycle.textContent = word;
                max = Math.max(max, heroWordCycle.getBoundingClientRect().width);
            });
            heroWordCycle.textContent = current;
            heroWordCycle.style.width = `${Math.ceil(max)}px`;
        };
        lockWidth();
        document.fonts && document.fonts.ready.then(lockWidth);
        window.addEventListener('resize', lockWidth);
        const chars = 'abcdeghknopqrsuvxyz'; // lowercase, no wide m/w: keeps glyph widths close to the real words
        
        function scrambleToWord(element, newWord, callback) {
            const oldWord = element.innerText;
            const maxLen = Math.max(oldWord.length, newWord.length);
            let frame = 0;
            const totalFrames = 30;
            
            const animate = () => {
                let output = '';
                let complete = 0;
                
                for (let i = 0; i < maxLen; i++) {
                    const progress = frame / totalFrames;
                    const charProgress = i / maxLen;
                    
                    if (progress > charProgress + 0.3) {
                        // Show final character
                        output += newWord[i] || '';
                        complete++;
                    } else if (progress > charProgress - 0.1) {
                        // Show random character (scrambling)
                        output += chars[Math.floor(Math.random() * chars.length)];
                    } else {
                        // Show old character
                        output += oldWord[i] || '';
                    }
                }
                
                element.innerText = output;
                frame++;
                
                if (complete < maxLen) {
                    requestAnimationFrame(animate);
                } else {
                    element.innerText = newWord;
                    if (callback) callback();
                }
            };
            animate();
        }
        
        setInterval(() => {
            heroWordIndex = (heroWordIndex + 1) % heroWords.length;
            // Animate out then scramble in
            scrambleToWord(heroWordCycle, heroWords[heroWordIndex]);
        }, 3000);
    }

    // E. About Section Role Cycle ("a Generative AI Engineer" → "an AI/ML Engineer" → "a Software Engineer")
    const aboutRoleCycle = document.getElementById('about-role-cycle');
    if (aboutRoleCycle && !prefersReducedMotion) {
        const roles = [
            'a Generative AI Engineer',
            'an AI/ML Engineer', 
            'a Software Engineer',
            'an LLM Specialist'
        ];
        let roleIndex = 0;
        
        function typeText(element, text, callback) {
            let i = 0;
            element.innerText = '';
            const interval = setInterval(() => {
                element.innerText += text[i];
                i++;
                if (i >= text.length) {
                    clearInterval(interval);
                    if (callback) callback();
                }
            }, 40);
        }
        
        function deleteText(element, callback) {
            const text = element.innerText;
            let i = text.length;
            const interval = setInterval(() => {
                i--;
                element.innerText = text.substring(0, i);
                if (i <= 0) {
                    clearInterval(interval);
                    if (callback) callback();
                }
            }, 25);
        }
        
        setInterval(() => {
            roleIndex = (roleIndex + 1) % roles.length;
            deleteText(aboutRoleCycle, () => {
                setTimeout(() => {
                    typeText(aboutRoleCycle, roles[roleIndex]);
                }, 200);
            });
        }, 4000);
    }

    // 4. Standard Scroll Reveal Animations
    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el) => {
        if (prefersReducedMotion) { gsap.set(el, { opacity: 1, y: 0 }); return; }
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out"
        });
    });

    // 5. Smooth Anchor Linking
    document.querySelectorAll('a.nav-link, a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            closeMobileMenu();
            if (targetId && targetId !== '#') {
                const target = document.querySelector(targetId);
                if (target) {
                    lenis.scrollTo(target, { offset: -80, immediate: prefersReducedMotion });
                }
            }
        });
    });

    /* ==============================================
       5b. Mobile menu
       ============================================== */
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    function closeMobileMenu() {
        if (!mobileMenu || mobileMenu.classList.contains('hidden')) return;
        mobileMenu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
    }
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            const open = mobileMenu.classList.toggle('hidden') === false;
            menuBtn.setAttribute('aria-expanded', String(open));
        });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMobileMenu(); });
    }

    /* ==============================================
       5c. Scroll progress bar + active nav link
       ============================================== */
    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) {
        lenis.on('scroll', ({ progress }) => {
            progressBar.style.transform = `scaleX(${progress})`;
        });
    }
    document.querySelectorAll('main section[id], main footer[id]').forEach(section => {
        ScrollTrigger.create({
            trigger: section,
            start: 'top 45%',
            end: 'bottom 45%',
            onToggle: (self) => {
                if (!self.isActive) return;
                document.querySelectorAll('[data-nav]').forEach(link => {
                    link.classList.toggle('nav-active', link.getAttribute('href') === `#${section.id}`);
                });
            }
        });
    });

    /* ==============================================
       5d. Impact metric count-up
       ============================================== */
    document.querySelectorAll('[data-count]').forEach(el => {
        const end = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        if (prefersReducedMotion) { el.textContent = end + suffix; return; }
        const obj = { v: 0 };
        el.textContent = '0' + suffix;
        gsap.to(obj, {
            v: end,
            duration: 1.6,
            delay: el.closest('#hero') ? 2 : 0, // wait for hero intro
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; }
        });
    });

    /* ==============================================
       5e. Spotlight hover on cards (mouse-follow glow)
       ============================================== */
    document.querySelectorAll('.spotlight').forEach(card => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    /* ==============================================
       5f. Copy email to clipboard
       ============================================== */
    const toast = document.getElementById('toast');
    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(btn.dataset.copy);
                if (toast) {
                    toast.textContent = 'Email copied to clipboard';
                    toast.classList.add('toast-show');
                    setTimeout(() => toast.classList.remove('toast-show'), 2000);
                }
            } catch (_) {
                window.location.href = `mailto:${btn.dataset.copy}`;
            }
        });
    });

    // Footer year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ==============================================
       6. Scroll-driven Capabilities Accordion
       ============================================== */
    const capItems = document.querySelectorAll('.cap-item');
    const capContents = document.querySelectorAll('.cap-content');
    const capPlaceholder = document.getElementById('cap-placeholder');
    let currentTarget = null;

    if (capItems.length > 0) {
        // Activate the first item immediately
        activateCap(capItems[0].getAttribute('data-target'), capItems[0]);

        capItems.forEach((item) => {
            const targetId = item.getAttribute('data-target');
            
            ScrollTrigger.create({
                trigger: item,
                start: "top 50%", 
                end: "bottom 50%", 
                onEnter: () => activateCap(targetId, item),
                onEnterBack: () => activateCap(targetId, item)
            });
        });

        function activateCap(targetId, activeItem) {
            if (currentTarget === targetId) return; // Already showing
            currentTarget = targetId;

            // Highlight active item, dim others
            capItems.forEach(item => {
                const h3 = item.querySelector('h3');
                const bg = item.querySelector('.cap-bg');
                
                if (item === activeItem) {
                    item.classList.add('pl-6');
                    if (h3) h3.classList.replace('text-gray-500', 'text-white');
                    if (bg) bg.classList.replace('opacity-0', 'opacity-100');
                } else {
                    item.classList.remove('pl-6');
                    if (h3) h3.classList.replace('text-white', 'text-gray-500');
                    if (bg) bg.classList.replace('opacity-100', 'opacity-0');
                }
            });

            // Hide placeholder
            if (capPlaceholder) {
                gsap.to(capPlaceholder, { opacity: 0, duration: 0.2 });
            }

            // Instantly hide all non-target contents to prevent visual overlap
            capContents.forEach(content => {
                if (content.id !== targetId) {
                    // Kill any running animations on this content
                    gsap.killTweensOf(content);
                    gsap.set(content, { opacity: 0, pointerEvents: 'none' });
                }
            });

            // Show target content
            const targetContent = document.getElementById(targetId);
            if (targetContent) {
                // Kill any running animations to prevent conflict if scrolled too fast
                gsap.killTweensOf(targetContent);
                
                const tl = gsap.timeline();
                tl.set(targetContent, { pointerEvents: 'auto' })
                  .fromTo(targetContent, 
                      { opacity: 0, y: 10 }, 
                      { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }
                  );
                  
                // If it has a pre/code block, animate it typing in or fading up
                const codeBlock = targetContent.querySelector('pre');
                if (codeBlock) {
                    tl.fromTo(codeBlock, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4 }, "-=0.2");
                }
            }
        }
    }

    /* ==============================================
       7. Tech Stack Sticky Stacking Animation
       ============================================== */
    const stackCards = document.querySelectorAll('.stack-card');
    
    if (stackCards.length > 0) {
        stackCards.forEach((card, index) => {
            // We want each card to scale down and get slightly darker as the NEXT card scrolls over it
            if (index < stackCards.length - 1) {
                gsap.to(card, {
                    scale: 0.9 + (index * 0.02), // Slight scale down
                    opacity: 0.5,
                    filter: "blur(2px)",
                    scrollTrigger: {
                        trigger: card,
                        start: "top 20%", // When it becomes sticky
                        endTrigger: stackCards[index + 1],
                        end: "top 30%", // When the next card comes up
                        scrub: true
                    }
                });
            }
        });
    }

    /* ==============================================
       8. Experience Timeline Scroll
       ============================================== */
    const expLine = document.getElementById('exp-line');
    const expContainer = document.getElementById('exp-container');
    const expItems = document.querySelectorAll('.exp-item');

    if (expLine && expContainer) {
        // Draw the vertical line downwards as you scroll
        gsap.to(expLine, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
                trigger: expContainer,
                start: "top 60%",
                end: "bottom 60%",
                scrub: true
            }
        });

        // Light up each dot when the scroll line reaches it
        expItems.forEach(item => {
            const dot = item.querySelector('.exp-dot');
            const glow = item.querySelector('.exp-glow');
            const date = item.querySelector('.exp-date');

            ScrollTrigger.create({
                trigger: item,
                start: "top 60%", 
                onEnter: () => {
                    gsap.to(dot, { backgroundColor: "#4ade80", borderColor: "#4ade80", scale: 1.2, duration: 0.3 });
                    gsap.to(glow, { opacity: 1, duration: 0.3 });
                    if (date) {
                        date.classList.remove('bg-white/5', 'text-gray-400', 'border-white/10');
                        date.classList.add('bg-accent/10', 'text-accent', 'border-accent/20');
                    }
                },
                onLeaveBack: () => {
                    gsap.to(dot, { backgroundColor: "transparent", borderColor: "#6b7280", scale: 1, duration: 0.3 });
                    gsap.to(glow, { opacity: 0, duration: 0.3 });
                    if (date) {
                        date.classList.add('bg-white/5', 'text-gray-400', 'border-white/10');
                        date.classList.remove('bg-accent/10', 'text-accent', 'border-accent/20');
                    }
                }
            });
        });
    }

    /* ==============================================
       9. Projects Horizontal Scroll
       ============================================== */
    const projectsContainer = document.getElementById('projects-container');
    const projectsTrack = document.getElementById('projects-track');

    if (projectsContainer && projectsTrack) {
        const cards = projectsTrack.querySelectorAll('article');
        const projCount = document.getElementById('proj-count');
        const projBar = document.getElementById('proj-bar');
        const projTotal = document.getElementById('proj-total');
        if (projTotal) projTotal.textContent = String(cards.length).padStart(2, '0');

        // Horizontal pinned scroll only where cards fit the screen (tablet+).
        // On phones the cards simply stack, so nothing gets cut off.
        gsap.matchMedia().add('(min-width: 768px)', () => {
            const distance = () => projectsTrack.scrollWidth - window.innerWidth;
            gsap.to(projectsTrack, {
                x: () => -distance(),
                ease: 'none',
                scrollTrigger: {
                    trigger: projectsContainer,
                    start: 'top top',
                    end: () => `+=${distance()}`,
                    pin: true,
                    scrub: 1,
                    invalidateOnRefresh: true,
                    anticipatePin: 1,
                    onUpdate: (self) => {
                        if (projBar) projBar.style.transform = `scaleX(${self.progress})`;
                        if (projCount) {
                            const idx = Math.min(cards.length, Math.floor(self.progress * cards.length) + 1);
                            projCount.textContent = String(idx).padStart(2, '0');
                        }
                    }
                }
            });
        });
    }

    // Triggers were created top-to-bottom out of order with the pinned
    // projects section; sort so positions account for the pin spacing.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
});
