/* =========================================================================
   BUDGETWISE TRACKER - CORE APPLICATION ENGINE (SUPABASE CLOUD DATABASE)
   ========================================================================= */

// 1. SUPABASE CLOUD CLIENT CONFIGURATION
const SUPABASE_URL = 'https://mdfoottifwsoqziqnkdt.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_iebb4o67j8AD9RpdUEVZ6g_lHixw5TC';

const supabaseClient = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;

// 2. CONSTANTS, DEFAULT CATEGORIES & APPLICATION STATE
const PREFS_STORAGE_KEY = 'budgetwise_prefs';

const DEFAULT_CATEGORIES_SEED = [
    { type: 'EXPENSE', name: 'Food',             icon: 'fa-solid fa-utensils',         color: '#0d9488', is_default: true },
    { type: 'EXPENSE', name: 'Transportation',   icon: 'fa-solid fa-bus',              color: '#d97706', is_default: true },
    { type: 'EXPENSE', name: 'Shopping',         icon: 'fa-solid fa-cart-shopping',    color: '#ea580c', is_default: true },
    { type: 'EXPENSE', name: 'School Supplies',  icon: 'fa-solid fa-book-open',        color: '#4f46e5', is_default: true },
    { type: 'EXPENSE', name: 'Personal Needs',   icon: 'fa-solid fa-bag-shopping',     color: '#9333ea', is_default: true },
    { type: 'EXPENSE', name: 'Others',           icon: 'fa-solid fa-tag',              color: '#64748b', is_default: true },
    { type: 'INCOME',  name: 'Allowance',        icon: 'fa-solid fa-wallet',           color: '#059669', is_default: true },
    { type: 'INCOME',  name: 'Salary',           icon: 'fa-solid fa-building-columns', color: '#10b981', is_default: true },
    { type: 'INCOME',  name: 'Scholarship',      icon: 'fa-solid fa-landmark',         color: '#0284c7', is_default: true },
    { type: 'INCOME',  name: 'Additional Money', icon: 'fa-solid fa-coins',            color: '#16a34a', is_default: true },
    { type: 'INCOME',  name: 'Others',           icon: 'fa-solid fa-tag',              color: '#64748b', is_default: true }
];

const CATEGORY_ICON_OPTIONS = [
    'fa-solid fa-utensils',
    'fa-solid fa-mug-hot',
    'fa-solid fa-bus',
    'fa-solid fa-car',
    'fa-solid fa-cart-shopping',
    'fa-solid fa-bag-shopping',
    'fa-solid fa-book-open',
    'fa-solid fa-graduation-cap',
    'fa-solid fa-house',
    'fa-solid fa-bolt',
    'fa-solid fa-mobile-screen',
    'fa-solid fa-heart-pulse',
    'fa-solid fa-gamepad',
    'fa-solid fa-film',
    'fa-solid fa-dumbbell',
    'fa-solid fa-shirt',
    'fa-solid fa-gift',
    'fa-solid fa-plane',
    'fa-solid fa-wallet',
    'fa-solid fa-building-columns',
    'fa-solid fa-landmark',
    'fa-solid fa-coins',
    'fa-solid fa-briefcase',
    'fa-solid fa-tag'
];

const CATEGORY_COLOR_SWATCHES = [
    '#0d9488', '#059669', '#10b981', '#16a34a',
    '#0284c7', '#2563eb', '#4f46e5', '#7c3aed',
    '#9333ea', '#db2777', '#e11d48', '#ea580c',
    '#d97706', '#64748b'
];

const categoryConfig = {
    'Food':             { icon: 'fa-solid fa-utensils',         color: '#0d9488' },
    'Transportation':   { icon: 'fa-solid fa-bus',              color: '#d97706' },
    'Shopping':         { icon: 'fa-solid fa-cart-shopping',    color: '#ea580c' },
    'School Supplies':  { icon: 'fa-solid fa-book-open',        color: '#4f46e5' },
    'Personal Needs':   { icon: 'fa-solid fa-bag-shopping',     color: '#9333ea' },
    'Allowance':        { icon: 'fa-solid fa-wallet',           color: '#059669' },
    'Additional Money': { icon: 'fa-solid fa-coins',            color: '#16a34a' },
    'Income':           { icon: 'fa-solid fa-building-columns', color: '#059669' },
    'Salary':           { icon: 'fa-solid fa-building-columns', color: '#10b981' },
    'Scholarship':      { icon: 'fa-solid fa-landmark',         color: '#0284c7' },
    'Other Income':     { icon: 'fa-solid fa-wallet',           color: '#059669' },
    'Others':           { icon: 'fa-solid fa-tag',              color: '#64748b' }
};

const GENDER_LABELS = {
    'male': 'Male',
    'female': 'Female',
    'non_binary': 'Non-binary',
    'prefer_not_to_say': 'Prefer not to say'
};

const tabTitles = {
    'home': 'Dashboard Overview',
    'planner': 'Budget Planner & Categories',
    'add': 'Add New Transaction Record',
    'transactions': 'Transactions',
    'analytics': 'Financial Analytics & AI Insights',
    'profile': 'Profile & Settings'
};

const MONTH_SHORT_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HOME_RECENT_LIMIT = 6;

const initialNow = new Date();
let authMode = 'LOGIN';
let currentUser = null; // { id, name, nickname, email, avatarUrl, gender }
let activeSessionUserId = null;
let activeTab = 'home';

// Persisted app preferences (synced between localStorage & Supabase profiles)
let userPrefs = {
    theme: 'light',       // 'light' | 'dark'
    fontSize: 'medium',   // 'small' | 'medium' | 'large' | 'xl'
    showBalance: true,
    balanceMode: 'total'  // 'monthly' | 'total'
};
let pendingAvatarDataUrl = null;

// Core cloud-synced datasets
let userCategories = DEFAULT_CATEGORIES_SEED.map((c, idx) => ({ id: -(idx + 1), ...c }));
let transactions = [];
let isFetchingInitialData = false;

// Home monthly balance state (when balanceMode === 'monthly')
let homeYear = initialNow.getFullYear();
let homeMonth = initialNow.getMonth() + 1;

// Per-month Planner state (Phase 2 & 3)
let plannerYear = initialNow.getFullYear();
let plannerMonth = initialNow.getMonth() + 1;
let plannerViewMode = 'MONTHLY'; // 'MONTHLY' | 'ALL_TIME'
let monthlyBudgets = {}; // { 'YYYY-MM': { [categoryName]: number } }
let unlockedEmptyMonths = new Set();
let plannerCategoryTab = 'EXPENSE';

// Transactions page state (Phase 4 from prior sprint + Donut)
let selectedYear = initialNow.getFullYear();
let selectedMonth = initialNow.getMonth() + 1;
let monthlyTransactions = [];
let isFetchingMonthly = false;
let monthlyFetchSeq = 0;
let activeTxFilter = 'EXPENSE'; // 'EXPENSE' | 'INCOME'
let txSearchQuery = '';
let currentDonutItems = [];
let currentDonutMeta = { label: 'Total Expense', totalText: '₱0.00', countText: '0 transactions' };

// Analytics page state
let analyticsType = 'EXPENSE';
let analyticsYear = initialNow.getFullYear();
let analyticsMonth = initialNow.getMonth() + 1;

// Add Entry, Edit Modal, Limit Warning & Impact Sheet state
let currentTxType = 'EXPENSE';
let editTxType = 'EXPENSE';
let pendingOverLimitEntry = null;
let lastImpactMonthKey = null;

let categoryModalState = {
    mode: 'ADD',
    editId: null,
    type: 'EXPENSE',
    icon: 'fa-solid fa-tag',
    color: '#0d9488',
    source: 'planner'
};
let pendingDeleteCategoryId = null;

// -------------------------------------------------------------------------
// 3. SHARED UTILITIES, SAFE NON-NEGATIVE BALANCE & DATE HELPERS
// -------------------------------------------------------------------------
function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatPeso(amount) {
    return `₱${Number(amount || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}

function formatCompactPeso(amount) {
    const val = Number(amount || 0);
    if (val >= 1000000) return `₱${(val / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
    if (val >= 1000) return `₱${(val / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    return `₱${Math.round(val)}`;
}

/**
 * Phase 5: Non-negative balance helper used everywhere balance is displayed.
 * Clamps displayed balance at 0, separates overspent amount, and detects
 * budget exhausted (0) / overspent (< 0) / low balance (< 20% of income).
 */
function computeSafeBalanceState(incomeOrBudget, expense) {
    const totalIn = Math.max(0, Number(incomeOrBudget || 0));
    const totalOut = Math.max(0, Number(expense || 0));
    const rawNet = totalIn - totalOut;
    const clampedBalance = Math.max(0, rawNet);
    const overspentBy = rawNet < 0 ? Math.abs(rawNet) : 0;

    let status = 'healthy';
    let statusLabel = '';

    if (overspentBy > 0) {
        status = 'over';
        statusLabel = 'Budget fully used';
    } else if (rawNet === 0 && totalOut > 0) {
        status = 'exhausted';
        statusLabel = 'Budget fully used';
    } else if (totalIn > 0 && rawNet > 0 && (rawNet / totalIn) < 0.20) {
        status = 'low';
        statusLabel = 'Low balance';
    }

    return {
        totalIn,
        totalOut,
        rawNet,
        clampedBalance,
        overspentBy,
        status,
        statusLabel
    };
}

function getInitials(name) {
    const parts = String(name || 'SU').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'SU';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderAvatarHtml(avatarUrl, displayName) {
    if (avatarUrl) {
        return `<img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(displayName || 'User')} avatar" class="w-full h-full object-cover">`;
    }
    return `<span>${escapeHtml(getInitials(displayName))}</span>`;
}

function normalizeHexColor(hex) {
    const clean = String(hex || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : '#64748b';
}

function hexToRgba(hex, alpha = 0.14) {
    const valid = normalizeHexColor(hex);
    const r = parseInt(valid.slice(1, 3), 16);
    const g = parseInt(valid.slice(3, 5), 16);
    const b = parseInt(valid.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function parseLocalDate(dateStr) {
    const [year, month, day] = String(dateStr || '').split('-').map(Number);
    return new Date(year || 1970, (month || 1) - 1, day || 1);
}

function getMonthKey(year, month) {
    return `${year}-${String(month).padStart(2, '0')}`;
}

function formatMonthKeyLabel(monthKey) {
    const [y, m] = String(monthKey || '').split('-').map(Number);
    if (!y || !m) return monthKey || '';
    return `${MONTH_SHORT_NAMES[m - 1]} ${y}`;
}

function getPreviousMonthKey(year, month) {
    const prev = new Date(year, month - 2, 1);
    return getMonthKey(prev.getFullYear(), prev.getMonth() + 1);
}

function getMonthDateRange(year, month) {
    const paddedMonth = String(month).padStart(2, '0');
    const lastDay = new Date(year, month, 0).getDate();
    return {
        startOfMonth: `${year}-${paddedMonth}-01`,
        endOfMonth: `${year}-${paddedMonth}-${String(lastDay).padStart(2, '0')}`,
        daysInMonth: lastDay
    };
}

function getCategoriesByType(type) {
    return userCategories
        .filter(c => c.type === type)
        .sort((a, b) => {
            const aOthers = a.name.trim().toLowerCase() === 'others';
            const bOthers = b.name.trim().toLowerCase() === 'others';
            if (aOthers && !bOthers) return 1;
            if (!aOthers && bOthers) return -1;
            return a.name.localeCompare(b.name);
        });
}

function getCategoryStyle(categoryName, type) {
    const target = String(categoryName || '').trim().toLowerCase();

    let match = userCategories.find(
        c => (!type || c.type === type) && c.name.trim().toLowerCase() === target
    );
    if (!match) {
        match = userCategories.find(c => c.name.trim().toLowerCase() === target);
    }

    if (match) {
        const color = normalizeHexColor(match.color);
        return {
            icon: match.icon || 'fa-solid fa-tag',
            color,
            bgRgba: hexToRgba(color, 0.14)
        };
    }

    const staticKey = Object.keys(categoryConfig).find(k => k.toLowerCase() === target);
    if (staticKey) {
        const cfg = categoryConfig[staticKey];
        return {
            icon: cfg.icon,
            color: cfg.color,
            bgRgba: hexToRgba(cfg.color, 0.14)
        };
    }

    const fallbackColor = type === 'INCOME' ? '#059669' : '#64748b';
    return {
        icon: type === 'INCOME' ? 'fa-solid fa-wallet' : 'fa-solid fa-tag',
        color: fallbackColor,
        bgRgba: hexToRgba(fallbackColor, 0.14)
    };
}

function sortTransactions(list) {
    return list.sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return Number(b.id) - Number(a.id);
    });
}

function mapTransactionRow(row) {
    return {
        id: Number(row.id),
        type: row.type,
        amount: Number(row.amount),
        category: row.category,
        date: row.tx_date,
        desc: row.description || row.category
    };
}

function mapCategoryRow(row) {
    return {
        id: Number(row.id),
        type: row.type,
        name: row.name,
        icon: row.icon || 'fa-solid fa-tag',
        color: normalizeHexColor(row.color),
        is_default: Boolean(row.is_default)
    };
}

function aggregateByCategory(list, type) {
    const filtered = list.filter(t => !type || t.type === type);
    const map = new Map();
    let grandTotal = 0;

    filtered.forEach(t => {
        const key = t.category || 'Others';
        grandTotal += t.amount;
        if (!map.has(key)) {
            map.set(key, { category: key, total: 0, count: 0 });
        }
        const entry = map.get(key);
        entry.total += t.amount;
        entry.count += 1;
    });

    return Array.from(map.values())
        .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category))
        .map(item => ({
            ...item,
            percentage: grandTotal > 0 ? (item.total / grandTotal) * 100 : 0,
            style: getCategoryStyle(item.category, type)
        }));
}

function buildMonthOptionsHtml(currentYear, currentMonth) {
    const monthKeys = new Set();
    const today = new Date();

    for (let offset = -24; offset <= 6; offset++) {
        const d = new Date(today.getFullYear(), today.getMonth() + offset, 1);
        monthKeys.add(getMonthKey(d.getFullYear(), d.getMonth() + 1));
    }

    transactions.forEach(t => {
        if (t.date && t.date.length >= 7) {
            monthKeys.add(t.date.slice(0, 7));
        }
    });
    Object.keys(monthlyBudgets).forEach(mk => monthKeys.add(mk));
    monthKeys.add(getMonthKey(currentYear, currentMonth));

    const sortedKeys = Array.from(monthKeys).sort((a, b) => b.localeCompare(a));
    const activeKey = getMonthKey(currentYear, currentMonth);

    return sortedKeys.map(key => {
        const [y, m] = key.split('-').map(Number);
        const label = `${y} ${MONTH_SHORT_NAMES[(m || 1) - 1]}`;
        return `<option value="${key}" ${key === activeKey ? 'selected' : ''}>${label}</option>`;
    }).join('');
}

function groupTransactionsByDate(list) {
    const groupsMap = new Map();

    sortTransactions([...list]).forEach(tx => {
        if (!groupsMap.has(tx.date)) {
            const localDate = parseLocalDate(tx.date);
            const label = localDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const weekday = localDate.toLocaleDateString('en-US', { weekday: 'long' });

            groupsMap.set(tx.date, {
                date: tx.date,
                label,
                weekday,
                totalIncome: 0,
                totalExpense: 0,
                items: []
            });
        }

        const group = groupsMap.get(tx.date);
        if (tx.type === 'INCOME') {
            group.totalIncome += tx.amount;
        } else {
            group.totalExpense += tx.amount;
        }
        group.items.push(tx);
    });

    return Array.from(groupsMap.values()).sort((a, b) => b.date.localeCompare(a.date));
}

function setCloudStatus(state, label) {
    const badge = document.getElementById('cloudSyncBadge');
    if (!badge) return;

    if (state === 'syncing') {
        badge.innerHTML = `<i class="fa-solid fa-arrows-rotate fa-spin text-amber-300 lg:text-amber-600"></i><span>${escapeHtml(label || 'Syncing...')}</span>`;
    } else if (state === 'error') {
        badge.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-rose-300 lg:text-rose-600"></i><span>${escapeHtml(label || 'Sync Error')}</span>`;
    } else {
        badge.innerHTML = `<i class="fa-solid fa-cloud text-emerald-300 lg:text-emerald-600"></i><span>${escapeHtml(label || 'Cloud Synced')}</span>`;
    }
}

function showAuthError(message) {
    const errorBox = document.getElementById('authErrorMsg');
    const successBox = document.getElementById('authSuccessMsg');
    successBox.classList.add('hidden');
    errorBox.innerText = message;
    errorBox.classList.remove('hidden');
}

function showAuthSuccess(message) {
    const errorBox = document.getElementById('authErrorMsg');
    const successBox = document.getElementById('authSuccessMsg');
    errorBox.classList.add('hidden');
    successBox.innerText = message;
    successBox.classList.remove('hidden');
}

function clearAuthMessages() {
    document.getElementById('authErrorMsg').classList.add('hidden');
    document.getElementById('authSuccessMsg').classList.add('hidden');
}

// -------------------------------------------------------------------------
// 4. PHASE 1: PROFILE, THEME, FONT SIZE & HOMEPAGE PREFERENCES
// -------------------------------------------------------------------------
function loadLocalPreferences() {
    try {
        const raw = localStorage.getItem(PREFS_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
            if (parsed.theme === 'light' || parsed.theme === 'dark') userPrefs.theme = parsed.theme;
            if (['small', 'medium', 'large', 'xl'].includes(parsed.fontSize)) userPrefs.fontSize = parsed.fontSize;
            if (typeof parsed.showBalance === 'boolean') userPrefs.showBalance = parsed.showBalance;
            if (parsed.balanceMode === 'monthly' || parsed.balanceMode === 'total') userPrefs.balanceMode = parsed.balanceMode;
        }
    } catch (e) {
        console.warn('Could not read saved preferences:', e);
    }
}

function persistLocalPreferences() {
    try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(userPrefs));
    } catch (e) {
        console.warn('Could not persist preferences locally:', e);
    }
}

