
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const db = SUPABASE_URL?.startsWith('https://') && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL.trim(), SUPABASE_ANON_KEY.trim(), {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    })
    : null;

const $ = s => document.querySelector(s);
const MEDIA_BUCKET = 'family-media';

const S = {
    page: 'overview',
    user: null,
    profile: null,
    members: [],
    achievements: [],
    goals: [],
    events: [],
    logs: [],
    profiles: [],
    media: [],
    loading: false
};

let lang = localStorage.getItem('family-lang') || 'uz';
let editId = null;
let editType = null;
let starting = false;
let currentUserId = null;

const translations = {
    uz: {
        overview: 'Umumiy ko‘rinish', members: 'Oila a’zolari',
        achievements: 'Yutuqlar', goals: 'Maqsadlar',
        education: 'Ta’lim', employment: 'Ish faoliyati',
        history: 'Oila tarixi', media: 'Media va hujjatlar',
        reports: 'Hisobotlar', admins: 'Foydalanuvchilar',
        activity: 'Faollik tarixi', settings: 'Sozlamalar',
        dashboard: 'Oilaviy boshqaruv paneli',
        addMember: 'A’zo qo‘shish', newMember: 'Yangi a’zo',
        newAchievement: 'Yangi yutuq', newGoal: 'Yangi maqsad',
        newEvent: 'Yangi voqea', name: 'Ism va familiya',
        relationship: 'Qarindoshlik', birthday: 'Tug‘ilgan sana',
        educationPlace: 'Ta’lim joyi', educationStatus: 'Ta’lim holati',
        workplace: 'Ish joyi', position: 'Kasbi / lavozimi',
        notes: 'Izoh', title: 'Nomi', description: 'Tavsif',
        member: 'Oila a’zosi', family: 'Umumiy',
        save: 'Saqlash', cancel: 'Bekor qilish',
        edit: 'Tahrirlash', delete: 'O‘chirish',
        noData: 'Hozircha ma’lumot yo‘q', saved: 'Ma’lumot saqlandi',
        deleted: 'Ma’lumot o‘chirildi',
        ownerOnly: 'Bu amal faqat OWNER uchun mavjud.',
        confirmDelete: 'Ushbu yozuvni o‘chirishni xohlaysizmi?',
        status: 'Holati', progress: 'Bajarilish foizi',
        dueDate: 'Muddat', eventDate: 'Voqea sanasi',
        planned: 'Rejalashtirilgan',
        in_progress: 'Jarayonda', completed: 'Bajarilgan',
        upload: 'Fayl yuklash', file: 'Fayl',
        download: 'Ochish', noMembers: 'Oila a’zolari yo‘q.',
        selectMember: 'Oila a’zosini tanlang',
        general: 'Umumiy', backend: 'Backend holati',
        familyMembers: 'Oila a’zolari',
        achievementsCount: 'Yutuqlar', goalsCount: 'Maqsadlar',
        activityCount: 'Faollik', databaseRecords: 'Database yozuvlari',
        educationTitle: 'Ta’lim va o‘qish joylari',
        employmentTitle: 'Kasb va ish faoliyati',
        historyDesc: 'Oilaviy muhim voqealar va esdaliklar.',
        mediaDesc: 'Oilaviy media fayllar va hujjatlar.',
        reportsDesc: 'Bazadagi yozuvlar asosida hisobot.',
        adminsDesc: 'OWNER — to‘liq boshqaruv. REVIEWER — faqat ko‘rish.',
        activityDesc: 'Admin amallari jurnali.',
        settingsDesc: 'Til va tema sozlamalari.',
        owner: 'OWNER', reviewer: 'REVIEWER',
        active: 'Faol', allProfiles: 'Foydalanuvchilar',
        csv: 'CSV eksport', role: 'Rol',
        created: 'Yaratildi', date: 'Sana',
        uploadError: 'Fayl yuklashda xatolik',
        fileTooLarge: 'Fayl hajmi 20 MB dan oshmasligi kerak.'
    },
    ru: {
        overview: 'Обзор', members: 'Члены семьи',
        achievements: 'Достижения', goals: 'Цели',
        education: 'Образование', employment: 'Работа',
        history: 'История семьи', media: 'Медиа и документы',
        reports: 'Отчёты', admins: 'Пользователи',
        activity: 'История активности', settings: 'Настройки',
        dashboard: 'Семейная панель управления',
        addMember: 'Добавить участника', newMember: 'Новый участник',
        newAchievement: 'Новое достижение', newGoal: 'Новая цель',
        newEvent: 'Новое событие', name: 'Имя и фамилия',
        relationship: 'Родство', birthday: 'Дата рождения',
        educationPlace: 'Место учёбы', educationStatus: 'Статус обучения',
        workplace: 'Место работы', position: 'Профессия / должность',
        notes: 'Примечание', title: 'Название', description: 'Описание',
        member: 'Член семьи', family: 'Общее',
        save: 'Сохранить', cancel: 'Отмена',
        edit: 'Изменить', delete: 'Удалить',
        noData: 'Пока нет данных', saved: 'Данные сохранены',
        deleted: 'Данные удалены',
        ownerOnly: 'Действие доступно только OWNER.',
        confirmDelete: 'Удалить эту запись?',
        status: 'Статус', progress: 'Прогресс',
        dueDate: 'Срок', eventDate: 'Дата события',
        planned: 'Запланирована',
        in_progress: 'В процессе', completed: 'Выполнена',
        upload: 'Загрузить файл', file: 'Файл',
        download: 'Открыть', noMembers: 'Нет членов семьи.',
        selectMember: 'Выберите члена семьи',
        general: 'Общее', backend: 'Состояние backend',
        familyMembers: 'Члены семьи',
        achievementsCount: 'Достижения', goalsCount: 'Цели',
        activityCount: 'Активность', databaseRecords: 'Записи базы данных',
        educationTitle: 'Образование и места учёбы',
        employmentTitle: 'Профессия и работа',
        historyDesc: 'Важные семейные события и воспоминания.',
        mediaDesc: 'Семейные медиафайлы и документы.',
        reportsDesc: 'Отчёты на основе записей базы данных.',
        adminsDesc: 'OWNER — полный доступ. REVIEWER — только просмотр.',
        activityDesc: 'Журнал действий.',
        settingsDesc: 'Настройки языка и темы.',
        owner: 'OWNER', reviewer: 'REVIEWER',
        active: 'Активный', allProfiles: 'Пользователи',
        csv: 'Экспорт CSV', role: 'Роль',
        created: 'Создано', date: 'Дата',
        uploadError: 'Ошибка загрузки файла',
        fileTooLarge: 'Размер файла не должен превышать 20 МБ.'
    },
    en: {
        overview: 'Overview', members: 'Family members',
        achievements: 'Achievements', goals: 'Goals',
        education: 'Education', employment: 'Employment',
        history: 'Family history', media: 'Media & documents',
        reports: 'Reports', admins: 'Users',
        activity: 'Activity log', settings: 'Settings',
        dashboard: 'Family dashboard',
        addMember: 'Add member', newMember: 'New member',
        newAchievement: 'New achievement', newGoal: 'New goal',
        newEvent: 'New event', name: 'Full name',
        relationship: 'Relationship', birthday: 'Date of birth',
        educationPlace: 'Education place', educationStatus: 'Education status',
        workplace: 'Workplace', position: 'Position',
        notes: 'Notes', title: 'Title', description: 'Description',
        member: 'Family member', family: 'General',
        save: 'Save', cancel: 'Cancel', edit: 'Edit',
        delete: 'Delete', noData: 'No data yet',
        saved: 'Saved', deleted: 'Deleted',
        ownerOnly: 'Only OWNER can do this.',
        confirmDelete: 'Delete this record?',
        status: 'Status', progress: 'Progress',
        dueDate: 'Due date', eventDate: 'Event date',
        planned: 'Planned', in_progress: 'In progress',
        completed: 'Completed', upload: 'Upload file',
        file: 'File', download: 'Open',
        noMembers: 'No family members.',
        selectMember: 'Select a family member',
        general: 'General', backend: 'Backend status',
        familyMembers: 'Family members',
        achievementsCount: 'Achievements', goalsCount: 'Goals',
        activityCount: 'Activity', databaseRecords: 'Database records',
        educationTitle: 'Education and study places',
        employmentTitle: 'Profession and employment',
        historyDesc: 'Important family events and memories.',
        mediaDesc: 'Family media files and documents.',
        reportsDesc: 'Reports based on database records.',
        adminsDesc: 'OWNER — full access. REVIEWER — read-only.',
        activityDesc: 'Administrator activity log.',
        settingsDesc: 'Language and theme settings.',
        owner: 'OWNER', reviewer: 'REVIEWER',
        active: 'Active', allProfiles: 'Users',
        csv: 'Export CSV', role: 'Role',
        created: 'Created', date: 'Date',
        uploadError: 'File upload error',
        fileTooLarge: 'File size must not exceed 20 MB.'
    }
};

