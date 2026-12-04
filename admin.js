/* =========================================
   BARACA ADMIN DASHBOARD
   CLIENT + GUARDIAN FEEDBACK
   Complete Fixed Version
========================================= */

const cfg = window.BARACA_CONFIG || {};

if (
  !window.supabase ||
  !cfg.supabaseUrl ||
  !cfg.supabaseAnonKey
) {
  alert("Supabase সংযোগ পাওয়া যায়নি। config.js পরীক্ষা করুন।");
  throw new Error("BARACA Supabase configuration missing.");
}

const client = window.supabase.createClient(
  cfg.supabaseUrl,
  cfg.supabaseAnonKey
);

const $ = id => document.getElementById(id);

let allRows = [];
let filteredRows = [];
let editingId = null;

let activeType = "client";
let activeTable = "feedback_submissions";

// Prevent old requests from replacing current tab data
let loadRequestId = 0;

/* =========================================
   SERVICE NAMES
========================================= */

const serviceNames = [
  "Admission Procedure",
  "Medical Care",
  "Counseling Services",
  "Class & Sessions",
  "Sports & Entertainment",
  "Cleaning & Hygiene",
  "Food Quality",
  "Maintaining Drug-Free Environment",
  "Environment free from physical and mental harassment",
  "Overall Environment of the Center",
  "Safety & Security Arrangements",
  "Treatment & Rehabilitation Programs",
  "Discipline & Rules",
  "Management & Administration"
];

const serviceTranslations = {
  "Admission Procedure": "ভর্তি প্রক্রিয়া",
  "Medical Care": "ডাক্তারি সেবা",
  "Counseling Services": "কাউন্সেলিং সেবা",
  "Class & Sessions": "ক্লাস ও সেশন",
  "Sports & Entertainment": "খেলাধুলা ও বিনোদন",
  "Cleaning & Hygiene": "পরিষ্কার-পরিচ্ছন্নতা",
  "Food Quality": "খাবারের মান",
  "Maintaining Drug-Free Environment": "মাদকমুক্ত পরিবেশ বজায় রাখা",
  "Environment free from physical and mental harassment": "শারীরিক ও মানসিক হয়রানিমুক্ত পরিবেশ",
  "Overall Environment of the Center": "কেন্দ্রের সামগ্রিক পরিবেশ",
  "Safety & Security Arrangements": "নিরাপত্তা ও সুরক্ষা ব্যবস্থা",
  "Treatment & Rehabilitation Programs": "চিকিৎসা ও পুনর্বাসন কার্যক্রম",
  "Discipline & Rules": "শৃঙ্খলা ও নিয়মকানুন",
  "Management & Administration": "ব্যবস্থাপনা ও পরিচালনা"
};

const ratingLabels = [
  "অত্যন্ত খারাপ",
  "খারাপ",
  "মোটামুটি",
  "ভালো",
  "অত্যন্ত ভালো"
];

const overallLabels = [
  "",
  "একেবারেই অসন্তুষ্ট",
  "কিছুটা অসন্তুষ্ট",
  "মোটামুটি",
  "সন্তুষ্ট",
  "অত্যন্ত সন্তুষ্ট"
];

const changeLabels = [
  "Physically healthier",
  "Mentally more stable",
  "Increased self-confidence",
  "Behavioral change has occurred",
  "Better relationship with family",
  "Reduced craving for drugs",
  "More attentive to work/study",
  "Improved ethics and moral values",
  "Became hardworking and responsible",
  "Increased interest and enthusiasm in work"
];

const changeTranslations = {
  "Physically healthier": "শারীরিকভাবে আরও সুস্থ হয়েছেন",
  "Mentally more stable": "মানসিকভাবে আরও স্থিতিশীল হয়েছেন",
  "Increased self-confidence": "আত্মবিশ্বাস বৃদ্ধি পেয়েছে",
  "Behavioral change has occurred": "আচরণগত পরিবর্তন এসেছে",
  "Better relationship with family": "পরিবারের সঙ্গে সম্পর্কের উন্নতি হয়েছে",
  "Reduced craving for drugs": "মাদকের প্রতি আকাঙ্ক্ষা কমেছে",
  "More attentive to work/study": "কাজ বা পড়াশোনায় মনোযোগ বেড়েছে",
  "Improved ethics and moral values": "নৈতিকতা ও মূল্যবোধের উন্নতি হয়েছে",
  "Became hardworking and responsible": "পরিশ্রমী ও দায়িত্বশীল হয়েছেন",
  "Increased interest and enthusiasm in work": "কাজের প্রতি আগ্রহ ও উদ্দীপনা বেড়েছে"
};

