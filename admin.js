
const cfg = window.BARACA_CONFIG || {};
const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

const $ = id => document.getElementById(id);

let allRows = [];
let filteredRows = [];

const serviceTranslations = {
 "Admission Procedure":"ভর্তি প্রক্রিয়া",
 "Medical Care":"চিকিৎসাসেবা",
 "Counseling Services":"কাউন্সেলিং সেবা",
 "Class & Sessions":"ক্লাস ও সেশন",
 "Sports & Entertainment":"খেলাধুলা ও বিনোদন",
 "Cleaning & Hygiene":"পরিচ্ছন্নতা ও স্বাস্থ্যবিধি",
 "Food Quality":"খাবারের মান",
 "Maintaining Drug-Free Environment":"মাদকমুক্ত পরিবেশ",
 "Harassment-free environment":"হয়রানিমুক্ত পরিবেশ",
 "Environment free from physical and mental harassment":"শারীরিক ও মানসিক হয়রানিমুক্ত পরিবেশ",
 "Overall Environment of the Center":"কেন্দ্রের সামগ্রিক পরিবেশ",
 "Safety & Security Arrangements":"নিরাপত্তা ব্যবস্থা",
 "Treatment & Rehabilitation Programs":"চিকিৎসা ও পুনর্বাসন",
 "Discipline & Rules":"শৃঙ্খলা ও নিয়মকানুন",
 "Management & Administration":"ব্যবস্থাপনা ও পরিচালনা"
};

const ratingLabels = ["অত্যন্ত খারাপ","খারাপ","মোটামুটি","ভালো","অত্যন্ত ভালো"];
const overallLabels = ["","অত্যন্ত অসন্তুষ্ট","কিছুটা অসন্তুষ্ট","মোটামুটি","সন্তুষ্ট","অত্যন্ত সন্তুষ্ট"];

const changeTranslations = {
 "Physically healthier":"শারীরিকভাবে আরও সুস্থ",
 "Mentally more stable":"মানসিকভাবে আরও স্থিতিশীল",
 "Increased self-confidence":"আত্মবিশ্বাস বৃদ্ধি",
 "Behavioral change has occurred":"আচরণে পরিবর্তন",
 "Better relationship with family":"পরিবারের সঙ্গে সম্পর্কের উন্নতি",
 "Reduced craving for drugs":"আকাঙ্ক্ষা কমেছে",
 "More attentive to work/study":"কাজ/পড়াশোনায় মনোযোগ",
 "Improved ethics and moral values":"নৈতিকতা ও মূল্যবোধের উন্নতি",
 "Became hardworking and responsible":"পরিশ্রমী ও দায়িত্বশীল",
 "Increased interest and enthusiasm in work":"কাজে আগ্রহ ও উৎসাহ",
 "Others":"অন্যান্য"
};

const yesNoMaybe = {
 "Yes":"হ্যাঁ",
 "No":"না",
 "Maybe":"হয়তো"
};

function esc(value) {
 return String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
 }[c]));
}

function bn(value) {
 return String(value ?? "").replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]);
}

function dateFmt(value) {
 return value ? new Date(value).toLocaleString("bn-BD", {
  year:"numeric",month:"long",day:"2-digit",
  hour:"2-digit",minute:"2-digit"
 }) : "—";
}