async function persistPreferencesToCloud() {
    if (!currentUser || !supabaseClient) return;
    try {
        const { error } = await supabaseClient
            .from('profiles')
            .update({
                theme: userPrefs.theme,
                font_size: userPrefs.fontSize,
                show_balance: userPrefs.showBalance,
                balance_mode: userPrefs.balanceMode
            })
            .eq('id', currentUser.id);
        if (error) console.error('Failed to sync preferences to cloud:', error);
    } catch (err) {
        console.error('Preference cloud sync error:', err);
    }
}

function applyUserPreferences() {
    // 1. Theme
    const isDark = userPrefs.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-theme', userPrefs.theme);

    const lightBtn = document.getElementById('themeLightBtn');
    const darkBtn = document.getElementById('themeDarkBtn');
    if (lightBtn && darkBtn) {
        if (isDark) {
            darkBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition flex items-center justify-center gap-1.5';
            lightBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition flex items-center justify-center gap-1.5';
        } else {
            lightBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition flex items-center justify-center gap-1.5';
            darkBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition flex items-center justify-center gap-1.5';
        }
    }

    // 2. Font Size (4 levels)
    document.documentElement.setAttribute('data-font-size', userPrefs.fontSize);
    ['small', 'medium', 'large', 'xl'].forEach(level => {
        const btn = document.getElementById(`fontBtn-${level}`);
        if (!btn) return;
        if (level === userPrefs.fontSize) {
            btn.className = 'font-size-btn py-2 px-2 rounded-xl border border-emerald-600 bg-emerald-50 text-xs font-bold text-[#0B6B4F] transition';
        } else {
            btn.className = 'font-size-btn py-2 px-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:border-emerald-300 transition';
        }
    });

    // 3. Show/Hide Balance Toggle
    const switchEl = document.getElementById('settingShowBalanceToggle');
    if (switchEl) {
        switchEl.classList.toggle('is-on', userPrefs.showBalance);
        switchEl.setAttribute('aria-checked', userPrefs.showBalance ? 'true' : 'false');
    }

    const eyeIcon = document.getElementById('homeBalanceEyeIcon');
    if (eyeIcon) {
        eyeIcon.className = userPrefs.showBalance ? 'fa-solid fa-eye text-xs' : 'fa-solid fa-eye-slash text-xs';
    }

    // 4. Balance Display Mode (Monthly vs Total)
    const monthlyBtn = document.getElementById('balanceModeMonthlyBtn');
    const totalBtn = document.getElementById('balanceModeTotalBtn');
    if (monthlyBtn && totalBtn) {
        if (userPrefs.balanceMode === 'monthly') {
            monthlyBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            totalBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        } else {
            totalBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            monthlyBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        }
    }
}

function setThemePreference(theme) {
    userPrefs.theme = theme === 'dark' ? 'dark' : 'light';
    applyUserPreferences();
    persistLocalPreferences();
    persistPreferencesToCloud();
}

function setFontSizePreference(size) {
    if (!['small', 'medium', 'large', 'xl'].includes(size)) return;
    userPrefs.fontSize = size;
    applyUserPreferences();
    persistLocalPreferences();
    persistPreferencesToCloud();
}

function toggleShowBalanceSetting() {
    userPrefs.showBalance = !userPrefs.showBalance;
    applyUserPreferences();
    persistLocalPreferences();
    persistPreferencesToCloud();
    renderHomeBalance();
}

function setBalanceModePreference(mode) {
    userPrefs.balanceMode = mode === 'monthly' ? 'monthly' : 'total';
    applyUserPreferences();
    persistLocalPreferences();
    persistPreferencesToCloud();
    renderHomeBalance();
}

function handleHomeMonthChange(monthKey) {
    if (!monthKey) return;
    const [y, m] = monthKey.split('-').map(Number);
    if (!y || !m) return;
    homeYear = y;
    homeMonth = m;
    renderHomeBalance();
}

function updateUserLabels() {
    if (!currentUser) return;
    const displayName = currentUser.nickname || currentUser.name || 'Student User';

    const sidebarName = document.getElementById('sidebarUserName');
    const sidebarEmail = document.getElementById('sidebarUserEmail');
    const mobileLabel = document.getElementById('mobileUserLabel');
    const sidebarAvatar = document.getElementById('sidebarUserAvatar');
    const headerAvatar = document.getElementById('headerProfileAvatar');

    if (sidebarName) sidebarName.innerText = displayName;
    if (sidebarEmail) sidebarEmail.innerText = currentUser.email || '';
    if (mobileLabel) mobileLabel.innerText = `Hi, ${displayName}`;
    if (sidebarAvatar) sidebarAvatar.innerHTML = renderAvatarHtml(currentUser.avatarUrl, displayName);
    if (headerAvatar) headerAvatar.innerHTML = renderAvatarHtml(currentUser.avatarUrl, displayName);
}

function renderProfileScreen() {
    if (!currentUser) return;
    const displayName = currentUser.nickname || currentUser.name || 'Student User';
    pendingAvatarDataUrl = currentUser.avatarUrl || null;

    const headerAvatar = document.getElementById('profileHeaderAvatar');
    const nickDisp = document.getElementById('profileDisplayNickname');
    const emailDisp = document.getElementById('profileDisplayEmail');
    const genderDisp = document.getElementById('profileDisplayGender');
    const nickInput = document.getElementById('profileNicknameInput');
    const emailInput = document.getElementById('profileEmailInput');
    const genderSelect = document.getElementById('profileGenderSelect');
    const removeBtn = document.getElementById('removeAvatarBtn');

    if (headerAvatar) headerAvatar.innerHTML = renderAvatarHtml(pendingAvatarDataUrl, displayName);
    if (nickDisp) nickDisp.innerText = displayName;
    if (emailDisp) emailDisp.innerText = currentUser.email || '';
    if (genderDisp) genderDisp.innerText = GENDER_LABELS[currentUser.gender] || 'Prefer not to say';

    if (nickInput) nickInput.value = displayName;
    if (emailInput) emailInput.value = currentUser.email || '';
    if (genderSelect) genderSelect.value = currentUser.gender || 'prefer_not_to_say';
    if (removeBtn) removeBtn.classList.toggle('hidden', !pendingAvatarDataUrl);

    applyUserPreferences();
}

function handleAvatarUpload(event) {
    const file = event && event.target && event.target.files ? event.target.files[0] : null;
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showProfileFeedback('profileSaveMsg', 'Please select a valid image file.', true);
        return;
    }

    const reader = new FileReader();
    reader.onload = function (loadEvent) {
        const img = new Image();
        img.onload = function () {
            const size = 160;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');

            const minDim = Math.min(img.width, img.height);
            const sx = (img.width - minDim) / 2;
            const sy = (img.height - minDim) / 2;
            ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

            pendingAvatarDataUrl = canvas.toDataURL('image/jpeg', 0.82);
            const displayName = (document.getElementById('profileNicknameInput')?.value || currentUser?.nickname || 'SU').trim();
            const headerAvatar = document.getElementById('profileHeaderAvatar');
            if (headerAvatar) headerAvatar.innerHTML = renderAvatarHtml(pendingAvatarDataUrl, displayName);
            const removeBtn = document.getElementById('removeAvatarBtn');
            if (removeBtn) removeBtn.classList.remove('hidden');
            showProfileFeedback('profileSaveMsg', 'Photo ready — click Save Profile to apply.', false);
        };
        img.src = loadEvent.target.result;
    };
    reader.readAsDataURL(file);
}

function removeProfileAvatar() {
    pendingAvatarDataUrl = null;
    const input = document.getElementById('profileAvatarInput');
    if (input) input.value = '';
    const displayName = (document.getElementById('profileNicknameInput')?.value || currentUser?.nickname || 'SU').trim();
    const headerAvatar = document.getElementById('profileHeaderAvatar');
    if (headerAvatar) headerAvatar.innerHTML = renderAvatarHtml(null, displayName);
    const removeBtn = document.getElementById('removeAvatarBtn');
    if (removeBtn) removeBtn.classList.add('hidden');
}

function showProfileFeedback(elementId, message, isError) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (!message) {
        el.classList.add('hidden');
        el.innerText = '';
        return;
    }
    el.innerText = message;
    el.className = `text-xs font-semibold ${isError ? 'text-rose-600' : 'text-emerald-600'}`;
    el.classList.remove('hidden');
}

async function handleSaveProfile(e) {
    e.preventDefault();
    if (!currentUser || !supabaseClient) return;

    const nickname = (document.getElementById('profileNicknameInput')?.value || '').trim();
    const email = (document.getElementById('profileEmailInput')?.value || '').trim().toLowerCase();
    const gender = document.getElementById('profileGenderSelect')?.value || 'prefer_not_to_say';
    const saveBtn = document.getElementById('saveProfileBtn');

    showProfileFeedback('profileSaveMsg', '', false);

    if (!nickname) {
        showProfileFeedback('profileSaveMsg', 'Nickname cannot be empty.', true);
        return;
    }
    if (!email || !email.includes('@')) {
        showProfileFeedback('profileSaveMsg', 'Please enter a valid email address.', true);
        return;
    }

    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Saving...`;
    }
    setCloudStatus('syncing', 'Saving profile...');

    try {
        const emailChanged = email !== (currentUser.email || '').toLowerCase();

        const { error: profileErr } = await supabaseClient
            .from('profiles')
            .upsert({
                id: currentUser.id,
                full_name: nickname,
                nickname,
                email,
                avatar_url: pendingAvatarDataUrl,
                gender,
                theme: userPrefs.theme,
                font_size: userPrefs.fontSize,
                show_balance: userPrefs.showBalance,
                balance_mode: userPrefs.balanceMode
            }, { onConflict: 'id' });

        if (profileErr) throw profileErr;

        if (supabaseClient.auth && typeof supabaseClient.auth.updateUser === 'function') {
            const authPayload = emailChanged
                ? { email, data: { full_name: nickname } }
                : { data: { full_name: nickname } };
            const { error: authErr } = await supabaseClient.auth.updateUser(authPayload);
            if (authErr) throw authErr;
        }

        currentUser.name = nickname;
        currentUser.nickname = nickname;
        currentUser.email = email;
        currentUser.avatarUrl = pendingAvatarDataUrl;
        currentUser.gender = gender;

        updateUserLabels();
        renderProfileScreen();
        setCloudStatus('synced', 'Cloud Synced');

        showProfileFeedback(
            'profileSaveMsg',
            emailChanged
                ? 'Profile updated! If email confirmation is enabled, confirm your new email address via inbox.'
                : 'Profile saved successfully!',
            false
        );
    } catch (err) {
        console.error('Failed to save profile:', err);
        setCloudStatus('error', 'Save Failed');
        showProfileFeedback('profileSaveMsg', err.message || 'Could not save profile.', true);
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerText = 'Save Profile';
        }
    }
}

async function handleChangePassword(e) {
    e.preventDefault();
    if (!currentUser || !supabaseClient) return;

    const currentPwd = document.getElementById('pwdCurrentInput')?.value || '';
    const newPwd = document.getElementById('pwdNewInput')?.value || '';
    const confirmPwd = document.getElementById('pwdConfirmInput')?.value || '';
    const btn = document.getElementById('changePasswordBtn');

    showProfileFeedback('passwordChangeMsg', '', false);

    if (!currentPwd) {
        showProfileFeedback('passwordChangeMsg', 'Please enter your current password.', true);
        return;
    }
    if (newPwd.length < 6) {
        showProfileFeedback('passwordChangeMsg', 'New password must be at least 6 characters.', true);
        return;
    }
    if (newPwd !== confirmPwd) {
        showProfileFeedback('passwordChangeMsg', 'New password and confirmation do not match.', true);
        return;
    }
    if (newPwd === currentPwd) {
        showProfileFeedback('passwordChangeMsg', 'New password must be different from your current password.', true);
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Updating...`;
    }

    try {
        // Verify current password first
        const { error: verifyErr } = await supabaseClient.auth.signInWithPassword({
            email: currentUser.email,
            password: currentPwd
        });
        if (verifyErr) {
            showProfileFeedback('passwordChangeMsg', 'Current password is incorrect.', true);
            return;
        }

        const { error: updateErr } = await supabaseClient.auth.updateUser({ password: newPwd });
        if (updateErr) throw updateErr;

        document.getElementById('changePasswordForm').reset();
        showProfileFeedback('passwordChangeMsg', 'Password updated successfully!', false);
    } catch (err) {
        console.error('Password change error:', err);
        showProfileFeedback('passwordChangeMsg', err.message || 'Could not update password.', true);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerText = 'Update Password';
        }
    }
}

// -------------------------------------------------------------------------
// 5. REUSABLE TRANSACTION UI COMPONENTS
// -------------------------------------------------------------------------
function renderDateGroupHeader(group) {
    const totals = [];
    if (group.totalExpense > 0) {
        totals.push(`<span>Expenses: <strong class="font-semibold text-slate-600">${formatPeso(group.totalExpense)}</strong></span>`);
    }
    if (group.totalIncome > 0) {
        totals.push(`<span>Income: <strong class="font-semibold text-slate-600">${formatPeso(group.totalIncome)}</strong></span>`);
    }

    return `
        <div class="date-group-header px-4 md:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-b border-slate-200/70">
            <span class="font-semibold text-slate-600">${escapeHtml(group.label)} <span class="mx-1 text-slate-400">·</span> ${escapeHtml(group.weekday)}</span>
            <div class="flex items-center gap-3 text-[11px] md:text-xs text-slate-500 tabular-nums">
                ${totals.join('')}
            </div>
        </div>
    `;
}

function renderTransactionRow(tx) {
    const style = getCategoryStyle(tx.category, tx.type);
    const isIncome = tx.type === 'INCOME';
    const cleanDesc = (tx.desc || '').trim();
    const note = cleanDesc && cleanDesc.toLowerCase() !== (tx.category || '').trim().toLowerCase()
        ? cleanDesc
        : '';
    const amountPrefix = isIncome ? '+' : '-';
    const amountColor = isIncome ? 'text-emerald-600' : 'text-rose-600';

    return `
        <div
            role="button"
            tabindex="0"
            onclick="openEditModal(${Number(tx.id)})"
            onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openEditModal(${Number(tx.id)}); }"
            class="tx-row px-4 md:px-6 py-3.5 flex items-center justify-between gap-3.5 cursor-pointer transition-colors"
        >
            <div class="flex items-center gap-3.5 min-w-0 flex-1">
                <div class="w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center flex-shrink-0" style="background-color: ${style.bgRgba}; color: ${style.color};">
                    <i class="${escapeHtml(style.icon)} text-sm md:text-base"></i>
                </div>
                <div class="min-w-0 flex-1">
                    <p class="text-sm font-semibold text-slate-800 truncate" title="${escapeHtml(tx.category)}">${escapeHtml(tx.category)}</p>
                    ${note ? `<p class="text-xs text-slate-400 truncate mt-0.5" title="${escapeHtml(note)}">${escapeHtml(note)}</p>` : ''}
                </div>
            </div>
            <div class="flex-shrink-0 text-right">
                <span class="text-sm md:text-[15px] font-bold ${amountColor} tabular-nums">
                    ${amountPrefix}${formatPeso(tx.amount)}
                </span>
            </div>
        </div>
    `;
}

function renderTransactionSkeleton(rowCount = 4) {
    const rowsHtml = Array.from({ length: rowCount }).map(() => `
        <div class="px-4 md:px-6 py-3.5 flex items-center justify-between gap-3.5">
            <div class="flex items-center gap-3.5 flex-1 min-w-0">
                <div class="w-10 h-10 md:w-11 md:h-11 rounded-full skeleton-shimmer flex-shrink-0"></div>
                <div class="space-y-2 flex-1 max-w-[200px]">
                    <div class="h-3.5 w-28 rounded-md skeleton-shimmer"></div>
                    <div class="h-2.5 w-40 rounded-md skeleton-shimmer"></div>
                </div>
            </div>
            <div class="h-4 w-20 rounded-md skeleton-shimmer flex-shrink-0"></div>
        </div>
    `).join('');

    return `
        <div>
            <div class="date-group-header px-4 md:px-6 py-2.5 flex items-center justify-between border-b border-slate-200/70">
                <div class="h-3 w-32 rounded skeleton-shimmer"></div>
                <div class="h-3 w-28 rounded skeleton-shimmer"></div>
            </div>
            <div class="divide-y divide-slate-100">${rowsHtml}</div>
        </div>
    `;
}

function renderEmptyTransactionsState({ title, subtitle, showClearFilters = false }) {
    return `
        <div class="px-6 py-12 text-center flex flex-col items-center justify-center">
            <div class="w-16 h-16 rounded-2xl bg-emerald-50 text-[#0B6B4F] flex items-center justify-center mb-4 border border-emerald-100">
                <i class="fa-solid fa-receipt text-2xl"></i>
            </div>
            <h4 class="text-sm md:text-base font-bold text-slate-700">${escapeHtml(title)}</h4>
            <p class="text-xs text-slate-400 mt-1 max-w-xs">${escapeHtml(subtitle)}</p>
            <div class="mt-5 flex items-center justify-center gap-2.5 flex-wrap">
                ${showClearFilters ? `
                    <button type="button" onclick="resetTransactionFilters()" class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-semibold text-xs transition">
                        Clear Filters
                    </button>
                ` : ''}
                <button type="button" onclick="switchTab('add')" class="bg-[#0B6B4F] hover:bg-emerald-900 text-white px-5 py-2.5 rounded-xl font-semibold text-xs shadow-sm transition inline-flex items-center gap-2">
                    <i class="fa-solid fa-circle-plus"></i>
                    <span>Add Transaction</span>
                </button>
            </div>
        </div>
    `;
}

function renderGroupedTransactions(container, list, emptyOptions) {
    if (!container) return;

    if (!list || list.length === 0) {
        container.innerHTML = renderEmptyTransactionsState(emptyOptions);
        return;
    }

    const groups = groupTransactionsByDate(list);
    container.innerHTML = groups.map(group => `
        <div class="border-b border-slate-100 last:border-b-0">
            ${renderDateGroupHeader(group)}
            <div class="divide-y divide-slate-100">
                ${group.items.map(renderTransactionRow).join('')}
            </div>
        </div>
    `).join('');
}

