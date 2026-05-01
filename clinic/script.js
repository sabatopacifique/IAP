// GET STORAGE
let patients = JSON.parse(localStorage.getItem("patients")) || [];
let settings = JSON.parse(localStorage.getItem("clinicSettings")) || {
    clinicName: "HealthCare",
    phone: "",
    address: "",
    language: "en",
    theme: "light",
    notify: false,
    logo: null
};

function savePatients() {
    localStorage.setItem("patients", JSON.stringify(patients));
}

function saveSettings() {
    settings.clinicName = document.getElementById("clinicName")?.value.trim() || settings.clinicName;
    settings.phone = document.getElementById("phone")?.value.trim() || settings.phone;
    settings.address = document.getElementById("address")?.value.trim() || settings.address;
    settings.language = document.getElementById("language")?.value || settings.language;
    settings.theme = document.getElementById("theme")?.value || settings.theme;
    settings.notify = document.getElementById("notify")?.checked || false;
    localStorage.setItem("clinicSettings", JSON.stringify(settings));
    applySettings();
    alert("Settings saved.");
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        settings.logo = e.target.result;
        document.getElementById("logoPreview").src = settings.logo;
        
        // Update all pages' logos immediately
        const allLogos = document.querySelectorAll("#clinicLogo");
        allLogos.forEach(logo => {
            logo.src = settings.logo;
        });
        
        localStorage.setItem("clinicSettings", JSON.stringify(settings));
    };
    reader.readAsDataURL(file);
}

function getTodayString() {
    return new Date().toLocaleDateString();
}

function renderQueue() {
    const queueList = document.getElementById("queueList");
    if (!queueList) return;

    const today = getTodayString();
    const todaysPatients = patients.filter(p => p.date === today);
    queueList.innerHTML = "";

    if (todaysPatients.length === 0) {
        queueList.innerHTML = "<li>No patients checked in today.</li>";
        return;
    }

    todaysPatients.forEach((patient, index) => {
        const li = document.createElement("li");
        li.textContent = `${index + 1}. ${patient.name} - ${patient.phone || "No phone"} (${patient.status || "Waiting"})`;
        queueList.appendChild(li);
    });
}

