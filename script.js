document.addEventListener('DOMContentLoaded', function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(pointer: fine)').matches;

    // Init TypedJs
    if (document.getElementById('typed') && window.Typed) {
        var options = {
            strings: [ "a full stack Web Dev", "an Engineer", "a Freelancer", "a Blogger", "a Tech Enthusiast", "a Problem Solver", "a Learner" ],
            typeSpeed: 150,
            backSpeed: 100,
            loop: true
        };

        var typed = new Typed("#typed", options);
    }

    // Cursor glow, photo tilt and magnetic buttons (mouse only)
    var glow = document.querySelector('.cursor-glow');
    var photo = document.getElementById('photo');

    if (finePointer && !reduceMotion) {
        window.addEventListener('pointermove', function (e) {
            if (glow) {
                glow.classList.add('is-active');
                glow.style.transform = 'translate(' + e.clientX + 'px, ' + e.clientY + 'px)';
            }

            if (photo) {
                var x = (e.clientX / window.innerWidth) - 0.5;
                var y = (e.clientY / window.innerHeight) - 0.5;
                photo.style.transform = 'perspective(1000px) rotateY(' + (x * 12) + 'deg) rotateX(' + (y * -12) + 'deg)';
            }
        });

        document.addEventListener('pointerleave', function () {
            if (glow) glow.classList.remove('is-active');
            if (photo) photo.style.transform = '';
        });

        document.querySelectorAll('.magnetic').forEach(function (btn) {
            btn.addEventListener('pointermove', function (e) {
                var rect = btn.getBoundingClientRect();
                var dx = e.clientX - (rect.left + rect.width / 2);
                var dy = e.clientY - (rect.top + rect.height / 2);
                btn.style.transform = 'translate(' + (dx * 0.2) + 'px, ' + (dy * 0.3) + 'px)';
            });
            btn.addEventListener('pointerleave', function () {
                btn.style.transform = '';
            });
        });
    }

    // Background: drifting dots that link up near each other and the cursor
    var canvas = document.getElementById('bg-canvas');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var dots = [];
    var mouse = { x: -9999, y: -9999 };
    var width, height;

    function resize() {
        var dpr = window.devicePixelRatio || 1;
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var count = Math.min(90, Math.floor((width * height) / 16000));
        dots = [];
        for (var i = 0; i < count; i++) {
            dots.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                r: Math.random() * 1.6 + 0.6
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (var i = 0; i < dots.length; i++) {
            var a = dots[i];

            if (!reduceMotion) {
                a.x += a.vx;
                a.y += a.vy;
                if (a.x < 0 || a.x > width) a.vx *= -1;
                if (a.y < 0 || a.y > height) a.vy *= -1;
            }

            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(51, 196, 255, 0.55)';
            ctx.fill();

            for (var j = i + 1; j < dots.length; j++) {
                var b = dots[j];
                var dist = Math.hypot(a.x - b.x, a.y - b.y);
                if (dist < 120) {
                    ctx.strokeStyle = 'rgba(51, 196, 255, ' + (0.12 * (1 - dist / 120)) + ')';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }

            var md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
            if (md < 170) {
                ctx.strokeStyle = 'rgba(51, 196, 255, ' + (0.35 * (1 - md / 170)) + ')';
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();
            }
        }

        if (!reduceMotion) requestAnimationFrame(draw);
    }

    window.addEventListener('resize', function () {
        resize();
        if (reduceMotion) draw();
    });

    if (finePointer) {
        window.addEventListener('pointermove', function (e) {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
        document.addEventListener('pointerleave', function () {
            mouse.x = -9999;
            mouse.y = -9999;
        });
    }

    resize();
    draw();
});