// -------------------------------------------------------------------------
// 6. CUSTOM CATEGORY MANAGEMENT (CLOUD CRUD + REASSIGNMENT TO "OTHERS")
// -------------------------------------------------------------------------
function switchPlannerCategoryTab(type) {
    plannerCategoryTab = type;
    const expBtn = document.getElementById('plannerCatTabExpense');
    const incBtn = document.getElementById('plannerCatTabIncome');
    if (expBtn && incBtn) {
        if (type === 'EXPENSE') {
            expBtn.className = 'px-3.5 py-1.5 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            incBtn.className = 'px-3.5 py-1.5 text-xs font-bold rounded-lg text-slate-500 transition';
        } else {
            incBtn.className = 'px-3.5 py-1.5 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            expBtn.className = 'px-3.5 py-1.5 text-xs font-bold rounded-lg text-slate-500 transition';
        }
    }
    renderPlannerCategoryManager();
}

function openCategoryManagerFromEntry(type) {
    switchPlannerCategoryTab(type || currentTxType);
    switchTab('planner');
    setTimeout(() => {
        const listEl = document.getElementById('plannerCategoryManagerList');
        if (listEl) listEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
}

function renderCategoryModalPickers() {
    const colorWrap = document.getElementById('catColorSwatches');
    const iconWrap = document.getElementById('catIconGrid');

    if (colorWrap) {
        colorWrap.innerHTML = CATEGORY_COLOR_SWATCHES.map(hex => {
            const active = categoryModalState.color.toLowerCase() === hex.toLowerCase();
            return `
                <button
                    type="button"
                    onclick="selectCategoryColor('${hex}')"
                    title="${hex}"
                    aria-label="Select color ${hex}"
                    class="w-8 h-8 rounded-full flex items-center justify-center transition ${active ? 'ring-2 ring-offset-2 ring-slate-800 scale-105' : 'hover:scale-105'}"
                    style="background-color: ${hex};"
                >
                    ${active ? '<i class="fa-solid fa-check text-white text-[10px]"></i>' : ''}
                </button>
            `;
        }).join('');
    }

    if (iconWrap) {
        iconWrap.innerHTML = CATEGORY_ICON_OPTIONS.map(iconClass => {
            const active = categoryModalState.icon === iconClass;
            return `
                <button
                    type="button"
                    onclick="selectCategoryIcon('${iconClass}')"
                    aria-label="Select icon ${iconClass}"
                    class="h-10 rounded-xl border flex items-center justify-center transition ${
                        active
                            ? 'border-[#0B6B4F] bg-emerald-50 text-[#0B6B4F] ring-2 ring-emerald-600/20'
                            : 'border-slate-200 bg-white text-slate-500 hover:border-emerald-300 hover:text-slate-700'
                    }"
                >
                    <i class="${iconClass} text-sm"></i>
                </button>
            `;
        }).join('');
    }
}

function updateCategoryPreview() {
    const nameInput = document.getElementById('catNameInput');
    const nameText = (nameInput ? nameInput.value.trim() : '') || 'Category Preview';
    const badge = document.getElementById('catPreviewBadge');
    const iconEl = document.getElementById('catPreviewIcon');
    const nameEl = document.getElementById('catPreviewName');
    const typeEl = document.getElementById('catPreviewType');

    if (badge) {
        badge.style.backgroundColor = hexToRgba(categoryModalState.color, 0.14);
        badge.style.color = categoryModalState.color;
    }
    if (iconEl) iconEl.className = `${categoryModalState.icon} text-base`;
    if (nameEl) nameEl.innerText = nameText;
    if (typeEl) typeEl.innerText = categoryModalState.type === 'INCOME' ? 'Income Category' : 'Expense Category';
}

function setCategoryModalType(type) {
    if (categoryModalState.mode === 'EDIT') return;
    categoryModalState.type = type;
    const expBtn = document.getElementById('catTypeExpenseBtn');
    const incBtn = document.getElementById('catTypeIncomeBtn');
    if (expBtn && incBtn) {
        if (type === 'EXPENSE') {
            expBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            incBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        } else {
            incBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            expBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        }
    }
    updateCategoryPreview();
}

function selectCategoryColor(hex) {
    categoryModalState.color = normalizeHexColor(hex);
    const customInput = document.getElementById('catCustomColorInput');
    if (customInput) customInput.value = categoryModalState.color;
    renderCategoryModalPickers();
    updateCategoryPreview();
}

function selectCategoryIcon(iconClass) {
    categoryModalState.icon = iconClass;
    renderCategoryModalPickers();
    updateCategoryPreview();
}

function showCategoryFormError(message) {
    const errEl = document.getElementById('catFormError');
    if (!errEl) return;
    if (!message) {
        errEl.classList.add('hidden');
        errEl.innerText = '';
    } else {
        errEl.innerText = message;
        errEl.classList.remove('hidden');
    }
}

function openCategoryModal(type = 'EXPENSE', source = 'planner', editCategoryId = null) {
    const existing = editCategoryId != null
        ? userCategories.find(c => c.id === Number(editCategoryId))
        : null;

    if (existing) {
        categoryModalState = {
            mode: 'EDIT',
            editId: existing.id,
            type: existing.type,
            icon: existing.icon || 'fa-solid fa-tag',
            color: normalizeHexColor(existing.color),
            source
        };
    } else {
        const defaultColor = type === 'INCOME' ? '#059669' : '#0d9488';
        const defaultIcon = type === 'INCOME' ? 'fa-solid fa-wallet' : 'fa-solid fa-tag';
        categoryModalState = {
            mode: 'ADD',
            editId: null,
            type: type === 'INCOME' ? 'INCOME' : 'EXPENSE',
            icon: defaultIcon,
            color: defaultColor,
            source
        };
    }

    const titleEl = document.getElementById('categoryModalTitle');
    const typeWrap = document.getElementById('catTypeToggleWrap');
    const nameInput = document.getElementById('catNameInput');
    const customColor = document.getElementById('catCustomColorInput');
    const saveBtn = document.getElementById('catSaveBtn');

    document.getElementById('catEditId').value = existing ? existing.id : '';
    if (nameInput) nameInput.value = existing ? existing.name : '';
    if (customColor) customColor.value = categoryModalState.color;
    if (titleEl) {
        titleEl.innerText = existing
            ? `Edit ${existing.type === 'INCOME' ? 'Income' : 'Expense'} Category`
            : 'New Custom Category';
    }
    if (saveBtn) saveBtn.innerText = existing ? 'Save Changes' : 'Create Category';

    if (typeWrap) {
        typeWrap.classList.toggle('opacity-60', Boolean(existing));
        typeWrap.classList.toggle('pointer-events-none', Boolean(existing));
    }

    const expBtn = document.getElementById('catTypeExpenseBtn');
    const incBtn = document.getElementById('catTypeIncomeBtn');
    if (expBtn && incBtn) {
        if (categoryModalState.type === 'EXPENSE') {
            expBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            incBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        } else {
            incBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-[#0B6B4F] transition';
            expBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        }
    }

    showCategoryFormError('');
    renderCategoryModalPickers();
    updateCategoryPreview();

    document.getElementById('categoryModal').classList.remove('hidden');
    if (nameInput) setTimeout(() => nameInput.focus(), 40);
}

function closeCategoryModal() {
    const modal = document.getElementById('categoryModal');
    if (modal) modal.classList.add('hidden');
    showCategoryFormError('');
}

async function handleCategoryFormSubmit(e) {
    e.preventDefault();
    if (!currentUser || !supabaseClient) return;

    const nameInput = document.getElementById('catNameInput');
    const rawName = (nameInput ? nameInput.value : '').trim();
    const targetType = categoryModalState.type;

    if (!rawName) {
        showCategoryFormError('Please enter a category name.');
        return;
    }
    if (rawName.length > 60) {
        showCategoryFormError('Category name must be 60 characters or fewer.');
        return;
    }

    const duplicate = userCategories.some(c =>
        c.type === targetType &&
        c.id !== categoryModalState.editId &&
        c.name.trim().toLowerCase() === rawName.toLowerCase()
    );
    if (duplicate) {
        showCategoryFormError(`An ${targetType === 'INCOME' ? 'Income' : 'Expense'} category named "${rawName}" already exists.`);
        return;
    }

    if (categoryModalState.mode === 'EDIT') {
        const existing = userCategories.find(c => c.id === categoryModalState.editId);
        if (existing && existing.name.trim().toLowerCase() === 'others' && rawName.toLowerCase() !== 'others') {
            showCategoryFormError('The default "Others" fallback category cannot be renamed (you can still customize its icon and color).');
            return;
        }
    }

    showCategoryFormError('');
    const saveBtn = document.getElementById('catSaveBtn');
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Saving...`;
    }
    setCloudStatus('syncing', 'Saving...');

    try {
        if (categoryModalState.mode === 'ADD') {
            const { data, error } = await supabaseClient
                .from('categories')
                .insert({
                    user_id: currentUser.id,
                    type: targetType,
                    name: rawName,
                    icon: categoryModalState.icon,
                    color: categoryModalState.color,
                    is_default: false
                })
                .select('id, type, name, icon, color, is_default')
                .single();

            if (error) throw error;

            const created = mapCategoryRow(data);
            userCategories.push(created);

            syncAllCategoryPickers(categoryModalState.source, created);
            setCloudStatus('synced', 'Cloud Synced');
            closeCategoryModal();
            renderApp();
            renderPlannerScreen();
        } else {
            const existing = userCategories.find(c => c.id === categoryModalState.editId);
            if (!existing) throw new Error('Category not found.');
            const oldName = existing.name;

            const { data, error } = await supabaseClient
                .from('categories')
                .update({
                    name: rawName,
                    icon: categoryModalState.icon,
                    color: categoryModalState.color
                })
                .eq('id', existing.id)
                .eq('user_id', currentUser.id)
                .select('id, type, name, icon, color, is_default')
                .single();

            if (error) throw error;
            const updated = mapCategoryRow(data);

            if (oldName !== updated.name) {
                const { error: txRenameErr } = await supabaseClient
                    .from('transactions')
                    .update({ category: updated.name })
                    .eq('user_id', currentUser.id)
                    .eq('type', updated.type)
                    .eq('category', oldName);
                if (txRenameErr) throw txRenameErr;

                transactions = transactions.map(t =>
                    t.type === updated.type && t.category === oldName
                        ? { ...t, category: updated.name }
                        : t
                );
                monthlyTransactions = monthlyTransactions.map(t =>
                    t.type === updated.type && t.category === oldName
                        ? { ...t, category: updated.name }
                        : t
                );

                if (updated.type === 'EXPENSE') {
                    await supabaseClient
                        .from('category_budgets')
                        .update({ category: updated.name })
                        .eq('user_id', currentUser.id)
                        .eq('category', oldName);

                    Object.keys(monthlyBudgets).forEach(mk => {
                        if (Object.prototype.hasOwnProperty.call(monthlyBudgets[mk], oldName)) {
                            monthlyBudgets[mk][updated.name] = monthlyBudgets[mk][oldName];
                            delete monthlyBudgets[mk][oldName];
                        }
                    });
                }
            }

            userCategories = userCategories.map(c => (c.id === updated.id ? updated : c));
            syncAllCategoryPickers(categoryModalState.source, updated);
            setCloudStatus('synced', 'Cloud Synced');
            closeCategoryModal();
            renderApp();
            renderPlannerScreen();
        }
    } catch (err) {
        console.error('Category save failed:', err);
        setCloudStatus('error', 'Save Failed');
        if (err && (err.code === '23505' || String(err.message || '').toLowerCase().includes('duplicate'))) {
            showCategoryFormError(`An ${targetType === 'INCOME' ? 'Income' : 'Expense'} category named "${rawName}" already exists.`);
        } else {
            showCategoryFormError(err.message || 'Could not save category. Please try again.');
        }
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerText = categoryModalState.mode === 'EDIT' ? 'Save Changes' : 'Create Category';
        }
    }
}

function openDeleteCategoryModal(categoryId) {
    const cat = userCategories.find(c => c.id === Number(categoryId));
    if (!cat) return;

    if (cat.name.trim().toLowerCase() === 'others') {
        alert('The default "Others" category cannot be deleted because it serves as the fallback for reassigned transactions.');
        return;
    }

    pendingDeleteCategoryId = cat.id;
    const inUseCount = transactions.filter(
        t => t.type === cat.type && t.category.trim().toLowerCase() === cat.name.trim().toLowerCase()
    ).length;

    const titleEl = document.getElementById('deleteCategoryTitle');
    const msgEl = document.getElementById('deleteCategoryMessage');

    if (titleEl) titleEl.innerText = `Delete "${cat.name}"?`;
    if (msgEl) {
        if (inUseCount > 0) {
            msgEl.innerText = `This category is used by ${inUseCount} ${inUseCount === 1 ? 'transaction' : 'transactions'}. Deleting it will reassign ${inUseCount === 1 ? 'that transaction' : 'those transactions'} to "Others". Continue?`;
        } else {
            msgEl.innerText = `Are you sure you want to delete the "${cat.name}" ${cat.type === 'INCOME' ? 'Income' : 'Expense'} category?`;
        }
    }

    document.getElementById('deleteCategoryModal').classList.remove('hidden');
}

function closeDeleteCategoryModal() {
    pendingDeleteCategoryId = null;
    const modal = document.getElementById('deleteCategoryModal');
    if (modal) modal.classList.add('hidden');
}

async function confirmDeleteCategory() {
    if (!currentUser || !supabaseClient || pendingDeleteCategoryId == null) return;

    const cat = userCategories.find(c => c.id === Number(pendingDeleteCategoryId));
    if (!cat) {
        closeDeleteCategoryModal();
        return;
    }

    const confirmBtn = document.getElementById('confirmDeleteCategoryBtn');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Deleting...`;
    }
    setCloudStatus('syncing', 'Deleting...');

    try {
        const hasOthers = userCategories.some(
            c => c.type === cat.type && c.name.trim().toLowerCase() === 'others'
        );
        if (!hasOthers) {
            const { data: othersRow, error: othersErr } = await supabaseClient
                .from('categories')
                .insert({
                    user_id: currentUser.id,
                    type: cat.type,
                    name: 'Others',
                    icon: 'fa-solid fa-tag',
                    color: '#64748b',
                    is_default: true
                })
                .select('id, type, name, icon, color, is_default')
                .single();
            if (!othersErr && othersRow) {
                userCategories.push(mapCategoryRow(othersRow));
            }
        }

        const inUseMatches = transactions.filter(
            t => t.type === cat.type && t.category.trim().toLowerCase() === cat.name.trim().toLowerCase()
        );
        if (inUseMatches.length > 0) {
            const { error: reassignErr } = await supabaseClient
                .from('transactions')
                .update({ category: 'Others' })
                .eq('user_id', currentUser.id)
                .eq('type', cat.type)
                .eq('category', cat.name);
            if (reassignErr) throw reassignErr;

            transactions = transactions.map(t =>
                t.type === cat.type && t.category.trim().toLowerCase() === cat.name.trim().toLowerCase()
                    ? { ...t, category: 'Others' }
                    : t
            );
            monthlyTransactions = monthlyTransactions.map(t =>
                t.type === cat.type && t.category.trim().toLowerCase() === cat.name.trim().toLowerCase()
                    ? { ...t, category: 'Others' }
                    : t
            );
        }

        if (cat.type === 'EXPENSE') {
            await supabaseClient
                .from('category_budgets')
                .delete()
                .eq('user_id', currentUser.id)
                .eq('category', cat.name);

            Object.keys(monthlyBudgets).forEach(mk => {
                delete monthlyBudgets[mk][cat.name];
            });
        }

        const { error: deleteErr } = await supabaseClient
            .from('categories')
            .delete()
            .eq('id', cat.id)
            .eq('user_id', currentUser.id);
        if (deleteErr) throw deleteErr;

        userCategories = userCategories.filter(c => c.id !== cat.id);

        syncAllCategoryPickers();
        setCloudStatus('synced', 'Cloud Synced');
        closeDeleteCategoryModal();
        renderApp();
        renderPlannerScreen();
    } catch (err) {
        console.error('Failed to delete category:', err);
        setCloudStatus('error', 'Delete Failed');
        alert(`Could not delete category: ${err.message || 'Unknown error'}`);
    } finally {
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.innerText = 'Delete';
        }
    }
}

function syncAllCategoryPickers(source = '', newlySavedCategory = null) {
    const addSelect = document.getElementById('txCategory');
    const prevAddVal = addSelect ? addSelect.value : '';
    const nextAddVal = source === 'add' && newlySavedCategory && newlySavedCategory.type === currentTxType
        ? newlySavedCategory.name
        : prevAddVal;
    populateCategoryOptions(currentTxType, 'txCategory', nextAddVal);

    const editModal = document.getElementById('txEditModal');
    const editSelect = document.getElementById('editTxCategory');
    if (editSelect && editModal && !editModal.classList.contains('hidden')) {
        const prevEditVal = editSelect.value;
        const nextEditVal = source === 'edit' && newlySavedCategory && newlySavedCategory.type === editTxType
            ? newlySavedCategory.name
            : prevEditVal;
        populateCategoryOptions(editTxType, 'editTxCategory', nextEditVal);
    }
}

function renderPlannerCategoryManager() {
    const container = document.getElementById('plannerCategoryManagerList');
    if (!container) return;

    const list = getCategoriesByType(plannerCategoryTab);
    if (list.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 col-span-full text-center py-6">No categories yet. Click "New Category" to add one.</p>`;
        return;
    }

    container.innerHTML = list.map(cat => {
        const style = getCategoryStyle(cat.name, cat.type);
        const txCount = transactions.filter(
            t => t.type === cat.type && t.category.trim().toLowerCase() === cat.name.trim().toLowerCase()
        ).length;
        const isOthers = cat.name.trim().toLowerCase() === 'others';

        return `
            <div class="flex items-center justify-between gap-2.5 p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-[#F0FDF4]/60 transition">
                <div class="flex items-center gap-3 min-w-0 flex-1">
                    <div class="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style="background-color: ${style.bgRgba}; color: ${style.color};">
                        <i class="${escapeHtml(style.icon)} text-xs"></i>
                    </div>
                    <div class="min-w-0 flex-1">
                        <p class="text-xs md:text-sm font-bold text-slate-800 truncate" title="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</p>
                        <p class="text-[11px] text-slate-400">${txCount} ${txCount === 1 ? 'transaction' : 'transactions'}</p>
                    </div>
                </div>
                <div class="flex items-center gap-1 flex-shrink-0">
                    <button type="button" onclick="openCategoryModal('${cat.type}', 'planner', ${Number(cat.id)})" title="Edit category" aria-label="Edit ${escapeHtml(cat.name)}" class="w-8 h-8 rounded-lg text-slate-400 hover:text-[#0B6B4F] hover:bg-emerald-50 flex items-center justify-center transition">
                        <i class="fa-solid fa-pen text-xs"></i>
                    </button>
                    ${isOthers ? `
                        <span class="text-[10px] font-semibold text-slate-400 px-1.5" title="Default fallback category">Default</span>
                    ` : `
                        <button type="button" onclick="openDeleteCategoryModal(${Number(cat.id)})" title="Delete category" aria-label="Delete ${escapeHtml(cat.name)}" class="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition">
                            <i class="fa-solid fa-trash-can text-xs"></i>
                        </button>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

// -------------------------------------------------------------------------
// 7. USER ACCOUNT SYSTEM (SUPABASE AUTH) & CLOUD DATA LOADING
// -------------------------------------------------------------------------
function switchAuthMode(mode) {
    authMode = mode;
    const loginBtn = document.getElementById('tabLoginBtn');
    const regBtn = document.getElementById('tabRegisterBtn');
    const nameField = document.getElementById('registerNameField');
    const passwordInput = document.getElementById('authPassword');
    const passwordHint = document.getElementById('passwordHint');
    const submitBtn = document.getElementById('authSubmitBtn');
    clearAuthMessages();

    if (mode === 'LOGIN') {
        loginBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-emerald-800 transition';
        regBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        nameField.classList.add('hidden');
        passwordHint.classList.add('hidden');
        passwordInput.autocomplete = 'current-password';
        submitBtn.innerText = 'Sign In to Account';
    } else {
        regBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-emerald-800 transition';
        loginBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
        nameField.classList.remove('hidden');
        passwordHint.classList.remove('hidden');
        passwordInput.autocomplete = 'new-password';
        submitBtn.innerText = 'Create Account & Enter';
    }
}

async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!supabaseClient) {
        showAuthError('Unable to reach Supabase SDK. Please check your internet connection and reload.');
        return;
    }

    const name = document.getElementById('authName').value.trim();
    const email = document.getElementById('authEmail').value.trim().toLowerCase();
    const password = document.getElementById('authPassword').value;
    const submitBtn = document.getElementById('authSubmitBtn');

    clearAuthMessages();

    if (authMode === 'REGISTER') {
        if (!name) {
            showAuthError('Please enter your full name.');
            return;
        }
        if (password.length < 6) {
            showAuthError('Password must be at least 6 characters.');
            return;
        }
    }

    submitBtn.disabled = true;
    const originalBtnText = submitBtn.innerText;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i>${authMode === 'REGISTER' ? 'Creating Account...' : 'Signing In...'}`;

    try {
        if (authMode === 'REGISTER') {
            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: name }
                }
            });

            if (error) {
                showAuthError(error.message);
                return;
            }

            if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
                showAuthError('An account with this email already exists. Please sign in instead.');
                return;
            }

            if (data.session && data.session.user) {
                document.getElementById('authForm').reset();
                await initializeAuthenticatedSession(data.session.user);
            } else {
                switchAuthMode('LOGIN');
                document.getElementById('authEmail').value = email;
                document.getElementById('authPassword').value = '';
                showAuthSuccess('Account created! Please check your email inbox to confirm your account, then sign in.');
            }
        } else {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                showAuthError(error.message);
                return;
            }

            if (data.session && data.session.user) {
                document.getElementById('authForm').reset();
                await initializeAuthenticatedSession(data.session.user);
            }
        }
    } catch (err) {
        console.error('Authentication error:', err);
        showAuthError('Network error while connecting to cloud database. Please try again.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = authMode === 'LOGIN' ? 'Sign In to Account' : (originalBtnText || 'Create Account & Enter');
    }
}

async function ensureDefaultCategoriesForUser(existingRows) {
    if (existingRows && existingRows.length > 0) {
        return existingRows.map(mapCategoryRow);
    }
    const seedRows = DEFAULT_CATEGORIES_SEED.map(c => ({
        user_id: currentUser.id,
        type: c.type,
        name: c.name,
        icon: c.icon,
        color: c.color,
        is_default: true
    }));
    const { data, error } = await supabaseClient
        .from('categories')
        .insert(seedRows)
        .select('id, type, name, icon, color, is_default');
    if (error) {
        console.error('Could not seed default categories:', error);
        return DEFAULT_CATEGORIES_SEED.map((c, idx) => ({ id: -(idx + 1), ...c }));
    }
    return (data || []).map(mapCategoryRow);
}

async function loadUserData() {
    if (!currentUser || !supabaseClient) return;
    isFetchingInitialData = true;
    renderRecentTransactions();
    setCloudStatus('syncing', 'Syncing...');

    try {
        const [profileRes, txRes, budgetRes, catRes] = await Promise.all([
            supabaseClient
                .from('profiles')
                .select('full_name, nickname, email, avatar_url, gender, theme, font_size, show_balance, balance_mode')
                .eq('id', currentUser.id)
                .maybeSingle(),
            supabaseClient
                .from('transactions')
                .select('id, type, amount, category, tx_date, description, created_at')
                .eq('user_id', currentUser.id)
                .order('tx_date', { ascending: false })
                .order('id', { ascending: false }),
            supabaseClient
                .from('category_budgets')
                .select('budget_month, category, limit_amount')
                .eq('user_id', currentUser.id),
            supabaseClient
                .from('categories')
                .select('id, type, name, icon, color, is_default')
                .eq('user_id', currentUser.id)
                .order('id', { ascending: true })
        ]);

        if (profileRes.error) throw profileRes.error;
        if (txRes.error) throw txRes.error;
        if (budgetRes.error) throw budgetRes.error;
        if (catRes.error) throw catRes.error;

        if (profileRes.data) {
            const p = profileRes.data;
            currentUser.name = p.full_name || currentUser.name;
            currentUser.nickname = p.nickname || p.full_name || currentUser.name;
            currentUser.email = p.email || currentUser.email;
            currentUser.avatarUrl = p.avatar_url || null;
            currentUser.gender = p.gender || 'prefer_not_to_say';

            // Hydrate cloud preferences (preserving localStorage if DB has default and user already saved)
            if (p.theme === 'light' || p.theme === 'dark') userPrefs.theme = p.theme;
            if (['small', 'medium', 'large', 'xl'].includes(p.font_size)) userPrefs.fontSize = p.font_size;
            if (typeof p.show_balance === 'boolean') userPrefs.showBalance = p.show_balance;
            if (p.balance_mode === 'monthly' || p.balance_mode === 'total') userPrefs.balanceMode = p.balance_mode;
            persistLocalPreferences();
            applyUserPreferences();
            updateUserLabels();
        } else {
            await supabaseClient
                .from('profiles')
                .upsert({
                    id: currentUser.id,
                    full_name: currentUser.name,
                    nickname: currentUser.nickname || currentUser.name,
                    email: currentUser.email,
                    gender: currentUser.gender || 'prefer_not_to_say',
                    theme: userPrefs.theme,
                    font_size: userPrefs.fontSize,
                    show_balance: userPrefs.showBalance,
                    balance_mode: userPrefs.balanceMode
                }, { onConflict: 'id' });
        }

        userCategories = await ensureDefaultCategoriesForUser(catRes.data || []);
        transactions = sortTransactions((txRes.data || []).map(mapTransactionRow));

        // Build per-month budget map { 'YYYY-MM': { [category]: limit } }
        monthlyBudgets = {};
        const fallbackMonthKey = getMonthKey(initialNow.getFullYear(), initialNow.getMonth() + 1);
        (budgetRes.data || []).forEach(row => {
            const mk = row.budget_month || fallbackMonthKey;
            if (!monthlyBudgets[mk]) monthlyBudgets[mk] = {};
            monthlyBudgets[mk][row.category] = Number(row.limit_amount || 0);
        });

        populateCategoryOptions(currentTxType, 'txCategory');
        populateMonthSelector();
        renderProfileScreen();
        setCloudStatus('synced', 'Cloud Synced');
    } catch (err) {
        console.error('Failed to load cloud data:', err);
        setCloudStatus('error', 'Sync Error');
        alert(`Could not load your data from the cloud database: ${err.message || 'Unknown error'}`);
    } finally {
        isFetchingInitialData = false;
    }
}

async function fetchTransactionsByMonth(year, month) {
    if (!currentUser || !supabaseClient) return;

    const seq = ++monthlyFetchSeq;
    isFetchingMonthly = true;
    renderTransactionsPage();
    setCloudStatus('syncing', 'Syncing...');

    try {
        const { startOfMonth, endOfMonth } = getMonthDateRange(year, month);
        const { data, error } = await supabaseClient
            .from('transactions')
            .select('id, type, amount, category, tx_date, description, created_at')
            .eq('user_id', currentUser.id)
            .gte('tx_date', startOfMonth)
            .lte('tx_date', endOfMonth)
            .order('tx_date', { ascending: false })
            .order('id', { ascending: false });

        if (error) throw error;
        if (seq !== monthlyFetchSeq) return;

        monthlyTransactions = sortTransactions((data || []).map(mapTransactionRow));
        setCloudStatus('synced', 'Cloud Synced');
    } catch (err) {
        if (seq !== monthlyFetchSeq) return;
        console.error('Failed to fetch monthly transactions:', err);
        setCloudStatus('error', 'Sync Error');
    } finally {
        if (seq === monthlyFetchSeq) {
            isFetchingMonthly = false;
            renderTransactionsPage();
        }
    }
}

function populateMonthSelector() {
    const txSelect = document.getElementById('txMonthSelect');
    if (txSelect) txSelect.innerHTML = buildMonthOptionsHtml(selectedYear, selectedMonth);

    const analyticsSelect = document.getElementById('analyticsMonthSelect');
    if (analyticsSelect) analyticsSelect.innerHTML = buildMonthOptionsHtml(analyticsYear, analyticsMonth);

    const plannerSelect = document.getElementById('plannerMonthSelect');
    if (plannerSelect) plannerSelect.innerHTML = buildMonthOptionsHtml(plannerYear, plannerMonth);

    const homeSelect = document.getElementById('homeMonthSelect');
    if (homeSelect) homeSelect.innerHTML = buildMonthOptionsHtml(homeYear, homeMonth);
}

function handleMonthChange(monthKey) {
    if (!monthKey) return;
    const [year, month] = monthKey.split('-').map(Number);
    if (!year || !month) return;

    selectedYear = year;
    selectedMonth = month;
    fetchTransactionsByMonth(selectedYear, selectedMonth);
}

function shiftTransactionsMonth(delta) {
    const shifted = new Date(selectedYear, selectedMonth - 1 + delta, 1);
    selectedYear = shifted.getFullYear();
    selectedMonth = shifted.getMonth() + 1;
    populateMonthSelector();
    fetchTransactionsByMonth(selectedYear, selectedMonth);
}

async function initializeAuthenticatedSession(authUser) {
    if (!authUser) return;
    if (activeSessionUserId === authUser.id && currentUser) return;

    activeSessionUserId = authUser.id;
    const fallbackName = (authUser.user_metadata && authUser.user_metadata.full_name)
        || (authUser.email ? authUser.email.split('@')[0] : 'Student User');

    currentUser = {
        id: authUser.id,
        name: fallbackName,
        nickname: fallbackName,
        email: authUser.email || '',
        avatarUrl: null,
        gender: 'prefer_not_to_say'
    };

    document.getElementById('authScreen').classList.add('hidden');
    updateUserLabels();

    await Promise.all([
        loadUserData(),
        fetchTransactionsByMonth(selectedYear, selectedMonth)
    ]);
    renderApp();
    renderPlannerScreen();
    renderProfileScreen();
}

function handleSignedOutState() {
    activeSessionUserId = null;
    currentUser = null;
    transactions = [];
    monthlyTransactions = [];
    userCategories = DEFAULT_CATEGORIES_SEED.map((c, idx) => ({ id: -(idx + 1), ...c }));
    monthlyBudgets = {};
    unlockedEmptyMonths.clear();
    activeTxFilter = 'EXPENSE';
    txSearchQuery = '';
    pendingOverLimitEntry = null;

    closeEditModal();
    closeSignOutModal();
    closeCategoryModal();
    closeDeleteCategoryModal();
    closeResetDataModal();
    closeLimitExceedModal();
    closeImpactModal();

    const searchInput = document.getElementById('txSearchInput');
    if (searchInput) searchInput.value = '';
    const searchBar = document.getElementById('txSearchBar');
    if (searchBar) searchBar.classList.add('hidden');

    setCloudStatus('synced', 'Cloud Sync');
    document.getElementById('authScreen').classList.remove('hidden');
    setTxTypeFilter('EXPENSE');
    setAnalyticsType('EXPENSE');
    switchTab('home');
    renderApp();
    renderPlannerScreen();
}

// Sign-out Confirmation Dialog
function openSignOutModal() {
    if (!currentUser) return;
    const modal = document.getElementById('signOutModal');
    if (modal) modal.classList.remove('hidden');
}

function closeSignOutModal() {
    const modal = document.getElementById('signOutModal');
    if (modal) modal.classList.add('hidden');
}

function logoutUser() {
    openSignOutModal();
}

async function confirmSignOut() {
    const confirmBtn = document.getElementById('signOutConfirmBtn');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Signing Out...`;
    }

    try {
        if (supabaseClient) {
            const { error } = await supabaseClient.auth.signOut();
            if (error) console.error('Sign out error:', error);
        }
        closeSignOutModal();
        handleSignedOutState();
    } finally {
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.innerText = 'Sign Out';
        }
    }
}

