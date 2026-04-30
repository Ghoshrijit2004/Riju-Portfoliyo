

// ================= THREE BACKGROUND =================
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 14;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(window.devicePixelRatio);

document.getElementById("three-bg").appendChild(renderer.domElement);

// LIGHT
const light = new THREE.PointLight(0x3b82f6, 2);
light.position.set(10, 10, 10);
scene.add(light);

// CUBES
const cubes = [];
const geo = new THREE.BoxGeometry();

for (let i = 0; i < 20; i++) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a8a,
    emissive: 0x0a1f44,
    transparent: true,
    opacity: 0.3,
    metalness: 1,
    roughness: 0,
    transmission: 1
  });

  const cube = new THREE.Mesh(geo, mat);

  cube.position.set(
    (Math.random() - 0.5) * 18,
    (Math.random() - 0.5) * 18,
    (Math.random() - 0.5) * 18
  );

  cubes.push(cube);
  scene.add(cube);
}

// PARTICLES
const particles = [];
const pGeo = new THREE.SphereGeometry(0.05, 8, 8);

for (let i = 0; i < 50; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const p = new THREE.Mesh(pGeo, mat);

  p.position.set(
    (Math.random() - 0.5) * 18,
    (Math.random() - 0.5) * 18,
    (Math.random() - 0.5) * 18
  );

  particles.push(p);
  scene.add(p);
}

// LINES (OPTIMIZED)
const lineMat = new THREE.LineBasicMaterial({
  color: 0x60a5fa,
  transparent: true,
  opacity: 0.4
});

let lineGroup = new THREE.Group();
scene.add(lineGroup);

let frameCount = 0;

function createLines() {
  lineGroup.clear();

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const d = particles[i].position.distanceTo(particles[j].position);

      if (d < 2.8) {
        const geo = new THREE.BufferGeometry().setFromPoints([
          particles[i].position,
          particles[j].position
        ]);

        const line = new THREE.Line(geo, lineMat);
        lineGroup.add(line);
      }
    }
  }
}

// MOUSE
let mouseX = 0;
let mouseY = 0;

document.addEventListener("mousemove", e => {
  mouseX = (e.clientX - window.innerWidth / 2) / 200;
  mouseY = (e.clientY - window.innerHeight / 2) / 200;
});

// ANIMATE
function animate() {
  requestAnimationFrame(animate);

  const time = Date.now() * 0.001;

  cubes.forEach(c => {
    c.rotation.x += 0.002;
    c.rotation.y += 0.002;

    c.position.y += Math.sin(time + c.position.x) * 0.0015;
    c.position.z += Math.cos(time + c.position.y) * 0.0015;
  });

  particles.forEach(p => {
    p.position.x += Math.sin(time + p.position.y) * 0.0015;
    p.position.y += Math.cos(time + p.position.x) * 0.0015;
  });

  // 🔥 update lines every 10 frames (performance boost)
  frameCount++;
  if (frameCount % 10 === 0) {
    createLines();
  }

  camera.position.x += (mouseX - camera.position.x) * 0.05;
  camera.position.y += (-mouseY - camera.position.y) * 0.05;

  camera.lookAt(scene.position);
  renderer.render(scene, camera);
}

animate();

// ================= MUSIC PLAYER =================
const audio = document.getElementById("music");
const playBtn = document.getElementById("playBtn");
const progress = document.querySelector(".progress");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const progressBar = document.querySelector(".progress-bar");

let isPlaying = false;

// PLAY / PAUSE
playBtn.addEventListener("click", () => {
  if (!isPlaying) {
    audio.play();
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
  } else {
    audio.pause();
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
  }
  isPlaying = !isPlaying;
});

// UPDATE PROGRESS
audio.addEventListener("timeupdate", () => {
  const { currentTime, duration } = audio;

  if (duration) {
    const progressPercent = (currentTime / duration) * 100;
    progress.style.width = progressPercent + "%";
  }

  currentTimeEl.textContent = formatTime(currentTime);
  durationEl.textContent = formatTime(duration);
});

// CLICK SEEK
progressBar.addEventListener("click", (e) => {
  const width = progressBar.clientWidth;
  const clickX = e.offsetX;
  const duration = audio.duration;

  audio.currentTime = (clickX / width) * duration;
});

// AUTO RESET
audio.addEventListener("ended", () => {
  playBtn.innerHTML = '<i class="fas fa-play"></i>';
  isPlaying = false;
});

// TIME FORMAT
function formatTime(time) {
  if (!time) return "0:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
}

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
// ================= SCROLL INDICATOR =================
const scrollLine = document.querySelector(".scroll-line");

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.body.scrollHeight - window.innerHeight;

  const scrollPercent = (scrollTop / docHeight) * 100;

  scrollLine.style.height = scrollPercent + "%";
});
function scrollToAbout() {
  const section = document.getElementById("about");
  const offset = 80;

  const top = section.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({ top, behavior: "smooth" });
}


  // ================= ABOUT SLIDER =================