const recommendationLabels = {
  Yes: "হ্যাঁ",
  No: "না",
  Maybe: "হতে পারে"
};

/* =========================================
   COMMON HELPERS
========================================= */

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function bn(value) {
  return String(value ?? "").replace(
    /\d/g,
    d => "০১২৩৪৫৬৭৮৯"[Number(d)]
  );
}

function dateFmt(value) {
  return value
    ? new Date(value).toLocaleString("bn-BD", {
        year: "numeric",
        month: "long",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      })
    : "—";
}

function showError(id, message) {
  if ($(id)) {
    $(id).textContent = message;
  }
}

function asArray(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

function asObject(value) {
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);

      return parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
        ? parsed
        : {};
    } catch {
      return {};
    }
  }

  return {};
}

/* =========================================
   RESET DASHBOARD DATA
========================================= */

function resetDashboardData() {
  allRows = [];
  filteredRows = [];

  if ($("searchInput")) $("searchInput").value = "";
  if ($("yearFilter")) $("yearFilter").value = "";
  if ($("monthFilter")) $("monthFilter").value = "";

  if ($("feedbackRows")) {
    $("feedbackRows").innerHTML =
      '<tr><td colspan="5" class="empty-cell">মতামত লোড হচ্ছে…</td></tr>';
  }

  if ($("totalCount")) $("totalCount").textContent = "০";
  if ($("verySatisfied")) $("verySatisfied").textContent = "০";
  if ($("recommendYes")) $("recommendYes").textContent = "০%";
  if ($("latestDate")) $("latestDate").textContent = "—";
  if ($("resultCount")) $("resultCount").textContent = "০টি মতামত";
  if ($("tableSub")) $("tableSub").textContent = "০টি পরিচয়বিহীন মতামত";

  renderAnalytics();
}

/* =========================================
   CLIENT / GUARDIAN TABS
========================================= */

function setFeedbackType(type) {
  activeType = type === "guardian" ? "guardian" : "client";

  activeTable =
    activeType === "guardian"
      ? "guardian_feedback_submissions"
      : "feedback_submissions";

  if ($("clientTab")) {
    $("clientTab").classList.toggle(
      "active",
      activeType === "client"
    );
  }

  if ($("guardianTab")) {
    $("guardianTab").classList.toggle(
      "active",
      activeType === "guardian"
    );
  }

  const intro = document.querySelector(
    "#dashboard .dashboard-intro p"
  );

  if (intro) {
    intro.textContent =
      activeType === "guardian"
        ? "অভিভাবকদের জমা দেওয়া পরিচয়বিহীন মতামত।"
        : "ক্লায়েন্টদের জমা দেওয়া পরিচয়বিহীন মতামত।";
  }

  // Reset all previous tab data immediately
  resetDashboardData();

  loadRows();
}

if ($("clientTab")) {
  $("clientTab").addEventListener("click", () => {
    if (activeType !== "client") {
      setFeedbackType("client");
    }
  });
}

if ($("guardianTab")) {
  $("guardianTab").addEventListener("click", () => {
    if (activeType !== "guardian") {
      setFeedbackType("guardian");
    }
  });
}

/* =========================================
   LOGIN AND SESSION
========================================= */

async function checkSession() {
  const {
    data: { session }
  } = await client.auth.getSession();

  if (session) {
    await enterDashboard(session.user);
  }
}

async function enterDashboard(user) {
  const { data: admin, error } = await client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !admin) {
    await client.auth.signOut();

    showError(
      "loginError",
      "এই অ্যাকাউন্টটি অ্যাডমিন হিসেবে অনুমোদিত নয়।"
    );

    return;
  }

  $("loginPanel").classList.add("hidden");
  $("dashboard").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");

  $("adminEmail").textContent = user.email || "অ্যাডমিন";
  $("welcomeText").textContent = "আপনার ড্যাশবোর্ডে স্বাগতম";

  ensureHelpfulAnalysisCard();
  ensureImpressedAnalysisCard();

  await loadRows();
}

if ($("loginForm")) {
  $("loginForm").addEventListener("submit", async e => {
    e.preventDefault();

    const btn = e.submitter;

    if (btn) btn.disabled = true;

    showError("loginError", "");

    const { data, error } = await client.auth.signInWithPassword({
      email: $("email").value,
      password: $("password").value
    });

    if (btn) btn.disabled = false;

    if (error) {
      showError(
        "loginError",
        "লগইন করা যায়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন।"
      );

      return;
    }

    await enterDashboard(data.user);
  });
}

if ($("logoutBtn")) {
  $("logoutBtn").addEventListener("click", async () => {
    await client.auth.signOut();
    location.reload();
  });
}