// Reset Account Data Confirmation Dialog (moved to Profile -> Settings)
function openResetDataModal() {
    if (!currentUser) return;
    const modal = document.getElementById('resetDataModal');
    if (modal) modal.classList.remove('hidden');
}

function closeResetDataModal() {
    const modal = document.getElementById('resetDataModal');
    if (modal) modal.classList.add('hidden');
}

function resetAllData() {
    openResetDataModal();
}

async function confirmResetAllData() {
    if (!currentUser || !supabaseClient) return;

    const confirmBtn = document.getElementById('resetDataConfirmBtn');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Resetting...`;
    }
    setCloudStatus('syncing', 'Resetting...');

    try {
        const [deleteTxRes, deleteBudgetsRes] = await Promise.all([
            supabaseClient.from('transactions').delete().eq('user_id', currentUser.id),
            supabaseClient.from('category_budgets').delete().eq('user_id', currentUser.id)
        ]);

        if (deleteTxRes.error) throw deleteTxRes.error;
        if (deleteBudgetsRes.error) throw deleteBudgetsRes.error;

        transactions = [];
        monthlyTransactions = [];
        monthlyBudgets = {};
        unlockedEmptyMonths.clear();
        resetTransactionFilters();

        closeResetDataModal();
        setCloudStatus('synced', 'Cloud Synced');
        populateMonthSelector();
        renderApp();
        renderPlannerScreen();
    } catch (err) {
        console.error('Failed to reset account data:', err);
        setCloudStatus('error', 'Reset Failed');
        alert(`Could not reset account data: ${err.message || 'Unknown error'}`);
    } finally {
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.innerText = 'Reset';
        }
    }
}

// -------------------------------------------------------------------------
// 8. INITIALIZATION ON PAGE LOAD
// -------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async () => {
    loadLocalPreferences();
    applyUserPreferences();

    const today = new Date().toISOString().split('T')[0];
    const dateHeaderEl = document.getElementById('currentDateHeader');
    if (dateHeaderEl) {
        dateHeaderEl.innerText = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }
    const txDateEl = document.getElementById('txDate');
    if (txDateEl) txDateEl.value = today;

    populateCategoryOptions('EXPENSE');
    populateMonthSelector();
    renderPlannerScreen();
    setupAICategorizationEngine();

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeEditModal();
            closeSignOutModal();
            closeCategoryModal();
            closeDeleteCategoryModal();
            closeResetDataModal();
            closeLimitExceedModal();
            closeImpactModal();
        }
    });

    if (!supabaseClient) {
        showAuthError('Supabase client failed to load. Please check your internet connection.');
        return;
    }

    supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT' || !session || !session.user) {
            setTimeout(() => handleSignedOutState(), 0);
            return;
        }

        if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
            setTimeout(() => {
                initializeAuthenticatedSession(session.user);
            }, 0);
        }
    });

    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
        console.error('Session check failed:', error);
    } else if (data && data.session && data.session.user) {
        await initializeAuthenticatedSession(data.session.user);
    }
});

// -------------------------------------------------------------------------
// 9. TAB NAVIGATION ROUTER (DESKTOP SIDEBAR + PHASE 7 BOTTOM NAV SYNC)
// -------------------------------------------------------------------------
function switchTab(tabId) {
    const targetSection = document.getElementById(`tab-${tabId}`);
    if (!targetSection) return;

    activeTab = tabId;
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    targetSection.classList.remove('hidden');

    const titleHeader = document.getElementById('pageTitle');
    if (titleHeader && tabTitles[tabId]) {
        titleHeader.innerText = tabTitles[tabId];
    }

    // Update desktop sidebar nav buttons
    document.querySelectorAll('.sidebar-nav-btn').forEach(btn => {
        const isProfileCard = btn.id === 'desktopProfileBtn';
        const isActive = btn.getAttribute('data-nav-tab') === tabId;
        if (isProfileCard) {
            btn.classList.toggle('border-emerald-400', isActive);
            btn.classList.toggle('bg-emerald-50', isActive);
            btn.classList.toggle('bg-slate-50', !isActive);
        } else {
            btn.classList.toggle('text-[#0B6B4F]', isActive);
            btn.classList.toggle('bg-emerald-50', isActive);
            btn.classList.toggle('text-slate-500', !isActive);
        }
    });

    // Update mobile & tablet bottom nav buttons
    document.querySelectorAll('#mobileBottomNav .bottom-nav-item').forEach(btn => {
        const t = btn.getAttribute('data-nav-tab');
        const isActive = t === tabId;
        if (t !== 'add') {
            btn.classList.toggle('text-[#0B6B4F]', isActive);
            btn.classList.toggle('text-slate-400', !isActive);
        }
    });
    const centerCircle = document.getElementById('mobileAddCenterCircle');
    if (centerCircle) centerCircle.classList.toggle('is-active', tabId === 'add');

    // Highlight top-right Profile header button when on Profile
    const headerProfileBtn = document.getElementById('headerProfileBtn');
    if (headerProfileBtn) {
        headerProfileBtn.classList.toggle('ring-2', tabId === 'profile');
        headerProfileBtn.classList.toggle('ring-white', tabId === 'profile');
    }

    if (tabId === 'transactions' && currentUser && !isFetchingMonthly) {
        fetchTransactionsByMonth(selectedYear, selectedMonth);
    } else if (tabId === 'analytics') {
        renderAnalytics();
    } else if (tabId === 'planner') {
        renderPlannerScreen();
    } else if (tabId === 'profile') {
        renderProfileScreen();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// -------------------------------------------------------------------------
// 10. AI EXPENSE CATEGORIZATION ENGINE
// -------------------------------------------------------------------------
function setupAICategorizationEngine() {
    const descInput = document.getElementById('txDesc');
    if (!descInput) return;

    descInput.addEventListener('input', function (e) {
        const text = e.target.value.toLowerCase();
        const categorySelect = document.getElementById('txCategory');

        if (currentTxType !== 'EXPENSE') return;

        let suggestedCategory = null;

        const foodKeywords = ['lunch', 'dinner', 'breakfast', 'food', 'coffee', 'snack', 'burger', 'rice', 'canteen', 'groceries', 'eat', 'jollibee', 'mcdo'];
        const transportKeywords = ['jeep', 'jeepney', 'bus', 'fare', 'gas', 'tricycle', 'train', 'angkas', 'commute', 'taxi', 'grab', 'ride'];
        const shoppingKeywords = ['shopee', 'lazada', 'mall', 'shopping', 'shoes', 'shirt', 'bag', 'gadget', 'clothes', 'order'];
        const schoolKeywords = ['notebook', 'pen', 'ballpen', 'book', 'print', 'tuition', 'project', 'paper', 'exam', 'uniform', 'photocopy'];
        const personalKeywords = ['laundry', 'soap', 'shampoo', 'haircut', 'skin', 'medicines', 'gym', 'hygiene'];

        if (foodKeywords.some(keyword => text.includes(keyword))) {
            suggestedCategory = 'Food';
        } else if (transportKeywords.some(keyword => text.includes(keyword))) {
            suggestedCategory = 'Transportation';
        } else if (shoppingKeywords.some(keyword => text.includes(keyword))) {
            suggestedCategory = 'Shopping';
        } else if (schoolKeywords.some(keyword => text.includes(keyword))) {
            suggestedCategory = 'School Supplies';
        } else if (personalKeywords.some(keyword => text.includes(keyword))) {
            suggestedCategory = 'Personal Needs';
        }

        const available = getCategoriesByType('EXPENSE');
        const matched = suggestedCategory
            ? available.find(c => c.name.trim().toLowerCase() === suggestedCategory.toLowerCase())
            : null;

        if (matched) {
            categorySelect.value = matched.name;
            showAISuggestionBadge(matched.name);
        } else {
            removeAISuggestionBadge();
        }
    });
}

function showAISuggestionBadge(category) {
    let badge = document.getElementById('aiSuggestionBadge');
    if (!badge) {
        badge = document.createElement('div');
        badge.id = 'aiSuggestionBadge';
        badge.className = 'text-[11px] text-emerald-700 font-semibold mt-1 flex items-center space-x-1 bg-emerald-50 p-2 rounded-lg border border-emerald-200';
        document.getElementById('txCategory').parentNode.appendChild(badge);
    }
    badge.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles text-emerald-600"></i><span>AI Suggested Category: <strong>${escapeHtml(category)}</strong></span>`;
}

