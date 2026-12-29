// Shared behaviour for every page: phone menu, full-size image viewer, code copy buttons.
document.addEventListener("DOMContentLoaded", () => {
    // --- Phone menu ---
    const header = document.querySelector("header");
    const toggle = document.querySelector(".nav-toggle");
    if (header && toggle) {
        toggle.addEventListener("click", () => {
            const open = header.classList.toggle("nav-open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
        // Close the menu after following a link (e.g. "Contact" on the same page)
        header.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => {
            header.classList.remove("nav-open");
            toggle.setAttribute("aria-expanded", "false");
        }));
    }

    // --- Full-size image viewer for elements marked data-lightbox ---
    // data-lightbox can hold the full-size image path; otherwise the inner image is used.
    // data-lightbox-set (optional) holds a JSON list of {src, caption}: adds arrows to step through them.
    const triggers = document.querySelectorAll("[data-lightbox]");
    if (triggers.length) {
        const modal = document.createElement("div");
        modal.className = "lightbox-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.innerHTML = '<button class="lightbox-close" aria-label="Close">&times;</button><button class="lightbox-arrow lightbox-prev" aria-label="Previous image" hidden>&#8249;</button><img alt=""><button class="lightbox-arrow lightbox-next" aria-label="Next image" hidden>&#8250;</button><p class="lightbox-caption" aria-live="polite" hidden></p>';
        document.body.appendChild(modal);
        const big = modal.querySelector("img");
        const closeBtn = modal.querySelector(".lightbox-close");

        const prevBtn = modal.querySelector(".lightbox-prev");
        const nextBtn = modal.querySelector(".lightbox-next");
        const caption = modal.querySelector(".lightbox-caption");
        let set = [], index = 0;

        const show = i => {
            index = (i + set.length) % set.length;
            big.src = set[index].src;
            big.alt = set[index].caption;
            caption.textContent = `${index + 1} / ${set.length} · ${set[index].caption}`;
        };

        const open = (src, alt, images) => {
            set = images || [];
            [prevBtn, nextBtn, caption].forEach(el => { el.hidden = !set.length; });
            big.src = src;
            big.alt = alt || "";
            if (set.length) show(0);
            modal.classList.add("active");
            document.body.style.overflow = "hidden";
            closeBtn.focus();
        };
        const close = () => {
            modal.classList.remove("active");
            document.body.style.overflow = "";
            big.removeAttribute("src");
        };

        triggers.forEach(el => {
            el.addEventListener("click", e => {
                e.preventDefault();
                const img = el.querySelector("img");
                const src = el.getAttribute("data-lightbox") || el.getAttribute("href") || (img && img.src);
                const images = el.dataset.lightboxSet ? JSON.parse(el.dataset.lightboxSet) : null;
                if (src) open(src, img ? img.alt : "", images);
            });
        });
        closeBtn.addEventListener("click", close);
        prevBtn.addEventListener("click", () => show(index - 1));
        nextBtn.addEventListener("click", () => show(index + 1));
        document.addEventListener("keydown", e => {
            if (!set.length || !modal.classList.contains("active")) return;
            if (e.key === "ArrowLeft") show(index - 1);
            if (e.key === "ArrowRight") show(index + 1);
        });
        modal.addEventListener("click", e => { if (e.target === modal) close(); });
        document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("active")) close(); });
    }

    // --- Back to top button: appears after scrolling down one screen ---
    const topBtn = document.createElement("button");
    topBtn.className = "back-to-top";
    topBtn.type = "button";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.title = "Back to top";
    topBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(topBtn);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
    const updateTopBtn = () => topBtn.classList.toggle("visible", window.scrollY > window.innerHeight * 0.8);
    window.addEventListener("scroll", updateTopBtn, { passive: true });
    updateTopBtn();
});

// --- Copy button on code blocks (used as onclick="copyCode(this)") ---
function copyCode(button) {
    const code = button.parentElement.querySelector("code");
    navigator.clipboard.writeText(code.innerText).then(() => {
        const label = button.innerHTML;
        button.innerHTML = "Copied!";
        button.classList.add("copied");
        setTimeout(() => { button.innerHTML = label; button.classList.remove("copied"); }, 2000);
    }).catch(() => alert("Failed to copy text."));
}
