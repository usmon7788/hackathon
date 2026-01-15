/* --- Auth Guard --- */
if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = 'index.html';
}

/* --- Data Structure & State --- */
// Mock Data with History
let employees = [
    {
        id: 1, name: "Ali Valiyev", position: "Senior Developer",
        history: {
            "January": { base: 2000, kpi: 110, bonus: 200, fine: 0, hours: 160, overtime: 10 },
            "February": { base: 2000, kpi: 95, bonus: 50, fine: 0, hours: 160, overtime: 0 },
            "March": { base: 2200, kpi: 120, bonus: 300, fine: 0, hours: 168, overtime: 20 }
        }
    },
    {
        id: 2, name: "Olim Jonov", position: "Manager",
        history: {
            "January": { base: 1800, kpi: 100, bonus: 100, fine: 0, hours: 160, overtime: 5 },
            "February": { base: 1800, kpi: 105, bonus: 150, fine: 0, hours: 160, overtime: 5 },
            "March": { base: 1800, kpi: 90, bonus: 0, fine: 50, hours: 150, overtime: 0 }
        }
    },
    {
        id: 3, name: "Sarvinoz Karimova", position: "Designer",
        history: {
            "January": { base: 1500, kpi: 115, bonus: 100, fine: 0, hours: 160, overtime: 8 },
            "February": { base: 1500, kpi: 120, bonus: 200, fine: 0, hours: 160, overtime: 15 },
            "March": { base: 1600, kpi: 125, bonus: 250, fine: 0, hours: 160, overtime: 10 }
        }
    },
    {
        id: 4, name: "Jamshid Tursunov", position: "Middle Developer",
        history: {
            "January": { base: 1400, kpi: 90, bonus: 0, fine: 20, hours: 160, overtime: 0 },
            "February": { base: 1400, kpi: 95, bonus: 20, fine: 0, hours: 160, overtime: 2 },
            "March": { base: 1400, kpi: 100, bonus: 50, fine: 0, hours: 160, overtime: 5 }
        }
    },
    {
        id: 5, name: "Malika Sobirova", position: "HR Manager",
        history: {
            "January": { base: 1300, kpi: 100, bonus: 50, fine: 0, hours: 160, overtime: 0 },
            "February": { base: 1300, kpi: 102, bonus: 60, fine: 0, hours: 160, overtime: 0 },
            "March": { base: 1300, kpi: 105, bonus: 70, fine: 0, hours: 160, overtime: 0 }
        }
    }
];

// App State
let state = {
    currentRole: 'ADMIN', // ADMIN, HR, EMPLOYEE
    currentMonth: 'January',
    currentLang: 'uz', // uz, ru, en
    currentUser: { id: 1, name: "Ali Valiyev" } // Simulated logged in user
};

// Hourly Rate for Overtime Calc (Simplified: Base / 160 * 1.5)
const OVERTIME_MULTIPLIER = 1.5;

/* --- Init --- */
document.addEventListener('DOMContentLoaded', () => {
    // Check local storage for theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
        document.getElementById('theme-icon').classList.replace('fa-moon', 'fa-sun');
    }
    updateDashboard();
});

/* --- Core Logic --- */

function calculateSalary(base, kpi, bonus, fine, overtime) {
    // Formula: Base + (Base * (KPI-100)/100 ? No, usually KPI is a factor like 1.1)
    // Let's use: (Base * KPI/100) + Bonus - Fine + (Overtime * HourlyRate)

    // Hourly Rate
    const hourlyRate = base / 160;
    const overtimePay = overtime * hourlyRate * OVERTIME_MULTIPLIER;

    const kpiMultiplier = kpi / 100;

    // We assume Base is for 100% KPI. If KPI > 100, they get more.
    // If KPI < 100, they get less? Usually base is guaranteed, KPI is bonus.
    // Hackathon Logic from prompt: "Base + KPI + Bonus - Fine".
    // Let's interpret "KPI" as the amount added based on KPI percentage of Base.
    // Actually simpler: KPI is performance factor on Base.

    let baseCalculated = base * kpiMultiplier;
    let final = baseCalculated + bonus - fine + overtimePay;

    return Math.round(final);
}