const t = key => translations[lang]?.[key] || translations.uz[key] || key;

const pages = [
    'overview', 'members', 'achievements', 'goals',
    'education', 'employment', 'history', 'media',
    'reports', 'admins', 'activity', 'settings'
];

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
}[c]));

const isOwner = () => S.profile?.role === 'owner';
const fmt = value => value ? esc(String(value).slice(0, 10)) : '—';

function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2800);
}

function showError(message) {
    if ($('#error')) $('#error').textContent = message || '';
}

function initials(name = '') {
    return name.split(/\s+/).slice(0, 2)
        .map(x => x[0] || '').join('').toUpperCase();
}

function requireOwner() {
    if (isOwner()) return true;
    toast(t('ownerOnly'));
    return false;
}

// ================= AUTH =================

async function session(user) {
    if (!db || !user) return;

    // Защита от повторной загрузки одной и той же сессии
    if (starting && currentUserId === user.id) return;

    starting = true;
    currentUserId = user.id;
    S.user = user;
    showError('');

    try {
        const { data, error } = await db.from('profiles')
            .select('id,display_name,role')
            .eq('id', user.id)
            .maybeSingle();

        if (error || !data) {
            showError(error?.message || 'Profil topilmadi.');
            console.error('Profile:', error);
            $('#app')?.classList.add('hidden');
            $('#auth')?.classList.remove('hidden');
            return;
        }

        if (!['owner', 'reviewer'].includes(data.role)) {
            showError('Foydalanuvchi roli noto‘g‘ri.');
            $('#app')?.classList.add('hidden');
            $('#auth')?.classList.remove('hidden');
            return;
        }

        S.profile = data;

        $('#auth')?.classList.add('hidden');
        $('#app')?.classList.remove('hidden');

        if ($('#who')) {
            $('#who').textContent =
                `${data.display_name || user.email} · ${data.role.toUpperCase()}`;
        }

        await load();
        go('overview');

    } catch (error) {
        console.error('Session error:', error);
        showError(error.message || 'Session error');
        $('#app')?.classList.add('hidden');
        $('#auth')?.classList.remove('hidden');
    } finally {
        starting = false;
    }
}

