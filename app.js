const serviceNames = [
  { key: "Admission Procedure", label: "ভর্তি প্রক্রিয়া" },
  { key: "Medical Care", label: "চিকিৎসাসেবা" },
  { key: "Counseling Services", label: "কাউন্সেলিং সেবা" },
  { key: "Class & Sessions", label: "ক্লাস ও সেশন" },
  { key: "Sports & Entertainment", label: "খেলাধুলা ও বিনোদন" },
  { key: "Cleaning & Hygiene", label: "পরিচ্ছন্নতা ও স্বাস্থ্যবিধি" },
  { key: "Food Quality", label: "খাবারের মান" },
  { key: "Maintaining Drug-Free Environment", label: "মাদকমুক্ত পরিবেশ বজায় রাখা" },
  { key: "Environment free from physical and mental harassment", label: "শারীরিক ও মানসিক হয়রানিমুক্ত পরিবেশ" },
  { key: "Overall Environment of the Center", label: "কেন্দ্রের সামগ্রিক পরিবেশ" },
  { key: "Safety & Security Arrangements", label: "নিরাপত্তা ব্যবস্থা" },
  { key: "Treatment & Rehabilitation Programs", label: "চিকিৎসা ও পুনর্বাসন কর্মসূচি" },
  { key: "Discipline & Rules", label: "শৃঙ্খলা ও নিয়মকানুন" },
  { key: "Management & Administration", label: "ব্যবস্থাপনা ও প্রশাসন" }
];

const ratingLabels = ["অত্যন্ত খারাপ", "খারাপ", "মোটামুটি", "ভালো", "অত্যন্ত ভালো"];
const overallLabels = ["অত্যন্ত অসন্তুষ্ট", "কিছুটা অসন্তুষ্ট", "মোটামুটি", "সন্তুষ্ট", "অত্যন্ত সন্তুষ্ট"];
const changeLabels = [
  { value: "Physically healthier", label: "শারীরিকভাবে আরও সুস্থ বোধ করছি" },
  { value: "Mentally more stable", label: "মানসিকভাবে আরও স্থিতিশীল বোধ করছি" },
  { value: "Increased self-confidence", label: "আত্মবিশ্বাস বেড়েছে" },
  { value: "Behavioral change has occurred", label: "আচরণে ইতিবাচক পরিবর্তন এসেছে" },
  { value: "Better relationship with family", label: "পরিবারের সঙ্গে সম্পর্ক ভালো হয়েছে" },
  { value: "Reduced craving for drugs", label: "মাদকের প্রতি আকর্ষণ কমেছে" },
  { value: "More attentive to work/study", label: "কাজ বা পড়াশোনায় মনোযোগ বেড়েছে" },
  { value: "Improved ethics and moral values", label: "নৈতিকতা ও মূল্যবোধের উন্নতি হয়েছে" },
  { value: "Became hardworking and responsible", label: "পরিশ্রমী ও দায়িত্বশীল হয়েছি" },
  { value: "Increased interest and enthusiasm in work", label: "কাজের প্রতি আগ্রহ ও উৎসাহ বেড়েছে" }
];

const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
const monthInput = $("feedbackMonth");
if (monthInput) {
  const now = new Date();
  monthInput.value = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
}

$("overallOptions").innerHTML = overallLabels.map((x, i) =>
  `<div class="rating-option"><input type="radio" name="overall_rating" id="overall${i}" value="${i + 1}" ${i === 0 ? "required" : ""}><label for="overall${i}"><b>${i + 1}</b><span>${x}</span></label></div>`
).join("");

$("serviceRatings").innerHTML =
  `<div class="service-row service-header"><span>সেবার ধরন</span>${ratingLabels.map(x => `<span>${x}</span>`).join("")}</div>` +
  serviceNames.map((service, i) =>
    `<div class="service-row"><span class="service-name">${service.label}</span>${ratingLabels.map((x, j) =>
      `<span class="service-cell"><input type="radio" name="service_${i}" value="${j + 1}" aria-label="${service.label}: ${x}" ${j === 0 ? "required" : ""}></span>`
    ).join("")}</div>`
  ).join("");

$("changesList").innerHTML = changeLabels.map((item, i) =>
  `<div class="check-option"><input type="checkbox" id="change${i}" name="positive_changes" value="${item.value}"><label for="change${i}">${item.label}</label></div>`
).join("");