function removeAISuggestionBadge() {
    const badge = document.getElementById('aiSuggestionBadge');
    if (badge) badge.remove();
}

// -------------------------------------------------------------------------
// 11. PHASE 4 & 6: LIMIT-AWARE TRANSACTION ENTRY + IMPACT SUMMARY MODAL
// -------------------------------------------------------------------------
function populateCategoryOptions(type, selectId = 'txCategory', currentValue = '') {
    const select = document.getElementById(selectId);
    if (!select) return;

    const options = getCategoriesByType(type);
    const hasCurrent = currentValue && options.some(opt => opt.name === currentValue);

    let html = options
        .map(opt => `<option value="${escapeHtml(opt.name)}">${escapeHtml(opt.name)}</option>`)
        .join('');

    if (currentValue && !hasCurrent) {
        html += `<option value="${escapeHtml(currentValue)}">${escapeHtml(currentValue)}</option>`;
    }

    select.innerHTML = html;
    if (currentValue) {
        select.value = currentValue;
    }
}

function setTransactionType(type) {
    currentTxType = type;
    const expBtn = document.getElementById('typeExpenseBtn');
    const incBtn = document.getElementById('typeIncomeBtn');

    populateCategoryOptions(type, 'txCategory');

    if (type === 'EXPENSE') {
        expBtn.className = 'py-2.5 text-sm font-semibold rounded-lg bg-white shadow-sm text-emerald-800 transition';
        incBtn.className = 'py-2.5 text-sm font-semibold rounded-lg text-slate-500 transition';
    } else {
        incBtn.className = 'py-2.5 text-sm font-semibold rounded-lg bg-white shadow-sm text-emerald-800 transition';
        expBtn.className = 'py-2.5 text-sm font-semibold rounded-lg text-slate-500 transition';
        removeAISuggestionBadge();
    }
}

function getCategoryLimitForMonth(monthKey, categoryName) {
    const plan = monthlyBudgets[monthKey];
    if (!plan) return 0;
    return Number(plan[categoryName] || 0);
}

function getCategorySpentMapForMonth(monthKey) {
    const spentMap = {};
    transactions.forEach(t => {
        if (t.type === 'EXPENSE' && t.date && t.date.slice(0, 7) === monthKey) {
            spentMap[t.category] = (spentMap[t.category] || 0) + t.amount;
        }
    });
    return spentMap;
}

function handleTransactionSubmit(e) {
    e.preventDefault();
    if (!currentUser || !supabaseClient) return;

    const amount = parseFloat(document.getElementById('txAmount').value);
    const category = document.getElementById('txCategory').value;
    const date = document.getElementById('txDate').value;
    const desc = document.getElementById('txDesc').value.trim() || category;

    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount greater than ₱0.00.');
        return;
    }

    const entry = {
        type: currentTxType,
        amount: Number(amount.toFixed(2)),
        category,
        date,
        desc
    };

    // Phase 4: Check chosen category's planner limit for that entry's month
    if (entry.type === 'EXPENSE' && date && date.length >= 7) {
        const entryMonthKey = date.slice(0, 7);
        const limit = getCategoryLimitForMonth(entryMonthKey, category);
        if (limit > 0) {
            const spentMap = getCategorySpentMapForMonth(entryMonthKey);
            const actualBefore = Number(spentMap[category] || 0);
            const remaining = limit - actualBefore;

            if (remaining < entry.amount) {
                const exceedBy = (actualBefore + entry.amount) - limit;
                pendingOverLimitEntry = entry;
                const msgEl = document.getElementById('limitExceedMessage');
                if (msgEl) {
                    msgEl.innerText = `This will exceed your ${category} limit by ${formatPeso(exceedBy)}. Continue or review your entry?`;
                }
                document.getElementById('limitExceedModal').classList.remove('hidden');
                return;
            }
        }
    }

    executeSaveTransaction(entry);
}

function closeLimitExceedModal() {
    pendingOverLimitEntry = null;
    const modal = document.getElementById('limitExceedModal');
    if (modal) modal.classList.add('hidden');
}

async function confirmOverLimitTransaction() {
    if (!pendingOverLimitEntry) {
        closeLimitExceedModal();
        return;
    }
    const entryToSave = { ...pendingOverLimitEntry };
    closeLimitExceedModal();
    await executeSaveTransaction(entryToSave);
}

async function executeSaveTransaction(entry) {
    if (!currentUser || !supabaseClient) return;

    const entryMonthKey = entry.date.slice(0, 7);

    // Phase 6: Snapshot month state BEFORE inserting
    const prevSpentMap = getCategorySpentMapForMonth(entryMonthKey);
    let prevMonthIncome = 0;
    let prevMonthExpense = 0;
    transactions.forEach(t => {
        if (t.date && t.date.slice(0, 7) === entryMonthKey) {
            if (t.type === 'INCOME') prevMonthIncome += t.amount;
            else prevMonthExpense += t.amount;
        }
    });

    const submitBtn = document.getElementById('txSubmitBtn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i>Saving to Cloud...`;
    }
    setCloudStatus('syncing', 'Saving...');

    try {
        const { data, error } = await supabaseClient
            .from('transactions')
            .insert({
                user_id: currentUser.id,
                type: entry.type,
                amount: entry.amount,
                category: entry.category,
                tx_date: entry.date,
                description: entry.desc
            })
            .select('id, type, amount, category, tx_date, description, created_at')
            .single();

        if (error) throw error;

        const created = mapTransactionRow(data);
        transactions.unshift(created);
        sortTransactions(transactions);

        if (entryMonthKey === getMonthKey(selectedYear, selectedMonth)) {
            monthlyTransactions.unshift(created);
            sortTransactions(monthlyTransactions);
        }

        populateMonthSelector();
        document.getElementById('txAmount').value = '';
        document.getElementById('txDesc').value = '';
        removeAISuggestionBadge();

        setCloudStatus('synced', 'Cloud Synced');
        renderApp();
        renderPlannerScreen();
        switchTab('home');

        // Phase 6: Show Post-Transaction Planner Impact table
        showTransactionImpactModal(created, {
            monthKey: entryMonthKey,
            prevSpentMap,
            prevMonthIncome,
            prevMonthExpense
        });
    } catch (err) {
        console.error('Failed to save transaction:', err);
        setCloudStatus('error', 'Save Failed');
        alert(`Could not save transaction: ${err.message || 'Unknown error'}`);
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = 'Save Transaction Record';
        }
    }
}