async function login(e) {
    e.preventDefault();

    if (!db) {
        showError('config.js sozlamalarini tekshiring.');
        return;
    }

    const email = $('#email')?.value.trim();
    const password = $('#password')?.value;
    const button = $('#login button[type="submit"]');

    if (!email || !password) {
        return showError('Email va parolni kiriting.');
    }

    if (button) button.disabled = true;
    showError('');

    const { data, error } = await db.auth.signInWithPassword({
        email,
        password
    });

    if (button) button.disabled = false;

    if (error) {
        showError(error.message);
        return;
    }

    if (data.user) await session(data.user);
}

async function logout() {
    if (!db) return;

    const { error } = await db.auth.signOut();

    if (error) {
        toast(error.message);
        return;
    }

    S.user = null;
    S.profile = null;
    currentUserId = null;

    $('#app')?.classList.add('hidden');
    $('#auth')?.classList.remove('hidden');
}

$('#login')?.addEventListener('submit', login);
$('#logout')?.addEventListener('click', logout);

// Слушаем только выход. Восстановление сессии делает start().
if (db) {
    db.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
            S.user = null;
            S.profile = null;
            currentUserId = null;

            $('#app')?.classList.add('hidden');
            $('#auth')?.classList.remove('hidden');
        }
    });
}

// ================= DATABASE =================

