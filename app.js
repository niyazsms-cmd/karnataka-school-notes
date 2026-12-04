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
    part: "",
    lesson: null
};

const subjectsPrimary = [
    { id: "Kannada", kn: "ಕನ್ನಡ", en: "Kannada", emoji: "📘" },
    { id: "English", kn: "ಇಂಗ್ಲಿಷ್ (English)", en: "English", emoji: "🔤" },
    { id: "Maths", kn: "ಗಣಿತ", en: "Mathematics", emoji: "🔢" },
    { id: "EVS", kn: "ಪರಿಸರ ಅಧ್ಯಯನ", en: "EVS", emoji: "🌱" }
];

const subjectsHigh = [
    { id: "Kannada", kn: "ಕನ್ನಡ", en: "Kannada", emoji: "📘" },
    { id: "English", kn: "ಇಂಗ್ಲಿಷ್ (English)", en: "English", emoji: "🔤" },
    { id: "Hindi", kn: "ಹಿಂದಿ (Hindi)", en: "Hindi", emoji: "📙" },
    { id: "Maths", kn: "ಗಣಿತ", en: "Mathematics", emoji: "📐" },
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
    renderClasses();
    updateAdminSubjects();
    document.getElementById("admin-form").addEventListener("submit", handleSaveNote);
});

function showView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");

    const navBar = document.getElementById("nav-bar");
    const bc = document.getElementById("breadcrumb");

    if (viewName === "medium") {
        navBar.style.display = "none";
    } else {
        navBar.style.display = "flex";
        let crumbs = [];
        if (state.medium) crumbs.push(state.medium === "Kannada" ? "ಕನ್ನಡ ಮಾಧ್ಯಮ" : "English Medium");
        if (state.classNum) crumbs.push(`Class ${state.classNum}`);
        if (state.subject) crumbs.push(state.subject);
        if (state.part) crumbs.push(state.part);
        if (viewName === "admin") crumbs = ["Admin Panel"];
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
    document.getElementById("class-heading").textContent =
        med === "Kannada" ? "ಕನ್ನಡ ಮಾಧ್ಯಮ — ತರಗತಿ ಆಯ್ಕೆ ಮಾಡಿ" : "English Medium — Select Class";
    showView("classes");
}

function renderClasses() {
    const grid = document.getElementById("classes-grid");
    grid.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
        const isPrimary = i <= 5;
        const card = document.createElement("div");
        card.className = `class-card ${isPrimary ? "primary" : ""}`;
        card.innerHTML = `
            <h4>Class ${i} (${i}ನೇ ತರಗತಿ)</h4>
            <span>${isPrimary ? "4 ವಿಷಯಗಳು (Subjects)" : "6 ವಿಷಯಗಳು (Subjects)"}</span>
        `;
        card.onclick = () => selectClass(i);
        grid.appendChild(card);
    }
}

function selectClass(cls) {
    state.classNum = cls;
    const list = cls <= 5 ? subjectsPrimary : subjectsHigh;
    const grid = document.getElementById("subjects-grid");
    grid.innerHTML = "";

    document.getElementById("subject-heading").textContent =
        `Class ${cls} — ವಿಷಯ ಆಯ್ಕೆ ಮಾಡಿ (${list.length} Subjects)`;

    list.forEach(sub => {
        const label = state.medium === "Kannada" ? sub.kn : sub.en;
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
    document.getElementById("part-heading").textContent = `${subLabel} — ಭಾಗ ಆಯ್ಕೆ ಮಾಡಿ`;
    showView("parts");
}

async function selectPart(partName) {
    state.part = partName;
    const partLabel = partName === "Part 1" ? "ಭಾಗ - 1 (Part 1)" : "ಭಾಗ - 2 (Part 2)";
    document.getElementById("lesson-heading").textContent = `${state.subject} • ${partLabel} — ಪಾಠಗಳು`;
    showView("lessons");
    await loadLessons();
}

async function loadLessons() {
    const container = document.getElementById("lessons-list");
    container.innerHTML = "<p style='text-align:center; font-weight:bold;'>ಲೋಡ್ ಆಗುತ್ತಿದೆ...</p>";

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
        container.innerHTML = `<p style='text-align:center; color:red;'>ದೋಷ: ${error.message}</p>`;
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = `
            <div style="background:white; padding:18px; border-radius:12px; text-align:center; font-weight:700; color:#555;">
                ಈ ವಿಭಾಗಕ್ಕೆ ಇನ್ನೂ ಪಾಠಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ.<br>
                <small>(ಶೀಘ್ರದಲ್ಲೇ ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗುತ್ತದೆ)</small>
            </div>
        `;
        return;
    }

    container.innerHTML = "";
    data.forEach(item => {
        const card = document.createElement("div");
        card.className = "lesson-card";
        card.innerHTML = `
            <div class="lesson-info">
                <span class="lesson-num">ಪಾಠ ${item.lesson_no}</span>
                <span class="lesson-title">${item.lesson_name}</span>
            </div>
            ${isAdminUnlocked ? `<button type="button" class="del-lesson-btn" onclick="deleteLesson(event, '${item.id}', '${item.lesson_name}')">🗑️</button>` : "<span>➡️</span>"}
        `;
        card.onclick = () => openReader(item);
        container.appendChild(card);
    });
}

function openReader(item) {
    state.lesson = item;
    document.getElementById("reader-meta").textContent =
        `${state.medium} Medium • Class ${state.classNum} • ${state.subject} (${state.part})`;
    document.getElementById("reader-title").textContent =
        `ಪಾಠ ${item.lesson_no}: ${item.lesson_name}`;
    document.getElementById("reader-body").textContent = item.qa_content;
    showView("reader");
}

function openAdmin() {
    if (!isAdminUnlocked) {
        const pin = prompt("Admin PIN ನಮೂದಿಸಿ (Default: 1234):");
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
    const list = cls <= 5 ? subjectsPrimary : subjectsHigh;
    const sel = document.getElementById("adm_subject");
    sel.innerHTML = "";
    list.forEach(s => {
        sel.add(new Option(`${s.kn} / ${s.en}`, s.id));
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
    if (!confirm(`"ಪಾಠ: ${name}" ಅನ್ನು ಅಳಿಸಬೇಕೇ?`)) return;
    const { error } = await sbClient.from("notes").delete().eq("id", id);
    if (!error) {
        loadLessons();
    } else {
        alert("ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ: " + error.message);
    }
}