function showTransactionImpactModal(tx, snapshot) {
    const modal = document.getElementById('txImpactModal');
    const titleEl = document.getElementById('txImpactTitle');
    const subEl = document.getElementById('txImpactSubtitle');
    const bodyEl = document.getElementById('txImpactBody');
    if (!modal || !bodyEl) return;

    const monthKey = snapshot.monthKey;
    lastImpactMonthKey = monthKey;
    const monthLabel = formatMonthKeyLabel(monthKey);
    const plan = monthlyBudgets[monthKey] || {};
    const afterSpentMap = getCategorySpentMapForMonth(monthKey);
    const isIncome = tx.type === 'INCOME';

    if (titleEl) {
        titleEl.innerText = isIncome
            ? 'Income Recorded — Monthly Impact'
            : 'Expense Recorded — Planner Impact';
    }
    if (subEl) {
        subEl.innerText = `${monthLabel} · ${tx.category} (${isIncome ? '+' : '-'}${formatPeso(tx.amount)})`;
    }

    // Build rows for the Planned vs Actual impact table
    const rowCatSet = new Set();
    if (!isIncome) rowCatSet.add(tx.category);
    Object.keys(plan).forEach(c => {
        if (Number(plan[c] || 0) > 0) rowCatSet.add(c);
    });
    Object.keys(afterSpentMap).forEach(c => rowCatSet.add(c));

    // Order: changed category first (if expense), then alphabetically
    const orderedCats = Array.from(rowCatSet).sort((a, b) => {
        if (!isIncome && a === tx.category) return -1;
        if (!isIncome && b === tx.category) return 1;
        return a.localeCompare(b);
    });

    let incomeSummaryHtml = '';
    if (isIncome) {
        const afterIncome = snapshot.prevMonthIncome + tx.amount;
        const prevBal = computeSafeBalanceState(snapshot.prevMonthIncome, snapshot.prevMonthExpense);
        const afterBal = computeSafeBalanceState(afterIncome, snapshot.prevMonthExpense);
        incomeSummaryHtml = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div>
                    <p class="text-[11px] font-semibold uppercase text-emerald-700">Monthly Income</p>
                    <p class="text-xs text-slate-500 mt-0.5 tabular-nums">${formatPeso(snapshot.prevMonthIncome)} → <strong class="text-emerald-700 text-sm">${formatPeso(afterIncome)}</strong></p>
                </div>
                <div>
                    <p class="text-[11px] font-semibold uppercase text-slate-500">Monthly Expenses</p>
                    <p class="text-sm font-extrabold text-rose-600 mt-0.5 tabular-nums">${formatPeso(snapshot.prevMonthExpense)}</p>
                </div>
                <div>
                    <p class="text-[11px] font-semibold uppercase text-[#0B6B4F]">Updated Balance</p>
                    <p class="text-xs text-slate-500 mt-0.5 tabular-nums">${formatPeso(prevBal.clampedBalance)} → <strong class="text-[#0B6B4F] text-sm">${formatPeso(afterBal.clampedBalance)}</strong></p>
                    ${afterBal.overspentBy > 0 ? `<p class="text-[11px] font-bold text-rose-600">Over by ${formatPeso(afterBal.overspentBy)}</p>` : ''}
                </div>
            </div>
        `;
    }

    const tableRowsHtml = orderedCats.length === 0
        ? `<tr><td colspan="5" class="py-6 text-center text-xs text-slate-400">No expense categories planned or spent in ${escapeHtml(monthLabel)} yet.</td></tr>`
        : orderedCats.map(cat => {
            const planned = Number(plan[cat] || 0);
            const before = Number(snapshot.prevSpentMap[cat] || 0);
            const after = Number(afterSpentMap[cat] || 0);
            const isChanged = !isIncome && cat === tx.category;
            const style = getCategoryStyle(cat, 'EXPENSE');

            let remainingHtml = '<span class="text-slate-400">No limit</span>';
            let rowHighlight = '';
            if (planned > 0) {
                const remState = computeSafeBalanceState(planned, after);
                if (remState.overspentBy > 0) {
                    remainingHtml = `<span class="text-rose-600 font-bold">₱0.00</span><span class="block text-[10px] text-rose-600 font-semibold">Over by ${formatPeso(remState.overspentBy)}</span>`;
                } else if (remState.status === 'exhausted') {
                    remainingHtml = `<span class="text-rose-600 font-bold">₱0.00</span><span class="block text-[10px] text-rose-600 font-semibold">Limit reached</span>`;
                } else {
                    remainingHtml = `<span class="text-emerald-700 font-bold">${formatPeso(remState.clampedBalance)}</span>`;
                }
            }

            if (isChanged) {
                const overNow = planned > 0 && after >= planned;
                rowHighlight = overNow ? 'bg-rose-50/90' : 'bg-emerald-50/90';
            }

            return `
                <tr class="${rowHighlight} transition">
                    <td class="py-2.5 px-3">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style="background-color: ${style.bgRgba}; color: ${style.color};">
                                <i class="${escapeHtml(style.icon)} text-[10px]"></i>
                            </span>
                            <span class="font-bold text-slate-800 truncate max-w-[140px]" title="${escapeHtml(cat)}">${escapeHtml(cat)}</span>
                            ${isChanged ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0B6B4F] text-white flex-shrink-0">Updated</span>' : ''}
                        </div>
                    </td>
                    <td class="py-2.5 px-2 text-right tabular-nums text-slate-600">${planned > 0 ? formatPeso(planned) : '—'}</td>
                    <td class="py-2.5 px-2 text-right tabular-nums text-slate-500">${formatPeso(before)}</td>
                    <td class="py-2.5 px-2 text-right tabular-nums font-bold ${isChanged ? 'text-slate-900' : 'text-slate-700'}">${formatPeso(after)}</td>
                    <td class="py-2.5 px-3 text-right tabular-nums">${remainingHtml}</td>
                </tr>
            `;
        }).join('');

    bodyEl.innerHTML = `
        ${incomeSummaryHtml}
        <div class="rounded-xl border border-slate-200 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr class="date-group-header text-[11px] uppercase text-slate-500 border-b border-slate-200">
                            <th class="py-2.5 px-3 font-bold">Category</th>
                            <th class="py-2.5 px-2 text-right font-bold">Planned</th>
                            <th class="py-2.5 px-2 text-right font-bold">Actual Before</th>
                            <th class="py-2.5 px-2 text-right font-bold">Actual After</th>
                            <th class="py-2.5 px-3 text-right font-bold">Remaining</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${tableRowsHtml}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
}

function closeImpactModal() {
    const modal = document.getElementById('txImpactModal');
    if (modal) modal.classList.add('hidden');
}

function viewPlannerFromImpact() {
    if (lastImpactMonthKey) {
        const [y, m] = lastImpactMonthKey.split('-').map(Number);
        if (y && m) {
            plannerYear = y;
            plannerMonth = m;
            plannerViewMode = 'MONTHLY';
            populateMonthSelector();
        }
    }
    closeImpactModal();
    switchTab('planner');
}

// -------------------------------------------------------------------------
// 12. EDIT / DELETE TRANSACTION MODAL
// -------------------------------------------------------------------------
function setEditTransactionType(type, preserveCategory = '') {
    editTxType = type;
    const expBtn = document.getElementById('editTypeExpenseBtn');
    const incBtn = document.getElementById('editTypeIncomeBtn');

    populateCategoryOptions(type, 'editTxCategory', preserveCategory);

    if (type === 'EXPENSE') {
        expBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-emerald-800 transition';
        incBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
    } else {
        incBtn.className = 'py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-emerald-800 transition';
        expBtn.className = 'py-2 text-xs font-bold rounded-lg text-slate-500 transition';
    }
}

function openEditModal(id) {
    const numericId = Number(id);
    const tx = monthlyTransactions.find(t => t.id === numericId)
        || transactions.find(t => t.id === numericId);
    if (!tx) return;

    document.getElementById('editTxId').value = tx.id;
    setEditTransactionType(tx.type, tx.category);
    document.getElementById('editTxAmount').value = tx.amount.toFixed(2);
    document.getElementById('editTxDate').value = tx.date;
    document.getElementById('editTxDesc').value =
        tx.desc && tx.desc.trim().toLowerCase() !== tx.category.trim().toLowerCase()
            ? tx.desc
            : '';

    document.getElementById('txEditModal').classList.remove('hidden');
}

function closeEditModal() {
    const modal = document.getElementById('txEditModal');
    if (modal) modal.classList.add('hidden');
}

async function handleEditTransactionSubmit(e) {
    e.preventDefault();
    if (!currentUser || !supabaseClient) return;

    const id = Number(document.getElementById('editTxId').value);
    const amount = parseFloat(document.getElementById('editTxAmount').value);
    const category = document.getElementById('editTxCategory').value;
    const date = document.getElementById('editTxDate').value;
    const desc = document.getElementById('editTxDesc').value.trim() || category;

    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount greater than ₱0.00.');
        return;
    }

    const saveBtn = document.getElementById('editTxSaveBtn');
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Saving...`;
    }
    setCloudStatus('syncing', 'Updating...');

    try {
        const { data, error } = await supabaseClient
            .from('transactions')
            .update({
                type: editTxType,
                amount: Number(amount.toFixed(2)),
                category,
                tx_date: date,
                description: desc
            })
            .eq('id', id)
            .eq('user_id', currentUser.id)
            .select('id, type, amount, category, tx_date, description, created_at')
            .single();

        if (error) throw error;

        const updated = mapTransactionRow(data);
        transactions = transactions.map(t => (t.id === updated.id ? updated : t));
        sortTransactions(transactions);

        const selectedKey = getMonthKey(selectedYear, selectedMonth);
        monthlyTransactions = monthlyTransactions.filter(t => t.id !== updated.id);
        if (updated.date.slice(0, 7) === selectedKey) {
            monthlyTransactions.push(updated);
            sortTransactions(monthlyTransactions);
        }

        populateMonthSelector();
        setCloudStatus('synced', 'Cloud Synced');
        closeEditModal();
        renderApp();
        renderPlannerScreen();
    } catch (err) {
        console.error('Failed to update transaction:', err);
        setCloudStatus('error', 'Update Failed');
        alert(`Could not update transaction: ${err.message || 'Unknown error'}`);
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerText = 'Save Changes';
        }
    }
}

async function handleDeleteFromModal() {
    const id = Number(document.getElementById('editTxId').value);
    if (!id) return;

    if (!confirm('Delete this transaction permanently?')) return;

    const deleteBtn = document.getElementById('editTxDeleteBtn');
    if (deleteBtn) deleteBtn.disabled = true;

    try {
        const deleted = await deleteTransaction(id);
        if (deleted) closeEditModal();
    } finally {
        if (deleteBtn) deleteBtn.disabled = false;
    }
}

async function deleteTransaction(id) {
    if (!currentUser || !supabaseClient) return false;
    setCloudStatus('syncing', 'Deleting...');

    try {
        const numericId = Number(id);
        const { error } = await supabaseClient
            .from('transactions')
            .delete()
            .eq('id', numericId)
            .eq('user_id', currentUser.id);

        if (error) throw error;

        transactions = transactions.filter(t => t.id !== numericId);
        monthlyTransactions = monthlyTransactions.filter(t => t.id !== numericId);
        populateMonthSelector();
        setCloudStatus('synced', 'Cloud Synced');
        renderApp();
        renderPlannerScreen();
        return true;
    } catch (err) {
        console.error('Failed to delete transaction:', err);
        setCloudStatus('error', 'Delete Failed');
        alert(`Could not delete transaction: ${err.message || 'Unknown error'}`);
        return false;
    }
}

// -------------------------------------------------------------------------
// 13. PHASE 2 & 3: PER-MONTH PLANNER & CATEGORY LIMIT ALERTS
// -------------------------------------------------------------------------
function hasPlanForMonth(monthKey) {
    const plan = monthlyBudgets[monthKey];
    if (plan && Object.values(plan).some(v => Number(v) > 0)) return true;
    return unlockedEmptyMonths.has(monthKey);
}

function handlePlannerMonthChange(monthKey) {
    if (!monthKey) return;
    const [y, m] = monthKey.split('-').map(Number);
    if (!y || !m) return;
    plannerYear = y;
    plannerMonth = m;
    plannerViewMode = 'MONTHLY';
    showProfileFeedback('plannerSaveMsg', '', false);
    renderPlannerScreen();
}

function shiftPlannerMonth(delta) {
    const shifted = new Date(plannerYear, plannerMonth - 1 + delta, 1);
    plannerYear = shifted.getFullYear();
    plannerMonth = shifted.getMonth() + 1;
    plannerViewMode = 'MONTHLY';
    showProfileFeedback('plannerSaveMsg', '', false);
    populateMonthSelector();
    renderPlannerScreen();
}

function togglePlannerAllTime() {
    plannerViewMode = plannerViewMode === 'ALL_TIME' ? 'MONTHLY' : 'ALL_TIME';
    showProfileFeedback('plannerSaveMsg', '', false);
    renderPlannerScreen();
}

function startFreshMonthPlan() {
    const mk = getMonthKey(plannerYear, plannerMonth);
    unlockedEmptyMonths.add(mk);
    if (!monthlyBudgets[mk]) monthlyBudgets[mk] = {};
    renderPlannerScreen();
}

async function copyPreviousMonthPlan() {
    if (!currentUser || !supabaseClient) return;
    const mk = getMonthKey(plannerYear, plannerMonth);
    const prevKey = getPreviousMonthKey(plannerYear, plannerMonth);
    const prevPlan = monthlyBudgets[prevKey];
    if (!prevPlan) return;

    const btn = document.getElementById('copyPrevPlanBtn');
    if (btn) btn.disabled = true;
    setCloudStatus('syncing', 'Copying plan...');

    try {
        const rows = Object.entries(prevPlan)
            .filter(([, amt]) => Number(amt) > 0)
            .map(([category, amt]) => ({
                user_id: currentUser.id,
                budget_month: mk,
                category,
                limit_amount: Number(amt)
            }));

        if (rows.length > 0) {
            const { error } = await supabaseClient
                .from('category_budgets')
                .upsert(rows, { onConflict: 'user_id,budget_month,category' });
            if (error) throw error;
        }

        monthlyBudgets[mk] = {};
        rows.forEach(r => {
            monthlyBudgets[mk][r.category] = r.limit_amount;
        });
        unlockedEmptyMonths.add(mk);

        populateMonthSelector();
        setCloudStatus('synced', 'Cloud Synced');
        renderPlannerScreen();
    } catch (err) {
        console.error('Failed to copy previous month plan:', err);
        setCloudStatus('error', 'Copy Failed');
        alert(`Could not copy previous month plan: ${err.message || 'Unknown error'}`);
    } finally {
        if (btn) btn.disabled = false;
    }
}

function getEffectivePlannerData() {
    const isAllTime = plannerViewMode === 'ALL_TIME';
    const mk = getMonthKey(plannerYear, plannerMonth);
    const plannedMap = {};
    const spentMap = {};
    let periodIncome = 0;

    if (isAllTime) {
        Object.values(monthlyBudgets).forEach(monthObj => {
            Object.entries(monthObj || {}).forEach(([cat, amt]) => {
                plannedMap[cat] = (plannedMap[cat] || 0) + Number(amt || 0);
            });
        });
        transactions.forEach(t => {
            if (t.type === 'INCOME') periodIncome += t.amount;
            else spentMap[t.category] = (spentMap[t.category] || 0) + t.amount;
        });
    } else {
        const currentPlan = monthlyBudgets[mk] || {};
        Object.entries(currentPlan).forEach(([cat, amt]) => {
            plannedMap[cat] = Number(amt || 0);
        });
        transactions.forEach(t => {
            if (t.date && t.date.slice(0, 7) === mk) {
                if (t.type === 'INCOME') periodIncome += t.amount;
                else spentMap[t.category] = (spentMap[t.category] || 0) + t.amount;
            }
        });
    }

    return { isAllTime, monthKey: mk, plannedMap, spentMap, periodIncome };
}

function updatePlannerAlertDots(cappedCount) {
    document.querySelectorAll('.planner-alert-dot').forEach(dot => {
        dot.classList.toggle('hidden', cappedCount <= 0);
    });

    const badge = document.getElementById('plannerCappedCountBadge');
    if (badge) {
        if (cappedCount > 0) {
            badge.innerText = `${cappedCount} ${cappedCount === 1 ? 'category' : 'categories'} capped`;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

function renderPlannerScreen() {
    const { isAllTime, monthKey, plannedMap, spentMap, periodIncome } = getEffectivePlannerData();
    const monthLabel = formatMonthKeyLabel(monthKey);

    // Update period controls
    const subtitleEl = document.getElementById('plannerPeriodSubtitle');
    const monthControls = document.getElementById('plannerMonthControls');
    const allTimeBtn = document.getElementById('plannerAllTimeBtn');
    const limitsHeading = document.getElementById('plannerLimitsHeading');
    const limitsHint = document.getElementById('plannerLimitsHint');
    const saveBtn = document.getElementById('saveBudgetsBtn');

    if (subtitleEl) {
        subtitleEl.innerText = isAllTime
            ? 'Aggregated planned limits and actual spending across all months'
            : `Showing planned limits and transactions for ${monthLabel} only`;
    }
    if (monthControls) {
        monthControls.classList.toggle('opacity-50', isAllTime);
    }
    if (allTimeBtn) {
        allTimeBtn.className = isAllTime
            ? 'px-3.5 py-2 rounded-xl bg-[#0B6B4F] text-white font-bold text-xs shadow-sm transition'
            : 'px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-200 text-slate-600 font-bold text-xs transition';
    }
    if (limitsHeading) {
        limitsHeading.innerText = isAllTime ? 'All-Time Category Totals' : `Set Limits (${monthLabel})`;
    }
    if (limitsHint) {
        limitsHint.innerText = isAllTime
            ? 'Switch back to a specific month to edit monthly category ceilings.'
            : `Configure spending ceilings for ${monthLabel}.`;
    }
    if (saveBtn) {
        saveBtn.classList.toggle('hidden', isAllTime);
    }

    // Compute Planner summary with non-negative balance logic (Phase 5)
    const expenseCats = getCategoriesByType('EXPENSE');
    const totalPlanned = Object.values(plannedMap).reduce((s, v) => s + Number(v || 0), 0);
    const totalSpent = Object.values(spentMap).reduce((s, v) => s + Number(v || 0), 0);
    const budgetBase = totalPlanned > 0 ? totalPlanned : periodIncome;
    const balState = computeSafeBalanceState(budgetBase, totalSpent);

    const sumPlannedEl = document.getElementById('plannerSummaryPlanned');
    const sumSpentEl = document.getElementById('plannerSummarySpent');
    const sumRemEl = document.getElementById('plannerSummaryRemaining');
    const balCard = document.getElementById('plannerBalanceCard');
    const balStatusBadge = document.getElementById('plannerBalanceStatusBadge');
    const balOverBadge = document.getElementById('plannerOverspentBadge');

    if (sumPlannedEl) sumPlannedEl.innerText = formatPeso(totalPlanned);
    if (sumSpentEl) sumSpentEl.innerText = formatPeso(totalSpent);
    if (sumRemEl) sumRemEl.innerText = formatPeso(balState.clampedBalance);

    if (balCard) {
        if (balState.status === 'over' || balState.status === 'exhausted') {
            balCard.className = 'bg-gradient-to-br from-rose-700 to-rose-900 text-white p-4 md:p-5 rounded-2xl shadow-sm transition-colors';
        } else if (balState.status === 'low') {
            balCard.className = 'bg-gradient-to-br from-amber-600 to-amber-800 text-white p-4 md:p-5 rounded-2xl shadow-sm transition-colors';
        } else {
            balCard.className = 'bg-gradient-to-br from-[#0B6B4F] to-emerald-900 text-white p-4 md:p-5 rounded-2xl shadow-sm transition-colors';
        }
    }
    if (balStatusBadge) {
        if (balState.statusLabel) {
            balStatusBadge.innerText = balState.statusLabel;
            balStatusBadge.classList.remove('hidden');
        } else {
            balStatusBadge.classList.add('hidden');
        }
    }
    if (balOverBadge) {
        if (balState.overspentBy > 0) {
            balOverBadge.innerText = `Over by ${formatPeso(balState.overspentBy)}`;
            balOverBadge.classList.remove('hidden');
        } else {
            balOverBadge.classList.add('hidden');
        }
    }

    // Empty plan state check (Monthly view only)
    const emptyBanner = document.getElementById('plannerEmptyPlanBanner');
    const planGrid = document.getElementById('plannerPlanGrid');
    const hasPlan = isAllTime || hasPlanForMonth(monthKey);

    if (emptyBanner && planGrid) {
        if (!hasPlan) {
            emptyBanner.classList.remove('hidden');
            planGrid.classList.add('hidden');

            const emptyTitle = document.getElementById('plannerEmptyPlanTitle');
            const copyBtn = document.getElementById('copyPrevPlanBtn');
            const copyLabel = document.getElementById('copyPrevPlanLabel');
            const prevKey = getPreviousMonthKey(plannerYear, plannerMonth);
            const prevPlan = monthlyBudgets[prevKey];
            const prevHasPlan = Boolean(prevPlan && Object.values(prevPlan).some(v => Number(v) > 0));

            if (emptyTitle) emptyTitle.innerText = `No budget plan for ${monthLabel} yet`;
            if (copyBtn) {
                copyBtn.classList.toggle('hidden', !prevHasPlan);
                if (copyLabel && prevHasPlan) {
                    copyLabel.innerText = `Copy ${formatMonthKeyLabel(prevKey)} Plan`;
                }
            }
        } else {
            emptyBanner.classList.add('hidden');
            planGrid.classList.remove('hidden');
        }
    }

    // Render Category Limit Inputs
    const formContainer = document.getElementById('categoryBudgetForm');
    if (formContainer) {
        if (expenseCats.length === 0) {
            formContainer.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">Add an Expense category to set budget limits.</p>`;
        } else {
            formContainer.innerHTML = expenseCats.map(cat => {
                const style = getCategoryStyle(cat.name, 'EXPENSE');
                const val = Number(plannedMap[cat.name] || 0);
                return `
                    <div class="flex items-center justify-between gap-3">
                        <div class="flex items-center gap-2.5 min-w-0 flex-1">
                            <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style="background-color: ${style.bgRgba}; color: ${style.color};">
                                <i class="${escapeHtml(style.icon)} text-xs"></i>
                            </div>
                            <span class="text-xs md:text-sm font-medium text-slate-700 truncate" title="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</span>
                        </div>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            data-budget-category="${escapeHtml(cat.name)}"
                            value="${val}"
                            ${isAllTime ? 'disabled' : ''}
                            class="budget-limit-input w-28 sm:w-32 px-3 py-1.5 border border-slate-200 rounded-lg text-xs md:text-sm text-right font-bold focus:outline-none focus:border-emerald-600 tabular-nums ${isAllTime ? 'opacity-60 cursor-not-allowed' : ''}"
                        >
                    </div>
                `;
            }).join('');
        }
    }

    // Render Planned vs Actual Progress + Phase 3 Category Limit Alerts (80% Amber, 100% Red + Red Dot)
    const progressContainer = document.getElementById('budgetProgressList');
    let cappedCount = 0;

    if (progressContainer) {
        if (expenseCats.length === 0) {
            progressContainer.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">No expense categories available.</p>`;
        } else {
            progressContainer.innerHTML = expenseCats.map(cat => {
                const style = getCategoryStyle(cat.name, 'EXPENSE');
                const planned = Number(plannedMap[cat.name] || 0);
                const spent = Number(spentMap[cat.name] || 0);
                const rawPct = planned > 0 ? Math.round((spent / planned) * 100) : 0;
                const barWidth = planned > 0 ? Math.min(rawPct, 100) : 0;
                const isCapped = planned > 0 && spent >= planned;
                const isWarning = planned > 0 && !isCapped && (spent / planned) >= 0.80;

                if (isCapped) cappedCount += 1;

                const barColor = isCapped ? '#e11d48' : isWarning ? '#f59e0b' : style.color;
                let alertBadgeHtml = '';
                if (isCapped) {
                    const overAmt = spent - planned;
                    alertBadgeHtml = `
                        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                            <span class="category-limit-red-dot w-2 h-2 rounded-full bg-rose-600 flex-shrink-0"></span>
                            <span>${overAmt > 0 ? `Over by ${formatPeso(overAmt)}` : '100% Capped'}</span>
                        </span>
                    `;
                } else if (isWarning) {
                    alertBadgeHtml = `
                        <span class="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            <i class="fa-solid fa-triangle-exclamation text-[9px]"></i>
                            <span>${rawPct}% Warning</span>
                        </span>
                    `;
                }

                return `
                    <div class="p-3 rounded-xl border ${isCapped ? 'border-rose-200 bg-rose-50/40' : isWarning ? 'border-amber-200 bg-amber-50/30' : 'border-transparent'} transition">
                        <div class="flex flex-wrap justify-between items-center gap-2 text-xs md:text-sm mb-1.5">
                            <span class="font-bold text-slate-700 truncate flex items-center gap-2 min-w-0" title="${escapeHtml(cat.name)}">
                                <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${isCapped ? '#e11d48' : style.color};"></span>
                                <span class="truncate">${escapeHtml(cat.name)}</span>
                            </span>
                            <div class="flex items-center gap-2 flex-shrink-0">
                                ${alertBadgeHtml}
                                <span class="text-slate-500 text-xs tabular-nums">${formatPeso(spent)} / ${formatPeso(planned)} (${rawPct}%)</span>
                            </div>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div class="h-2.5 rounded-full transition-all duration-500" style="width: ${barWidth}%; background-color: ${barColor};"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    updatePlannerAlertDots(cappedCount);
    renderPlannerCategoryManager();
}

async function saveCategoryBudgets() {
    if (!currentUser || !supabaseClient || plannerViewMode === 'ALL_TIME') return;

    const mk = getMonthKey(plannerYear, plannerMonth);
    const updatedMonthPlan = { ...(monthlyBudgets[mk] || {}) };

    document.querySelectorAll('.budget-limit-input').forEach(input => {
        const cat = input.getAttribute('data-budget-category');
        const val = parseFloat(input.value);
        if (cat && !isNaN(val) && val >= 0) {
            updatedMonthPlan[cat] = Number(val.toFixed(2));
        }
    });

    const saveBtn = document.getElementById('saveBudgetsBtn');
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i>Saving...`;
    }
    setCloudStatus('syncing', 'Saving...');

    try {
        const rows = Object.keys(updatedMonthPlan).map(cat => ({
            user_id: currentUser.id,
            budget_month: mk,
            category: cat,
            limit_amount: updatedMonthPlan[cat]
        }));

        if (rows.length > 0) {
            const { error } = await supabaseClient
                .from('category_budgets')
                .upsert(rows, { onConflict: 'user_id,budget_month,category' });
            if (error) throw error;
        }

        monthlyBudgets[mk] = updatedMonthPlan;
        unlockedEmptyMonths.add(mk);
        populateMonthSelector();
        setCloudStatus('synced', 'Cloud Synced');
        renderPlannerScreen();
        showProfileFeedback('plannerSaveMsg', `Budget limits for ${formatMonthKeyLabel(mk)} saved to cloud!`, false);
    } catch (err) {
        console.error('Failed to save budgets:', err);
        setCloudStatus('error', 'Save Failed');
        showProfileFeedback('plannerSaveMsg', `Could not save budget limits: ${err.message || 'Unknown error'}`, true);
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerText = 'Save Budget Limits';
        }
    }
}

// -------------------------------------------------------------------------
// 14. TRANSACTIONS PAGE FILTERS, SEARCH & DONUT CHART
// -------------------------------------------------------------------------
function toggleTransactionSearch() {
    const bar = document.getElementById('txSearchBar');
    const toggleBtn = document.getElementById('txSearchToggleBtn');
    const input = document.getElementById('txSearchInput');
    if (!bar) return;

    const willOpen = bar.classList.contains('hidden');
    bar.classList.toggle('hidden');

    if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        toggleBtn.classList.toggle('bg-emerald-50', willOpen);
        toggleBtn.classList.toggle('border-emerald-300', willOpen);
        toggleBtn.classList.toggle('text-[#0B6B4F]', willOpen);
    }

    if (willOpen && input) {
        input.focus();
    } else if (!willOpen && txSearchQuery) {
        clearTxSearch();
    }
}

