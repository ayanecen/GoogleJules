// 1. Scroll Animations (IntersectionObserver)
const observerOptions = {
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

// 2. Timeline Interaction
const timelineItems = document.querySelectorAll('.timeline-item');
const stepTitle = document.getElementById('step-title');
const stepDesc = document.getElementById('step-desc');

const steps = {
    1: {
        title: "Initial prompt: 指示を出す",
        desc: "解決したい課題や実装したい機能を、自然言語でJulesに伝えます。Julesはリポジトリのコンテキストを理解し、最適な実装方針を考えます。"
    },
    2: {
        title: "Export to PR: GitHubにPRとして出力",
        desc: "コードの変更が完了すると、Julesは自動的にGitHubへプルリクエスト（PR）を作成します。差分（diff）を確認し、変更内容を把握できます。"
    },
    3: {
        title: "Notification: レビュー可能になったら通知",
        desc: "PRの作成が完了すると通知が届きます。人間がレビューを行い、必要があれば修正を依頼したり、そのままマージしたりできます。"
    }
};

timelineItems.forEach(item => {
    item.addEventListener('click', () => {
        const step = item.getAttribute('data-step');

        // Update active state
        timelineItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        // Update content with animation
        stepTitle.style.opacity = 0;
        stepDesc.style.opacity = 0;

        setTimeout(() => {
            stepTitle.textContent = steps[step].title;
            stepDesc.textContent = steps[step].desc;
            stepTitle.style.opacity = 1;
            stepDesc.style.opacity = 1;
        }, 200);
    });
});

// 3. Mini Shooting Game
const canvas = document.getElementById('shootingGame');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const resetBtn = document.getElementById('resetGame');

let score = 0;
let gameActive = true;
const player = { x: 300, y: 350, w: 30, h: 30, speed: 5 };
let bullets = [];
let enemies = [];
let keys = {};

window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

function spawnEnemy() {
    if (!gameActive) return;
    enemies.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        w: 30,
        h: 30,
        speed: 1 + Math.random() * 2
    });
}

setInterval(spawnEnemy, 1000);

function updateGame() {
    if (!gameActive) return;

    // Player movement
    if ((keys['ArrowLeft'] || keys['KeyA']) && player.x > 0) player.x -= player.speed;
    if ((keys['ArrowRight'] || keys['KeyD']) && player.x < canvas.width - player.w) player.x += player.speed;

    // Shoot
    if (keys['Space']) {
        if (bullets.length === 0 || bullets[bullets.length - 1].y < player.y - 20) {
            bullets.push({ x: player.x + player.w / 2 - 2, y: player.y, w: 4, h: 10 });
        }
    }

    // Update bullets
    bullets = bullets.filter(b => b.y > 0);
    bullets.forEach(b => b.y -= 7);

    // Update enemies
    enemies.forEach((en, index) => {
        en.y += en.speed;
        if (en.y > canvas.height) {
            enemies.splice(index, 1);
            // gameActive = false; // Optional: Game over
        }

        // Collision with bullets
        bullets.forEach((b, bIndex) => {
            if (b.x < en.x + en.w && b.x + b.w > en.x && b.y < en.y + en.h && b.y + b.h > en.y) {
                enemies.splice(index, 1);
                bullets.splice(bIndex, 1);
                score += 10;
                scoreEl.textContent = `Score: ${score}`;
            }
        });
    });
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw player
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // Draw bullets
    ctx.fillStyle = '#fff';
    bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

    // Draw enemies
    ctx.fillStyle = '#ef4444';
    enemies.forEach(en => ctx.fillRect(en.x, en.y, en.w, en.h));

    if (!gameActive) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2);
    }

    requestAnimationFrame(() => {
        updateGame();
        drawGame();
    });
}

resetBtn.addEventListener('click', () => {
    score = 0;
    scoreEl.textContent = 'Score: 0';
    enemies = [];
    bullets = [];
    gameActive = true;
});

drawGame();

// 4. News Generator
const newsTitle = document.getElementById('news-title');
const newsTag = document.getElementById('news-tag');
const newsPriority = document.getElementById('news-priority');
const newsDesc = document.getElementById('news-desc');
const addNewsBtn = document.getElementById('add-news');
const newsList = document.getElementById('news-list');

let newsItems = [];

function renderNews() {
    // Sort by priority (descending)
    newsItems.sort((a, b) => b.priority - a.priority);

    newsList.innerHTML = '';
    newsItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'news-card glass';
        card.innerHTML = `
            <span class="tag">${item.tag}</span>
            <h3>${item.title}</h3>
            <p style="font-size: 0.9rem; color: var(--text-muted);">Priority: ${item.priority}</p>
            <p>${item.desc}</p>
        `;
        newsList.appendChild(card);
    });
}

addNewsBtn.addEventListener('click', () => {
    const title = newsTitle.value.trim();
    const tag = newsTag.value.trim() || 'General';
    const priority = parseInt(newsPriority.value);
    const desc = newsDesc.value.trim();

    if (!title || !desc) {
        alert('タイトルと概要を入力してください');
        return;
    }

    newsItems.push({ title, tag, priority, desc });

    // Clear inputs
    newsTitle.value = '';
    newsTag.value = '';
    newsDesc.value = '';
    newsPriority.value = '3';

    renderNews();
});

// Initial news
newsItems.push({
    title: "Google Julesが正式発表",
    tag: "AI",
    priority: 5,
    desc: "開発者の作業を劇的に効率化するAIエージェントが登場しました。"
});
renderNews();