function renderVisitList(filterText = "") {
    const visitList = document.getElementById("visitList");
    if (!visitList) return;

    const text = filterText.trim().toLowerCase();
    const filteredPatients = patients
        .map((patient, index) => ({ patient, index }))
        .filter(({ patient }) => {
            if (!text) return true;
            return [patient.name, patient.phone, patient.gender, patient.status]
                .filter(Boolean)
                .some(value => value.toLowerCase().includes(text));
        });

    visitList.innerHTML = "";

    if (filteredPatients.length === 0) {
        visitList.innerHTML = "<li>No visits found.</li>";
        return;
    }

    filteredPatients.forEach(({ patient, index }, itemIndex) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${itemIndex + 1}. ${patient.name} - ${patient.phone || "No phone"} [${patient.status || "Waiting"}]</span>
            <div>
                <button type="button" onclick="markDone(${index})">Done</button>
                <button type="button" onclick="deleteVisit(${index})">Delete</button>
            </div>
        `;
        visitList.appendChild(li);
    });
}

function renderPatientList(filterText = "") {
    const patientList = document.getElementById("patientList");
    if (!patientList) return;

    const text = filterText.trim().toLowerCase();
    const filteredPatients = patients.filter(patient => {
        if (!text) return true;
        return [patient.name, patient.phone, patient.gender, patient.status, patient.date]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(text));
    });

    patientList.innerHTML = "";

    if (filteredPatients.length === 0) {
        patientList.innerHTML = "<li>No patients found.</li>";
        return;
    }

    filteredPatients.forEach((patient, index) => {
        const li = document.createElement("li");
        li.textContent = `${index + 1}. ${patient.name} - ${patient.phone || "No phone"} (${patient.status || "Waiting"})`;        
        patientList.appendChild(li);
    });
}

function updateDashboardStats() {
    const totalEl = document.getElementById("totalPatients");
    const todayEl = document.getElementById("todayPatients");
    const waitingEl = document.getElementById("waitingPatients");
    const doneEl = document.getElementById("donePatients");
    if (!totalEl || !todayEl || !waitingEl || !doneEl) return;

    const today = getTodayString();
    totalEl.textContent = patients.length;
    todayEl.textContent = patients.filter(p => p.date === today).length;
    waitingEl.textContent = patients.filter(p => p.status !== "Done").length;
    doneEl.textContent = patients.filter(p => p.status === "Done").length;
}

function renderReports() {
    const reportToday = document.getElementById("reportToday");
    const reportWaiting = document.getElementById("reportWaiting");
    const reportDone = document.getElementById("reportDone");
    const reportTotal = document.getElementById("reportTotal");
    const reportList = document.getElementById("reportList");
    if (!reportToday || !reportWaiting || !reportDone || !reportTotal || !reportList) return;

    const today = getTodayString();
    const todaysPatients = patients.filter(p => p.date === today);
    const waitingCount = patients.filter(p => p.status !== "Done").length;
    const doneCount = patients.filter(p => p.status === "Done").length;

    reportToday.textContent = todaysPatients.length;
    reportWaiting.textContent = waitingCount;
    reportDone.textContent = doneCount;
    reportTotal.textContent = patients.length;

    reportList.innerHTML = "";
    if (patients.length === 0) {
        reportList.innerHTML = "<li>No appointments yet.</li>";
        return;
    }

    patients.slice(-10).reverse().forEach((patient, index) => {
        const li = document.createElement("li");
        li.textContent = `${index + 1}. ${patient.name} - ${patient.phone || "No phone"} (${patient.status || "Waiting"}) on ${patient.date}`;
        reportList.appendChild(li);
    });
}

function applySettings() {
    document.body.classList.toggle("theme-dark", settings.theme === "dark");

    // Update sidebar branding on all pages
    const titleEl = document.getElementById("clinicTitle");
    const phoneEl = document.getElementById("clinicPhone");
    const addressEl = document.getElementById("clinicAddress");
    const logoEl = document.getElementById("clinicLogo");
    
    if (titleEl) titleEl.textContent = settings.clinicName || "HealthCare";
    if (phoneEl) phoneEl.textContent = settings.phone ? `Phone: ${settings.phone}` : "";
    if (addressEl) addressEl.textContent = settings.address ? `${settings.address}` : "";
    if (logoEl && settings.logo) logoEl.src = settings.logo;

    // Load settings on settings page
    if (document.getElementById("clinicName")) {
        document.getElementById("clinicName").value = settings.clinicName;
        document.getElementById("phone").value = settings.phone;
        document.getElementById("address").value = settings.address;
        document.getElementById("language").value = settings.language;
        document.getElementById("theme").value = settings.theme;
        document.getElementById("notify").checked = settings.notify;
        if (document.getElementById("logoPreview") && settings.logo) {
            document.getElementById("logoPreview").src = settings.logo;
        }
    }
}

function markDone(i) {
    if (!patients[i]) return;
    patients[i].status = "Done";
    savePatients();
    renderVisitList(document.getElementById("visitSearch")?.value || "");
    renderPatientList(document.getElementById("searchBox")?.value || "");
    renderQueue();
    updateDashboardStats();
    renderReports();
}

function deleteVisit(i) {
    if (!patients[i]) return;
    patients.splice(i, 1);
    savePatients();
    renderVisitList(document.getElementById("visitSearch")?.value || "");
    renderPatientList(document.getElementById("searchBox")?.value || "");
    renderQueue();
    updateDashboardStats();
    renderReports();
}

const form = document.getElementById("checkinForm");
if (form) {
    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("name")?.value.trim();
        const phone = document.getElementById("phone")?.value.trim();
        const gender = document.getElementById("gender")?.value;
        const age = document.getElementById("age")?.value.trim();

        if (!name || !phone || !age) {
            alert("Please fill in name, phone, and age.");
            return;
        }

        const patient = {
            name,
            phone,
            gender: gender || "Not specified",
            age: age || "Not specified",
            date: getTodayString(),
            status: "Waiting"
        };

        patients.push(patient);
        savePatients();

        alert("Patient added!");
        form.reset();
        renderQueue();
        updateDashboardStats();
        renderPatientList(document.getElementById("searchBox")?.value || "");
        renderReports();
    });
}

const visitSearch = document.getElementById("visitSearch");
if (visitSearch) {
    visitSearch.addEventListener("input", function () {
        renderVisitList(this.value);
    });
}

const searchBox = document.getElementById("searchBox");
if (searchBox) {
    searchBox.addEventListener("input", function () {
        renderPatientList(this.value);
    });
}

const logoInput = document.getElementById("logoInput");
if (logoInput) {
    logoInput.addEventListener("change", handleLogoUpload);
}

applySettings();
renderQueue();
renderVisitList();
renderPatientList();
updateDashboardStats();
renderReports();