async function load() {
    if (!db || !S.user) return;

    S.loading = true;

    try {
        const results = await Promise.all([
            db.from('family_members').select('*').order('created_at'),
            db.from('achievements').select('*,family_members(full_name)')
                .order('created_at', { ascending: false }),
            db.from('goals').select('*,family_members(full_name)')
                .order('created_at', { ascending: false }),
            db.from('audit_logs').select('*')
                .order('created_at', { ascending: false }).limit(100),
            db.from('family_events').select('*,family_members(full_name)')
                .order('event_date', { ascending: false }),
            db.from('profiles').select('id,display_name,role').order('created_at')
        ]);

        const keys = [
            'members', 'achievements', 'goals',
            'logs', 'events', 'profiles'
        ];

        results.forEach((r, i) => {
            if (r.error) {
                console.error(keys[i], r.error);
                return;
            }
            S[keys[i]] = r.data || [];
        });

        await loadMedia();

    } catch (error) {
        console.error('Database load:', error);
        toast(error.message || 'Database error');
    } finally {
        S.loading = false;
    }
}

async function logAction(action, details = {}) {
    if (!db || !S.user || !isOwner()) return;

    const { error } = await db.from('audit_logs').insert({
        actor_id: S.user.id,
        action,
        details
    });

    if (error) console.warn('Audit log:', error.message);
}

// ================= NAVIGATION =================

function go(page) {
    if (!pages.includes(page)) return;

    S.page = page;

    if ($('#crumb')) $('#crumb').textContent = t(page);

    document.querySelectorAll('nav button').forEach(button => {
        button.classList.toggle('active', button.dataset.page === page);
        button.textContent = '　' + t(button.dataset.page);
    });

    render();
}

document.querySelectorAll('nav button').forEach(button => {
    button.addEventListener('click', () => go(button.dataset.page));
});

// ================= UI HELPERS =================

function head(title, description, add = '') {
    return `<div class="head">
        <div><div class="eyebrow">FAMILY WORKSPACE</div>
        <h1>${esc(title)}</h1><p>${esc(description)}</p></div>
        ${add ? `<button class="primary" id="add">${esc(add)}　＋</button>` : ''}
    </div>`;
}

function table(headers, rows) {
    return `<div class="table-wrap"><table class="table">
        <thead><tr>${headers.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead>
        <tbody>${rows || `<tr><td colspan="${headers.length}" class="empty">${esc(t('noData'))}</td></tr>`}</tbody>
    </table></div>`;
}

function memberOptions(selected = '') {
    return `<option value="">${esc(t('family'))}</option>` +
        S.members.map(m => `<option value="${m.id}" ${selected === m.id ? 'selected' : ''}>${esc(m.full_name)}</option>`).join('');
}

function actionButtons(type, id) {
    if (!isOwner()) return '—';

    return `<button data-edit-type="${type}" data-id="${id}">${esc(t('edit'))}</button>
        <button class="del" data-delete-type="${type}" data-id="${id}">${esc(t('delete'))}</button>`;
}

function bindCommon() {
    $('#add')?.addEventListener('click', () => {
        const map = {
            overview: 'member',
            members: 'member',
            achievements: 'achievement',
            goals: 'goal',
            history: 'event'
        };

        if (map[S.page]) openForm(map[S.page]);
    });

    document.querySelectorAll('[data-edit-type]').forEach(btn => {
        btn.addEventListener('click', () => {
            const record = findRecord(btn.dataset.editType, btn.dataset.id);
            if (record) openForm(btn.dataset.editType, record);
        });
    });

    document.querySelectorAll('[data-delete-type]').forEach(btn => {
        btn.addEventListener('click', () =>
            deleteRecord(btn.dataset.deleteType, btn.dataset.id));
    });

    $('#exportReport')?.addEventListener('click', exportReport);
    $('#uploadMedia')?.addEventListener('click', () => $('#mediaFile')?.click());
    $('#mediaFile')?.addEventListener('change', uploadMedia);

    document.querySelectorAll('[data-media-delete]').forEach(btn => {
        btn.addEventListener('click', () => deleteMedia(btn.dataset.mediaDelete));
    });
}

// ================= RENDER =================