/* =========================================
   PERIOD FILTER
========================================= */

function updatePeriodFilters() {
  if (!$("yearFilter")) return;

  const years = [
    ...new Set(
      allRows.map(r => {
        const date = String(
          r.feedback_month || r.created_at || ""
        );

        return date.slice(0, 4);
      }).filter(Boolean)
    )
  ].sort().reverse();

  const selectedYear = $("yearFilter").value;

  $("yearFilter").innerHTML =
    '<option value="">সকল বছর</option>' +
    years.map(year =>
      `<option value="${esc(year)}">${bn(year)}</option>`
    ).join("");

  if (years.includes(selectedYear)) {
    $("yearFilter").value = selectedYear;
  }
}

function applyPeriodFilter() {
  const year = $("yearFilter") ? $("yearFilter").value : "";
  const month = $("monthFilter") ? $("monthFilter").value : "";

  filteredRows = allRows.filter(r => {
    const date = String(
      r.feedback_month || r.created_at || ""
    );

    return (
      (!year || date.slice(0, 4) === year) &&
      (!month || date.slice(5, 7) === month)
    );
  });

  renderRows();
  renderAnalytics();
}

if ($("yearFilter")) {
  $("yearFilter").addEventListener(
    "change",
    applyPeriodFilter
  );
}

if ($("monthFilter")) {
  $("monthFilter").addEventListener(
    "change",
    applyPeriodFilter
  );
}

/* =========================================
   LOAD DATA
========================================= */

async function loadRows() {
  if (!$("feedbackRows")) return;

  const requestId = ++loadRequestId;
  const tableToLoad = activeTable;

  allRows = [];
  filteredRows = [];

  $("feedbackRows").innerHTML =
    '<tr><td colspan="5" class="empty-cell">মতামত লোড হচ্ছে…</td></tr>';

  renderRows();
  renderAnalytics();

  const { data, error } = await client
    .from(tableToLoad)
    .select("*")
    .order("created_at", { ascending: false });

  // Ignore outdated requests
  if (
    requestId !== loadRequestId ||
    tableToLoad !== activeTable
  ) {
    return;
  }

  if (error) {
    console.error("Load error:", error);

    allRows = [];
    filteredRows = [];

    renderRows();
    renderAnalytics();

    $("feedbackRows").innerHTML =
      '<tr><td colspan="5" class="empty-cell">মতামত লোড করা যায়নি।</td></tr>';

    return;
  }

  allRows = data || [];

  updatePeriodFilters();
  applyPeriodFilter();
}

/* =========================================
   TABLE AND SUMMARY
========================================= */

function renderRows() {
  if (!$("feedbackRows")) return;

  const term = $("searchInput")
    ? $("searchInput").value.trim().toLowerCase()
    : "";

  const rows = filteredRows.filter(r =>
    JSON.stringify(r).toLowerCase().includes(term)
  );

  if ($("resultCount")) {
    $("resultCount").textContent =
      bn(rows.length) + "টি মতামত";
  }

  if ($("totalCount")) {
    $("totalCount").textContent =
      bn(filteredRows.length);
  }

  if ($("verySatisfied")) {
    $("verySatisfied").textContent = bn(
      filteredRows.filter(
        r => Number(r.overall_rating) === 5
      ).length
    );
  }

  if ($("recommendYes")) {
    $("recommendYes").textContent = filteredRows.length
      ? bn(
          Math.round(
            filteredRows.filter(
              r => r.recommendation === "Yes"
            ).length / filteredRows.length * 100
          )
        ) + "%"
      : "০%";
  }

  if ($("latestDate")) {
    $("latestDate").textContent = filteredRows.length
      ? new Date(
          filteredRows[0].created_at
        ).toLocaleDateString("bn-BD", {
          month: "short",
          day: "numeric"
        })
      : "—";
  }

  if ($("tableSub")) {
    $("tableSub").textContent =
      bn(filteredRows.length) + "টি পরিচয়বিহীন মতামত";
  }

  $("feedbackRows").innerHTML = rows.length
    ? rows.map(r => `
      <tr>
        <td>${esc(dateFmt(r.created_at))}</td>

        <td>
          <span class="pill">
            ${esc(
              overallLabels[Number(r.overall_rating)] || "—"
            )}
          </span>
        </td>

        <td>
          ${esc(
            recommendationLabels[r.recommendation] || "—"
          )}
        </td>

        <td>
          ${esc(
            asArray(r.positive_changes)
              .slice(0, 2)
              .map(x => changeTranslations[x] || x)
              .join(", ") || "—"
          )}
        </td>

        <td>
          <button
            class="view-btn"
            data-id="${esc(r.id)}"
          >বিস্তারিত</button>

          <button
            class="delete-row-btn btn-danger"
            data-id="${esc(r.id)}"
          >মুছুন</button>
        </td>
      </tr>
    `).join("")
    : '<tr><td colspan="5" class="empty-cell">কোনো মতামত পাওয়া যায়নি।</td></tr>';

  document.querySelectorAll(".view-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      openDetail(btn.dataset.id);
    });
  });

  document.querySelectorAll(".delete-row-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      deleteOne(btn.dataset.id);
    });
  });
}

