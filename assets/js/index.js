const mediaMobile = window.matchMedia("(max-width: 767px)");

const initTicker = () => {
    document.querySelectorAll(".ticker__track").forEach((track) => {
        if (track.dataset.ready) {
            return;
        }

        const items = Array.from(track.children);
        items.forEach((item) => {
            track.appendChild(item.cloneNode(true));
        });
        track.dataset.ready = "true";
    });
};

const initReveal = () => {
    const elements = document.querySelectorAll(".support, .stages, .players");

    if (!("IntersectionObserver" in window)) {
        elements.forEach((element) => element.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    elements.forEach((element) => {
        element.classList.add("reveal");
        observer.observe(element);
    });
};

const getGap = (element) => {
    const value = window.getComputedStyle(element).columnGap || window.getComputedStyle(element).gap;
    return Number.parseFloat(value) || 0;
};

const initPlayersCarousel = () => {
    const root = document.querySelector(".players");
    const track = root?.querySelector(".players__track");
    const cards = track ? Array.from(track.children) : [];
    const prev = root?.querySelector("[data-players-prev]");
    const next = root?.querySelector("[data-players-next]");
    const current = root?.querySelector("[data-current]");
    const total = root?.querySelector("[data-total]");

    if (!root || !track || !cards.length || !prev || !next || !current || !total) {
        return;
    }

    let index = 0;
    let visible = 3;
    let timer = 0;

    const update = () => {
        visible = mediaMobile.matches ? 1 : 3;
        const cardWidth = cards[0].getBoundingClientRect().width;
        const gap = getGap(track);
        const maxIndex = Math.max(cards.length - visible, 0);

        if (index > maxIndex) {
            index = 0;
        }

        track.style.transform = `translateX(${-index * (cardWidth + gap)}px)`;
        current.textContent = String(Math.min(index + visible, cards.length));
        total.textContent = String(cards.length);
    };

    const go = (direction) => {
        const maxIndex = Math.max(cards.length - visible, 0);
        index += direction;

        if (index > maxIndex) {
            index = 0;
        }

        if (index < 0) {
            index = maxIndex;
        }

        update();
    };

    const restart = () => {
        window.clearInterval(timer);
        timer = window.setInterval(() => go(1), 4000);
    };

    prev.addEventListener("click", () => {
        go(-1);
        restart();
    });

    next.addEventListener("click", () => {
        go(1);
        restart();
    });

    window.addEventListener("resize", update);
    mediaMobile.addEventListener("change", update);

    update();
    restart();
};

const initStagesCarousel = () => {
    const root = document.querySelector(".stages");
    const track = root?.querySelector(".stages__track");
    const slides = track ? Array.from(track.children) : [];
    const prev = root?.querySelector("[data-stages-prev]");
    const next = root?.querySelector("[data-stages-next]");
    const dots = root?.querySelector(".stages__dots");

    if (!root || !track || !slides.length || !prev || !next || !dots) {
        return;
    }

    let index = 0;

    dots.textContent = "";

    slides.forEach((_, slideIndex) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Перейти к слайду ${slideIndex + 1}`);
        dot.addEventListener("click", () => {
            index = slideIndex;
            update();
        });
        dots.appendChild(dot);
    });

    const dotItems = Array.from(dots.children);

    function update() {
        if (!mediaMobile.matches) {
            track.style.transform = "";
            prev.disabled = true;
            next.disabled = true;
            return;
        }

        const slideWidth = slides[0].getBoundingClientRect().width;
        track.style.transform = `translateX(${-index * slideWidth}px)`;
        prev.disabled = index === 0;
        next.disabled = index === slides.length - 1;
        dotItems.forEach((dot, dotIndex) => {
            dot.classList.toggle("is-active", dotIndex === index);
        });
    }

    prev.addEventListener("click", () => {
        if (index > 0) {
            index -= 1;
            update();
        }
    });

    next.addEventListener("click", () => {
        if (index < slides.length - 1) {
            index += 1;
            update();
        }
    });

    window.addEventListener("resize", update);
    mediaMobile.addEventListener("change", update);
    update();
};

document.addEventListener("DOMContentLoaded", () => {
    document.body.classList.add("is-locked");
    initTicker();
    initReveal();
    initPlayersCarousel();
    initStagesCarousel();
});