function getDataForMonth(month) {
    // Return array of objects with current month's data flattened
    return employees.map(emp => {
        const data = emp.history[month] || { base: 0, kpi: 0, bonus: 0, fine: 0, hours: 0, overtime: 0 };
        return {
            ...emp,
            ...data,
            finalSalary: calculateSalary(data.base, data.kpi, data.bonus, data.fine, data.overtime)
        };
    });
}

function getFilteredData() {
    let data = getDataForMonth(state.currentMonth);

    // Role Filter
    if (state.currentRole === 'EMPLOYEE') {
        // Only show self
        return data.filter(e => e.id === state.currentUser.id);
    }

    // HR sees all, Admin sees all
    return data;
}

/* --- UI Updates --- */

function updateDashboard() {
    const data = getFilteredData();

    // 1. Update Stats
    updateStats(data);

    // 2. Render Table
    renderTable(data);

    // 3. Update Charts
    updateCharts(data);

    // 4. Run AI Analysis
    runAIAnalysis(data);

    // 5. Translations
    applyTranslations();

    // Update User Profile UI
    document.getElementById('current-user-role').textContent = state.currentRole;
    document.getElementById('modalMonthDisplay').textContent = state.currentMonth;
}

function updateStats(data) {
    const totalEmp = data.length;
    const totalPayroll = data.reduce((sum, item) => sum + item.finalSalary, 0);
    const avgKPI = totalEmp > 0 ? Math.round(data.reduce((sum, item) => sum + item.kpi, 0) / totalEmp) : 0;

    animateValue("total-employees", parseInt(document.getElementById('total-employees').innerText), totalEmp, 500);
    document.getElementById('total-payroll').textContent = `$${totalPayroll.toLocaleString()}`;
    document.getElementById('avg-kpi').textContent = `${avgKPI}%`;
}

function renderTable(data) {
    const tbody = document.getElementById('employee-table-body');
    tbody.innerHTML = '';

    data.forEach(item => {
        const tr = document.createElement('tr');

        let actionButtons = '';
        if (state.currentRole === 'ADMIN') {
            actionButtons = `
                <button class="btn-icon-circle" onclick="editEmployee(${item.id})" style="width:30px; height:30px; font-size:12px; color:var(--primary-color);">
                    <i class="fa-solid fa-pen"></i>
                </button>
            `;
        } else {
            actionButtons = '<span style="color:var(--text-muted); font-size:0.8rem;">---</span>';
        }

        tr.innerHTML = `
            <td>
                <div class="user-cell">
                    <div class="user-cell-avatar" style="background:${stringToColor(item.name)}20; color:${stringToColor(item.name)}">${getInitials(item.name)}</div>
                    <div>
                        <div style="font-weight: 500">${item.name}</div>
                    </div>
                </div>
            </td>
            <td><span class="status-badge" style="background:#e0e7ff; color:#4338ca;">${item.position}</span></td>
            <td>${item.hours}h <span style="color:${item.overtime > 0 ? 'var(--warning-color)' : 'var(--text-muted)'}; font-size:0.8em">(${item.overtime}h OT)</span></td>
            <td>$${item.base.toLocaleString()}</td>
            <td>
                <span style="font-weight:600; color:${getKPIColor(item.kpi)}">${item.kpi}%</span>
            </td>
            <td>
                <div style="font-size: 0.85em; color:var(--success-color)">+$${item.bonus}</div>
                <div style="font-size: 0.85em; color:var(--danger-color)">-$${item.fine}</div>
            </td>
            <td style="font-weight: 700; color: var(--primary-color)">$${item.finalSalary.toLocaleString()}</td>
            <td class="admin-only">${actionButtons}</td>
        `;
        tbody.appendChild(tr);
    });

    // Hide admin columns if not admin
    if (state.currentRole !== 'ADMIN') {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    } else {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'table-cell');
    }
}