if ($("searchInput")) {
  $("searchInput").addEventListener("input", renderRows);
}

if ($("refreshBtn")) {
  $("refreshBtn").addEventListener("click", loadRows);
}

/* =========================================
   QUESTION 2 ANALYSIS CARD
========================================= */

function ensureHelpfulAnalysisCard() {
  if ($("helpfulAnalysis")) return;

  const anchor = $("serviceAnalysis");
  if (!anchor) return;

  const card = document.createElement("div");

  card.className = "analysis-card";

  card.innerHTML = `
    <h3>চিকিৎসাকালীন সবচেয়ে সহায়ক বিষয়সমূহ</h3>

    <p class="analysis-subtitle">
      ২ নম্বর প্রশ্নের উত্তর বিশ্লেষণ
    </p>

    <div id="helpfulAnalysis" class="analysis-list">
      <p>বিশ্লেষণ লোড হচ্ছে…</p>
    </div>
  `;

  const parentCard = anchor.closest(".analysis-card");

  if (parentCard) {
    parentCard.insertAdjacentElement("afterend", card);
  } else {
    anchor.insertAdjacentElement("afterend", card);
  }
}

/* =========================================
   QUESTION 6 ANALYSIS CARD
========================================= */

function ensureImpressedAnalysisCard() {
  if ($("impressedAnalysis")) return;

  const anchor = $("improvementAnalysis");
  if (!anchor) return;

  const card = document.createElement("div");

  card.className = "analysis-card";

  card.innerHTML = `
    <h3>সবচেয়ে ভালো লেগেছে</h3>

    <p class="analysis-subtitle">
      ৬ নম্বর প্রশ্নের উত্তর বিশ্লেষণ
    </p>

    <div id="impressedAnalysis" class="analysis-list">
      <p>বিশ্লেষণ লোড হচ্ছে…</p>
    </div>
  `;

  const parentCard = anchor.closest(".analysis-card");

  if (parentCard) {
    parentCard.insertAdjacentElement("afterend", card);
  } else {
    anchor.insertAdjacentElement("afterend", card);
  }
}

/* =========================================
   ANALYTICS
========================================= */

