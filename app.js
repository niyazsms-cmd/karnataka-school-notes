const SUB_URL = "https://rpbbkjadwuxmgaocrzmw.supabase.co"; 
const SUB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwYmJramFkd3V4bWdhb2Nyem13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTA3NjMsImV4cCI6MjExMTg4Njc2M30.ZBJQ2KMmGctBX_RK3tT9sdmJYEuQFqeTK3HzK5NoIyA";
const ADMIN_PIN = "1234"; // ನಿಮ್ಮ ರಹಸ್ಯ Admin PIN

let sbClient = null;
if (window.supabase) {
    sbClient = window.supabase.createClient(SUB_URL, SUB_KEY);
}

let isAdminUnlocked = false;
let state = {
    view: "medium",
    medium: "",
    classNum: null,
    subject: "",
    subjectLabel: "",
    part: "",
    lesson: null
};

const subjectsPrimary = [
    { id: "Kannada", kn: "ಕನ್ನಡ", en: "ಕನ್ನಡ", emoji: "📘" },
    { id: "English", kn: "English", en: "English", emoji: "🔤" },
    { id: "Maths", kn: "ಗಣಿತ", en: "Maths", emoji: "🔢" },
    { id: "EVS", kn: "ಪರಿಸರ ಅಧ್ಯಯನ", en: "EVS", emoji: "🌱" }
];

const subjectsHigh = [
    { id: "Kannada", kn: "ಕನ್ನಡ", en: "ಕನ್ನಡ", emoji: "📘" },
    { id: "English", kn: "English", en: "English", emoji: "🔤" },
    { id: "Hindi", kn: "हिन्दी", en: "हिन्दी", emoji: "📙" },
    { id: "Maths", kn: "ಗಣಿತ", en: "Maths", emoji: "📐" },
    { id: "Science", kn: "ವಿಜ್ಞಾನ", en: "Science", emoji: "🔬" },
    { id: "Social Science", kn: "ಸಮಾಜ ವಿಜ್ಞಾನ", en: "Social Science", emoji: "🌍" }
];

// Read-Only Copy Protection
document.addEventListener("contextmenu", e => {
    if (e.target.closest("#view-reader")) e.preventDefault();
});
document.addEventListener("copy", e => {
    if (e.target.closest("#view-reader")) e.preventDefault();
});

document.addEventListener("DOMContentLoaded", () => {
    updateAdminSubjects();
    document.getElementById("admin-form").addEventListener("submit", handleSaveNote);
});

function showView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");

    const navBar = document.getElementById("nav-bar");
    const bc = document.getElementById("breadcrumb");
    const backBtn = document.querySelector(".back-btn");
    const isKn = state.medium === "Kannada";

    if (viewName === "medium") {
        navBar.style.display = "none";
    } else {
        navBar.style.display = "flex";
        if (backBtn) {
            backBtn.textContent = (viewName === "admin" || isKn) ? "⬅ ಹಿಂದಕ್ಕೆ" : "⬅ Back";
        }
        let crumbs = [];
        if (state.medium) crumbs.push(isKn ? "ಕನ್ನಡ ಮಾಧ್ಯಮ" : "English Medium");
        if (state.classNum) crumbs.push(isKn ? `${state.classNum}ನೇ ತರಗತಿ` : `Class ${state.classNum}`);
        if (state.subjectLabel) crumbs.push(state.subjectLabel);
        if (state.part) crumbs.push(isKn ? (state.part === "Part 1" ? "ಭಾಗ - 1" : "ಭಾಗ - 2") : state.part);
        if (viewName === "admin") crumbs = ["Admin"];
        bc.textContent = crumbs.join(" › ");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function goBack() {
    if (state.view === "reader") {
        showView("lessons");
    } else if (state.view === "lessons") {
        state.part = "";
        showView("parts");
    } else if (state.view === "parts") {
        state.subject = "";
        state.subjectLabel = "";
        showView("subjects");
    } else if (state.view === "subjects") {
        state.classNum = null;
        showView("classes");
    } else if (state.view === "classes" || state.view === "admin") {
        state.medium = "";
        showView("medium");
    }
}

function selectMedium(med) {
    state.medium = med;
    const isKn = med === "Kannada";
    document.getElementById("class-heading").textContent =
        isKn ? "ತರಗತಿ ಆಯ್ಕೆ ಮಾಡಿ" : "Select Class";
    renderClasses();
    showView("classes");
}

function renderClasses() {
    const grid = document.getElementById("classes-grid");
    const isKn = state.medium === "Kannada";
    grid.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
        const isPrimary = i <= 5;
        const card = document.createElement("div");
        card.className = `class-card ${isPrimary ? "primary" : ""}`;
        const title = isKn ? `${i}ನೇ ತರಗತಿ` : `Class ${i}`;
        const subCount = isKn
            ? `${isPrimary ? 4 : 6} ವಿಷಯಗಳು`
            : `${isPrimary ? 4 : 6} Subjects`;
        card.innerHTML = `
            <h4>${title}</h4>
            <span>${subCount}</span>
        `;
        card.onclick = () => selectClass(i);
        grid.appendChild(card);
    }
}