const aboutCards = document.querySelectorAll(".about-right .project-card");
const aboutDots = document.querySelectorAll("#dots span");
const progressFill = document.getElementById("progressFill");

let aboutIndex = 0;

function updateAboutSlider() {
  // cards
  aboutCards.forEach((card, i) => {
    card.classList.remove("active","prev","next");

    if (i === aboutIndex) card.classList.add("active");
    else if (i === (aboutIndex - 1 + aboutCards.length) % aboutCards.length)
      card.classList.add("prev");
    else if (i === (aboutIndex + 1) % aboutCards.length)
      card.classList.add("next");
  });

  // 🔥 DOTS FIX
  aboutDots.forEach(dot => dot.classList.remove("active"));
  if (aboutDots[aboutIndex]) {
    aboutDots[aboutIndex].classList.add("active");
  }

  // 🔥 PROGRESS BAR FIX
  const percent = ((aboutIndex + 1) / aboutCards.length) * 100;
  progressFill.style.width = percent + "%";
}

function nextAbout() {
  aboutIndex = (aboutIndex + 1) % aboutCards.length;
  updateAboutSlider();
}

function prevAbout() {
  aboutIndex = (aboutIndex - 1 + aboutCards.length) % aboutCards.length;
  updateAboutSlider();
}

// INIT
updateAboutSlider();

document.addEventListener("DOMContentLoaded", () => {

  const cards = document.querySelectorAll(".work-card");
  const dots = document.querySelectorAll(".dots span");

  let index = 0;

  function showSlide(i) {
    cards.forEach(card => card.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));

    cards[i].classList.add("active");
    dots[i].classList.add("active");
  }

  document.getElementById("nextBtn").onclick = () => {
    index = (index + 1) % cards.length;
    showSlide(index);
  };

  document.getElementById("prevBtn").onclick = () => {
    index = (index - 1 + cards.length) % cards.length;
    showSlide(index);
  };

});
document.addEventListener("DOMContentLoaded", () => {

// ===== WORK SLIDER (PREMIUM UI) =====
const workCards = document.querySelectorAll(".work-container .work-card");
const workDots = document.querySelectorAll("#workDots span");
const workFill = document.getElementById("workFill");

const workPrev = document.getElementById("workPrev");
const workNext = document.getElementById("workNext");

let workIndex = 0;

function updateWorkSlider() {
  workCards.forEach(card => card.classList.remove("active"));
  workDots.forEach(dot => dot.classList.remove("active"));

  workCards[workIndex].classList.add("active");
  workDots[workIndex].classList.add("active");

  // 🔥 SAME AS ABOUT
  workFill.style.width =
    ((workIndex + 1) / workCards.length) * 100 + "%";
}

// arrows
workNext.addEventListener("click", () => {
  workIndex = (workIndex + 1) % workCards.length;
  updateWorkSlider();
});

workPrev.addEventListener("click", () => {
  workIndex = (workIndex - 1 + workCards.length) % workCards.length;
  updateWorkSlider();
});

updateWorkSlider();
});
// ================= TECH STACK 3D =================
// ================= TECH STACK FIXED =================

let balls = [];
let gravity = false;