function renderAnalytics() {
  ensureHelpfulAnalysisCard();
  ensureImpressedAnalysisCard();

  const total = filteredRows.length;

  const put = (id, html) => {
    const element = $(id);

    if (element) {
      element.innerHTML =
        html || "<p>এখনো কোনো তথ্য নেই।</p>";
    }
  };

  if (!total) {
    [
      "ratingAnalysis",
      "recommendAnalysis",
      "serviceAnalysis",
      "helpfulAnalysis",
      "positiveAnalysis",
      "improvementAnalysis",
      "impressedAnalysis",
      "commentAnalysis"
    ].forEach(id => {
      put(id, "<p>এই সময়সীমায় কোনো মতামত জমা হয়নি।</p>");
    });

    return;
  }

  /* Overall rating */

  const ratingCounts = {};

  filteredRows.forEach(r => {
    const label =
      overallLabels[Number(r.overall_rating)] || "অন্যান্য";

    ratingCounts[label] =
      (ratingCounts[label] || 0) + 1;
  });

  put(
    "ratingAnalysis",
    Object.entries(ratingCounts).map(([k, v]) => `
      <div class="analysis-item">
        ${esc(k)}:
        <b>${bn(v)}</b>
        (${bn(Math.round(v / total * 100))}%)
      </div>
    `).join("")
  );

  /* Recommendation */

  const recommendCounts = {};

  filteredRows.forEach(r => {
    const label =
      recommendationLabels[r.recommendation] || "উত্তর নেই";

    recommendCounts[label] =
      (recommendCounts[label] || 0) + 1;
  });

  put(
    "recommendAnalysis",
    Object.entries(recommendCounts).map(([k, v]) => `
      <div class="analysis-item">
        ${esc(k)}:
        <b>${bn(v)}</b>
        (${bn(Math.round(v / total * 100))}%)
      </div>
    `).join("")
  );

  /* Service ratings */

  const serviceTotals = {};
  const serviceCounts = {};

  filteredRows.forEach(r => {
    Object.entries(
      asObject(r.service_ratings)
    ).forEach(([key, value]) => {
      const n = Number(value);

      if (!Number.isNaN(n) && n > 0) {
        serviceTotals[key] =
          (serviceTotals[key] || 0) + n;

        serviceCounts[key] =
          (serviceCounts[key] || 0) + 1;
      }
    });
  });

  put(
    "serviceAnalysis",
    Object.keys(serviceTotals).map(key => {
      const avg =
        serviceTotals[key] / serviceCounts[key];

      return `
        <div class="analysis-item">
          ${esc(serviceTranslations[key] || key)}:

          <b>${bn(avg.toFixed(2))}/৫</b>

          — ${bn(Math.round(avg / 5 * 100))}%
        </div>
      `;
    }).join("")
  );

  /* Question 2: Helpful aspects */

  const helpfulCounts = {};

  filteredRows.forEach(r => {
    asArray(r.helpful_aspects).forEach(item => {
      const value = String(item || "").trim();

      if (value) {
        helpfulCounts[value] =
          (helpfulCounts[value] || 0) + 1;
      }
    });
  });

  put(
    "helpfulAnalysis",
    Object.entries(helpfulCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => `
        <div class="analysis-item">
          ${esc(value)}:

          <b>${bn(count)} জন</b>

          (${bn(Math.round(count / total * 100))}%)
        </div>
      `).join("") ||
      "<p>২ নম্বর প্রশ্নের কোনো উত্তর পাওয়া যায়নি।</p>"
  );

  /* Positive changes */

  const changes = {};

  filteredRows.forEach(r => {
    asArray(r.positive_changes).forEach(item => {
      changes[item] =
        (changes[item] || 0) + 1;
    });
  });

  put(
    "positiveAnalysis",
    Object.entries(changes)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `
        <div class="analysis-item">
          ${esc(changeTranslations[k] || k)}:

          <b>${bn(v)}</b>

          (${bn(Math.round(v / total * 100))}%)
        </div>
      `).join("")
  );

  /* Written answers */

  const renderTextAnalysis = values => {
    const counts = {};

    values.forEach(value => {
      const answer = String(value || "").trim();

      if (answer) {
        counts[answer] =
          (counts[answer] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => `
        <div class="analysis-item">
          ${esc(value)}

          <b>
            — ${bn(count)} বার
            (${bn(Math.round(count / total * 100))}% জমাদানকারী)
          </b>
        </div>
      `).join("");
  };

  put(
    "improvementAnalysis",
    renderTextAnalysis(
      filteredRows.map(r => r.improvement)
    ) || "<p>কোনো উন্নতির পরামর্শ দেওয়া হয়নি।</p>"
  );

  /* Question 6: Most liked */

  put(
    "impressedAnalysis",
    renderTextAnalysis(
      filteredRows.map(r => r.impressed)
    ) || "<p>৬ নম্বর প্রশ্নের কোনো উত্তর পাওয়া যায়নি।</p>"
  );

  /* Additional comments */

  put(
    "commentAnalysis",
    renderTextAnalysis(
      filteredRows.map(r => r.additional_comments)
    ) || "<p>কোনো অতিরিক্ত মন্তব্য নেই।</p>"
  );
}

/* =========================================
   DETAIL VIEW
========================================= */

function openDetail(id) {
  const r = allRows.find(
    x => String(x.id) === String(id)
  );

  if (!r) return;

  editingId = String(id);

  $("detailDate").textContent =
    dateFmt(r.created_at);

  const block = (title, body) => `
    <section class="detail-section">
      <h4>${title}</h4>
      ${body}
    </section>
  `;

  let html = `
    <div class="detail-actions">
      <button
        type="button"
        class="edit-feedback-btn"
        id="startEditBtn"
      >
        ✎ সব উত্তর সম্পাদনা করুন
      </button>
    </div>
  `;

  html += block(
    "সামগ্রিক মূল্যায়ন",
    `<p><strong>${
      esc(overallLabels[Number(r.overall_rating)] || "—")
    }</strong></p>`
  );

  html += block(
    "এন্ট্রির মাস ও সাল",
    `<p>${esc(r.feedback_month || "—")}</p>`
  );

  html += block(
    "২ নম্বর প্রশ্ন: চিকিৎসাকালীন সবচেয়ে সহায়ক বিষয়সমূহ",
    asArray(r.helpful_aspects).length
      ? asArray(r.helpful_aspects).map((x, i) =>
          `<p>${bn(i + 1)}. ${esc(x)}</p>`
        ).join("")
      : "<p>উল্লেখ করা হয়নি</p>"
  );

  html += block(
    "সেবার মান মূল্যায়ন",
    `<div class="detail-grid">${
      Object.entries(
        asObject(r.service_ratings)
      ).map(([k, v]) => `
        <div class="detail-item">
          <span>${esc(serviceTranslations[k] || k)}</span>

          <strong>
            ${esc(ratingLabels[Number(v) - 1] || "—")}
          </strong>
        </div>
      `).join("")
    }</div>`
  );

  html += block(
    "ইতিবাচক পরিবর্তন",
    `
      <p>
        ${esc(
          asArray(r.positive_changes)
            .map(x => changeTranslations[x] || x)
            .join(", ") || "নির্বাচন করা হয়নি"
        )}
      </p>

      <p>${esc(r.positive_other || "")}</p>
    `
  );

  html += block(
    "পরামর্শ ও মন্তব্য",
    `
      <p>
        <b>জরুরি উন্নতির প্রয়োজন:</b>
        ${esc(r.improvement || "উল্লেখ করা হয়নি")}
      </p>

      <p>
        <b>সবচেয়ে ভালো লেগেছে:</b>
        ${esc(r.impressed || "উল্লেখ করা হয়নি")}
      </p>

      <p>
        <b>অতিরিক্ত মন্তব্য:</b>
        ${esc(r.additional_comments || "উল্লেখ করা হয়নি")}
      </p>
    `
  );

  html += block(
    "কেন্দ্রটি সুপারিশ",
    `
      <p>
        <b>
          ${esc(recommendationLabels[r.recommendation] || "—")}
        </b>
      </p>

      <p>${esc(r.recommend_reason || "")}</p>
    `
  );

  $("detailContent").innerHTML = html;

  $("detailModal").classList.remove("hidden");

  $("startEditBtn").addEventListener("click", () => {
    renderEditForm(r);
  });
}

/* =========================================
   EDIT FORM
========================================= */

function renderEditForm(r) {
  const helpful = asArray(r.helpful_aspects);
  const services = asObject(r.service_ratings);
  const changes = asArray(r.positive_changes);

  const ratingOptions = selected =>
    [1, 2, 3, 4, 5].map(n => `
      <option
        value="${n}"
        ${Number(selected) === n ? "selected" : ""}
      >
        ${n} — ${ratingLabels[n - 1]}
      </option>
    `).join("");

  const overallOptions = [1, 2, 3, 4, 5].map(n => `
    <option
      value="${n}"
      ${Number(r.overall_rating) === n ? "selected" : ""}
    >
      ${n} — ${overallLabels[n]}
    </option>
  `).join("");

  const monthValue =
    String(r.feedback_month || "").slice(0, 7);

  let html = `
    <div class="edit-form-wrap">

      <h3>ফিডব্যাক সম্পাদনা</h3>

      <p>
        প্রয়োজন অনুযায়ী উত্তরগুলো পরিবর্তন করে সংরক্ষণ করুন।
      </p>

      <form id="editFeedbackForm">

        <div class="edit-field">
          <label>১. সামগ্রিক মূল্যায়ন</label>

          <select name="overall_rating" required>
            ${overallOptions}
          </select>
        </div>

        <div class="edit-field">
          <label>এন্ট্রির মাস ও সাল</label>

          <input
            type="month"
            name="feedback_month"
            value="${esc(monthValue)}"
          >
        </div>

        <h4>২. চিকিৎসাকালীন সবচেয়ে সহায়ক বিষয়সমূহ</h4>
  `;

  for (let i = 0; i < 3; i++) {
    html += `
      <div class="edit-field">

        <label>সহায়ক বিষয় ${bn(i + 1)}</label>

        <input
          type="text"
          name="helpful_${i + 1}"
          value="${esc(helpful[i] || "")}"
          placeholder="উত্তর লিখুন"
        >

      </div>
    `;
  }

  html += `
        <h4>৩. সেবার মান মূল্যায়ন</h4>
  `;

  serviceNames.forEach((name, index) => {
    html += `
      <div class="edit-field">

        <label>
          ${esc(serviceTranslations[name] || name)}
        </label>

        <select name="service_${index}" required>
          ${ratingOptions(services[name])}
        </select>

      </div>
    `;
  });

  html += `
        <h4>৪. ইতিবাচক পরিবর্তন</h4>
  `;

  changeLabels.forEach(name => {
    html += `
      <label class="edit-check">

        <input
          type="checkbox"
          name="positive_changes"
          value="${esc(name)}"
          ${changes.includes(name) ? "checked" : ""}
        >

        <span>
          ${esc(changeTranslations[name] || name)}
        </span>

      </label>
    `;
  });

  html += `
        <div class="edit-field">

          <label>অন্যান্য ইতিবাচক পরিবর্তন</label>

          <textarea name="positive_other">${esc(r.positive_other || "")}</textarea>

        </div>

        <h4>৫. জরুরি উন্নতির পরামর্শ</h4>

        <div class="edit-field">
          <textarea name="improvement">${esc(r.improvement || "")}</textarea>
        </div>

        <h4>৬. সবচেয়ে ভালো লেগেছে</h4>

        <div class="edit-field">
          <textarea name="impressed">${esc(r.impressed || "")}</textarea>
        </div>

        <h4>৭. কেন্দ্রটি অন্যকে সুপারিশ করবেন?</h4>

        <div class="edit-field">

          <select name="recommendation" required>

            <option
              value="Yes"
              ${r.recommendation === "Yes" ? "selected" : ""}
            >হ্যাঁ</option>

            <option
              value="No"
              ${r.recommendation === "No" ? "selected" : ""}
            >না</option>

            <option
              value="Maybe"
              ${r.recommendation === "Maybe" ? "selected" : ""}
            >হতে পারে</option>

          </select>

        </div>

        <div class="edit-field">

          <label>সুপারিশের কারণ</label>

          <textarea name="recommend_reason">${esc(r.recommend_reason || "")}</textarea>

        </div>

        <h4>অতিরিক্ত মন্তব্য</h4>

        <div class="edit-field">
          <textarea name="additional_comments">${esc(r.additional_comments || "")}</textarea>
        </div>

        <div id="editError" class="edit-error"></div>

        <div class="edit-actions">

          <button type="submit" id="saveEditBtn">
            পরিবর্তন সংরক্ষণ করুন
          </button>

          <button type="button" id="cancelEditBtn">
            বাতিল
          </button>

        </div>

      </form>
    </div>
  `;

  $("detailContent").innerHTML = html;

  $("cancelEditBtn").addEventListener("click", () => {
    openDetail(r.id);
  });

  $("editFeedbackForm").addEventListener(
    "submit",
    async e => {
      e.preventDefault();

      const form = e.currentTarget;
      const btn = $("saveEditBtn");

      btn.disabled = true;
      btn.textContent = "সংরক্ষণ হচ্ছে...";

      $("editError").textContent = "";

      const formData = new FormData(form);

      const updatedServices = {};

      serviceNames.forEach((name, index) => {
        updatedServices[name] = Number(
          formData.get("service_" + index)
        );
      });

      const updatedHelpful = [
        formData.get("helpful_1"),
        formData.get("helpful_2"),
        formData.get("helpful_3")
      ]
        .map(x => String(x || "").trim())
        .filter(Boolean);

      const updatedChanges =
        formData.getAll("positive_changes");

      const month = formData.get("feedback_month");

      const payload = {
        overall_rating: Number(
          formData.get("overall_rating")
        ),

        helpful_aspects: updatedHelpful,

        service_ratings: updatedServices,

        positive_changes: updatedChanges,

        positive_other: String(
          formData.get("positive_other") || ""
        ).trim(),

        improvement: String(
          formData.get("improvement") || ""
        ).trim(),

        impressed: String(
          formData.get("impressed") || ""
        ).trim(),

        recommendation: formData.get("recommendation"),

        recommend_reason: String(
          formData.get("recommend_reason") || ""
        ).trim(),

        additional_comments: String(
          formData.get("additional_comments") || ""
        ).trim(),

        feedback_month: month ? month + "-01" : null
      };

      try {
        const tableAtSave = activeTable;

        const { error } = await client
          .from(tableAtSave)
          .update(payload)
          .eq("id", r.id);

        if (error) throw error;

        alert("সব পরিবর্তন সফলভাবে সংরক্ষণ করা হয়েছে।");

        await loadRows();

        const updatedRow = allRows.find(
          x => String(x.id) === String(r.id)
        );

        if (updatedRow && tableAtSave === activeTable) {
          openDetail(r.id);
        } else {
          $("detailModal").classList.add("hidden");
        }

      } catch (error) {
        console.error("Edit error:", error);

        $("editError").textContent =
          "পরিবর্তন সংরক্ষণ করা যায়নি। " +
          (error.message ||
            "Supabase সংযোগ বা অনুমতি পরীক্ষা করুন।");

        btn.disabled = false;
        btn.textContent = "পরিবর্তন সংরক্ষণ করুন";
      }
    }
  );
}

/* =========================================
   CLOSE DETAIL MODAL
========================================= */

if ($("closeModal")) {
  $("closeModal").addEventListener("click", () => {
    $("detailModal").classList.add("hidden");
    editingId = null;
  });
}

if ($("modalBackdrop")) {
  $("modalBackdrop").addEventListener("click", () => {
    $("detailModal").classList.add("hidden");
    editingId = null;
  });
}

/* =========================================
   DELETE ONE FEEDBACK
========================================= */

async function deleteOne(id) {
  if (!confirm("এই মতামতটি স্থায়ীভাবে মুছে ফেলতে চান?")) {
    return;
  }

  const tableToDelete = activeTable;

  const { error } = await client
    .from(tableToDelete)
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Delete error:", error);

    alert(
      "মুছে ফেলা যায়নি। Supabase DELETE permission যাচাই করুন।"
    );

    return;
  }

  alert("মতামতটি মুছে ফেলা হয়েছে।");

  if (tableToDelete === activeTable) {
    await loadRows();
  }
}

/* =========================================
   DELETE ALL FEEDBACK
========================================= */

if ($("deleteAllBtn")) {
  $("deleteAllBtn").addEventListener(
    "click",
    async () => {
      if (!allRows.length) {
        alert("মুছে ফেলার মতো কোনো মতামত নেই।");
        return;
      }

      const tableToDelete = activeTable;

      const ok = confirm(
        "সতর্কতা: বর্তমানে নির্বাচিত ফিডব্যাকের সব মতামত স্থায়ীভাবে মুছে যাবে। আপনি কি নিশ্চিত?"
      );

      if (!ok) return;

      const second = prompt(
        "নিশ্চিত করতে DELETE লিখুন:"
      );

      if (second !== "DELETE") {
        alert("মুছে ফেলার কাজ বাতিল করা হয়েছে।");
        return;
      }

      const { error } = await client
        .from(tableToDelete)
        .delete()
        .gte("created_at", "1970-01-01T00:00:00Z");

      if (error) {
        console.error("Delete all error:", error);

        alert(
          "ডেটা মুছে ফেলা যায়নি। Supabase DELETE permission যাচাই করুন।"
        );

        return;
      }

      alert("নির্বাচিত ফিডব্যাকের সব মতামত মুছে ফেলা হয়েছে।");

      if (tableToDelete === activeTable) {
        await loadRows();
      }
    }
  );
}

/* =========================================
   EXCEL EXPORT
========================================= */

if ($("exportBtn")) {
  $("exportBtn").addEventListener("click", () => {
    if (!filteredRows.length) {
      alert("Export করার মতো কোনো তথ্য নেই।");
      return;
    }

    if (!window.XLSX) {
      alert(
        "Excel export library লোড হয়নি। পেজটি Refresh করুন।"
      );

      return;
    }

    const data = filteredRows.map(r => {
      const row = {
        "এন্ট্রির মাস ও সাল": r.feedback_month || "",

        "জমার সময়": dateFmt(r.created_at),

        "সামগ্রিক মূল্যায়ন":
          overallLabels[Number(r.overall_rating)] || "",

        "উপকারী বিষয়সমূহ":
          asArray(r.helpful_aspects).join(" | "),

        "ইতিবাচক পরিবর্তন":
          asArray(r.positive_changes)
            .map(x => changeTranslations[x] || x)
            .join(" | "),

        "অন্যান্য ইতিবাচক পরিবর্তন":
          r.positive_other || "",

        "জরুরি উন্নতির পরামর্শ":
          r.improvement || "",

        "সবচেয়ে ভালো লেগেছে":
          r.impressed || "",

        "সুপারিশ":
          recommendationLabels[r.recommendation] ||
          r.recommendation ||
          "",

        "সুপারিশের কারণ":
          r.recommend_reason || "",

        "অতিরিক্ত মন্তব্য":
          r.additional_comments || ""
      };

      Object.entries(
        asObject(r.service_ratings)
      ).forEach(([key, value]) => {
        row[
          "সেবা: " +
          (serviceTranslations[key] || key)
        ] = ratingLabels[Number(value) - 1] || value;
      });

      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(data);

    const workbook = XLSX.utils.book_new();

    const sheetName =
      activeType === "guardian"
        ? "Guardian Feedback"
        : "Client Feedback";

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      sheetName
    );

    const filePrefix =
      activeType === "guardian"
        ? "BARACA-Guardian-Feedback-"
        : "BARACA-Client-Feedback-";

    XLSX.writeFile(
      workbook,
      filePrefix +
      new Date().toISOString().slice(0, 10) +
      ".xlsx"
    );
  });
}

/* =========================================
   START
========================================= */

checkSession();
