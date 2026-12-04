
/* =========================================
   BARACA GUARDIAN FEEDBACK APPLICATION
   Separate Guardian Feedback Submission
========================================= */

// ডেটাবেসের মূল ইংরেজি নাম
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

// ওয়েবসাইটে প্রদর্শিত বাংলা নাম
const serviceBanglaNames = [
  "ভর্তি প্রক্রিয়া",
  "ডাক্তরী সেবা",
  "কাউন্সেলিং সেবা",
  "ক্লাস ও সেশন",
  "খেলাধুলা ও বিনোদন",
  "পরিষ্কার-পরিচ্ছন্নতা",
  "খাবারের মান",
  "মাদকমুক্ত পরিবেশ বজায় রাখা",
  "শারীরিক ও মানসিক হয়রানিমুক্ত পরিবেশ",
  "কেন্দ্রের সামগ্রিক পরিবেশ",
  "নিরাপত্তা ও সুরক্ষা ব্যবস্থা",
  "চিকিৎসা ও পুনর্বাসন কার্যক্রম",
  "শৃঙ্খলা ও নিয়মকানুন",
  "ব্যবস্থাপনা ও পরিচালনা"
];

const ratingLabels = [
  "অত্যন্ত খারাপ",
  "খারাপ",
  "মোটামুটি",
  "ভালো",
  "অত্যন্ত ভালো"
];