function initTechStack() {

  const container = document.getElementById("skillsContainer");
  const gravityBtn = document.getElementById("gravityBtn");
  const scatterBtn = document.getElementById("scatterBtn");
  const rainBtn = document.getElementById("rainBtn");

  if (!container) return; // safety

  const skills = [
    { name: "JavaScript", type: "lang" },
    { name: "Python", type: "lang" },
    { name: "C", type: "lang" },
    { name: "Dart", type: "lang" },
    { name: "React", type: "framework" },
   { name: "Flutter", type: "framework" },
    { name: "MongoDB", type: "db" },
    { name: "MySQL", type: "db" },
    { name: "Firebase Realtime DB", type: "db" },
    { name: "Firestore", type: "db" },
    { name: "Git", type: "tool" },
    { name: "AWS", type: "tool" },
     { name: "VS Code", type: "tool" },
      { name: "Xcode", type: "tool" },
    { name: "Machine Learning", type: "ai" },
    { name: "UI/UX Design", type: "extras" },
  ];

  function createBalls() {

    container.innerHTML = "";
    balls = [];

    const rect = container.getBoundingClientRect();

    // 🔥 CRITICAL FIX
    if (rect.width === 0 || rect.height === 0) {
      requestAnimationFrame(createBalls);
      return;
    }

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const radius = Math.min(rect.width, rect.height) / 3;

    skills.forEach((skill, i) => {

      const el = document.createElement("div");
      el.className = `skill ${skill.type}`;
      el.innerText = skill.name;

      const angle = (i / skills.length) * Math.PI * 2;

      const obj = {
        el,
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        drag: false
      };
      

      // DRAG
      el.addEventListener("mousedown", () => obj.drag = true);
      document.addEventListener("mouseup", () => obj.drag = false);

      document.addEventListener("mousemove", (e) => {
        if (obj.drag) {
          const rect = container.getBoundingClientRect();

          obj.x = e.clientX - rect.left;
          obj.y = e.clientY - rect.top;
        }
      });

      container.appendChild(el);
      balls.push(obj);
    });
  }

  // CONTROLS
  gravityBtn.onclick = () => {
    gravity = !gravity;
    gravityBtn.innerText = gravity ? "🌍 Gravity: ON" : "🌍 Gravity: OFF";
  };

  scatterBtn.onclick = () => {
    balls.forEach(b => {
      b.vx = (Math.random() - 0.5) * 8;
      b.vy = (Math.random() - 0.5) * 8;
    });
  };

  rainBtn.onclick = () => {
    balls.forEach(b => {
      b.y = -50;
      b.vy = Math.random() * 5 + 2;
    });
  };

  function animateTech() {

    const w = container.clientWidth;
    const h = container.clientHeight;

    balls.forEach(b => {

      if (!b.drag) {

        if (gravity) b.vy += 0.2;

        b.x += b.vx;
        b.y += b.vy;

        b.vx *= 0.98;
        b.vy *= 0.98;

        const bw = b.el.offsetWidth;
        const bh = b.el.offsetHeight;

        if (b.x < 20) b.x = 20;
        if (b.x > w - bw - 20) b.x = w - bw - 20;
        if (b.y < 20) b.y = 20;
        if (b.y > h - bh - 20) b.y = h - bh - 20;
      }

      b.el.style.transform = `translate(${b.x}px, ${b.y}px)`;
    });

    requestAnimationFrame(animateTech);
  }

  createBalls();
  animateTech();
}

// 🔥 IMPORTANT: wait until FULL page loaded
window.addEventListener("load", initTechStack);
// ===== DRAG SCROLL TIMELINE =====
const timeline = document.querySelector(".timeline-wrapper");

let isDown = false;
let startX;
let scrollLeft;

timeline.addEventListener("mousedown", (e) => {
  isDown = true;
  startX = e.pageX - timeline.offsetLeft;
  scrollLeft = timeline.scrollLeft;
});

timeline.addEventListener("mouseleave", () => isDown = false);
timeline.addEventListener("mouseup", () => isDown = false);

timeline.addEventListener("mousemove", (e) => {
  if (!isDown) return;
  e.preventDefault();

  const x = e.pageX - timeline.offsetLeft;
  const walk = (x - startX) * 2;

  timeline.scrollLeft = scrollLeft - walk;
});
function scrollToTimeline() {
  const section = document.getElementById("timeline");
  const offset = 80;

  const top = section.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({ top, behavior: "smooth" });
}
function scrollToWork() {
  const section = document.getElementById("work");
  const offset = 80;

  const top = section.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({ top, behavior: "smooth" });
}
document.addEventListener("DOMContentLoaded", () => {

  gsap.registerPlugin(ScrollTrigger);

  // ===== TIMELINE =====
  gsap.utils.toArray(".timeline-item").forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: i * 0.2,
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          toggleActions: "play none none none"
        }
      }
    );
  });

  // ===== ACHIEVEMENTS =====
  gsap.utils.toArray(".achievements p").forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay: i * 0.15,
        scrollTrigger: {
          trigger: el,
          start: "top 95%"
        }
      }
    );
  });

});
function scrollToHobbies() {
  const section = document.getElementById("hobbies");
  const offset = 80;

  const top = section.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({ top, behavior: "smooth" });
}
document.querySelectorAll(".hobby-card").forEach(card => {
  card.addEventListener("mousemove", e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateX = -(y / rect.height - 0.5) * 10;
    const rotateY = (x / rect.width - 0.5) * 10;

    card.style.transform = `
      perspective(800px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale(1.05)
    `;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "translateY(0) rotateX(0) rotateY(0)";
  });
});
function scrollToContact() {
  const section = document.getElementById("contact");
  const offset = 80;

  const top = section.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({
    top,
    behavior: "smooth"
  });
}
function copyEmail() {
  navigator.clipboard.writeText("rijitghosh2004@gmail.com");
  alert("Email copied!");
}
function copyCollegeMail() {
  navigator.clipboard.writeText("rijit.ghosh2023@uem.edu.in");
  alert("College email copied!");
}