function render() {
    const page = S.page;
    let html = '';

    if (page === 'overview') {
        html = head(t('dashboard'), 'FAMILY · Supabase PostgreSQL',
            isOwner() ? t('addMember') : '') + `
            <div class="stats">
                ${[
                    [t('familyMembers'), S.members.length],
                    [t('achievementsCount'), S.achievements.length],
                    [t('goalsCount'), S.goals.length],
                    [t('activityCount'), S.logs.length]
                ].map(([label, value]) => `<div class="stat">
                    <small>${esc(label)}</small><strong>${value}</strong>
                    <em>${esc(t('databaseRecords'))}</em></div>`).join('')}
            </div>
            <div class="cols">
                <div class="panel"><h3>${esc(t('familyMembers'))}</h3>
                    ${S.members.map(m => `<div class="person">
                        <div class="avatar">${esc(initials(m.full_name))}</div>
                        <div><b>${esc(m.full_name)}</b>
                        <small>${esc(m.relationship || '—')} · ${fmt(m.birth_date)}</small></div>
                    </div>`).join('') || t('noMembers')}
                </div>
                <div class="panel"><h3>${esc(t('backend'))}</h3>
                    <div class="notice">Supabase PostgreSQL · ${esc(S.profile?.role?.toUpperCase())}</div>
                    <p>${esc(t('achievementsCount'))}: ${S.achievements.length}</p>
                    <p>${esc(t('goalsCount'))}: ${S.goals.length}</p>
                    <p>${esc(t('history'))}: ${S.events.length}</p>
                </div>
            </div>`;
    }

    else if (page === 'members') {
        html = head(t(page), t('familyMembers'), isOwner() ? t('addMember') : '') +
            `<div class="panel tablepanel"><h3>${esc(t(page))} · ${S.members.length}</h3>` +
            table([t('name'), t('relationship'), t('birthday'), t('educationPlace'), ''],
                S.members.map(m => `<tr>
                    <td><b>${esc(m.full_name)}</b></td>
                    <td>${esc(m.relationship || '—')}</td>
                    <td>${fmt(m.birth_date)}</td>
                    <td>${esc(m.education_place || '—')}</td>
                    <td class="actions">${actionButtons('member', m.id)}</td>
                </tr>`).join('')) + '</div>';
    }

    else if (page === 'achievements' || page === 'goals') {
        const isAchievement = page === 'achievements';
        const type = isAchievement ? 'achievement' : 'goal';
        const records = isAchievement ? S.achievements : S.goals;

        html = head(t(page), t(isAchievement ? 'achievementsCount' : 'goalsCount'),
            isOwner() ? t(isAchievement ? 'newAchievement' : 'newGoal') : '') +
            `<div class="panel tablepanel"><h3>${esc(t(page))} · ${records.length}</h3>` +
            table([t('title'), t('member'), t('description'),
                ...(isAchievement ? [t('date')] : [t('status'), t('progress'), t('dueDate')]), ''],
                records.map(r => `<tr>
                    <td><b>${esc(r.title)}</b></td>
                    <td>${esc(r.family_members?.full_name || t('general'))}</td>
                    <td>${esc(r.description || '—')}</td>
                    ${isAchievement ? `<td>${fmt(r.created_at)}</td>` :
                        `<td>${esc(t(r.status || 'planned'))}</td>
                         <td>${Number(r.progress || 0)}%</td><td>${fmt(r.due_date)}</td>`}
                    <td class="actions">${actionButtons(type, r.id)}</td>
                </tr>`).join('')) + '</div>';
    }

    else if (page === 'education' || page === 'employment') {
        const education = page === 'education';
        const records = S.members.filter(m =>
            education ? m.education_place : m.workplace
        );

        html = head(t(page), t(education ? 'educationTitle' : 'employmentTitle')) +
            `<div class="panel tablepanel">` +
            table([t('name'), t(education ? 'educationPlace' : 'workplace'),
                t(education ? 'educationStatus' : 'position')],
                records.map(m => `<tr><td>${esc(m.full_name)}</td>
                    <td>${esc(education ? m.education_place : m.workplace)}</td>
                    <td>${esc(education ? m.education_status : m.position)}</td></tr>`).join('')) +
            '</div>';
    }

    else if (page === 'history') {
        html = head(t(page), t('historyDesc'), isOwner() ? t('newEvent') : '') +
            `<div class="panel tablepanel"><h3>${esc(t(page))} · ${S.events.length}</h3>` +
            table([t('title'), t('member'), t('description'), t('eventDate'), ''],
                S.events.map(e => `<tr>
                    <td><b>${esc(e.title)}</b></td>
                    <td>${esc(e.family_members?.full_name || t('general'))}</td>
                    <td>${esc(e.description || '—')}</td>
                    <td>${fmt(e.event_date)}</td>
                    <td class="actions">${actionButtons('event', e.id)}</td>
                </tr>`).join('')) + '</div>';
    }

    else if (page === 'media') {
        html = head(t(page), t('mediaDesc')) + `
            <div class="panel">
                <p>${esc(t('mediaDesc'))}</p>
                ${isOwner() ? `<button class="primary" id="uploadMedia">${esc(t('upload'))} ＋</button>
                    <input id="mediaFile" type="file" hidden accept="image/*,.pdf,.doc,.docx,.xls,.xlsx">
                ` : ''}
                <div class="table-wrap"><table class="table">
                    <thead><tr><th>${esc(t('file'))}</th><th>${esc(t('created'))}</th><th></th></tr></thead>
                    <tbody>${S.media.map(f => `<tr>
                        <td>${esc(f.name)}</td><td>${fmt(f.created_at)}</td>
                        <td class="actions"><button data-open-media="${esc(f.name)}">${esc(t('download'))}</button>
                        ${isOwner() ? `<button class="del" data-media-delete="${esc(f.name)}">${esc(t('delete'))}</button>` : ''}</td>
                    </tr>`).join('') || `<tr><td colspan="3" class="empty">${esc(t('noData'))}</td></tr>`}</tbody>
                </table></div>
            </div>`;
    }

    else if (page === 'reports') {
        html = head(t(page), t('reportsDesc')) + `
            <div class="stats">
                <div class="stat"><small>${esc(t('familyMembers'))}</small><strong>${S.members.length}</strong></div>
                <div class="stat"><small>${esc(t('achievements'))}</small><strong>${S.achievements.length}</strong></div>
                <div class="stat"><small>${esc(t('goals'))}</small><strong>${S.goals.length}</strong></div>
                <div class="stat"><small>${esc(t('history'))}</small><strong>${S.events.length}</strong></div>
            </div>
            <div class="panel"><p>${esc(t('reportsDesc'))}</p>
            ${isOwner() ? `<button class="primary" id="exportReport">${esc(t('csv'))}</button>` : ''}</div>`;
    }

    else if (page === 'admins') {
        html = head(t(page), t('adminsDesc')) +
            `<div class="panel tablepanel">` +
            table([t('name'), 'Email / ID', t('role')],
                S.profiles.map(p => `<tr>
                    <td>${esc(p.display_name)}</td>
                    <td>${esc(p.id)}</td>
                    <td>${esc(p.role.toUpperCase())}</td>
                </tr>`).join('')) + '</div>';
    }

    else if (page === 'activity') {
        html = head(t(page), t('activityDesc')) +
            `<div class="panel tablepanel">` +
            table([t('title'), t('date'), 'Details'],
                S.logs.map(log => `<tr>
                    <td>${esc(log.action)}</td>
                    <td>${fmt(log.created_at)}</td>
                    <td>${esc(JSON.stringify(log.details || {}))}</td>
                </tr>`).join('')) + '</div>';
    }

    else {
        html = head(t(page), t('settingsDesc')) +
            `<div class="panel"><div class="notice">
                ${esc(t('settingsDesc'))}<p>${esc(t('role'))}: ${esc(S.profile?.role?.toUpperCase())}</p>
                <p>${esc(t('backend'))}: Supabase PostgreSQL</p>
            </div></div>`;
    }

    if ($('#content')) $('#content').innerHTML = html;
    bindCommon();

    document.querySelectorAll('[data-open-media]').forEach(btn => {
        btn.addEventListener('click', () => openMedia(btn.dataset.openMedia));
    });
}

