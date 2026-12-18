(() => {
  "use strict";

  const weddingLayer = document.getElementById("weddingLayer");
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("openBtn");
  const countdownLayer = document.getElementById("countdownLayer");
  const countdownNumber = document.getElementById("countdownNumber");
  const trollLayer = document.getElementById("trollLayer");
  const trollAudio = document.getElementById("trollAudio");
  const toastEl = document.getElementById("toast");

  let audioCtx = null;
  let isMuted = false;
  let isOpening = false;
  let confettiRaf = null;
  let emojiInterval = null;
  let toastTimer = null;

  const MEME_SRC = "assets/meme-troll.jpg";
  const LAUGH_EMOJIS = ["😂", "🤣", "🤡", "😜", "💀", "🎉"];

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2800);
  }

  function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function unlockTrollAudio() {
    ensureAudioContext();
    if (!trollAudio) return;
    trollAudio.volume = 0.9;
    trollAudio.muted = true;
    const playPromise = trollAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          trollAudio.pause();
          trollAudio.currentTime = 0;
          trollAudio.muted = isMuted;
        })
        .catch(() => {
          trollAudio.muted = isMuted;
        });
    }
  }

  function playCountdownTick(step) {
    if (isMuted) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(step === 1 ? 880 : 660, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playTrollSound() {
    if (!trollAudio) return;
    trollAudio.muted = isMuted;
    trollAudio.currentTime = 0;
    if (!isMuted) {
      trollAudio.play().catch(() => {});
    }
  }

  function preloadMemeImage() {
    const img = new Image();
    img.src = MEME_SRC;
  }

  function startCountdown(onComplete) {
    countdownLayer.classList.remove("hidden");
    let count = 3;

    const renderStep = (val) => {
      countdownNumber.textContent = String(val);
      countdownNumber.classList.remove("pop");
      void countdownNumber.offsetWidth;
      countdownNumber.classList.add("pop");
      playCountdownTick(val);
    };

    renderStep(count);

    const timer = setInterval(() => {
      count -= 1;
      if (count >= 1) {
        renderStep(count);
      } else {
        clearInterval(timer);
        countdownLayer.classList.add("hidden");
        onComplete();
      }
    }, 1000);
  }

  function buildTrollLayerDOM() {
    trollLayer.innerHTML = `
      <canvas id="confettiCanvas" class="confetti-canvas" aria-hidden="true"></canvas>
      <div id="emojiRain" class="emoji-rain" aria-hidden="true"></div>

      <button id="soundToggleBtn" class="sound-toggle-btn" type="button" aria-label="Bật hoặc tắt âm thanh">
        ${isMuted ? "🔇 Bật âm thanh" : "🔊 Tắt âm thanh"}
      </button>

      <div class="troll-content">
        <div class="meme-frame">
          <img class="meme-img" src="${MEME_SRC}" alt="Meme cười troll" />
        </div>

        <h2 class="troll-headline">THẾ MÀ CŨNG TIN!</h2>
        <p class="troll-subtext">Tao còn ế, cưới xin gì tầm này!</p>

        <div class="troll-actions">
          <button id="shareBtn" class="share-btn" type="button">
            📤 Chia sẻ để troll tiếp bạn bè
          </button>
          <button id="replayBtn" class="replay-btn" type="button">
            🔄 Xem lại từ đầu
          </button>
        </div>
      </div>
    `;

    const soundToggleBtn = document.getElementById("soundToggleBtn");
    const shareBtn = document.getElementById("shareBtn");
    const replayBtn = document.getElementById("replayBtn");

    soundToggleBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      trollAudio.muted = isMuted;
      if (!isMuted && trollAudio.paused) {
        trollAudio.currentTime = 0;
        trollAudio.play().catch(() => {});
      }
      soundToggleBtn.textContent = isMuted ? "🔇 Bật âm thanh" : "🔊 Tắt âm thanh";
    });

    shareBtn.addEventListener("click", handleShare);
    replayBtn.addEventListener("click", resetExperience);
  }

  async function handleShare() {
    const shareUrl = window.location.href;
    const shareData = {
      title: "💌 Thiệp mời lễ thành hôn",
      text: "Trân trọng kính mời bạn đến chung vui cùng chúng mình!",
      url: shareUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Đã sao chép link thiệp cưới! Gửi troll bạn bè ngay 😂");
        return;
      } catch (_) {}
    }

    // Fallback copy for older mobile webviews
    const tempInput = document.createElement("input");
    tempInput.value = shareUrl;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand("copy");
      showToast("Đã sao chép link thiệp cưới! Gửi troll bạn bè ngay 😂");
    } catch (_) {
      showToast("Hãy copy đường dẫn trên trình duyệt để chia sẻ nhé!");
    }
    document.body.removeChild(tempInput);
  }

  function startConfetti() {
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#ffe600", "#ffffff", "#00f0ff", "#ff4da6", "#7cff6b", "#ffae00"];
    const particles = Array.from({ length: 110 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * -window.innerHeight,
      w: 7 + Math.random() * 7,
      h: 5 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 2.6 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > window.innerHeight + 20) {
          p.y = -15;
          p.x = Math.random() * window.innerWidth;
        }
        if (p.x < -20) p.x = window.innerWidth + 15;
        if (p.x > window.innerWidth + 20) p.x = -15;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      confettiRaf = requestAnimationFrame(tick);
    };

    confettiRaf = requestAnimationFrame(tick);
  }

  function startEmojiRain() {
    const container = document.getElementById("emojiRain");
    if (!container) return;

    const spawn = () => {
      if (!document.body.contains(container)) return;
      const el = document.createElement("span");
      el.className = "floating-emoji";
      el.textContent = LAUGH_EMOJIS[Math.floor(Math.random() * LAUGH_EMOJIS.length)];
      el.style.left = `${Math.random() * 92}%`;
      const dur = 2.6 + Math.random() * 2.2;
      el.style.animationDuration = `${dur}s`;
      container.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000 + 100);
    };

    for (let i = 0; i < 8; i += 1) {
      setTimeout(spawn, i * 120);
    }
    emojiInterval = setInterval(spawn, 280);
  }

  function showTrollScreen() {
    buildTrollLayerDOM();
    trollLayer.classList.remove("hidden");
    playTrollSound();
    startConfetti();
    startEmojiRain();
  }

  function resetExperience() {
    cancelAnimationFrame(confettiRaf);
    clearInterval(emojiInterval);
    trollAudio.pause();
    trollAudio.currentTime = 0;

    trollLayer.classList.add("hidden");
    trollLayer.innerHTML = "";

    envelope.classList.remove("is-opening");
    weddingLayer.classList.remove("hidden", "fade-out");
    openBtn.disabled = false;
    isOpening = false;
  }

  openBtn.addEventListener("click", () => {
    if (isOpening) return;
    isOpening = true;
    openBtn.disabled = true;

    unlockTrollAudio();
    preloadMemeImage();
    envelope.classList.add("is-opening");

    setTimeout(() => {
      weddingLayer.classList.add("fade-out");
      setTimeout(() => {
        weddingLayer.classList.add("hidden");
        startCountdown(showTrollScreen);
      }, 420);
    }, 950);
  });
})();