function selectClass(cls) {
    state.classNum = cls;
    const isKn = state.medium === "Kannada";
    const list = cls <= 5 ? subjectsPrimary : subjectsHigh;
    const grid = document.getElementById("subjects-grid");
    grid.innerHTML = "";

    document.getElementById("subject-heading").textContent =
        isKn ? `${cls}ನೇ ತರಗತಿ — ವಿಷಯ ಆಯ್ಕೆ ಮಾಡಿ` : `Class ${cls} — Select Subject`;

    list.forEach(sub => {
        const label = isKn ? sub.kn : sub.en;
        const card = document.createElement("div");
        card.className = "subject-card";
        card.innerHTML = `
            <div class="sub-emoji">${sub.emoji}</div>
            <h4>${label}</h4>
        `;
        card.onclick = () => selectSubject(sub.id, label);
        grid.appendChild(card);
    });

    showView("subjects");
}

function selectSubject(subId, subLabel) {
    state.subject = subId;
    state.subjectLabel = subLabel;
    const isKn = state.medium === "Kannada";

    document.getElementById("part-heading").textContent =
        isKn ? `${subLabel} — ಭಾಗ ಆಯ್ಕೆ ಮಾಡಿ` : `${subLabel} — Select Part`;

    const partCards = document.querySelectorAll("#view-parts .part-win");
    if (partCards.length >= 2) {
        partCards[0].querySelector("h3").textContent = isKn ? "ಭಾಗ - 1" : "Part 1";
        partCards[0].querySelector("p").textContent = isKn ? "ಮೊದಲ ಸೆಮಿಸ್ಟರ್" : "Semester 1";
        partCards[1].querySelector("h3").textContent = isKn ? "ಭಾಗ - 2" : "Part 2";
        partCards[1].querySelector("p").textContent = isKn ? "ಎರಡನೇ ಸೆಮಿಸ್ಟರ್" : "Semester 2";
    }

    showView("parts");
}

async function selectPart(partName) {
    state.part = partName;
    const isKn = state.medium === "Kannada";
    const partLabel = isKn
        ? (partName === "Part 1" ? "ಭಾಗ - 1" : "ಭಾಗ - 2")
        : partName;
    document.getElementById("lesson-heading").textContent =
        isKn ? `${state.subjectLabel} • ${partLabel} — ಪಾಠಗಳು` : `${state.subjectLabel} • ${partLabel} — Lessons`;
    showView("lessons");
    await loadLessons();
}

async function loadLessons() {
    const container = document.getElementById("lessons-list");
    const isKn = state.medium === "Kannada";
    container.innerHTML = `<p style='text-align:center; font-weight:bold;'>${isKn ? "ಲೋಡ್ ಆಗುತ್ತಿದೆ..." : "Loading..."}</p>`;

    if (!sbClient) {
        container.innerHTML = "<p style='text-align:center; color:red;'>Database error!</p>";
        return;
    }

    const { data, error } = await sbClient
        .from("notes")
        .select("*")
        .eq("medium", state.medium)
        .eq("class_num", state.classNum)
        .eq("subject", state.subject)
        .eq("part", state.part)
        .order("lesson_no", { ascending: true });

    if (error) {
        container.innerHTML = `<p style='text-align:center; color:red;'>Error: ${error.message}</p>`;
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = `
            <div style="background:white; padding:18px; border-radius:12px; text-align:center; font-weight:700; color:#555;">
                ${isKn ? "ಈ ವಿಭಾಗಕ್ಕೆ ಇನ್ನೂ ಪಾಠಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ." : "No lessons added yet for this section."}
            </div>
        `;
        return;
    }

    container.innerHTML = "";
    data.forEach(item => {
        const card = document.createElement("div");
        card.className = "lesson-card";
        const badgeText = isKn ? `ಪಾಠ ${item.lesson_no}` : `Lesson ${item.lesson_no}`;
        card.innerHTML = `
            <div class="lesson-info">
                <span class="lesson-num">${badgeText}</span>
                <span class="lesson-title">${item.lesson_name}</span>
            </div>
            ${isAdminUnlocked ? `<button type="button" class="del-lesson-btn" onclick="deleteLesson(event, '${item.id}', '${item.lesson_name}')">🗑️</button>` : "<span>➡️</span>"}
        `;
        card.onclick = () => openReader(item);
        container.appendChild(card);
    });
}

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function isQuestionNumberLine(trimmed) {
    return (
        /^(ಪ್ರಶ್ನೆ|ಪ್ರ\.?)\s*\d+/i.test(trimmed) ||
        /^(question|q)\s*[\d.:)]/i.test(trimmed) ||
        /^(प्रश्न|प्र\.?)\s*\d+/i.test(trimmed) ||
        /^\d+\s*[.):-]\s*/.test(trimmed)
    );
}

