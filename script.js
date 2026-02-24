// 模擬數據：你可以連接真實 API 替換這些部分
const initialData = {
    studyHours: [4, 6, 2, 5, 8, 3, 7]
};

// GitHub API Fetch
async function fetchGitHubData() {
    try {
        const username = 'jerryudu';
        const userRes = await fetch(`https://api.github.com/users/${username}`);
        const user = await userRes.json();
        
        const reposRes = await fetch(`https://api.github.com/users/${username}/repos`);
        const repos = await reposRes.json();

        // Update Repos Count
        document.getElementById('github-repos').innerHTML = `${user.public_repos} <span class="trend up" style="font-size: 0.8rem; color: #aaa;">(Updated)</span>`;

        // Update Activity Log with real repos
        const logList = document.getElementById('log-list');
        // Clear old mock logs
        logList.innerHTML = '';
        
        // Add User Created Log
        const createdDate = new Date(user.created_at).toLocaleDateString();
        const liUser = document.createElement('li');
        liUser.innerHTML = `<span class="time">${createdDate}</span> <span class="tag init">Init</span> GitHub 帳號建立`;
        logList.appendChild(liUser);

        // Add Repo Logs
        repos.forEach(repo => {
            const li = document.createElement('li');
            const date = new Date(repo.updated_at).toLocaleDateString();
            li.innerHTML = `<span class="time">${date}</span> <span class="tag update">Repo</span> 更新專案: ${repo.name}`;
            logList.insertBefore(li, logList.firstChild);
        });

    } catch (error) {
        console.error('GitHub API Error:', error);
        document.getElementById('github-repos').textContent = 'Error';
    }
}

// Call on load
fetchGitHubData();

// 1. GitHub 提交趨勢圖表 (此處仍為模擬，因為 API 不直接提供 commit counts)
// 如果要真實 commit 數需要遍歷每個 repo，這會消耗大量 API quota
const ctxGithub = document.getElementById('githubChart').getContext('2d');
new Chart(ctxGithub, {
    type: 'line',
    data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
            label: 'Commits',
            data: initialData.githubCommits,
            borderColor: '#3498db',
            backgroundColor: 'rgba(52, 152, 219, 0.2)',
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 3,
            fill: true
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(0,0,0,0.8)',
                titleColor: '#fff',
                bodyColor: '#fff'
            }
        },
        scales: {
            x: {
                grid: { display: false, drawBorder: false },
                ticks: { color: '#aaa' }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
                ticks: { color: '#aaa' },
                beginAtZero: true
            }
        }
    }
});

// 2. 學習進度分配圖表 (雷達圖) - 改為 LeetCode 分佈
const ctxStudy = document.getElementById('studyChart').getContext('2d');
new Chart(ctxStudy, {
    type: 'doughnut',
    data: {
        labels: ['Easy (41)', 'Medium (11)', 'Hard (0)'],
        datasets: [{
            data: [41, 11, 0],
            backgroundColor: [
                '#2ecc71', // Green for Easy
                '#f1c40f', // Yellow for Medium
                '#e74c3c'  // Red for Hard
            ],
            borderColor: '#2c2c2c',
            borderWidth: 2
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { 
                position: 'bottom',
                labels: { color: '#aaa' }
            },
            title: {
                display: true,
                text: 'LeetCode 難度分佈',
                color: '#fff',
                font: { size: 14 }
            }
        }
    }
});

// 3. 模擬實時數據更新 (Server Status) -> 改為真實讀取 stats.json
async function updateServerLoad() {
    try {
        const cpuElement = document.getElementById('cpu-load');
        // 加上 timestamp 防止瀏覽器快取舊資料
        const res = await fetch(`stats.json?t=${new Date().getTime()}`);
        const data = await res.json();
        
        // 顯示 CPU 負載
        cpuElement.textContent = `${data.cpu}%`;
        
        // 顯示專注時數 (WakaTime)
        if (data.focus_hours) {
            document.getElementById('focus-hours').innerHTML = `${data.focus_hours} <span style="font-size: 0.8rem; color: #aaa;">(WakaTime)</span>`;
        }
        
        // 根據負載變色
        const load = parseFloat(data.cpu);
        if (load > 80) {
            cpuElement.style.color = '#e74c3c'; // 紅色
        } else if (load > 40) {
            cpuElement.style.color = '#f1c40f'; // 黃色
        } else {
            cpuElement.style.color = '#2ecc71'; // 綠色
        }

        // 可以順便顯示記憶體嗎？
        // document.getElementById('mem-load').textContent = `${data.memory}%`;

    } catch (e) {
        console.error('Failed to load stats.json', e);
    }
}

// 每 3 秒去讀一次 stats.json (雖然檔案可能還沒更新，但讓畫面動起來)
setInterval(updateServerLoad, 3000);

// 4. 動態新增日誌 (模擬 Agent 行為)
const logList = document.getElementById('log-list');
const actions = [
    { tag: 'monitor', text: '系統自動備份完成', type: 'init' },
    { tag: 'alert', text: '偵測到 CPU 負載波動', type: 'fix' },
    { tag: 'update', text: '更新 GitHub 統計數據', type: 'update' }
];

function addLog() {
    const randomAction = actions[Math.floor(Math.random() * actions.length)];
    const li = document.createElement('li');
    const time = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    li.innerHTML = `<span class="time">${time}</span> <span class="tag ${randomAction.type}">${randomAction.tag}</span> ${randomAction.text}`;
    li.style.animation = 'fadeIn 0.5s ease';
    
    // 插入到最前面
    logList.insertBefore(li, logList.firstChild);
    
    // 保持列表長度不超過 5 個
    if (logList.children.length > 5) {
        logList.removeChild(logList.lastChild);
    }
}

// 每 10 秒模擬一次 Agent 動作
setInterval(addLog, 10000);