const recommendationOptions = [
  { value: "Yes", label: "হ্যাঁ" },
  { value: "No", label: "না" },
  { value: "Maybe", label: "হয়তো" }
];
$("recommendOptions").innerHTML = recommendationOptions.map((item, i) =>
  `<div class="choice-option"><input type="radio" name="recommendation" id="recommend${i}" value="${item.value}" required><label for="recommend${i}">${item.label}</label></div>`
).join("");

document.querySelectorAll('input[name="recommendation"]').forEach(el =>
  el.addEventListener("change", () =>
    $("recommendReasonWrap").classList.toggle("hidden", el.value === "Yes")
  )
);

let currentStep = 1;
function setStep(n) {
  currentStep = n;
  document.querySelectorAll(".form-step").forEach(s =>
    s.classList.toggle("active", Number(s.dataset.step) === n)
  );
  $("stepLabel").textContent = String(n).padStart(2, "0");
  $("progressBar").style.width = n === 1 ? "50%" : "100%";
  $("backBtn").disabled = n === 1;
  $("nextBtn").classList.toggle("hidden", n === 2);
  $("submitBtn").classList.toggle("hidden", n === 1);
  $("formError").textContent = "";
  window.scrollTo({ top: $("formCard").offsetTop - 15, behavior: "smooth" });
}

function validateStep1() {
  const f = $("feedbackForm");
  for (const name of ["overall_rating", ...serviceNames.map((_, i) => "service_" + i)]) {
    if (!f.querySelector(`input[name="${name}"]:checked`)) return false;
  }
  return true;
}

$("nextBtn").addEventListener("click", () => {
  if (!validateStep1()) {
    $("formError").textContent = "পরবর্তী ধাপে যাওয়ার আগে সামগ্রিক মূল্যায়ন এবং প্রতিটি সেবার জন্য একটি করে মান নির্বাচন করুন।";
    return;
  }
  setStep(2);
});
$("backBtn").addEventListener("click", () => setStep(1));

function getClient() {
  const c = window.BARACA_CONFIG || {};
  if (!c.supabaseUrl || !c.supabaseAnonKey || c.supabaseUrl.includes("PASTE_") || c.supabaseAnonKey.includes("PASTE_")) return null;
  return window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey);
}

$("feedbackForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (currentStep !== 2) return;
  const f = e.currentTarget;
  if (!f.reportValidity()) return;

  const client = getClient();
  if (!client) {
    $("formError").textContent = "ওয়েবসাইটের ডেটাবেস সংযোগ এখনো সম্পন্ন হয়নি। অনুগ্রহ করে প্রশাসকের সঙ্গে যোগাযোগ করুন।";
    return;
  }

 const data = new FormData(f);
const selectedMonth = String(data.get("feedback_month") || "");

if (!/^\d{4}-\d{2}$/.test(selectedMonth)) {
  $("formError").textContent = "সঠিক মাস ও সাল নির্বাচন করুন।";
  return;
}

const payload = {
  feedback_month: selectedMonth + "-01",
    overall_rating: Number(data.get("overall_rating")),
    helpful_aspects: [data.get("helpful_1"), data.get("helpful_2"), data.get("helpful_3")].filter(x => x && x.trim()),
    service_ratings: {},
    positive_changes: data.getAll("positive_changes"),
    positive_other: data.get("positive_other") || "",
    improvement: data.get("improvement") || "",
    impressed: data.get("impressed") || "",
    recommendation: data.get("recommendation"),
    recommend_reason: data.get("recommend_reason") || "",
    additional_comments: data.get("additional_comments") || ""
  };

  serviceNames.forEach((service, i) => {
    payload.service_ratings[service.key] = Number(data.get("service_" + i));
  });

  const btn = $("submitBtn");
  btn.disabled = true;
  btn.textContent = "জমা দেওয়া হচ্ছে…";
  $("formError").textContent = "";

  try {
    const { error } = await client.from("feedback_submissions").insert(payload);
    if (error) throw error;
    $("formCard").classList.add("hidden");
    document.querySelector(".hero").classList.add("hidden");
    document.querySelector(".privacy-strip").classList.add("hidden");
    $("successScreen").classList.remove("hidden");
 
} catch (err) {
    console.error("BARACA SUPABASE ERROR:", err);

    const details = [
      err.message,
      err.code ? "Code: " + err.code : "",
      err.details ? "Details: " + err.details : "",
      err.hint ? "Hint: " + err.hint : ""
    ].filter(Boolean).join(" | ");

    $("formError").textContent =
      "Database Error: " + (details || "Unknown error");

  }

    btn.disabled = false;
    btn.innerHTML = 'মতামত জমা দিন <span>↗</span>';
  }
});