function handleTxSearchInput(value) {
    txSearchQuery = (value || '').trim();
    const clearBtn = document.getElementById('txSearchClearBtn');
    if (clearBtn) clearBtn.classList.toggle('hidden', !txSearchQuery);
    renderTransactionsPage();
}

function clearTxSearch() {
    txSearchQuery = '';
    const input = document.getElementById('txSearchInput');
    if (input) input.value = '';
    const clearBtn = document.getElementById('txSearchClearBtn');
    if (clearBtn) clearBtn.classList.add('hidden');
    renderTransactionsPage();
}

function setTxTypeFilter(type) {
    activeTxFilter = type === 'INCOME' ? 'INCOME' : 'EXPENSE';

    const expBtn = document.getElementById('txTypeExpenseBtn');
    const incBtn = document.getElementById('txTypeIncomeBtn');
    if (expBtn && incBtn) {
        if (activeTxFilter === 'EXPENSE') {
            expBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg bg-white shadow-sm text-rose-600 transition flex items-center gap-1.5';
            incBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg text-slate-500 transition flex items-center gap-1.5';
        } else {
            incBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg bg-white shadow-sm text-emerald-700 transition flex items-center gap-1.5';
            expBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg text-slate-500 transition flex items-center gap-1.5';
        }
    }

    renderTransactionsPage();
}

function resetTransactionFilters() {
    clearTxSearch();
    renderTransactionsPage();
}

function handleDonutHover(index) {
    const labelEl = document.getElementById('txDonutCenterLabel');
    const valEl = document.getElementById('txDonutCenterValue');
    const subEl = document.getElementById('txDonutCenterSub');
    if (!labelEl || !valEl || !subEl) return;

    document.querySelectorAll('.donut-slice').forEach((el, idx) => {
        el.classList.toggle('is-active', idx === index);
    });

    if (index == null || index < 0 || !currentDonutItems[index]) {
        labelEl.textContent = currentDonutMeta.label;
        valEl.textContent = currentDonutMeta.totalText;
        subEl.textContent = currentDonutMeta.countText;
        return;
    }

    const item = currentDonutItems[index];
    const shortName = item.category.length > 16 ? `${item.category.slice(0, 15)}…` : item.category;
    labelEl.textContent = shortName;
    valEl.textContent = formatPeso(item.total);
    subEl.textContent = `${item.percentage.toFixed(1)}% · ${item.count} ${item.count === 1 ? 'tx' : 'txs'}`;
}

