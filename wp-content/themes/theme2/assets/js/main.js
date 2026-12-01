document.addEventListener("DOMContentLoaded", (event) => {
    gsap.registerPlugin(ScrollTrigger);

    // Background color change based on sections
    const panels = gsap.utils.toArray(".panel");
    
    panels.forEach((panel, i) => {
        ScrollTrigger.create({
            trigger: panel,
            start: "top 50%",
            end: "bottom 50%",
            onEnter: () => gsap.to("body", {backgroundColor: panel.dataset.color, duration: 0.8, overwrite: "auto"}),
            onEnterBack: () => gsap.to("body", {backgroundColor: panel.dataset.color, duration: 0.8, overwrite: "auto"})
        });
    });

    // Animate product images
    gsap.utils.toArray(".product-section").forEach(section => {
        const img = section.querySelector(".product-img");
        const textElements = section.querySelectorAll(".title, .desc, .detail-item, .index");

        gsap.fromTo(img, 
            { y: 100, opacity: 0, rotate: -10 },
            { 
                y: 0, 
                opacity: 1, 
                rotate: -5,
                duration: 1, 
                ease: "power3.out",
                scrollTrigger: {
                    trigger: section,
                    start: "top 70%",
                }
            }
        );

        gsap.fromTo(textElements, 
            { y: 50, opacity: 0 },
            { 
                y: 0, 
                opacity: 1, 
                duration: 0.8, 
                stagger: 0.1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: section,
                    start: "top 70%",
                }
            }
        );
    });
    
    // Hero Parallax
    gsap.to(".hero-bg", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    // Animate Hero Content on Load
    gsap.fromTo(".hero-title", 
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.5, ease: "power3.out", delay: 0.2 }
    );
});
