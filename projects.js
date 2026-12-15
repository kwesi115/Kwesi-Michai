// Interactive portfolio page: filtering, search, stats, reveal and hover effects
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.project'));
    var chips = Array.prototype.slice.call(document.querySelectorAll('.filter-chip'));
    var search = document.getElementById('project-search');
    var visibleCount = document.getElementById('visible-count');
    var empty = document.getElementById('projects-empty');
    var resetBtn = document.getElementById('reset-filters');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(pointer: fine)').matches;
    var activeFilter = 'all';

    function categoriesOf(card) {
        return card.dataset.category.split(' ');
    }

    // Number each card and fill in the chip counts
    cards.forEach(function (card, i) {
        card.querySelector('.project-number').textContent = String(i + 1).padStart(2, '0');
    });

    chips.forEach(function (chip) {
        var filter = chip.dataset.filter;
        var count = filter === 'all' ? cards.length : cards.filter(function (card) {
            return categoriesOf(card).indexOf(filter) !== -1;
        }).length;
        chip.querySelector('.chip-count').textContent = count;
    });

    // Stats: project count and number of distinct technologies
    var techs = {};
    document.querySelectorAll('.tech-pill').forEach(function (pill) {
        techs[pill.textContent.trim().toLowerCase()] = true;
    });
    countUp(document.getElementById('stat-projects'), cards.length);
    countUp(document.getElementById('stat-techs'), Object.keys(techs).length);

    function countUp(el, target) {
        if (reduceMotion) {
            el.textContent = target;
            return;
        }
        var start = null;
        var duration = 1200;
        function step(time) {
            if (!start) start = time;
            var progress = Math.min((time - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // Filtering + search
    function applyFilters() {
        var query = search.value.trim().toLowerCase();
        var visible = 0;

        cards.forEach(function (card) {
            var inCategory = activeFilter === 'all' || categoriesOf(card).indexOf(activeFilter) !== -1;
            var matchesSearch = !query || card.textContent.toLowerCase().indexOf(query) !== -1;
            var show = inCategory && matchesSearch;
            var wasHidden = card.classList.contains('is-hidden');

            card.classList.toggle('is-hidden', !show);
            if (show) {
                visible++;
                if (wasHidden && !reduceMotion) {
                    card.classList.remove('pop');
                    void card.offsetWidth; // restart the animation
                    card.classList.add('pop');
                }
            }
        });

        visibleCount.textContent = visible;
        empty.hidden = visible !== 0;
    }

    function setFilter(filter) {
        activeFilter = filter;
        chips.forEach(function (chip) {
            var active = chip.dataset.filter === filter;
            chip.classList.toggle('is-active', active);
            chip.setAttribute('aria-pressed', active);
        });
        applyFilters();
    }

    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            setFilter(chip.dataset.filter);
        });
    });

    search.addEventListener('input', applyFilters);

    // Clicking a tech pill searches for that technology
    document.querySelectorAll('.tech-pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
            search.value = pill.textContent.trim();
            setFilter('all');
            document.querySelector('.toolbar').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        });
    });

    resetBtn.addEventListener('click', function () {
        search.value = '';
        setFilter('all');
    });

    // Reveal cards as they scroll into view
    if ('IntersectionObserver' in window && !reduceMotion) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var card = entry.target;
                    card.classList.add('is-visible');
                    observer.unobserve(card);
                    // Drop the reveal classes afterwards so the stagger delay doesn't slow the hover effects
                    card.addEventListener('transitionend', function done(e) {
                        if (e.propertyName !== 'opacity') return;
                        card.classList.remove('reveal', 'is-visible');
                        card.removeEventListener('transitionend', done);
                    });
                }
            });
        }, { threshold: 0.12 });

        cards.forEach(function (card, i) {
            card.style.setProperty('--i', i % 2);
            card.classList.add('reveal');
            observer.observe(card);
        });
    }

    // Cursor-following glow and slight 3D tilt
    if (finePointer && !reduceMotion) {
        cards.forEach(function (card) {
            card.addEventListener('pointermove', function (e) {
                var rect = card.getBoundingClientRect();
                var x = e.clientX - rect.left;
                var y = e.clientY - rect.top;
                card.style.setProperty('--mx', x + 'px');
                card.style.setProperty('--my', y + 'px');

                var rotateY = ((x / rect.width) - 0.5) * 6;
                var rotateX = ((y / rect.height) - 0.5) * -6;
                card.style.transform = 'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-4px)';
            });

            card.addEventListener('pointerleave', function () {
                card.style.transform = '';
            });
        });
    }
});
