document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progressBar = document.getElementById("progressBar");
  const cursorGlow = document.getElementById("cursorGlow");

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.2 });

  document.querySelectorAll(".timeline-item").forEach((item, index) => {
    item.style.transitionDelay = `${index * 90}ms`;
    timelineObserver.observe(item);
  });

  const openTimelineItem = (item) => {
    const detail = item.querySelector(".timeline-detail");
    detail.textContent = item.dataset.detail;
    item.classList.toggle("expanded");
    if (item.classList.contains("expanded")) {
      burstAtElement(item.querySelector(".timeline-dot"), ["回忆", "爱", "陪伴"], 7);
    }
  };

  document.querySelectorAll(".timeline-content, .timeline-dot").forEach((target) => {
    target.addEventListener("click", () => openTimelineItem(target.closest(".timeline-item")));
  });

  const galleryObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const photos = entry.target.querySelectorAll(".photo-item");
      photos.forEach((photo, index) => {
        setTimeout(() => photo.classList.add("visible"), index * 120);
      });

      setTimeout(() => {
        document.getElementById("heartBurst").classList.add("show");
      }, photos.length * 120 + 520);

      galleryObserver.unobserve(entry.target);
    });
  }, { threshold: 0.25 });

  galleryObserver.observe(document.querySelector("#gallery"));

  const counters = document.querySelectorAll(".counter-number");
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.7 });

  counters.forEach((counter) => counterObserver.observe(counter));

  function animateCounter(el) {
    const target = Number(el.dataset.count);
    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  document.querySelectorAll("[data-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelector(btn.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
    });
  });

  const wishBtn = document.getElementById("wishBtn");
  const wishOutput = document.getElementById("wishOutput");
  const wishes = [
    "愿你们每天都有好胃口，好睡眠，好心情。",
    "愿每一阵风吹来，都带着平安和喜乐。",
    "愿我长大的速度，赶得上你们慢慢变老的速度。",
    "愿我们还有很多很多次一起吃饭、拍照、散步。",
    "愿以后的日子，我也能成为你们的依靠。"
  ];

  wishBtn.addEventListener("click", () => {
    const nextWish = wishes[Math.floor(Math.random() * wishes.length)];
    wishOutput.textContent = nextWish;
    burstAtElement(wishBtn, ["健康", "平安", "快乐", "爱你们"], 12);
  });

  const heartBurst = document.getElementById("heartBurst");
  heartBurst.addEventListener("click", (event) => {
    if (!event.target.classList.contains("big-heart")) return;
    burstAtElement(event.target, ["❤", "谢谢", "爱", "陪伴"], 26, true);
  });

  function burstAtElement(el, labels, count, heartMode = false) {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ["#d93223", "#ffb000", "#006b66", "#fffaf2"];

    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement("span");
      particle.className = heartMode ? "heart-particle" : "wish-float";
      particle.textContent = labels[i % labels.length];
      particle.style.left = `${cx}px`;
      particle.style.top = `${cy}px`;
      particle.style.color = heartMode ? colors[i % colors.length] : "";

      const angle = (Math.PI * 2 * i) / count;
      const distance = 90 + Math.random() * 130;
      particle.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
      particle.style.setProperty("--rot", `${Math.random() * 180 - 90}deg`);

      document.body.appendChild(particle);
      setTimeout(() => particle.remove(), 1100);
    }
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeLightbox = document.getElementById("closeLightbox");
  const prevPhoto = document.getElementById("prevPhoto");
  const nextPhoto = document.getElementById("nextPhoto");
  const photos = Array.from(document.querySelectorAll(".photo-item"));
  let activePhotoIndex = 0;

  const showPhoto = (index) => {
    activePhotoIndex = (index + photos.length) % photos.length;
    const photo = photos[activePhotoIndex];
    const img = photo.querySelector("img");
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = photo.dataset.caption;
  };

  const openLightbox = (index) => {
    showPhoto(index);
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closePhoto = () => {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  photos.forEach((photo, index) => {
    photo.addEventListener("click", () => openLightbox(index));
  });

  prevPhoto.addEventListener("click", (event) => {
    event.stopPropagation();
    showPhoto(activePhotoIndex - 1);
  });

  nextPhoto.addEventListener("click", (event) => {
    event.stopPropagation();
    showPhoto(activePhotoIndex + 1);
  });

  closeLightbox.addEventListener("click", closePhoto);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closePhoto();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("active")) return;
    if (event.key === "Escape") closePhoto();
    if (event.key === "ArrowLeft") showPhoto(activePhotoIndex - 1);
    if (event.key === "ArrowRight") showPhoto(activePhotoIndex + 1);
  });

  const parallaxItems = document.querySelectorAll("[data-parallax]");
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${(scrollTop / docHeight) * 100}%`;

    if (!prefersReducedMotion) {
      parallaxItems.forEach((item) => {
        const speed = Number(item.dataset.parallax);
        item.style.translate = `0 ${scrollTop * speed}px`;
      });
    }
  };

  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });

  document.addEventListener("pointermove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll(".magnetic-btn, .wish-btn, .big-heart").forEach((btn) => {
    btn.addEventListener("pointermove", (event) => {
      const rect = btn.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      btn.style.translate = `${x * 0.12}px ${y * 0.12}px`;
    });

    btn.addEventListener("pointerleave", () => {
      btn.style.translate = "";
    });
  });

  const dateText = document.getElementById("dateText");
  if (dateText) {
    const today = new Date();
    dateText.textContent = `${today.getFullYear()} 年 ${today.getMonth() + 1} 月 ${today.getDate()} 日`;
  }
});