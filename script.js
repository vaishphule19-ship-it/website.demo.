
/* ==================================================
   CLINCHSOFT - COMPLETE WEBSITE JAVASCRIPT
   Premium Animations + Responsive + Case Slider
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       ELEMENTS
    ========================================== */

    const header = document.getElementById("header");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const backToTop = document.getElementById("backToTop");
    const preloader = document.getElementById("preloader");


    /* ==========================================
       1. PRELOADER
    ========================================== */

    function hidePreloader() {

        if (preloader) {
            preloader.classList.add("hide");
        }

    }

    window.addEventListener("load", hidePreloader, { once: true });

    if (document.readyState === "complete") {
        hidePreloader();
    }

    // Fallback in case loading takes too long

    setTimeout(hidePreloader, 4000);


    /* ==========================================
       2. MOBILE NAVIGATION
    ========================================== */

    function closeMenu() {

        if (!menuToggle || !navLinks) return;

        menuToggle.classList.remove("active");
        navLinks.classList.remove("open");
        document.body.classList.remove("menu-open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");

    }


    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("open");

            menuToggle.classList.toggle("active", isOpen);

            document.body.classList.toggle("menu-open", isOpen);

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Open navigation"
            );

        });


        // Close when clicking outside

        document.addEventListener("click", event => {

            if (
                navLinks.classList.contains("open") &&
                !navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {

                closeMenu();

            }

        });
        

        // Close using Escape key

        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeMenu();
            }
        
        });

    }


    /* ==========================================
       3. HEADER SCROLL EFFECT
    ========================================== */

    function handleHeaderScroll() {

        if (!header) return;

        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }

        // Back to top visibility

        if (backToTop) {

            if (window.scrollY > 450) {
                backToTop.classList.add("show");
            } else {
                backToTop.classList.remove("show");
            }

        }

    }

    window.addEventListener(
        "scroll",
        handleHeaderScroll,
        { passive: true }
    );

    handleHeaderScroll();


    /* ==========================================
       4. BACK TO TOP
    ========================================== */

    if (backToTop) {

        backToTop.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }


    /* ==========================================
       5. SMOOTH NAVIGATION
    ========================================== */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            closeMenu();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });


    /* ==========================================
       6. SCROLL REVEAL ANIMATION
    ========================================== */

    const revealElements = document.querySelectorAll(
        ".reveal, .reveal-left, .reveal-right"
    );

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("visible");

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });

    }


    /* ==========================================
       7. STAGGERED CARD ANIMATIONS
    ========================================== */

    const cardGroups = [
        ".features-grid",
        ".services-grid",
        ".process-grid",
        ".testimonial-grid",
        ".blog-grid"
    ];

    cardGroups.forEach(selector => {

        const cards = document.querySelectorAll(
            `${selector} > .reveal`
        );

        cards.forEach((card, index) => {

            card.style.transitionDelay =
                `${(index % 3) * 100}ms`;

        });

    });


    /* ==========================================
       8. ACTIVE NAVIGATION ON SCROLL
    ========================================== */

    const sections = document.querySelectorAll(
        "main section[id], footer[id]"
    );

    const navigationLinks = document.querySelectorAll(".nav-link");

    if ("IntersectionObserver" in window) {

        const sectionObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        navigationLinks.forEach(link => {

                            link.classList.remove("active");

                            if (
                                link.getAttribute("href") ===
                                "#" + entry.target.id
                            ) {

                                link.classList.add("active");

                            }

                        });

                    }

                });

            },
            {
                rootMargin: "-30% 0px -60% 0px"
            }
        );

        sections.forEach(section => {
            sectionObserver.observe(section);
        });

    }


    /* ==========================================
       9. PREMIUM CASE STUDY INFINITE SLIDER
       Automatic + Mouse Drag + Mobile Swipe
    ========================================== */

    const caseSlider = document.querySelector(".case-slider");
    const caseTrack = document.querySelector(".case-track");

    if (caseSlider && caseTrack) {

        const originalCards = Array.from(caseTrack.children);

        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (originalCards.length > 0) {

            // Duplicate original cards for seamless loop

            originalCards.forEach(card => {

                const clone = card.cloneNode(true);

                clone.setAttribute("aria-hidden", "true");

                // Prevent cloned links from receiving keyboard focus

                clone.querySelectorAll("a").forEach(link => {
                    link.setAttribute("tabindex", "-1");
                });

                caseTrack.appendChild(clone);

            });


            let position = 0;
            let originalWidth = 0;

            let isPaused = prefersReducedMotion;
            let isDragging = false;

            let startX = 0;
            let startPosition = 0;

            let lastTime = 0;
            let resumeTimer;

            const speed = 42; // Pixels per second


            // Calculate width of one complete set of cards

            function calculateSliderWidth() {

                originalWidth = caseTrack.scrollWidth / 2;

                if (originalWidth > 0) {

                    position =
                        ((position % originalWidth) +
                        originalWidth) % originalWidth;

                }

                updateSlider();

            }


            // Apply slider position

            function updateSlider() {

                caseTrack.style.transform =
                    `translate3d(${-position}px, 0, 0)`;

            }


            // Keep position within the loop range

            function normalizePosition() {

                if (originalWidth <= 0) return;

                if (position >= originalWidth) {
                    position -= originalWidth;
                }

                if (position < 0) {
                    position += originalWidth;
                }

            }


            // Automatic smooth scrolling

            function animateSlider(timestamp) {

                if (!lastTime) {
                    lastTime = timestamp;
                }

                const delta = Math.min(
                    timestamp - lastTime,
                    50
                );

                lastTime = timestamp;

                if (
                    !isPaused &&
                    !isDragging &&
                    originalWidth > 0
                ) {

                    position += speed * delta / 1000;

                    normalizePosition();

                    updateSlider();

                }

                requestAnimationFrame(animateSlider);

            }


            // Pause automatic scrolling temporarily

            function pauseSlider() {

                clearTimeout(resumeTimer);

                isPaused = true;

            }


            function resumeSlider() {

                if (prefersReducedMotion) return;

                clearTimeout(resumeTimer);

                resumeTimer = setTimeout(() => {

                    if (!isDragging && !document.hidden) {
                        isPaused = false;
                    }

                }, 1200);

            }


            // Mouse hover pause

            caseSlider.addEventListener("mouseenter", () => {
                pauseSlider();
            });

            caseSlider.addEventListener("mouseleave", () => {

                if (!isDragging) {
                    resumeSlider();
                }

            });


            // Mouse and mobile touch drag start

            caseSlider.addEventListener("pointerdown", event => {

                if (
                    event.pointerType === "mouse" &&
                    event.button !== 0
                ) return;

                clearTimeout(resumeTimer);

                isDragging = true;
                isPaused = true;

                startX = event.clientX;
                startPosition = position;

                caseSlider.classList.add("dragging");

                caseSlider.setPointerCapture(event.pointerId);

            });


            // Drag movement

            caseSlider.addEventListener("pointermove", event => {

                if (!isDragging) return;

                const difference = startX - event.clientX;

                position = startPosition + difference;

                normalizePosition();

                updateSlider();

            });


            // Drag end

            function stopDragging() {

                if (!isDragging) return;

                isDragging = false;

                caseSlider.classList.remove("dragging");

                resumeSlider();

            }


            caseSlider.addEventListener(
                "pointerup",
                stopDragging
            );

            caseSlider.addEventListener(
                "pointercancel",
                stopDragging
            );

            caseSlider.addEventListener(
                "lostpointercapture",
                stopDragging
            );


            // Stop slider when browser tab is hidden

            document.addEventListener("visibilitychange", () => {

                if (document.hidden) {

                    pauseSlider();

                } else {

                    resumeSlider();

                }

            });


            // Responsive recalculation

            let resizeTimer;

            window.addEventListener("resize", () => {

                clearTimeout(resizeTimer);

                resizeTimer = setTimeout(() => {

                    calculateSliderWidth();

                }, 150);

            });


            // Recalculate when images finish loading

            caseTrack.querySelectorAll("img").forEach(img => {

                if (!img.complete) {

                    img.addEventListener(
                        "load",
                        calculateSliderWidth,
                        { once: true }
                    );

                    img.addEventListener(
                        "error",
                        calculateSliderWidth,
                        { once: true }
                    );

                }

            });


            // Initialize

            calculateSliderWidth();

            requestAnimationFrame(animateSlider);

        }

    }


    /* ==========================================
       10. IMAGE LOADING FALLBACK
    ========================================== */

    document.querySelectorAll("img").forEach(img => {

        img.addEventListener("error", () => {

            img.classList.add("image-error");

        });

    });


    /* ==========================================
       11. SCROLL PROGRESS BAR
    ========================================== */

    const progressBar = document.createElement("div");

    progressBar.className = "scroll-progress";

    document.body.appendChild(progressBar);


    function updateScrollProgress() {

        const scrollTop = window.scrollY;

        const scrollHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress = scrollHeight > 0
            ? (scrollTop / scrollHeight) * 100
            : 0;

        progressBar.style.width = progress + "%";

    }


    window.addEventListener(
        "scroll",
        updateScrollProgress,
        { passive: true }
    );

    updateScrollProgress();


    /* ==========================================
       12. AUTOMATIC COPYRIGHT YEAR
    ========================================== */

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {

        currentYear.textContent = new Date().getFullYear();

    }


    /* ==========================================
       13. MOBILE RESIZE CLEANUP
    ========================================== */

    window.addEventListener("resize", () => {

        if (window.innerWidth > 768) {

            closeMenu();

        }

    });


    /* ==========================================
       14. WEBSITE READY
    ========================================== */

    console.log(
        "ClinchSoft Premium Website Loaded Successfully!"
    );

});
