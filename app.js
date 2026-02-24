document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Intersection Observer for Fade-in Animations
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in-section').forEach(section => {
        observer.observe(section);
    });

    // Interactive Timeline
    const timelineItems = document.querySelectorAll('.timeline-item');
    const cardTitle = document.getElementById('card-title');
    const cardDesc = document.getElementById('card-desc');

    const timelineData = {
        1: {
            title: 'Initial Prompt',
            desc: '「このバグを直して」「新しい機能をこのページに追加して」といった、自然な言葉での指示からすべてが始まります。'
        },
        2: {
            title: 'Export to PR',
            desc: 'Julesがコードベースを解析し、最適な修正をGitHubのプルリクエストとして提案します。差分は人間が確認しやすい形式です。'
        },
        3: {
            title: 'Notification',
            desc: 'PRの作成やテストの完了、レビューが必要なタイミングで通知が届きます。あなたは確認してマージするだけです。'
        }
    };

    timelineItems.forEach(item => {
        item.addEventListener('click', () => {
            // Update active state
            timelineItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Update card content with a small fade effect
            const step = item.getAttribute('data-step');
            const data = timelineData[step];

            const card = document.getElementById('timeline-card');
            card.style.opacity = 0;
            card.style.transform = 'translateY(10px)';

            setTimeout(() => {
                cardTitle.textContent = data.title;
                cardDesc.textContent = data.desc;
                card.style.opacity = 1;
                card.style.transform = 'translateY(0)';
            }, 200);
        });
    });

    // --- Shooting Game Logic ---
    const canvas = document.getElementById('shooting-canvas');
    const ctx = canvas.getContext('2d');
    const scoreVal = document.getElementById('score-val');
    const resetBtn = document.getElementById('reset-game');

    let score = 0;
    let gameActive = true;
    let player = { x: 0, y: 0, width: 40, height: 40, speed: 5 };
    let bullets = [];
    let enemies = [];
    let keys = {};

    function initGame() {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        player.x = canvas.width / 2 - player.width / 2;
        player.y = canvas.height - player.height - 20;
        score = 0;
        scoreVal.textContent = score;
        bullets = [];
        enemies = [];
        gameActive = true;
    }

    window.addEventListener('keydown', e => keys[e.code] = true);
    window.addEventListener('keyup', e => keys[e.code] = false);

    function spawnEnemy() {
        if (!gameActive) return;
        const width = 30 + Math.random() * 20;
        enemies.push({
            x: Math.random() * (canvas.width - width),
            y: -50,
            width: width,
            height: 20,
            speed: 1 + Math.random() * 2
        });
    }

    setInterval(spawnEnemy, 1500);

    function update() {
        if (!gameActive) return;

        // Player movement
        if ((keys['ArrowLeft'] || keys['KeyA']) && player.x > 0) player.x -= player.speed;
        if ((keys['ArrowRight'] || keys['KeyD']) && player.x < canvas.width - player.width) player.x += player.speed;

        // Shooting
        if (keys['Space']) {
            if (bullets.length === 0 || bullets[bullets.length - 1].y < player.y - 100) {
                bullets.push({ x: player.x + player.width / 2 - 2, y: player.y, width: 4, height: 15 });
            }
        }

        // Bullets update
        bullets.forEach((bullet, index) => {
            bullet.y -= 7;
            if (bullet.y < 0) bullets.splice(index, 1);
        });

        // Enemies update
        enemies.forEach((enemy, index) => {
            enemy.y += enemy.speed;
            if (enemy.y > canvas.height) {
                enemies.splice(index, 1);
                // score = Math.max(0, score - 5); // Penalty
                // scoreVal.textContent = score;
            }

            // Collision with bullets
            bullets.forEach((bullet, bIndex) => {
                if (bullet.x < enemy.x + enemy.width &&
                    bullet.x + bullet.width > enemy.x &&
                    bullet.y < enemy.y + enemy.height &&
                    bullet.y + bullet.height > enemy.y) {
                    enemies.splice(index, 1);
                    bullets.splice(bIndex, 1);
                    score += 10;
                    scoreVal.textContent = score;
                }
            });
        });
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Player (Jules Style)
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.roundRect(player.x, player.y, player.width, player.height, 10);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('J', player.x + 13, player.y + 28);

        // Draw Bullets
        ctx.fillStyle = '#60a5fa';
        bullets.forEach(bullet => {
            ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        });

        // Draw Enemies
        ctx.fillStyle = '#ef4444';
        enemies.forEach(enemy => {
            ctx.beginPath();
            ctx.roundRect(enemy.x, enemy.y, enemy.width, enemy.height, 5);
            ctx.fill();
        });

        requestAnimationFrame(() => {
            update();
            draw();
        });
    }

    initGame();
    draw();

    resetBtn.addEventListener('click', initGame);
    window.addEventListener('resize', initGame);

    // --- News Generator Logic ---
    const newsForm = document.getElementById('news-form');
    const newsList = document.getElementById('news-list');
    let newsItems = [];

    newsForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('news-title').value;
        const desc = document.getElementById('news-desc').value;
        const tag = document.getElementById('news-tag').value;
        const priority = parseInt(document.getElementById('news-priority').value);

        const newsItem = {
            id: Date.now(),
            title,
            desc,
            tag,
            priority
        };

        newsItems.push(newsItem);
        renderNews();
        newsForm.reset();
    });

    function renderNews() {
        // Sort by priority (descending)
        const sortedItems = [...newsItems].sort((a, b) => b.priority - a.priority);

        newsList.innerHTML = '';
        sortedItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'news-card';
            card.innerHTML = `
                <div class="news-card-header">
                    <span class="news-tag">${item.tag}</span>
                    <span class="news-priority">Priority: ${item.priority}</span>
                </div>
                <h5>${item.title}</h5>
                <p>${item.desc}</p>
            `;
            newsList.appendChild(card);
        });
    }

    // Add some initial news
    newsItems.push({
        id: 1,
        title: 'Google Jules パブリックベータ開始',
        desc: 'タスク完遂型のAIエージェントがついに誰でも試せるようになりました。',
        tag: 'Release',
        priority: 5
    });
    renderNews();
});