function showError(id, message) {
 if ($(id)) $(id).textContent = message;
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

// ২ নম্বর প্রশ্নের বিশ্লেষণ কার্ড তৈরি
function ensureHelpfulAnalysisCard() {
 if ($("helpfulAnalysis")) return;

 const anchor = $("serviceAnalysis");
 if (!anchor) return;

 const card = document.createElement("div");
 card.className = "analysis-card";
 card.innerHTML = `
  <h3>চিকিৎসা চলাকালীন সবচেয়ে সহায়ক বিষয়সমূহ</h3>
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

async function checkSession() {
 const {data:{session}} = await client.auth.getSession();
 if (session) await enterDashboard(session.user);
}

async function enterDashboard(user) {
 const {data:admin,error} = await client
  .from("admin_users")
  .select("user_id")
  .eq("user_id",user.id)
  .maybeSingle();

 if (error || !admin) {
  await client.auth.signOut();
  showError("loginError","এই অ্যাকাউন্টটি অ্যাডমিন হিসেবে অনুমোদিত নয়।");
  return;
 }

 $("loginPanel").classList.add("hidden");
 $("dashboard").classList.remove("hidden");
 $("logoutBtn").classList.remove("hidden");
 $("adminEmail").textContent = user.email || "অ্যাডমিন";
 $("welcomeText").textContent = "আপনার ড্যাশবোর্ডে স্বাগতম";

 ensureHelpfulAnalysisCard();

 await loadRows();
}

$("loginForm").addEventListener("submit",async e => {
 e.preventDefault();

 const btn = e.submitter;
 if (btn) btn.disabled = true;

 showError("loginError","");

 const {data,error} = await client.auth.signInWithPassword({
  email:$("email").value,
  password:$("password").value
 });

 if (btn) btn.disabled = false;

 if (error) {
  showError("loginError","লগইন করা যায়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন।");
  return;
 }

 await enterDashboard(data.user);
});

$("logoutBtn").addEventListener("click",async() => {
 await client.auth.signOut();
 location.reload();
});

// বছর ও মাসের ফিল্টার
function updatePeriodFilters() {
 const years = [...new Set(
  allRows.map(r => {
   const date = String(r.feedback_month || r.created_at || "");
   return date.slice(0,4);
  }).filter(Boolean)
 )].sort().reverse();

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
 const year = $("yearFilter").value;
 const month = $("monthFilter").value;

 filteredRows = allRows.filter(r => {
  const date = String(r.feedback_month || r.created_at || "");

  return (!year || date.slice(0,4) === year) &&
         (!month || date.slice(5,7) === month);
 });

 renderRows();
 renderAnalytics();
}

$("yearFilter").addEventListener("change",applyPeriodFilter);
$("monthFilter").addEventListener("change",applyPeriodFilter);

// ডেটা লোড
async function loadRows() {
 $("feedbackRows").innerHTML =
  '<tr><td colspan="5" class="empty-cell">মতামত লোড হচ্ছে…</td></tr>';

 const {data,error} = await client
  .from("feedback_submissions")
  .select("*")
  .order("created_at",{ascending:false});

 if (error) {
  $("feedbackRows").innerHTML =
   '<tr><td colspan="5" class="empty-cell">মতামত লোড করা যায়নি।</td></tr>';
  console.error("Feedback load error:",error);
  return;
 }

 allRows = data || [];
 updatePeriodFilters();
 applyPeriodFilter();
}

// টেবিল ও সারসংক্ষেপ
function renderRows() {
 const term = $("searchInput").value.trim().toLowerCase();

 const rows = filteredRows.filter(r =>
  JSON.stringify(r).toLowerCase().includes(term)
 );

 $("resultCount").textContent = bn(rows.length) + "টি মতামত";
 $("totalCount").textContent = bn(filteredRows.length);

 $("verySatisfied").textContent = bn(
  filteredRows.filter(r => Number(r.overall_rating) === 5).length
 );

 $("recommendYes").textContent = filteredRows.length
  ? bn(Math.round(
    filteredRows.filter(r => r.recommendation === "Yes").length /
    filteredRows.length * 100
   )) + "%"
  : "০%";

 $("latestDate").textContent = filteredRows.length
  ? new Date(filteredRows[0].created_at).toLocaleDateString("bn-BD",{
    month:"short",day:"numeric"
   })
  : "—";

 $("tableSub").textContent = bn(filteredRows.length) + "টি পরিচয়বিহীন মতামত";

 $("feedbackRows").innerHTML = rows.length
  ? rows.map(r => `
   <tr>
    <td>${esc(dateFmt(r.created_at))}</td>
    <td><span class="pill">${esc(overallLabels[Number(r.overall_rating)] || "—")}</span></td>
    <td>${esc(yesNoMaybe[r.recommendation] || "—")}</td>
    <td>${esc(asArray(r.positive_changes).slice(0,2).map(x => changeTranslations[x] || x).join(", ") || "—")}</td>
    <td>
     <button class="view-btn" data-id="${esc(r.id)}">বিস্তারিত</button>
     <button class="delete-row-btn btn-danger" data-id="${esc(r.id)}">মুছুন</button>
    </td>
   </tr>
  `).join("")
  : '<tr><td colspan="5" class="empty-cell">কোনো মতামত পাওয়া যায়নি।</td></tr>';

 document.querySelectorAll(".view-btn").forEach(btn =>
  btn.addEventListener("click",() => openDetail(btn.dataset.id))
 );

 document.querySelectorAll(".delete-row-btn").forEach(btn =>
  btn.addEventListener("click",() => deleteOne(btn.dataset.id))
 );
}

$("searchInput").addEventListener("input",renderRows);
$("refreshBtn").addEventListener("click",loadRows);

// বিশ্লেষণ
function renderAnalytics() {
 ensureHelpfulAnalysisCard();

 const total = filteredRows.length;

 const put = (id,html) => {
  const element = $(id);
  if (element) {
   element.innerHTML = html || "<p>এখনো কোনো তথ্য নেই।</p>";
  }
 };

 if (!total) {
  [
   "ratingAnalysis","recommendAnalysis","serviceAnalysis",
   "helpfulAnalysis","positiveAnalysis",
   "improvementAnalysis","commentAnalysis"
  ].forEach(id => put(id,"<p>এই সময়সীমায় কোনো মতামত জমা হয়নি।</p>"));
  return;
 }

 // সামগ্রিক মূল্যায়ন
 const ratingCounts = {};

 filteredRows.forEach(r => {
  const label = overallLabels[Number(r.overall_rating)] || "অন্যান্য";
  ratingCounts[label] = (ratingCounts[label] || 0) + 1;
 });

 put("ratingAnalysis",Object.entries(ratingCounts).map(([k,v]) =>
  `<div class="analysis-item">${esc(k)}: <b>${bn(v)}</b> (${bn(Math.round(v/total*100))}%)</div>`
 ).join(""));

 // সুপারিশের ফলাফল
 const recommendCounts = {};

 filteredRows.forEach(r => {
  const label = yesNoMaybe[r.recommendation] || "উত্তর নেই";
  recommendCounts[label] = (recommendCounts[label] || 0) + 1;
 });

 put("recommendAnalysis",Object.entries(recommendCounts).map(([k,v]) =>
  `<div class="analysis-item">${esc(k)}: <b>${bn(v)}</b> (${bn(Math.round(v/total*100))}%)</div>`
 ).join(""));

 // সেবার মূল্যায়ন
 const serviceTotals = {};
 const serviceCounts = {};

 filteredRows.forEach(r => {
  Object.entries(r.service_ratings || {}).forEach(([key,value]) => {
   const n = Number(value);
   if (!Number.isNaN(n) && n > 0) {
    serviceTotals[key] = (serviceTotals[key] || 0) + n;
    serviceCounts[key] = (serviceCounts[key] || 0) + 1;
   }
  });
 });

 put("serviceAnalysis",Object.keys(serviceTotals).map(key => {
  const avg = serviceTotals[key] / serviceCounts[key];
  return `<div class="analysis-item">${esc(serviceTranslations[key] || key)}: <b>${bn(avg.toFixed(2))}/৫</b> — ${bn(Math.round(avg/5*100))}%</div>`;
 }).join(""));

 // ২ নম্বর প্রশ্ন: চিকিৎসাকালীন সবচেয়ে সহায়ক বিষয়সমূহ
 const helpfulCounts = {};

 filteredRows.forEach(r => {
  asArray(r.helpful_aspects).forEach(item => {
   const value = String(item || "").trim();
   if (value) {
    helpfulCounts[value] = (helpfulCounts[value] || 0) + 1;
   }
  });
 });

 const helpfulEntries = Object.entries(helpfulCounts)
  .sort((a,b) => b[1] - a[1]);

 put("helpfulAnalysis",helpfulEntries.length
  ? helpfulEntries.map(([value,count]) => `
    <div class="analysis-item">
     ${esc(value)}:
     <b>${bn(count)} জন</b>
     (${bn(Math.round(count/total*100))}%)
    </div>
   `).join("")
  : "<p>২ নম্বর প্রশ্নের কোনো উত্তর পাওয়া যায়নি।</p>"
 );

 // ইতিবাচক পরিবর্তন
 const changes = {};

 filteredRows.forEach(r => {
  asArray(r.positive_changes).forEach(item => {
   changes[item] = (changes[item] || 0) + 1;
  });
 });

 put("positiveAnalysis",Object.entries(changes)
  .sort((a,b) => b[1]-a[1])
  .map(([k,v]) =>
   `<div class="analysis-item">${esc(changeTranslations[k] || k)}: <b>${bn(v)}</b> (${bn(Math.round(v/total*100))}%)</div>`
  ).join(""));

 // লিখিত উত্তর বিশ্লেষণ
 const renderTextAnalysis = values => {
  const counts = {};

  values.forEach(value => {
   const text = String(value || "").trim();
   if (text) counts[text] = (counts[text] || 0) + 1;
  });

  const entries = Object.entries(counts).sort((a,b) => b[1]-a[1]);

  return entries.length
   ? entries.map(([value,count]) =>
      `<div class="analysis-item">${esc(value)} <b>— ${bn(count)} বার (${bn(Math.round(count/total*100))}% জমাদানকারী)</b></div>`
     ).join("")
   : "";
 };

 put("improvementAnalysis",
  renderTextAnalysis(filteredRows.map(r => r.improvement)) ||
  "<p>কোনো উন্নতির পরামর্শ দেওয়া হয়নি।</p>"
 );

 put("commentAnalysis",
  renderTextAnalysis(filteredRows.map(r => r.additional_comments)) ||
  "<p>কোনো অতিরিক্ত মন্তব্য নেই।</p>"
 );
}

// বিস্তারিত দেখা
function openDetail(id) {
 const r = allRows.find(x => String(x.id) === String(id));
 if (!r) return;

 $("detailDate").textContent = dateFmt(r.created_at);

 const block = (title,body) =>
  `<section class="detail-section"><h4>${title}</h4>${body}</section>`;

 let html = block("সামগ্রিক অভিজ্ঞতা",
  `<p><strong>${esc(overallLabels[Number(r.overall_rating)] || "—")}</strong></p>`
 );

 html += block("এন্ট্রির মাস ও সাল",
  `<p>${esc(r.feedback_month || "—")}</p>`
 );

 html += block("চিকিৎসাকালীন সবচেয়ে সহায়ক বিষয়সমূহ",
  asArray(r.helpful_aspects).length
   ? asArray(r.helpful_aspects).map((x,i) => `<p>${bn(i+1)}. ${esc(x)}</p>`).join("")
   : "<p>উল্লেখ করা হয়নি</p>"
 );

 html += block("সেবার মান মূল্যায়ন",
  `<div class="detail-grid">${
   Object.entries(r.service_ratings || {}).map(([k,v]) =>
    `<div class="detail-item"><span>${esc(serviceTranslations[k] || k)}</span><strong>${esc(ratingLabels[Number(v)-1] || "—")}</strong></div>`
   ).join("")
  }</div>`
 );

 html += block("ইতিবাচক পরিবর্তন",
  `<p>${esc(asArray(r.positive_changes).map(x => changeTranslations[x] || x).join(", ") || "নির্বাচন করা হয়নি")}</p>
   <p>${esc(r.positive_other || "")}</p>`
 );

 html += block("পরামর্শ ও মন্তব্য",
  `<p><b>জরুরি উন্নতির প্রয়োজন:</b> ${esc(r.improvement || "উল্লেখ করা হয়নি")}</p>
   <p><b>সবচেয়ে ভালো লেগেছে:</b> ${esc(r.impressed || "উল্লেখ করা হয়নি")}</p>
   <p><b>অতিরিক্ত মন্তব্য:</b> ${esc(r.additional_comments || "উল্লেখ করা হয়নি")}</p>`
 );

 html += block("কেন্দ্রটি সুপারিশ",
  `<p><b>${esc(yesNoMaybe[r.recommendation] || "—")}</b></p>
   <p>${esc(r.recommend_reason || "")}</p>`
 );

 $("detailContent").innerHTML = html;
 $("detailModal").classList.remove("hidden");
}

$("closeModal").addEventListener("click",() =>
 $("detailModal").classList.add("hidden")
);

$("modalBackdrop").addEventListener("click",() =>
 $("detailModal").classList.add("hidden")
);

// একটি মতামত মুছে ফেলা
async function deleteOne(id) {
 if (!confirm("এই মতামতটি স্থায়ীভাবে মুছে ফেলতে চান?")) return;

 const {error} = await client
  .from("feedback_submissions")
  .delete()
  .eq("id",id);

 if (error) {
  alert("মুছে ফেলা যায়নি। Supabase DELETE permission যাচাই করুন।");
  return;
 }

 alert("মতামতটি মুছে ফেলা হয়েছে।");
 await loadRows();
}

// সব মতামত মুছে ফেলা
$("deleteAllBtn").addEventListener("click",async() => {
 if (!allRows.length) {
  alert("মুছে ফেলার মতো কোনো মতামত নেই।");
  return;
 }

 const ok = confirm(
  "সতর্কতা: সব জমা দেওয়া মতামত স্থায়ীভাবে মুছে যাবে। আপনি কি নিশ্চিত?"
 );

 if (!ok) return;

 const second = prompt("নিশ্চিত করতে DELETE লিখুন:");

 if (second !== "DELETE") {
  alert("মুছে ফেলার কাজ বাতিল করা হয়েছে।");
  return;
 }

 const {error} = await client
  .from("feedback_submissions")
  .delete()
  .gte("created_at","1970-01-01T00:00:00Z");

 if (error) {
  alert("ডেটা মুছে ফেলা যায়নি। Supabase DELETE permission যাচাই করুন।");
  return;
 }

 alert("সব মতামত মুছে ফেলা হয়েছে।");
 await loadRows();
});

// Excel Export
$("exportBtn").addEventListener("click",() => {
 if (!filteredRows.length) {
  alert("Export করার মতো কোনো তথ্য নেই।");
  return;
 }

 if (!window.XLSX) {
  alert("Excel export library লোড হয়নি। পেজটি Refresh করুন।");
  return;
 }

 const data = filteredRows.map(r => {
  const row = {
   "এন্ট্রির মাস ও সাল":r.feedback_month || "",
   "জমার সময়":dateFmt(r.created_at),
   "সামগ্রিক মূল্যায়ন":overallLabels[Number(r.overall_rating)] || "",
   "উপকারী বিষয়সমূহ":asArray(r.helpful_aspects).join(" | "),
   "ইতিবাচক পরিবর্তন":asArray(r.positive_changes).map(x => changeTranslations[x] || x).join(" | "),
   "অন্যান্য ইতিবাচক পরিবর্তন":r.positive_other || "",
   "জরুরি উন্নতির পরামর্শ":r.improvement || "",
   "সবচেয়ে ভালো লেগেছে":r.impressed || "",
   "সুপারিশ":yesNoMaybe[r.recommendation] || r.recommendation || "",
   "সুপারিশের কারণ":r.recommend_reason || "",
   "অতিরিক্ত মন্তব্য":r.additional_comments || ""
  };

  Object.entries(r.service_ratings || {}).forEach(([key,value]) => {
   row["সেবা: " + (serviceTranslations[key] || key)] =
    ratingLabels[Number(value)-1] || value;
  });

  return row;
 });

 const worksheet = XLSX.utils.json_to_sheet(data);
 const workbook = XLSX.utils.book_new();

 XLSX.utils.book_append_sheet(workbook,worksheet,"BARACA Feedback");

 XLSX.writeFile(
  workbook,
  "BARACA-Feedback-" + new Date().toISOString().slice(0,10) + ".xlsx"
 );
});

checkSession();