/* --- Charts --- */
let salaryChartInstance = null;
let kpiChartInstance = null;

function updateCharts(data) {
    // If strict Employee view, minimal charts or specific view?
    // Let's show data available.

    const labels = data.map(d => d.name);
    const salaries = data.map(d => d.finalSalary);
    const kpis = data.map(d => d.kpi);

    const ctxS = document.getElementById('salaryChart').getContext('2d');
    const ctxK = document.getElementById('kpiChart').getContext('2d');

    // Salary Chart (Bar)
    if (salaryChartInstance) salaryChartInstance.destroy();
    salaryChartInstance = new Chart(ctxS, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Maosh ($)',
                data: salaries,
                backgroundColor: '#6366f1',
                borderRadius: 6
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: document.body.classList.contains('dark-theme') ? '#334155' : '#e5e7eb' }, ticks: { color: '#94a3b8' } },
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } }
            },
            plugins: { legend: { display: false } }
        }
    });

    // KPI Chart (Line)
    if (kpiChartInstance) kpiChartInstance.destroy();
    kpiChartInstance = new Chart(ctxK, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'KPI (%)',
                data: kpis,
                borderColor: '#ec4899',
                backgroundColor: 'rgba(236, 72, 153, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#ec4899'
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: document.body.classList.contains('dark-theme') ? '#334155' : '#e5e7eb' }, ticks: { color: '#94a3b8' }, min: 50, max: 150 },
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

/* --- AI Chat Logic --- */
/* --- AI Chat Logic (Offline / Mock Mode) --- */
// For Hackathon stability, we use an internal logic processor
// instead of external APIs effectively ensuring 100% uptime.

function runAIAnalysis(data) {
    // Init logic if needed
}

async function handleAIChat(e) {
    e.preventDefault();
    const input = document.getElementById('ai-input');
    const message = input.value.trim();
    if (!message) return;

    // 1. Add User Message
    addChatMessage(message, 'user');
    input.value = '';

    // 2. Add Loading Indicator
    const loadingId = addChatMessage("Tahlil qilinmoqda...", 'ai', true);

    try {
        // 3. Prepare Context
        const contextData = {
            currentMonth: state.currentMonth,
            employees: getFilteredData().map(e => ({
                name: e.name, p: e.position, base: e.base, kpi: e.kpi, final: e.finalSalary
            })),
            stats: {
                totalPayroll: document.getElementById('total-payroll').innerText,
                avgKPI: document.getElementById('avg-kpi').innerText
            }
        };

        const response = await callGemini(message, contextData);

        // 4. Update AI Message
        updateChatMessage(loadingId, response);

    } catch (error) {
        // Show exact error for debugging
        updateChatMessage(loadingId, `<span style="color:red">Xatolik: ${error.message}</span>`);
        console.error(error);
    }
}