// ================= FORMS =================

function findRecord(type, id) {
    const source = {
        member: S.members,
        achievement: S.achievements,
        goal: S.goals,
        event: S.events
    }[type];

    return source?.find(x => x.id === id);
}

function openForm(type, record = null) {
    if (!requireOwner()) return;

    editId = record?.id || null;
    editType = type;

    const titleKey = {
        member: 'newMember',
        achievement: 'newAchievement',
        goal: 'newGoal',
        event: 'newEvent'
    }[type];

    $('#modalTitle').textContent = record ? t('edit') : t(titleKey);

    let fields = [];

    if (type === 'member') {
        fields = [
            ['full_name', 'name', 'text', true],
            ['relationship', 'relationship', 'text'],
            ['birth_date', 'birthday', 'date'],
            ['education_place', 'educationPlace', 'text'],
            ['education_status', 'educationStatus', 'text'],
            ['workplace', 'workplace', 'text'],
            ['position', 'position', 'text'],
            ['notes', 'notes', 'textarea']
        ];
    } else {
        fields = [
            ['title', 'title', 'text', true],
            ['description', 'description', 'textarea']
        ];

        if (type === 'goal') {
            fields.push(
                ['status', 'status', 'select'],
                ['progress', 'progress', 'number'],
                ['due_date', 'dueDate', 'date']
            );
        }

        if (type === 'event') {
            fields.push(['event_date', 'eventDate', 'date']);
        }
    }

    const html = fields.map(([name, label, input, required]) => {
        const value = record?.[name] ?? (
            name === 'status' ? 'planned' :
            name === 'progress' ? 0 : ''
        );

        if (input === 'select') {
            return `<label>${esc(t(label))}
                <select name="${name}">
                    <option value="planned" ${value === 'planned' ? 'selected' : ''}>${esc(t('planned'))}</option>
                    <option value="in_progress" ${value === 'in_progress' ? 'selected' : ''}>${esc(t('in_progress'))}</option>
                    <option value="completed" ${value === 'completed' ? 'selected' : ''}>${esc(t('completed'))}</option>
                </select></label>`;
        }

        if (input === 'textarea') {
            return `<label class="wide">${esc(t(label))}
                <textarea name="${name}" rows="3">${esc(value)}</textarea></label>`;
        }

        return `<label class="${['full_name', 'title'].includes(name) ? 'wide' : ''}">
            ${esc(t(label))}
            <input name="${name}" type="${input}" value="${esc(value)}"
                ${required ? 'required' : ''}
                ${name === 'progress' ? 'min="0" max="100"' : ''}>
        </label>`;
    }).join('');

    const memberSelect = type !== 'member' ? `
        <label class="wide">${esc(t('member'))}
            <select name="member_id">${memberOptions(record?.member_id || '')}</select>
        </label>` : '';

    $('#record').dataset.type = type;
    $('#fields').innerHTML = html + memberSelect;
    $('#modal').showModal();
}

