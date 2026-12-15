
(function () {
    const passwordInput = document.getElementById('passwordInput');
    const togglePasswordBtn = document.getElementById('togglePasswordBtn');
    const passwordEyeIcon = document.getElementById('passwordEyeIcon');

    togglePasswordBtn.addEventListener('click', function () {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        passwordEyeIcon.textContent = isPassword ? 'visibility_off' : 'visibility';
        togglePasswordBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });

    // Captcha Generator
    const captchaDisplay = document.getElementById('captchaDisplay');
    const refreshCaptchaBtn = document.getElementById('refreshCaptchaBtn');
    const captchaChars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    const captchaColors = ['#ffb599', '#f59e0b', '#ea580c', '#FCD34D', '#94A3B8'];
    let currentCaptcha = '';

    function generateCaptcha() {
        currentCaptcha = '';
        captchaDisplay.innerHTML = '';

        // Add subtle distortion noise lines
        for (let l = 0; l < 3; l++) {
            const line = document.createElement('span');
            line.className = 'captcha-noise-line';
            const topPct = 20 + Math.floor(Math.random() * 60);
            const angle = -12 + Math.floor(Math.random() * 24);
            line.style.top = topPct + '%';
            line.style.transform = 'rotate(' + angle + 'deg)';
            captchaDisplay.appendChild(line);
        }

        for (let i = 0; i < 6; i++) {
            const char = captchaChars.charAt(Math.floor(Math.random() * captchaChars.length));
            currentCaptcha += char;

            const span = document.createElement('span');
            span.className = 'captcha-char';
            span.textContent = char;
            const rotate = -16 + Math.floor(Math.random() * 32);
            const skew = -10 + Math.floor(Math.random() * 20);
            const color = captchaColors[Math.floor(Math.random() * captchaColors.length)];
            span.style.transform = 'rotate(' + rotate + 'deg) skewX(' + skew + 'deg)';
            // span.style.color = color;
            captchaDisplay.appendChild(span);
        }
    }

    refreshCaptchaBtn.addEventListener('click', generateCaptcha);
    generateCaptcha();

    // Form Submission Feedback
    const loginForm = document.getElementById('loginForm');
    const userIdInput = document.getElementById('userIdInput');
    const captchaInput = document.getElementById('captchaInput');
    const formStatus = document.getElementById('formStatus');

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        formStatus.className = 'form-status';
        formStatus.textContent = '';

        if (!userIdInput.value.trim() || !passwordInput.value.trim()) {
            formStatus.className = 'form-status error';
            formStatus.textContent = 'Please enter both your User Id / Email Id and Password.';
            return;
        }

        if (captchaInput.value.trim() !== currentCaptcha) {
            formStatus.className = 'form-status error';
            formStatus.textContent = 'Captcha verification failed. Please try again.';
            generateCaptcha();
            captchaInput.value = '';
            return;
        }

        formStatus.className = 'form-status error';
        formStatus.textContent = 'Provided credentials is not authorize, please use valid pass.';

        // formStatus.className = 'form-status success';
        // formStatus.textContent = 'Credentials verified. Redirecting to FundusGuard AI Workspace...';
    });
})();