function renderTransactionsDonutChart(container, breakdown, totalAmount, totalCount, type) {
    if (!container) return;

    if (isFetchingMonthly) {
        container.innerHTML = `
            <div class="flex flex-col md:flex-row items-center gap-6 py-4">
                <div class="w-44 h-44 rounded-full skeleton-shimmer flex-shrink-0"></div>
                <div class="flex-1 w-full space-y-3">
                    <div class="h-4 w-3/4 rounded skeleton-shimmer"></div>
                    <div class="h-4 w-2/3 rounded skeleton-shimmer"></div>
                    <div class="h-4 w-1/2 rounded skeleton-shimmer"></div>
                </div>
            </div>
        `;
        return;
    }

    if (!breakdown || breakdown.length === 0 || totalAmount <= 0) {
        currentDonutItems = [];
        container.innerHTML = renderChartEmptyState('No data for this month', false);
        return;
    }

    const isIncome = type === 'INCOME';
    const radius = 72;
    const circumference = 2 * Math.PI * radius;
    let cumulativeOffset = 0;

    currentDonutItems = breakdown;
    currentDonutMeta = {
        label: isIncome ? 'Total Income' : 'Total Expense',
        totalText: formatPeso(totalAmount),
        countText: `${totalCount} ${totalCount === 1 ? 'transaction' : 'transactions'}`
    };

    const slicesHtml = breakdown.map((item, idx) => {
        const fraction = item.total / totalAmount;
        const gap = breakdown.length > 1 ? 2.5 : 0;
        const segmentLen = Math.max(fraction * circumference - gap, 1.5);
        const dashArray = `${segmentLen.toFixed(2)} ${(circumference - segmentLen).toFixed(2)}`;
        const dashOffset = (-cumulativeOffset).toFixed(2);
        cumulativeOffset += fraction * circumference;

        return `
            <circle
                class="donut-slice"
                cx="100"
                cy="100"
                r="${radius}"
                fill="none"
                stroke="${item.style.color}"
                stroke-width="24"
                stroke-dasharray="${dashArray}"
                stroke-dashoffset="${dashOffset}"
                transform="rotate(-90 100 100)"
                onmouseenter="handleDonutHover(${idx})"
                onmouseleave="handleDonutHover(-1)"
            >
                <title>${escapeHtml(item.category)}: ${escapeHtml(formatPeso(item.total))} (${item.percentage.toFixed(1)}%)</title>
            </circle>
        `;
    }).join('');

    const legendHtml = breakdown.map((item, idx) => `
        <div
            onmouseenter="handleDonutHover(${idx})"
            onmouseleave="handleDonutHover(-1)"
            class="flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl hover:bg-slate-50 transition cursor-pointer"
        >
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <span class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style="background-color: ${item.style.bgRgba}; color: ${item.style.color};">
                    <i class="${escapeHtml(item.style.icon)} text-xs"></i>
                </span>
                <div class="min-w-0 flex-1">
                    <p class="text-xs md:text-sm font-bold text-slate-700 truncate" title="${escapeHtml(item.category)}">${escapeHtml(item.category)}</p>
                    <p class="text-[11px] text-slate-400">${item.count} ${item.count === 1 ? 'entry' : 'entries'}</p>
                </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0 tabular-nums">
                <span class="text-xs md:text-sm font-extrabold text-slate-800">${formatPeso(item.total)}</span>
                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full" style="background-color: ${item.style.bgRgba}; color: ${item.style.color};">${item.percentage.toFixed(1)}%</span>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="flex flex-col md:flex-row items-center gap-5 md:gap-6">
            <div class="w-44 h-44 sm:w-48 sm:h-48 flex-shrink-0 relative">
                <svg viewBox="0 0 200 200" class="w-full h-full" role="img" aria-label="${isIncome ? 'Income' : 'Expense'} category donut chart">
                    <circle class="bw-donut-track" cx="100" cy="100" r="${radius}" fill="none" stroke="#f1f5f9" stroke-width="24" />
                    ${slicesHtml}
                    <text id="txDonutCenterLabel" x="100" y="88" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">${escapeHtml(currentDonutMeta.label)}</text>
                    <text id="txDonutCenterValue" x="100" y="108" text-anchor="middle" font-size="15" font-weight="800" fill="${isIncome ? '#059669' : '#e11d48'}">${escapeHtml(currentDonutMeta.totalText)}</text>
                    <text id="txDonutCenterSub" x="100" y="124" text-anchor="middle" font-size="10" font-weight="600" fill="#94a3b8">${escapeHtml(currentDonutMeta.countText)}</text>
                </svg>
            </div>
            <div class="flex-1 w-full min-w-0 max-h-60 overflow-y-auto divide-y divide-slate-100/80">
                ${legendHtml}
            </div>
        </div>
    `;
}

// -------------------------------------------------------------------------
// 15. HOME BALANCE (PHASE 1 & 5), TRANSACTIONS & ANALYTICS RENDERING
// -------------------------------------------------------------------------
function renderHomeBalance() {
    const isMonthly = userPrefs.balanceMode === 'monthly';
    const homeMonthKey = getMonthKey(homeYear, homeMonth);

    const sourceList = isMonthly
        ? transactions.filter(t => t.date && t.date.slice(0, 7) === homeMonthKey)
        : transactions;

    let totalIncome = 0;
    let totalExpenses = 0;
    sourceList.forEach(t => {
        if (t.type === 'INCOME') totalIncome += t.amount;
        else totalExpenses += t.amount;
    });

    const balState = computeSafeBalanceState(totalIncome, totalExpenses);
    const hidden = !userPrefs.showBalance;

    const card = document.getElementById('homeBalanceCard');
    const modePill = document.getElementById('homeBalanceModePill');
    const monthWrap = document.getElementById('homeMonthSelectorWrap');
    const balEl = document.getElementById('displayBalance');
    const incEl = document.getElementById('displayIncome');
    const expEl = document.getElementById('displayExpenses');
    const statusBadge = document.getElementById('homeBalanceStatusBadge');
    const overBadge = document.getElementById('homeOverspentBadge');

    if (modePill) modePill.innerText = isMonthly ? formatMonthKeyLabel(homeMonthKey) : 'All Time';
    if (monthWrap) monthWrap.classList.toggle('hidden', !isMonthly);

    if (balEl) balEl.innerText = hidden ? '₱••••••' : formatPeso(balState.clampedBalance);
    if (incEl) incEl.innerText = hidden ? '₱••••' : formatPeso(balState.totalIn);
    if (expEl) expEl.innerText = hidden ? '₱••••' : formatPeso(balState.totalOut);

    if (card) {
        if (balState.status === 'over' || balState.status === 'exhausted') {
            card.className = 'lg:col-span-2 bg-gradient-to-br from-rose-700 to-rose-900 text-white p-6 md:p-8 rounded-2xl shadow-lg relative overflow-hidden flex flex-col justify-between transition-colors';
        } else if (balState.status === 'low') {
            card.className = 'lg:col-span-2 bg-gradient-to-br from-amber-600 to-amber-800 text-white p-6 md:p-8 rounded-2xl shadow-lg relative overflow-hidden flex flex-col justify-between transition-colors';
        } else {
            card.className = 'lg:col-span-2 bg-gradient-to-br from-[#0B6B4F] to-emerald-900 text-white p-6 md:p-8 rounded-2xl shadow-lg relative overflow-hidden flex flex-col justify-between transition-colors';
        }
    }

    if (statusBadge) {
        if (balState.statusLabel) {
            statusBadge.innerText = balState.status === 'low' ? 'Low balance (<20%)' : balState.statusLabel;
            statusBadge.className = 'text-xs font-bold px-3 py-1 rounded-full bg-white/20 text-white';
            statusBadge.classList.remove('hidden');
        } else {
            statusBadge.classList.add('hidden');
        }
    }

    if (overBadge) {
        if (balState.overspentBy > 0) {
            overBadge.innerText = hidden ? 'Over budget' : `Over by ${formatPeso(balState.overspentBy)}`;
            overBadge.classList.remove('hidden');
        } else {
            overBadge.classList.add('hidden');
        }
    }
}

function renderApp() {
    renderHomeBalance();
    renderRecentTransactions();
    renderTransactionsPage();
    renderPlannerScreen();
    renderAnalytics();
}

function renderRecentTransactions() {
    const container = document.getElementById('recentTransactionsList');
    if (!container) return;

    if (isFetchingInitialData) {
        container.innerHTML = renderTransactionSkeleton(4);
        return;
    }

    const recent = transactions.slice(0, HOME_RECENT_LIMIT);
    renderGroupedTransactions(container, recent, {
        title: 'No transactions recorded yet',
        subtitle: 'Start tracking your allowance and daily expenses to see your timeline here.'
    });
}

function renderTransactionsPage() {
    const container = document.getElementById('transactionsListContainer');
    const donutContainer = document.getElementById('txDonutChartContainer');
    const donutTitleEl = document.getElementById('txDonutTitle');
    const donutSubEl = document.getElementById('txDonutSubtitle');
    const listHeadingEl = document.getElementById('txListHeading');
    const monthExpensesEl = document.getElementById('monthExpensesTotal');
    const monthIncomeEl = document.getElementById('monthIncomeTotal');
    const countEl = document.getElementById('txResultCount');
    if (!container) return;

    let monthIncome = 0;
    let monthExpenses = 0;
    monthlyTransactions.forEach(t => {
        if (t.type === 'INCOME') monthIncome += t.amount;
        else monthExpenses += t.amount;
    });

    if (monthExpensesEl) monthExpensesEl.innerText = formatPeso(monthExpenses);
    if (monthIncomeEl) monthIncomeEl.innerText = formatPeso(monthIncome);

    const isIncome = activeTxFilter === 'INCOME';
    const typeLabel = isIncome ? 'Income' : 'Expense';
    const monthLabel = `${MONTH_SHORT_NAMES[selectedMonth - 1]} ${selectedYear}`;

    if (donutTitleEl) donutTitleEl.innerText = `${typeLabel} Category Breakdown`;
    if (donutSubEl) donutSubEl.innerText = `Distribution across categories for ${monthLabel}`;
    if (listHeadingEl) listHeadingEl.innerText = `${typeLabel} Transactions`;

    const typedMonthList = monthlyTransactions.filter(t => t.type === activeTxFilter);
    const typedTotal = isIncome ? monthIncome : monthExpenses;
    const donutBreakdown = aggregateByCategory(typedMonthList, activeTxFilter);
    renderTransactionsDonutChart(donutContainer, donutBreakdown, typedTotal, typedMonthList.length, activeTxFilter);

    if (isFetchingMonthly) {
        if (countEl) countEl.innerText = 'Loading...';
        container.innerHTML = renderTransactionSkeleton(5);
        return;
    }

    const query = txSearchQuery.toLowerCase();
    const filtered = typedMonthList.filter(t => {
        if (!query) return true;
        return (
            (t.category || '').toLowerCase().includes(query) ||
            (t.desc || '').toLowerCase().includes(query) ||
            (t.date || '').includes(query)
        );
    });

    if (countEl) {
        countEl.innerText = `${filtered.length} ${filtered.length === 1 ? 'transaction' : 'transactions'}`;
    }

    const hasSearch = Boolean(query);
    renderGroupedTransactions(container, filtered, {
        title: hasSearch ? 'No matching transactions' : `No ${typeLabel.toLowerCase()} transactions this month`,
        subtitle: hasSearch
            ? 'Try adjusting your search keywords.'
            : `No ${typeLabel.toLowerCase()} entries recorded for ${monthLabel} yet.`,
        showClearFilters: hasSearch
    });
}

// -------------------------------------------------------------------------
// 16. ANALYTICS SCREEN (INCOME & EXPENSE DUAL CHARTS + NON-NEGATIVE BALANCE)
// -------------------------------------------------------------------------
function setAnalyticsType(type) {
    analyticsType = type === 'INCOME' ? 'INCOME' : 'EXPENSE';

    const expBtn = document.getElementById('analyticsTypeExpenseBtn');
    const incBtn = document.getElementById('analyticsTypeIncomeBtn');
    if (expBtn && incBtn) {
        if (analyticsType === 'EXPENSE') {
            expBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg bg-white shadow-sm text-rose-600 transition flex items-center gap-1.5';
            incBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg text-slate-500 transition flex items-center gap-1.5';
        } else {
            incBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg bg-white shadow-sm text-emerald-700 transition flex items-center gap-1.5';
            expBtn.className = 'px-4 py-2 text-xs md:text-sm font-bold rounded-lg text-slate-500 transition flex items-center gap-1.5';
        }
    }

    renderAnalytics();
}

function handleAnalyticsMonthChange(monthKey) {
    if (!monthKey) return;
    const [year, month] = monthKey.split('-').map(Number);
    if (!year || !month) return;
    analyticsYear = year;
    analyticsMonth = month;
    renderAnalytics();
}

function shiftAnalyticsMonth(delta) {
    const shifted = new Date(analyticsYear, analyticsMonth - 1 + delta, 1);
    analyticsYear = shifted.getFullYear();
    analyticsMonth = shifted.getMonth() + 1;
    populateMonthSelector();
    renderAnalytics();
}

function renderChartEmptyState(message = 'No data for this month', showAddButton = true) {
    return `
        <div class="py-10 px-4 text-center flex flex-col items-center justify-center">
            <div class="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <i class="fa-solid fa-chart-column text-xl"></i>
            </div>
            <p class="text-sm font-bold text-slate-600">${escapeHtml(message)}</p>
            <p class="text-xs text-slate-400 mt-1">Record an entry or switch months to inspect analytics.</p>
            ${showAddButton ? `
                <button type="button" onclick="switchTab('add')" class="mt-4 bg-[#0B6B4F] hover:bg-emerald-900 text-white px-4 py-2 rounded-xl font-semibold text-xs shadow-sm transition inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-circle-plus"></i>
                    <span>Add Transaction</span>
                </button>
            ` : ''}
        </div>
    `;
}

function renderAnalyticsCategoryChart(container, breakdown) {
    if (!container) return;

    if (!breakdown || breakdown.length === 0) {
        container.innerHTML = renderChartEmptyState('No data for this month');
        return;
    }

    const maxAmount = Math.max(...breakdown.map(b => b.total), 1);

    container.innerHTML = `
        <div class="space-y-3.5">
            ${breakdown.map(item => {
                const barWidth = Math.max(Math.round((item.total / maxAmount) * 100), 3);
                const pctLabel = `${item.percentage.toFixed(1)}%`;
                return `
                    <div class="space-y-1.5">
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-2.5 min-w-0 flex-1">
                                <span class="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style="background-color: ${item.style.bgRgba}; color: ${item.style.color};">
                                    <i class="${escapeHtml(item.style.icon)} text-[11px]"></i>
                                </span>
                                <span class="text-xs md:text-sm font-bold text-slate-700 truncate" title="${escapeHtml(item.category)}">${escapeHtml(item.category)}</span>
                            </div>
                            <div class="flex items-center gap-2 flex-shrink-0 tabular-nums">
                                <span class="text-xs md:text-sm font-extrabold text-slate-800">${formatPeso(item.total)}</span>
                                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full" style="background-color: ${item.style.bgRgba}; color: ${item.style.color};">${pctLabel}</span>
                            </div>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div class="h-2.5 rounded-full transition-all duration-500" style="width: ${barWidth}%; background-color: ${item.style.color};"></div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function handleDailyBarHover(label, amountText, countText) {
    const readout = document.getElementById('analyticsDailyHoverReadout');
    if (!readout) return;
    if (!label) {
        readout.innerText = '';
        return;
    }
    readout.innerText = `${label} · ${amountText} (${countText})`;
}

function computeNiceAxisMax(maxVal) {
    if (maxVal <= 0) return 100;
    const magnitude = Math.pow(10, Math.floor(Math.log10(maxVal)));
    const normalized = maxVal / magnitude;
    if (normalized <= 1.2) return 1.2 * magnitude;
    if (normalized <= 1.5) return 1.5 * magnitude;
    if (normalized <= 2) return 2 * magnitude;
    if (normalized <= 2.5) return 2.5 * magnitude;
    if (normalized <= 4) return 4 * magnitude;
    if (normalized <= 5) return 5 * magnitude;
    if (normalized <= 8) return 8 * magnitude;
    return 10 * magnitude;
}

function renderAnalyticsDailyChart(container, dayTotals, dayCounts, daysInMonth, year, month, type) {
    if (!container) return;

    const totalSum = dayTotals.reduce((acc, v) => acc + v, 0);
    if (totalSum <= 0) {
        handleDailyBarHover('');
        container.innerHTML = renderChartEmptyState('No data for this month');
        return;
    }

    const maxDayVal = Math.max(...dayTotals);
    const axisMax = computeNiceAxisMax(maxDayVal);
    const barColor = type === 'INCOME' ? '#059669' : '#e11d48';
    const barSoftColor = type === 'INCOME' ? '#34d399' : '#fb7185';
    const monthLabel = MONTH_SHORT_NAMES[month - 1];

    const svgW = 640;
    const svgH = 230;
    const padLeft = 52;
    const padRight = 14;
    const padTop = 18;
    const padBottom = 30;
    const plotW = svgW - padLeft - padRight;
    const plotH = svgH - padTop - padBottom;
    const slotW = plotW / daysInMonth;
    const barW = Math.max(Math.min(slotW * 0.68, 16), 5);

    const gridSteps = [0, 0.33, 0.67, 1];
    const gridHtml = gridSteps.map(ratio => {
        const val = axisMax * ratio;
        const y = padTop + plotH - ratio * plotH;
        return `
            <line class="bw-chart-grid" x1="${padLeft}" y1="${y.toFixed(1)}" x2="${svgW - padRight}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="${ratio === 0 ? '' : '3 3'}" stroke-width="1" />
            <text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#94a3b8" font-weight="600">${escapeHtml(formatCompactPeso(val))}</text>
        `;
    }).join('');

    const barsHtml = [];
    for (let day = 1; day <= daysInMonth; day++) {
        const val = dayTotals[day - 1] || 0;
        const count = dayCounts[day - 1] || 0;
        const xCenter = padLeft + (day - 0.5) * slotW;
        const xBar = xCenter - barW / 2;
        const h = val > 0 ? Math.max((val / axisMax) * plotH, 4) : 0;
        const yBar = padTop + plotH - h;
        const isPeak = val > 0 && val === maxDayVal;
        const fill = isPeak ? barColor : barSoftColor;
        const hoverLabel = `${monthLabel} ${day}, ${year}`;
        const hoverAmount = formatPeso(val);
        const hoverCount = `${count} ${count === 1 ? 'tx' : 'txs'}`;
        const showTick = day === 1 || day % 5 === 0 || day === daysInMonth;

        barsHtml.push(`
            <g class="daily-bar-group"
               onmouseenter="handleDailyBarHover('${escapeHtml(hoverLabel)}', '${escapeHtml(hoverAmount)}', '${escapeHtml(hoverCount)}')"
               onmouseleave="handleDailyBarHover('')">
                <title>${escapeHtml(hoverLabel)}: ${escapeHtml(hoverAmount)} (${escapeHtml(hoverCount)})</title>
                <rect x="${(xCenter - slotW / 2).toFixed(1)}" y="${padTop}" width="${slotW.toFixed(1)}" height="${plotH}" fill="transparent" />
                ${val > 0 ? `
                    <rect class="daily-bar" x="${xBar.toFixed(1)}" y="${yBar.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${fill}" />
                    ${isPeak ? `<circle cx="${xCenter.toFixed(1)}" cy="${Math.max(yBar - 6, 6).toFixed(1)}" r="3" fill="${barColor}" />` : ''}
                ` : `
                    <rect x="${xBar.toFixed(1)}" y="${(padTop + plotH - 2).toFixed(1)}" width="${barW.toFixed(1)}" height="2" rx="1" fill="#e2e8f0" />
                `}
                ${showTick ? `<text x="${xCenter.toFixed(1)}" y="${svgH - 8}" text-anchor="middle" font-size="10" fill="${isPeak ? '#64748b' : '#94a3b8'}" font-weight="${isPeak ? '700' : '600'}">${day}</text>` : ''}
            </g>
        `);
    }

    container.innerHTML = `
        <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 ${svgW} ${svgH}" class="w-full h-auto min-w-[280px]" role="img" aria-label="Daily ${type.toLowerCase()} totals for ${monthLabel} ${year}">
                ${gridHtml}
                ${barsHtml.join('')}
            </svg>
        </div>
    `;
}

function renderAnalytics() {
    const monthKey = getMonthKey(analyticsYear, analyticsMonth);
    const { daysInMonth } = getMonthDateRange(analyticsYear, analyticsMonth);
    const monthList = transactions.filter(t => t.date && t.date.slice(0, 7) === monthKey);

    let monthTotalIncome = 0;
    let monthTotalExpense = 0;
    monthList.forEach(t => {
        if (t.type === 'INCOME') monthTotalIncome += t.amount;
        else monthTotalExpense += t.amount;
    });

    // Phase 5: Non-negative balance applied on Analytics Net Balance card
    const netState = computeSafeBalanceState(monthTotalIncome, monthTotalExpense);

    const totalIncomeEl = document.getElementById('analyticsTotalIncome');
    const totalExpenseEl = document.getElementById('analyticsTotalExpense');
    const netCard = document.getElementById('analyticsNetBalanceCard');
    const netBalanceEl = document.getElementById('analyticsNetBalance');
    const netStatusBadge = document.getElementById('analyticsNetStatusBadge');
    const netOverBadge = document.getElementById('analyticsOverspentBadge');

    if (totalIncomeEl) totalIncomeEl.innerText = formatPeso(monthTotalIncome);
    if (totalExpenseEl) totalExpenseEl.innerText = formatPeso(monthTotalExpense);
    if (netBalanceEl) netBalanceEl.innerText = formatPeso(netState.clampedBalance);

    if (netCard) {
        if (netState.status === 'over' || netState.status === 'exhausted') {
            netCard.className = 'bg-gradient-to-br from-rose-700 to-rose-900 text-white p-4 md:p-5 rounded-2xl shadow-sm transition-colors';
        } else if (netState.status === 'low') {
            netCard.className = 'bg-gradient-to-br from-amber-600 to-amber-800 text-white p-4 md:p-5 rounded-2xl shadow-sm transition-colors';
        } else {
            netCard.className = 'bg-gradient-to-br from-[#0B6B4F] to-emerald-900 text-white p-4 md:p-5 rounded-2xl shadow-sm transition-colors';
        }
    }
    if (netStatusBadge) {
        if (netState.statusLabel) {
            netStatusBadge.innerText = netState.status === 'low' ? 'Low balance (<20%)' : netState.statusLabel;
            netStatusBadge.classList.remove('hidden');
        } else {
            netStatusBadge.classList.add('hidden');
        }
    }
    if (netOverBadge) {
        if (netState.overspentBy > 0) {
            netOverBadge.innerText = `Over by ${formatPeso(netState.overspentBy)}`;
            netOverBadge.classList.remove('hidden');
        } else {
            netOverBadge.classList.add('hidden');
        }
    }

    // Strictly separate Income vs Expense data for selected type
    const typedList = monthList.filter(t => t.type === analyticsType);
    const selectedTotal = typedList.reduce((sum, t) => sum + t.amount, 0);
    const dailyAvg = daysInMonth > 0 ? selectedTotal / daysInMonth : 0;
    const categoryBreakdown = aggregateByCategory(typedList, analyticsType);
    const topCategory = categoryBreakdown[0] || null;

    const dayTotals = new Array(daysInMonth).fill(0);
    const dayCounts = new Array(daysInMonth).fill(0);
    typedList.forEach(t => {
        const dayNum = Number(String(t.date || '').slice(8, 10));
        if (dayNum >= 1 && dayNum <= daysInMonth) {
            dayTotals[dayNum - 1] += t.amount;
            dayCounts[dayNum - 1] += 1;
        }
    });

    let topDayIndex = -1;
    let topDayVal = 0;
    dayTotals.forEach((val, idx) => {
        if (val > topDayVal) {
            topDayVal = val;
            topDayIndex = idx;
        }
    });

    const isIncome = analyticsType === 'INCOME';
    const typeLabel = isIncome ? 'Income' : 'Expense';
    const monthShort = MONTH_SHORT_NAMES[analyticsMonth - 1];

    const statTotalLabel = document.getElementById('analyticsStatTotalLabel');
    const statTotal = document.getElementById('analyticsStatTotal');
    const statDailyAvg = document.getElementById('analyticsStatDailyAvg');
    const statTopCat = document.getElementById('analyticsStatTopCategory');
    const statTopCatAmt = document.getElementById('analyticsStatTopCategoryAmt');
    const statTopDay = document.getElementById('analyticsStatTopDay');
    const statTopDayAmt = document.getElementById('analyticsStatTopDayAmt');
    const statCount = document.getElementById('analyticsStatCount');

    if (statTotalLabel) statTotalLabel.innerText = `${typeLabel} Total`;
    if (statTotal) {
        statTotal.innerText = formatPeso(selectedTotal);
        statTotal.className = `text-base md:text-lg font-extrabold tabular-nums mt-1 ${isIncome ? 'text-emerald-700' : 'text-rose-600'}`;
    }
    if (statDailyAvg) statDailyAvg.innerText = formatPeso(dailyAvg);
    if (statTopCat) {
        statTopCat.innerText = topCategory ? topCategory.category : '—';
        statTopCat.title = topCategory ? topCategory.category : '';
    }
    if (statTopCatAmt) statTopCatAmt.innerText = topCategory ? `${formatPeso(topCategory.total)} (${topCategory.percentage.toFixed(1)}%)` : '';
    if (statTopDay) statTopDay.innerText = topDayIndex >= 0 ? `${monthShort} ${topDayIndex + 1}` : '—';
    if (statTopDayAmt) statTopDayAmt.innerText = topDayIndex >= 0 ? formatPeso(topDayVal) : '';
    if (statCount) statCount.innerText = String(typedList.length);

    const catTitle = document.getElementById('analyticsCatChartTitle');
    const catBadge = document.getElementById('analyticsCatChartBadge');
    const dailyTitle = document.getElementById('analyticsDailyChartTitle');
    const dailySub = document.getElementById('analyticsDailyChartSubtitle');

    if (catTitle) catTitle.innerText = `${typeLabel} by Category`;
    if (catBadge) {
        catBadge.innerText = typeLabel;
        catBadge.className = isIncome
            ? 'text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700'
            : 'text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-600';
    }
    if (dailyTitle) dailyTitle.innerText = `Daily ${typeLabel} (${monthShort} 1–${daysInMonth})`;
    if (dailySub) dailySub.innerText = `Daily totals across all ${daysInMonth} days of ${monthShort} ${analyticsYear}`;

    renderAnalyticsCategoryChart(document.getElementById('analyticsCategoryChart'), categoryBreakdown);
    renderAnalyticsDailyChart(
        document.getElementById('analyticsDailyChart'),
        dayTotals,
        dayCounts,
        daysInMonth,
        analyticsYear,
        analyticsMonth,
        analyticsType
    );
}

// -------------------------------------------------------------------------
// 17. DATA-DRIVEN AI FINANCIAL ANALYZER
// -------------------------------------------------------------------------
async function askGeminiAdvisor() {
    const box = document.getElementById('aiResponseBox');
    const btn = document.getElementById('aiButton');

    box.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i> Analyzing income, expenses, and monthly trends...`;
    btn.disabled = true;

    setTimeout(() => {
        if (transactions.length === 0) {
            box.innerHTML = `<span class="text-amber-300">No transactions recorded yet for <strong>${escapeHtml(currentUser ? (currentUser.nickname || currentUser.name) : 'your account')}</strong>. Add your income and expense records first so I can analyze your spending.</span>`;
            btn.disabled = false;
            return;
        }

        let totalIncome = 0;
        let totalExpenses = 0;
        const monthlyExpenses = {};
        const categoryExpenses = {};
        const currentMonthKey = getMonthKey(plannerYear, plannerMonth);
        const currentMonthCatExp = {};

        transactions.forEach(t => {
            if (t.type === 'INCOME') {
                totalIncome += t.amount;
            } else {
                totalExpenses += t.amount;
                const monthKey = t.date.slice(0, 7);
                monthlyExpenses[monthKey] = (monthlyExpenses[monthKey] || 0) + t.amount;
                categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + t.amount;
                if (monthKey === currentMonthKey) {
                    currentMonthCatExp[t.category] = (currentMonthCatExp[t.category] || 0) + t.amount;
                }
            }
        });

        const insights = [];
        const balState = computeSafeBalanceState(totalIncome, totalExpenses);

        if (balState.overspentBy > 0) {
            insights.push(`<strong>⚠️ Deficit Alert:</strong> Your total expenses (<strong>${formatPeso(totalExpenses)}</strong>) exceed your total income (<strong>${formatPeso(totalIncome)}</strong>) by <strong>${formatPeso(balState.overspentBy)}</strong>.`);
        } else {
            const spendRatio = totalIncome > 0 ? Math.round((totalExpenses / totalIncome) * 100) : 0;
            insights.push(`<strong>📊 Income vs. Expenses:</strong> Your income (<strong>${formatPeso(totalIncome)}</strong>) exceeds your expenses (<strong>${formatPeso(totalExpenses)}</strong>) with <strong>${formatPeso(balState.clampedBalance)}</strong> remaining (${spendRatio}% spent).`);
        }

        const monthEntries = Object.entries(monthlyExpenses);
        if (monthEntries.length > 0) {
            monthEntries.sort((a, b) => b[1] - a[1]);
            const [topMonthKey, topMonthAmount] = monthEntries[0];
            const [year, month] = topMonthKey.split('-');
            const formattedMonth = new Date(Number(year), Number(month) - 1).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric'
            });
            insights.push(`<strong>📅 Highest Spending Month:</strong> You spent the most in <strong>${escapeHtml(formattedMonth)}</strong> (<strong>${formatPeso(topMonthAmount)}</strong>).`);
        }

        const catEntries = Object.entries(categoryExpenses);
        if (catEntries.length > 0) {
            catEntries.sort((a, b) => b[1] - a[1]);
            const [topCat, topCatAmt] = catEntries[0];
            insights.push(`<strong>🏷️ Top Expense Category:</strong> <strong>${escapeHtml(topCat)}</strong> accounts for the largest share of your spending at <strong>${formatPeso(topCatAmt)}</strong>.`);
        }

        const currentPlan = monthlyBudgets[currentMonthKey] || {};
        const exceededCats = Object.keys(currentPlan).filter(cat => {
            const limit = Number(currentPlan[cat] || 0);
            const spent = Number(currentMonthCatExp[cat] || 0);
            return limit > 0 && spent >= limit;
        });

        if (exceededCats.length > 0) {
            insights.push(`<strong>🚨 Limit Reached (${escapeHtml(formatMonthKeyLabel(currentMonthKey))}):</strong> Reached or exceeded planned limit in: <strong>${escapeHtml(exceededCats.join(', '))}</strong>.`);
        }

        box.innerHTML = `<ul class="space-y-2 text-left">${insights.map(item => `<li>${item}</li>`).join('')}</ul>`;
        btn.disabled = false;
    }, 600);
}