function isAnswerLine(trimmed) {
    return (
        /^(ಉತ್ತರ|ಉ\.?)\s*[:.-]?/i.test(trimmed) ||
        /^(answer|ans)\s*[:.-]?/i.test(trimmed) ||
        /^(उत्तर|उ\.?)\s*[:.-]?/i.test(trimmed)
    );
}

function formatQaToHtml(rawText) {
    if (!rawText) return "";
    const lines = rawText.split(/\r?\n/);
    let html = "";
    let hasSeenFirstQuestion = false;

    for (let i = 0; i < lines.length; i++) {
        const rawLine = lines[i];
        const trimmed = rawLine.trim();

        if (!trimmed) continue;

        const safeLine = escapeHtml(rawLine);

        if (isQuestionNumberLine(trimmed)) {
            if (hasSeenFirstQuestion) {
                html += `<div style="height: 14px;"></div>`;
            }
            hasSeenFirstQuestion = true;
            html += `<div style="color: #dc2626; font-weight: 800; margin-top: 4px;">${safeLine}</div>`;
        } else if (isAnswerLine(trimmed)) {
            html += `<div style="color: #111827; font-weight: 400; margin-top: 2px;">${safeLine}</div>`;
        } else {
            html += `<div style="color: #111827; font-weight: 400; margin-top: 2px;">${safeLine}</div>`;
        }
    }

    return html;
}

function openReader(item) {
    state.lesson = item;
    const isKn = state.medium === "Kannada";
    const metaText = isKn
        ? `ಕನ್ನಡ ಮಾಧ್ಯಮ • ${state.classNum}ನೇ ತರಗತಿ • ${state.subjectLabel}`
        : `English Medium • Class ${state.classNum} • ${state.subjectLabel}`;
    document.getElementById("reader-meta").textContent = metaText;
    document.getElementById("reader-title").textContent =
        isKn ? `ಪಾಠ ${item.lesson_no}: ${item.lesson_name}` : `Lesson ${item.lesson_no}: ${item.lesson_name}`;
    document.getElementById("reader-body").innerHTML = formatQaToHtml(item.qa_content);
    showView("reader");
}

function openAdmin() {
    if (!isAdminUnlocked) {
        const pin = prompt("Admin PIN ನಮೂದಿಸಿ:");
        if (pin !== ADMIN_PIN) {
            alert("ತಪ್ಪಾದ PIN!");
            return;
        }
        isAdminUnlocked = true;
    }
    showView("admin");
}

function updateAdminSubjects() {
    const cls = parseInt(document.getElementById("adm_class").value, 10);
    const med = document.getElementById("adm_medium").value;
    const list = cls <= 5 ? subjectsPrimary : subjectsHigh;
    const sel = document.getElementById("adm_subject");
    sel.innerHTML = "";
    list.forEach(s => {
        const label = med === "Kannada" ? s.kn : s.en;
        sel.add(new Option(label, s.id));
    });
}

async function handleSaveNote(e) {
    e.preventDefault();
    if (!sbClient) return;

    const noteObj = {
        medium: document.getElementById("adm_medium").value,
        class_num: parseInt(document.getElementById("adm_class").value, 10),
        subject: document.getElementById("adm_subject").value,
        part: document.getElementById("adm_part").value,
        lesson_no: parseInt(document.getElementById("adm_lesson_no").value, 10),
        lesson_name: document.getElementById("adm_lesson_name").value.trim(),
        qa_content: document.getElementById("adm_qa").value.trim()
    };

    const { error } = await sbClient.from("notes").insert([noteObj]);
    if (error) {
        alert("ಸೇವ್ ಆಗಲಿಲ್ಲ: " + error.message);
    } else {
        alert("✅ ಪಾಠದ ನೋಟ್ಸ್ ಯಶಸ್ವಿಯಾಗಿ ಸೇವ್ ಆಗಿದೆ!");
        document.getElementById("adm_lesson_no").value = noteObj.lesson_no + 1;
        document.getElementById("adm_lesson_name").value = "";
        document.getElementById("adm_qa").value = "";
    }
}

async function deleteLesson(e, id, name) {
    e.stopPropagation();
    if (!confirm(`"${name}" ಅನ್ನು ಅಳಿಸಬೇಕೇ?`)) return;
    const { error } = await sbClient.from("notes").delete().eq("id", id);
    if (!error) {
        loadLessons();
    } else {
        alert("ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ: " + error.message);
    }
}
