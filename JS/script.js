/* Subham Das · portfolio interactions */
(() => {
    "use strict";

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    /* ---------------------------------------------------------------
       Years of experience, kept current automatically.
       Cogzin: Jun 2024 – Mar 2025 (10 months) + Bitpastel: Jun 2025 – now
       --------------------------------------------------------------- */
    const now = new Date();
    const bitpastelMonths = (now.getFullYear() - 2025) * 12 + (now.getMonth() - 5) + 1;
    const totalMonths = 10 + Math.max(0, bitpastelMonths);
    const years = (Math.floor((totalMonths / 12) * 10) / 10).toFixed(1);
    $$("[data-exp-years]").forEach((el) => (el.textContent = years));
    $$("[data-year]").forEach((el) => (el.textContent = String(now.getFullYear())));

    /* ---------------------------------------------------------------
       Kolkata clock
       --------------------------------------------------------------- */
    const istFull = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    });
    const istShort = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
    const clocks = $$("[data-clock]");
    const shortClocks = $$("[data-clock-short]");
    const tick = () => {
        const d = new Date();
        clocks.forEach((el) => (el.textContent = istFull.format(d)));
        shortClocks.forEach((el) => (el.textContent = istShort.format(d)));
    };
    tick();
    setInterval(tick, 1000);

    /* ---------------------------------------------------------------
       Theme
       --------------------------------------------------------------- */
    const themeBtn = $(".theme-toggle");
    const themeMeta = $('meta[name="theme-color"]');
    const syncTheme = () => {
        const light = root.getAttribute("data-theme") === "light";
        themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
        themeMeta.setAttribute("content", light ? "#f1ece2" : "#0f0e0c");
    };
    themeBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        root.setAttribute("data-theme", next);
        try {
            localStorage.setItem("sd-theme", next);
        } catch (e) {
            /* private mode: theme just won't persist */
        }
        syncTheme();
    });
    syncTheme();

    /* ---------------------------------------------------------------
       Nav: solid background, hide on scroll down, progress bar
       --------------------------------------------------------------- */
    const nav = $("#site-nav");
    const bar = $(".scroll-progress span");
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        nav.classList.toggle("is-solid", y > 24);
        if (!document.body.classList.contains("menu-open")) {
            if (y > lastY + 6 && y > 360) nav.classList.add("is-hidden");
            else if (y < lastY - 6 || y <= 360) nav.classList.remove("is-hidden");
        }
        if (Math.abs(y - lastY) > 6) lastY = y;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : "0");
        ticking = false;
    };
    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                window.requestAnimationFrame(onScroll);
                ticking = true;
            }
        },
        { passive: true }
    );
    onScroll();

    /* ---------------------------------------------------------------
       Mobile menu
       --------------------------------------------------------------- */
    const menuBtn = $(".menu-toggle");
    const menu = $("#mobile-menu");
    const setMenu = (open) => {
        document.body.classList.toggle("menu-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        menu.inert = !open;
        if (open) nav.classList.remove("is-hidden");
    };
    menu.inert = true;
    menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
            setMenu(false);
            menuBtn.focus();
        }
    });
    window.matchMedia("(min-width: 1101px)").addEventListener("change", (e) => {
        if (e.matches) setMenu(false);
    });

    /* ---------------------------------------------------------------
       Active section in the nav
       --------------------------------------------------------------- */
    const navLinks = $$(".nav-links a");
    const sectionIds = navLinks.map((a) => a.getAttribute("href").slice(1));
    const setActive = (id) =>
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                setActive(sectionIds.includes(entry.target.id) ? entry.target.id : "");
            });
        },
        { rootMargin: "-45% 0px -50% 0px" }
    );
    ["top", ...sectionIds].forEach((id) => {
        const el = document.getElementById(id);
        if (el) sectionObserver.observe(el);
    });

    /* ---------------------------------------------------------------
       Reveal on scroll (+ stagger inside [data-stagger])
       --------------------------------------------------------------- */
    $$("[data-stagger]").forEach((group) => {
        $$("[data-reveal]", group).forEach((el, i) => el.style.setProperty("--delay", i * 0.09 + "s"));
    });
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-in");
                revealObserver.unobserve(entry.target);
            });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    $$("[data-reveal]").forEach((el) => revealObserver.observe(el));

    /* ---------------------------------------------------------------
       Count-up numbers
       --------------------------------------------------------------- */
    const counters = $$("[data-count]");
    const countObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                countObserver.unobserve(el);
                const end = Number(el.dataset.count);
                const start = performance.now();
                const duration = 1700;
                const step = (t) => {
                    const p = Math.min((t - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - p, 4);
                    el.textContent = Math.round(end * eased).toLocaleString("en-US");
                    if (p < 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
            });
        },
        { threshold: 0.6 }
    );
    if (!reduceMotion) {
        counters.forEach((el) => {
            el.textContent = "0";
            countObserver.observe(el);
        });
    }

    /* ---------------------------------------------------------------
       IDE card: tabs + Spring Boot console boot sequence
       --------------------------------------------------------------- */
    const ide = $("[data-ide]");
    let bootConsole = () => { };

    if (ide) {
        const tabs = $$('[role="tab"]', ide);
        const panes = $$('[role="tabpanel"]', ide);
        const select = (tab, focus) => {
            tabs.forEach((t) => {
                const on = t === tab;
                t.setAttribute("aria-selected", String(on));
                t.tabIndex = on ? 0 : -1;
            });
            panes.forEach((p) => (p.hidden = p.id !== tab.getAttribute("aria-controls")));
            if (focus) tab.focus();
        };
        tabs.forEach((tab, i) => {
            tab.addEventListener("click", () => select(tab));
            tab.addEventListener("keydown", (e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const dir = e.key === "ArrowRight" ? 1 : -1;
                select(tabs[(i + dir + tabs.length) % tabs.length], true);
            });
        });

        const out = $("[data-console]", ide);
        const lines = $$(".ln", out);
        const state = $("[data-run-state]", ide);
        const stamp = (el) => $$("[data-ts]", el).forEach((ts) => (ts.textContent = istFull.format(new Date())));

        if (reduceMotion) {
            lines.forEach(stamp);
        } else {
            lines.forEach((l) => l.classList.add("is-pending"));
            state.textContent = "◌ Building…";
            state.classList.add("is-busy");

            const wait = (ms) => new Promise((r) => setTimeout(r, ms));
            const typeLine = async (el) => {
                const text = el.textContent;
                el.textContent = "";
                el.classList.remove("is-pending");
                for (let i = 1; i <= text.length; i++) {
                    el.textContent = text.slice(0, i);
                    await wait(28 + Math.random() * 40);
                }
            };

            let started = false;
            bootConsole = async () => {
                if (started) return;
                started = true;
                await wait(700);
                for (const line of lines) {
                    if (line.hasAttribute("data-type")) {
                        await typeLine(line);
                        await wait(380);
                        continue;
                    }
                    stamp(line);
                    line.classList.remove("is-pending");
                    out.scrollTop = out.scrollHeight;
                    const isLog = line.querySelector("[data-ts]");
                    const isBanner = line.classList.contains("c-banner");
                    await wait(isBanner ? 55 : isLog ? 260 + Math.random() * 320 : 90);
                }
                state.textContent = "● Running on :8080";
                state.classList.remove("is-busy");
            };
        }
    }

    /* ---------------------------------------------------------------
       Hero entrance (waits for fonts so the type doesn't jump)
       --------------------------------------------------------------- */
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(() => {
        requestAnimationFrame(() => {
            document.body.classList.add("is-ready");
            bootConsole();
        });
    });

    /* ---------------------------------------------------------------
       Archive: floating screenshot that follows the cursor
       --------------------------------------------------------------- */
    const preview = $(".preview");
    const previewImg = preview && $("img", preview);
    const rows = $$(".arch[data-preview]");

    if (finePointer && preview && rows.length) {
        const W = 340;
        const H = W * 0.625;
        let x = 0;
        let y = 0;
        let tx = 0;
        let ty = 0;
        let raf = 0;
        let active = false;

        const target = (e) => {
            const flip = e.clientX + W + 48 > window.innerWidth;
            tx = flip ? e.clientX - W - 28 : e.clientX + 28;
            ty = Math.min(Math.max(e.clientY - H / 2, 12), window.innerHeight - H - 12);
        };
        const loop = () => {
            x += (tx - x) * 0.16;
            y += (ty - y) * 0.16;
            preview.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            if (active || Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(loop);
            else raf = 0;
        };

        rows.forEach((row) => {
            row.addEventListener("mouseenter", (e) => {
                if (previewImg.getAttribute("src") !== row.dataset.preview) previewImg.src = row.dataset.preview;
                target(e);
                if (!active && !raf) {
                    x = tx;
                    y = ty;
                }
                active = true;
                preview.classList.add("is-on");
                if (!raf) raf = requestAnimationFrame(loop);
            });
            row.addEventListener("mousemove", target);
            row.addEventListener("mouseleave", () => {
                active = false;
                preview.classList.remove("is-on");
            });
        });

        // warm the cache once the archive is near the viewport
        const archive = $("#archive");
        const preload = new IntersectionObserver(
            (entries) => {
                if (!entries.some((en) => en.isIntersecting)) return;
                rows.forEach((row) => {
                    const img = new Image();
                    img.src = row.dataset.preview;
                });
                preload.disconnect();
            },
            { rootMargin: "400px 0px" }
        );
        if (archive) preload.observe(archive);
    }

    /* ---------------------------------------------------------------
       Certificate strip arrows
       --------------------------------------------------------------- */
    const strip = $("[data-strip-track]");
    $$("[data-strip]").forEach((btn) =>
        btn.addEventListener("click", () => {
            if (!strip) return;
            strip.scrollBy({
                left: Number(btn.dataset.strip) * strip.clientWidth * 0.8,
                behavior: reduceMotion ? "auto" : "smooth",
            });
        })
    );

    /* ---------------------------------------------------------------
       Copy email
       --------------------------------------------------------------- */
    $$("[data-copy]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(btn.dataset.copy);
                btn.textContent = "Copied ✓";
            } catch (e) {
                btn.textContent = "Press Ctrl+C";
                const sel = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents($(".contact-email"));
                sel.removeAllRanges();
                sel.addRange(range);
            }
            setTimeout(() => (btn.textContent = "Copy"), 1800);
        });
    });

    /* ---------------------------------------------------------------
       Contact form: small sending state
       --------------------------------------------------------------- */
    const form = $(".contact-form");
    if (form) {
        form.addEventListener("submit", () => {
            const btn = $('button[type="submit"]', form);
            btn.innerHTML = 'Sending… <span class="arrow" aria-hidden="true">→</span>';
        });
    }
})();