function generateLocalResponse(mst, context) {
    const msg = mst.toLowerCase();
    const employees = context.employees;

    // 1. "Who" / "Kim" - Best/Worst
    if (msg.includes('kim') || msg.includes('who')) {
        if (msg.includes('zo\'r') || msg.includes('yaxshi') || msg.includes('best') || msg.includes('top')) {
            const best = employees.reduce((p, c) => p.kpi > c.kpi ? p : c);
            return `🏆 Eng yaxshi xodim: <b>${best.name}</b> (KPI: ${best.kpi}%). <br>Uning maoshi: <b>$${best.finalSalary.toLocaleString()}</b>.`;
        }
        if (msg.includes('yomon') || msg.includes('past') || msg.includes('worst')) {
            const worst = employees.reduce((p, c) => p.kpi < c.kpi ? p : c);
            return `⚠️ Eng past ko'rsatkich: <b>${worst.name}</b> (KPI: ${worst.kpi}%).`;
        }
    }

    // 2. "How much" / "Qancha" - Salary/Total
    if (msg.includes('qancha') || msg.includes('how much') || msg.includes('sum') || msg.includes('jami')) {
        if (msg.includes('oylik') || msg.includes('maosh') || msg.includes('salary') || msg.includes('payment')) {
            return `💰 Jami maosh fondi: <b>${context.totalPayroll}</b>.`;
        }
        if (msg.includes('xodim') || msg.includes('odam') || msg.includes('employee')) {
            return `👥 Ayni paytda kompaniyada <b>${employees.length} nafar</b> xodim ishlamoqda.`;
        }
    }

    // 3. "Advice" / "Maslahat"
    if (msg.includes('maslahat') || msg.includes('taklif') || msg.includes('advice')) {
        return `💡 <b>Mening tavsiyam:</b><br>
        KPI ko'rsatkichi past bo'lgan xodimlar bilan individual suhbat o'tkazing.<br>
        Hozirda o'rtacha samaradorlik: <b>${context.avgKPI}</b>. buni 90% ga chiqarish mumkin.`;
    }

    // 4. Specific Employee Check
    // Simple check for names in the message
    for (let emp of employees) {
        if (msg.includes(emp.name.toLowerCase()) || (msg.includes(emp.name.split(' ')[0].toLowerCase()) && msg.length > 5)) {
            return `👤 <b>${emp.name}</b> ma'lumotlari:<br>
            - Lavozim: ${emp.position}<br>
            - Asosiy Maosh: $${emp.base}<br>
            - KPI: ${emp.kpi}%<br>
            - <b>Jami Oylik: $${emp.finalSalary.toLocaleString()}</b>`;
        }
    }

    // Default Fallback
    return `Kechirasiz, aniq tushunmadim.<br>
    Quyidagi savollarni berib ko'ring:<br>
    - <i>"Eng yaxshi xodim kim?"</i><br>
    - <i>"Jami maosh qancha?"</i><br>
    - <i>"Ali Valiyev qancha oladi?"</i>`;
}