$('#cancel')?.addEventListener('click', () => {
    $('#modal')?.close();
});

$('#record')?.addEventListener('submit', async e => {
    e.preventDefault();

    if (!requireOwner() || !db) return;

    const type = e.currentTarget.dataset.type;

    const tableName = {
        member: 'family_members',
        achievement: 'achievements',
        goal: 'goals',
        event: 'family_events'
    }[type];

    const data = Object.fromEntries(new FormData(e.currentTarget).entries());

    Object.keys(data).forEach(k => {
        if (data[k] === '') data[k] = null;
    });

    if (type === 'member' && !editId) data.status = 'Faol';

    if (type === 'goal') {
        data.progress = Math.max(0, Math.min(100, Number(data.progress || 0)));

        if (data.status === 'completed') {
            data.progress = 100;
            data.completed_at = new Date().toISOString();
        } else {
            data.completed_at = null;
        }
    }

    if (type === 'event') data.created_by = S.user.id;

    const updating = Boolean(editId && editType === type);

    const query = updating
        ? db.from(tableName).update(data).eq('id', editId)
        : db.from(tableName).insert(data);

    const { error } = await query;

    if (error) {
        console.error('Save:', error);
        toast(error.message);
        return;
    }

    await logAction(`${updating ? 'UPDATE' : 'CREATE'} ${type}`, {
        id: editId,
        title: data.title || data.full_name || ''
    });

    $('#modal').close();
    editId = null;
    editType = null;

    await refresh();
    toast(t('saved'));
});