const overallLabels = [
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

const changeBanglaLabels = [
  "শারীরিকভাবে আরও সুস্থ হয়েছেন",
  "মানসিকভাবে আরও স্থিতিশীল হয়েছেন",
  "আত্মবিশ্বাস বৃদ্ধি পেয়েছে",
  "আচরণগত পরিবর্তন এসেছে",
  "পরিবারের সঙ্গে সম্পর্কের উন্নতি হয়েছে",
  "মাদকের প্রতি আকাঙ্ক্ষা কমেছে",
  "কাজ বা পড়াশোনায় মনোযোগ বেড়েছে",
  "নৈতিকতা ও মূল্যবোধের উন্নতি হয়েছে",
  "পরিশ্রমী ও দায়িত্বশীল হয়েছেন",
  "কাজের প্রতি আগ্রহ ও উদ্দীপনা বেড়েছে"
];

const recommendationValues = ["Yes", "No", "Maybe"];

const recommendationLabels = ["হ্যাঁ", "না", "হতে পারে"];

const $ = id => document.getElementById(id);


// =========================================
// INITIAL SETUP
// =========================================

if ($("year")) {
  $("year").textContent = new Date().getFullYear();
}


// =========================================
// QUESTION 1: OVERALL RATING
// =========================================

if ($("overallOptions")) {
  $("overallOptions").innerHTML = overallLabels.map((label, i) => `
    <div class="rating-option">
      <input
        type="radio"
        name="overall_rating"
        id="overall${i}"
        value="${i + 1}"
        ${i === 0 ? "required" : ""}
      >
      <label for="overall${i}">
        <b>${i + 1}</b>
        <span>${label}</span>
      </label>
    </div>
  `).join("");
}


// =========================================
// QUESTION 3: SERVICE RATING TABLE
// =========================================

if ($("serviceRatings")) {
  $("serviceRatings").innerHTML = `
    <div class="service-row service-header">
      <span>সেবার ধরন</span>
      ${ratingLabels.map(label => `<span>${label}</span>`).join("")}
    </div>
  ` + serviceNames.map((name, i) => `
    <div class="service-row">
      <span class="service-name">${serviceBanglaNames[i]}</span>

      ${ratingLabels.map((label, j) => `
        <span class="service-cell">
          <input
            type="radio"
            name="service_${i}"
            value="${j + 1}"
            aria-label="${serviceBanglaNames[i]}: ${label}"
            ${j === 0 ? "required" : ""}
          >
        </span>
      `).join("")}
    </div>
  `).join("");
}


// =========================================
// QUESTION 4: POSITIVE CHANGES
// =========================================

if ($("changesList")) {
  $("changesList").innerHTML = changeLabels.map((label, i) => `
    <div class="check-option">
      <input
        type="checkbox"
        id="change${i}"
        name="positive_changes"
        value="${label}"
      >
      <label for="change${i}">
        ${changeBanglaLabels[i]}
      </label>
    </div>
  `).join("");
}


// =========================================
// QUESTION 7: RECOMMENDATION
// =========================================

if ($("recommendOptions")) {
  $("recommendOptions").innerHTML = recommendationLabels.map((label, i) => `
    <div class="choice-option">
      <input
        type="radio"
        name="recommendation"
        id="recommend${i}"
        value="${recommendationValues[i]}"
        required
      >
      <label for="recommend${i}">${label}</label>
    </div>
  `).join("");
}

document.querySelectorAll('input[name="recommendation"]').forEach(input => {
  input.addEventListener("change", () => {
    if ($("recommendReasonWrap")) {
      $("recommendReasonWrap").classList.toggle(
        "hidden",
        input.value === "Yes"
      );
    }
  });
});


// =========================================
// TWO-STEP FORM NAVIGATION
// =========================================

let currentStep = 1;

function setStep(number) {
  currentStep = number;

  document.querySelectorAll(".form-step").forEach(section => {
    section.classList.toggle(
      "active",
      Number(section.dataset.step) === number
    );
  });

  if ($("stepLabel")) {
    $("stepLabel").textContent = String(number).padStart(2, "0");
  }

  if ($("progressBar")) {
    $("progressBar").style.width =
      number === 1 ? "50%" : "100%";
  }

  if ($("backBtn")) {
    $("backBtn").disabled = number === 1;
  }

  if ($("nextBtn")) {
    $("nextBtn").classList.toggle("hidden", number === 2);
  }

  if ($("submitBtn")) {
    $("submitBtn").classList.toggle("hidden", number === 1);
  }

  if ($("formError")) {
    $("formError").textContent = "";
  }

  const formCard = document.querySelector(".form-card");

  if (formCard) {
    window.scrollTo({
      top: formCard.offsetTop - 15,
      behavior: "smooth"
    });
  }
}


// =========================================
// STEP 1 VALIDATION
// =========================================

function validateStep1() {
  const form = $("feedbackForm");

  if (!form) return false;

  const monthInput = $("feedbackMonth");

  if (!monthInput || !monthInput.value) {
    $("formError").textContent =
      "অনুগ্রহ করে এন্ট্রির মাস ও সাল নির্বাচন করুন।";

    return false;
  }

  const requiredNames = [
    "overall_rating",
    ...serviceNames.map((name, i) => "service_" + i)
  ];

  for (const name of requiredNames) {
    const selected = form.querySelector(
      `input[name="${name}"]:checked`
    );

    if (!selected) {
      $("formError").textContent =
        "পরবর্তী ধাপে যাওয়ার আগে সার্বিক মূল্যায়ন এবং প্রতিটি সেবার জন্য একটি করে রেটিং নির্বাচন করুন।";

      return false;
    }
  }

  return true;
}


// =========================================
// NEXT AND BACK BUTTONS
// =========================================

if ($("nextBtn")) {
  $("nextBtn").addEventListener("click", () => {
    if (!validateStep1()) return;

    setStep(2);
  });
}

if ($("backBtn")) {
  $("backBtn").addEventListener("click", () => {
    setStep(1);
  });
}


// =========================================
// SUPABASE CONNECTION
// =========================================

function getClient() {
  const config = window.BARACA_CONFIG || {};

  if (
    !config.supabaseUrl ||
    !config.supabaseAnonKey ||
    config.supabaseUrl.includes("PASTE_") ||
    config.supabaseAnonKey.includes("PASTE_")
  ) {
    return null;
  }

  if (!window.supabase) {
    return null;
  }

  return window.supabase.createClient(
    config.supabaseUrl,
    config.supabaseAnonKey
  );
}


// =========================================
// GUARDIAN FEEDBACK SUBMISSION
// =========================================

if ($("feedbackForm")) {
  $("feedbackForm").addEventListener("submit", async event => {
    event.preventDefault();

    if (currentStep !== 2) return;

    if (!validateStep1()) {
      setStep(1);
      return;
    }

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const client = getClient();

    if (!client) {
      $("formError").textContent =
        "ডেটাবেস সংযোগ পাওয়া যাচ্ছে না। অনুগ্রহ করে config.js ফাইল পরীক্ষা করুন।";

      return;
    }

    const formData = new FormData(form);

    const payload = {
      overall_rating: Number(
        formData.get("overall_rating")
      ),

      helpful_aspects: [
        formData.get("helpful_1"),
        formData.get("helpful_2"),
        formData.get("helpful_3")
      ].filter(value => value && value.trim()),

      service_ratings: {},

      positive_changes:
        formData.getAll("positive_changes"),

      positive_other:
        formData.get("positive_other") || "",

      improvement:
        formData.get("improvement") || "",

      impressed:
        formData.get("impressed") || "",

      recommendation:
        formData.get("recommendation"),

      recommend_reason:
        formData.get("recommend_reason") || "",

      additional_comments:
        formData.get("additional_comments") || ""
    };

    // মাস ও সাল সংরক্ষণ
    const monthInput = $("feedbackMonth");

    if (monthInput && monthInput.value) {
      payload.feedback_month = monthInput.value + "-01";
    }

    // প্রতিটি সেবার রেটিং সংরক্ষণ
    serviceNames.forEach((name, index) => {
      const selected = formData.get("service_" + index);

      payload.service_ratings[name] =
        selected ? Number(selected) : null;
    });

    const button = $("submitBtn");

    button.disabled = true;
    button.textContent = "জমা দেওয়া হচ্ছে...";

    $("formError").textContent = "";

    try {
      const { error } = await client
        .from("guardian_feedback_submissions")
        .insert(payload);

      if (error) {
        throw error;
      }

      const formCard = document.querySelector(".form-card");

      if (formCard) {
        formCard.classList.add("hidden");
      }

      const hero = document.querySelector(".hero");

      if (hero) {
        hero.classList.add("hidden");
      }

      const privacy = document.querySelector(".privacy-strip");

      if (privacy) {
        privacy.classList.add("hidden");
      }

      const portals = document.querySelector(".feedback-portals");

      if (portals) {
        portals.classList.add("hidden");
      }

      const intro = document.querySelector(".intro-band");

      if (intro) {
        intro.classList.add("hidden");
      }

      if ($("successScreen")) {
        $("successScreen").classList.remove("hidden");
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    } catch (error) {

      console.error("BARACA GUARDIAN SUPABASE ERROR:", error);

      const details = [
        error.message,
        error.code ? "Code: " + error.code : "",
        error.details ? "Details: " + error.details : "",
        error.hint ? "Hint: " + error.hint : ""
      ].filter(Boolean).join(" | ");

      $("formError").textContent =
        "অভিভাবক মতামত জমা দেওয়া যায়নি। আবার চেষ্টা করুন। " +
        (details ? "কারণ: " + details : "");

    } finally {

      button.disabled = false;

      button.innerHTML =
        'মতামত জমা দিন <span>↗</span>';
    }
  });
}