function addChatMessage(text, sender, isTyping = false) {
    const list = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-message ${sender === 'user' ? 'user-message' : 'ai-message'}`;
    msgDiv.id = `msg-${Date.now()}`;
    msgDiv.innerHTML = `<div class="message-content">${text}</div>`;
    list.appendChild(msgDiv);
    list.scrollTop = list.scrollHeight;
    return msgDiv.id;
}

function updateChatMessage(id, newText) {
    const el = document.getElementById(id);
    if (el) {
        el.querySelector('.message-content').innerHTML = newText;
    }
}

/* --- Actions --- */

function switchView(viewName) {
    // Hide all views
    document.querySelectorAll('.view-section').forEach(el => el.style.display = 'none');

    // Show selected view
    document.getElementById(`view-${viewName}`).style.display = 'block';

    // Update active nav state
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

    // Attempt to find nav item by ID first (cleaner), else fallback query
    const navItem = document.getElementById(`nav-${viewName}`);
    if (navItem) {
        navItem.classList.add('active');
    }

    // Special renders if needed
    if (viewName === 'comparison') {
        renderComparisonTable();
    }
}

function renderComparisonTable() {
    const data = getFilteredData(); // Respects current month filter
    // Sort by salary DESC
    const sortedDetails = [...data].sort((a, b) => b.finalSalary - a.finalSalary);

    const tbody = document.getElementById('comparison-body');
    tbody.innerHTML = '';

    sortedDetails.forEach((item, index) => {
        let medal = '';
        if (index === 0) medal = '🥇';
        if (index === 1) medal = '🥈';
        if (index === 2) medal = '🥉';

        let status = 'Normal';
        let statusColor = 'var(--text-muted)';

        if (item.kpi >= 110) { status = 'Top Talent'; statusColor = 'var(--primary-color)'; }
        if (item.kpi < 90) { status = 'Needs Improvement'; statusColor = 'var(--danger-color)'; }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><span style="font-weight:bold; font-size:1.1em">${index + 1}</span> ${medal}</td>
            <td>
                <div style="font-weight:600">${item.name}</div>
                <div style="font-size:0.8em; color:var(--text-muted)">${item.position}</div>
            </td>
            <td>
                <div style="font-weight: bold; color:${getKPIColor(item.kpi)}">${item.kpi}%</div>
                <div class="progress-bar-mini" style="width:100px; height:4px; background:#e2e8f0; border-radius:2px; margin-top:2px;">
                    <div style="width:${Math.min(item.kpi, 100)}%; height:100%; background:${getKPIColor(item.kpi)}; border-radius:2px;"></div>
                </div>
            </td>
            <td style="font-weight:700">$${item.finalSalary.toLocaleString()}</td>
            <td><span class="status-badge" style="background:${statusColor}20; color:${statusColor}">${status}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function changeRole(role) {
    state.currentRole = role;
    if (role === 'EMPLOYEE') {
        // Set simulate user
        state.currentUser.id = 1; // Default to Ali
    }
    updateDashboard();
}

function changeMonth(month) {
    state.currentMonth = month;
    updateDashboard();
    // If we are in comparison view, re-render it
    if (document.getElementById('view-comparison').style.display === 'block') {
        renderComparisonTable();
    }
}

function changeLang(lang) {
    state.currentLang = lang;
    updateDashboard(); // In real app, would reload text content
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const icon = document.getElementById('theme-icon');
    if (document.body.classList.contains('dark-theme')) {
        icon.classList.replace('fa-moon', 'fa-sun');
        localStorage.setItem('theme', 'dark');
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
        localStorage.setItem('theme', 'light');
    }
    updateDashboard(); // To redraw charts with correct colors
}

function exportExcel() {
    const data = getFilteredData().map(row => ({
        Name: row.name,
        Position: row.position,
        Month: state.currentMonth,
        BaseSalary: row.base,
        KPI: row.kpi + '%',
        Bonus: row.bonus,
        Fine: row.fine,
        FinalSalary: row.finalSalary
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Salary Report");
    XLSX.writeFile(wb, `SalaryReport_${state.currentMonth}.xlsx`);

    addNotification("Excel hisobot yuklab olindi.");
}

/* --- Modal & CRUD --- */
const modal = document.getElementById('employeeModal');
const form = document.getElementById('employeeForm');

function openModal() {
    form.reset();
    document.getElementById('modalTitle').textContent = "Yangi Xodim Qo'shish";
    document.getElementById('editId').value = "";

    // Auto Update Preview logic
    setupPreviewListeners();

    modal.classList.add('active');
}

function closeModal() {
    modal.classList.remove('active');
}

function editEmployee(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;

    const data = emp.history[state.currentMonth] || { base: 0, kpi: 100, bonus: 0, fine: 0, hours: 160, overtime: 0 };

    document.getElementById('modalTitle').textContent = "Xodimni Tahrirlash";
    document.getElementById('editId').value = emp.id;
    document.getElementById('fullName').value = emp.name;
    document.getElementById('position').value = emp.position;

    document.getElementById('baseSalary').value = data.base;
    document.getElementById('workHours').value = data.hours;
    document.getElementById('kpi').value = data.kpi;
    document.getElementById('overtime').value = data.overtime;
    document.getElementById('bonus').value = data.bonus;
    document.getElementById('fine').value = data.fine;

    updatePreview();
    setupPreviewListeners();

    modal.classList.add('active');
}

function handleFormSubmit(e) {
    e.preventDefault();
    const idVal = document.getElementById('editId').value;
    const name = document.getElementById('fullName').value;
    const position = document.getElementById('position').value;

    // Financial data
    const newData = {
        base: Number(document.getElementById('baseSalary').value),
        hours: Number(document.getElementById('workHours').value),
        kpi: Number(document.getElementById('kpi').value),
        overtime: Number(document.getElementById('overtime').value),
        bonus: Number(document.getElementById('bonus').value),
        fine: Number(document.getElementById('fine').value)
    };

    if (idVal) {
        // Edit existing
        const emp = employees.find(e => e.id == idVal);
        if (emp) {
            emp.name = name;
            emp.position = position;
            emp.history[state.currentMonth] = newData;
        }
    } else {
        // New
        const newEmp = {
            id: Date.now(),
            name: name,
            position: position,
            history: {
                [state.currentMonth]: newData
            }
        };
        employees.push(newEmp);
    }

    closeModal();
    updateDashboard();
    addNotification("Ma'lumotlar muvaffaqiyatli saqlandi.");
}

function setupPreviewListeners() {
    const inputs = ['baseSalary', 'kpi', 'bonus', 'fine', 'overtime'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', updatePreview);
    });
}

function updatePreview() {
    const base = Number(document.getElementById('baseSalary').value) || 0;
    const kpi = Number(document.getElementById('kpi').value) || 0;
    const bonus = Number(document.getElementById('bonus').value) || 0;
    const fine = Number(document.getElementById('fine').value) || 0;
    const overtime = Number(document.getElementById('overtime').value) || 0;

    const total = calculateSalary(base, kpi, bonus, fine, overtime);
    document.getElementById('preview-total').textContent = `$${total.toLocaleString()}`;
}


/* --- Helpers --- */
function toggleNotifications() {
    document.getElementById('notif-dropdown').classList.toggle('active');
}

function addNotification(msg) {
    const list = document.getElementById('notif-list');
    const li = document.createElement('li');
    li.innerHTML = `<i class="fa-solid fa-circle-info notif-icon"></i> ${msg}`;
    list.prepend(li);
    // Beep or dot animation?
}

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
}

function getKPIColor(kpi) {
    if (kpi >= 100) return 'var(--success-color)';
    if (kpi >= 90) return 'var(--warning-color)';
    return 'var(--danger-color)';
}

function stringToColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = '#';
    for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xFF;
        color += ('00' + value.toString(16)).substr(-2);
    }
    return color;
}

function applyTranslations() {
    const dict = {
        'uz': {
            'menu_overview': 'Umumiy',
            'menu_employees': 'Xodimlar',
            'menu_compare': 'Taqqoslash',
            'menu_ai': 'AI Tahlil',
            'menu_logout': 'Chiqish',
            'menu_calc': 'Kalkulyator',
            'role_label': 'Sizning Rolingiz:',
            'welcome_text': 'Xush kelibsiz, bugungi statistika.',
            'stat_employees': 'Jami Xodimlar',
            'stat_payroll': 'Maosh Fondi',
            'stat_performance': 'Samaradorlik',
            'chart_salary': 'Maoshlar Taqsimoti',
            'chart_kpi': 'KPI Dinamikasi',
            'btn_add': 'Yangi Xodim',
            'col_employee': 'Xodim',
            'col_position': 'Lavozim',
            'col_hours': 'Soat (Overtime)',
            'col_base': 'Asosiy',
            'col_kpi': 'KPI %',
            'col_bonus_fine': 'Bonus / Jarima',
            'col_final': 'Jami',
            'col_actions': 'Amallar'
        },
        'en': {
            'menu_overview': 'Overview',
            'menu_employees': 'Employees',
            'menu_compare': 'Comparison',
            'menu_ai': 'AI Analysis',
            'menu_logout': 'Logout',
            'menu_calc': 'Calculator',
            'role_label': 'Your Role:',
            'welcome_text': 'Welcome, today\'s statistics.',
            'stat_employees': 'Total Employees',
            'stat_payroll': 'Total Payroll',
            'stat_performance': 'Performance',
            'chart_salary': 'Salary Distribution',
            'chart_kpi': 'KPI Dynamics',
            'btn_add': 'Add Employee',
            'col_employee': 'Employee',
            'col_position': 'Position',
            'col_hours': 'Hours (Overtime)',
            'col_base': 'Base',
            'col_kpi': 'KPI %',
            'col_bonus_fine': 'Bonus / Fine',
            'col_final': 'Total',
            'col_actions': 'Actions'
        },
        'ru': {
            'menu_overview': 'Обзор',
            'menu_employees': 'Сотрудники',
            'menu_compare': 'Сравнение',
            'menu_ai': 'AI Анализ',
            'menu_logout': 'Выход',
            'menu_calc': 'Калькулятор',
            'role_label': 'Ваша Роль:',
            'welcome_text': 'Добро пожаловать, статистика.',
            'stat_employees': 'Всего сотрудников',
            'stat_payroll': 'Зарплатный фонд',
            'stat_performance': 'Эффективность',
            'chart_salary': 'Распределение зарплат',
            'chart_kpi': 'Динамика KPI',
            'btn_add': 'Добавить',
            'col_employee': 'Сотрудник',
            'col_position': 'Должность',
            'col_hours': 'Часы (Переработка)',
            'col_base': 'Оклад',
            'col_kpi': 'KPI %',
            'col_bonus_fine': 'Бонус / Штраф',
            'col_final': 'Итого',
            'col_actions': 'Действия'
        }
    };

    const lang = state.currentLang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[lang] && dict[lang][key]) {
            el.textContent = dict[lang][key];
        }
    });
}

function animateValue(id, start, end, duration) {
    if (start === end) return;
    const range = end - start;
    let current = start;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor(duration / range));
    const obj = document.getElementById(id);
    const timer = setInterval(function () {
        current += increment;
        obj.innerHTML = current;
        if (current == end) {
            clearInterval(timer);
        }
    }, stepTime);
}

/* --- Calculator Logic --- */
/* --- Calculator Logic --- */
function calculateLiveSalary() {
    const base = parseFloat(document.getElementById('calc-base').value) || 0;
    const kpi = parseFloat(document.getElementById('calc-kpi').value) || 0;
    const bonus = parseFloat(document.getElementById('calc-bonus').value) || 0;
    const fine = parseFloat(document.getElementById('calc-fine').value) || 0;
    const hours = parseFloat(document.getElementById('calc-hours').value) || 0;
    const overtime = parseFloat(document.getElementById('calc-overtime').value) || 0;

    // Calculation
    // Base is usually for 100% KPI? Or Base + (Base * KPI/100)?
    // Let's stick to the formula used: Base + (Base * KPI/100) + Bonus - Fine + Overtime
    const kpiAmount = base * (kpi / 100);
    const weeklyHours = 160;
    const hourlyRate = base / weeklyHours;
    const overtimePay = overtime * hourlyRate * 1.5;

    const total = base + kpiAmount + bonus - fine + overtimePay;

    document.getElementById('calc-result').innerText = '$' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // Update Formula Hint
    document.getElementById('calc-formula').innerText =
        `Formula: ${base} + ${kpiAmount.toFixed(0)} (KPI) + ${bonus} - ${fine} + ${overtimePay.toFixed(0)} (OT) = ${total.toFixed(0)}`;
}


/* --- FIXED OFFLINE CHAT --- */
async function handleAIChatOffline(e) {
    e.preventDefault();
    const input = document.getElementById('ai-input');
    const message = input.value.trim();
    if (!message) return;

    addChatMessage(message, 'user');
    input.value = '';

    const loadingId = addChatMessage('Tahlil qilinmoqda... (Internal)', 'ai', true);

    setTimeout(() => {
        try {
            const context = {
                employees: getFilteredData(),
                totalPayroll: document.getElementById('total-payroll').innerText,
                avgKPI: document.getElementById('avg-kpi').innerText
            };
            const response = generateLocalResponse(message, context);
            updateChatMessage(loadingId, response);
        } catch (error) {
            updateChatMessage(loadingId, 'Tizim xatosi.');
        }
    }, 800);
}