async function deleteRecord(type, id) {
    if (!requireOwner() || !confirm(t('confirmDelete'))) return;

    const tableName = {
        member: 'family_members',
        achievement: 'achievements',
        goal: 'goals',
        event: 'family_events'
    }[type];

    const { error } = await db.from(tableName).delete().eq('id', id);

    if (error) return toast(error.message);

    await logAction(`DELETE ${type}`, { id });
    await refresh();
    toast(t('deleted'));
}

async function refresh() {
    await load();
    render();
}

// ================= MEDIA =================

async function loadMedia() {
    if (!db) return;

    const { data, error } = await db.storage.from(MEDIA_BUCKET)
        .list('', {
            limit: 100,
            sortBy: { column: 'created_at', order: 'desc' }
        });

    if (error) {
        console.error('Media list:', error);
        S.media = [];
        return;
    }

    S.media = (data || []).filter(f =>
        f.name && !f.id?.startsWith('folder')
    );
}

async function uploadMedia(e) {
    if (!requireOwner()) return;

    const file = e.target.files?.[0];
    e.target.value = '';

    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
        return toast(t('fileTooLarge'));
    }

    const safeName = file.name.replace(/[^\w.\-() ]/g, '_');
    const path = `${Date.now()}_${safeName}`;

    const { error } = await db.storage.from(MEDIA_BUCKET).upload(path, file, {
        cacheControl: '3600',
        upsert: false
    });

    if (error) {
        console.error('Upload:', error);
        return toast(`${t('uploadError')}: ${error.message}`);
    }

    await logAction('UPLOAD media', { file: path });
    await loadMedia();
    render();
    toast(t('saved'));
}

async function openMedia(name) {
    const { data, error } = await db.storage.from(MEDIA_BUCKET)
        .createSignedUrl(name, 3600);

    if (error) return toast(error.message);

    window.open(data.signedUrl, '_blank', 'noopener');
}

async function deleteMedia(name) {
    if (!requireOwner() || !confirm(t('confirmDelete'))) return;

    const { error } = await db.storage.from(MEDIA_BUCKET).remove([name]);

    if (error) return toast(error.message);

    await logAction('DELETE media', { file: name });
    await loadMedia();
    render();
    toast(t('deleted'));
}

// ================= CSV REPORT =================

function exportReport() {
    if (!requireOwner()) return;

    const rows = [
        ['Name', 'Relationship', 'Birth date', 'Education', 'Workplace'],
        ...S.members.map(m => [
            m.full_name,
            m.relationship,
            m.birth_date,
            m.education_place,
            m.workplace
        ])
    ];

    const csv = '\uFEFF' + rows.map(row =>
        row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')
    ).join('\r\n');

    const blob = new Blob([csv], {
        type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'family-report.csv';
    a.click();

    URL.revokeObjectURL(url);
}

// ================= THEME & LANGUAGE =================

if (localStorage.getItem('family-theme') === 'dark') {
    document.body.classList.add('dark');
}

$('#theme')?.addEventListener('click', () => {
    document.body.classList.toggle('dark');

    localStorage.setItem(
        'family-theme',
        document.body.classList.contains('dark') ? 'dark' : 'light'
    );
});

if ($('#lang')) {
    $('#lang').value = lang;

    $('#lang').addEventListener('change', e => {
        lang = e.target.value;
        localStorage.setItem('family-lang', lang);
        render();

        if ($('#crumb')) {
            $('#crumb').textContent = t(S.page);
        }
    });
}

// ================= START =================

async function start() {
    if (!db) {
        showError('config.js faylida Supabase URL va publishable key kiriting.');
        $('#auth')?.classList.remove('hidden');
        return;
    }

    // Пока проверяем сессию, не показываем форму входа.
    $('#auth')?.classList.add('hidden');
    $('#app')?.classList.add('hidden');

    try {
        const { data, error } = await db.auth.getSession();

        if (error) {
            showError(error.message);
            $('#auth')?.classList.remove('hidden');
            return;
        }

        if (data.session?.user) {
            await session(data.session.user);
        } else {
            $('#auth')?.classList.remove('hidden');
        }

    } catch (error) {
        console.error('Startup:', error);
        showError(error.message || 'Startup error');
        $('#auth')?.classList.remove('hidden');
    }
}

start();
