
/* =========================================
   BARACA CLIENT FEEDBACK APPLICATION
   Complete restored version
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

const ratingLabels = [
  "Very Poor",
  "Poor",
  "Average",
  "Good",
  "Very Good"
];

const overallLabels = [
  "Very Unsatisfied",
  "Somewhat Unsatisfied",
  "Average",
  "Satisfied",
  "Very Satisfied"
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

const $ = id => document.getElementById(id);

/* =========================================
   INITIAL SETUP
========================================= */

if ($("year")) {
  $("year").textContent = new Date().getFullYear();
}

/* =========================================
   QUESTION 1: OVERALL RATING
========================================= */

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

/* =========================================
   QUESTION 3: SERVICE RATING TABLE
========================================= */

if ($("serviceRatings")) {
  $("serviceRatings").innerHTML = `
    <div class="service-row service-header">
      <span>Service type</span>
      ${ratingLabels.map(label => `<span>${label}</span>`).join("")}
    </div>
  ` + serviceNames.map((name, i) => `
    <div class="service-row">
      <span class="service-name">${name}</span>

      ${ratingLabels.map((label, j) => `
        <span class="service-cell">
          <input
            type="radio"
            name="service_${i}"
            value="${j + 1}"
            aria-label="${name}: ${label}"
            ${j === 0 ? "required" : ""}
          >
        </span>
      `).join("")}
    </div>
  `).join("");
}

/* =========================================
   QUESTION 4: POSITIVE CHANGES
========================================= */

if ($("changesList")) {
  $("changesList").innerHTML = changeLabels.map((label, i) => `
    <div class="check-option">
      <input
        type="checkbox"
        id="change${i}"
        name="positive_changes"
        value="${label}"
      >
      <label for="change${i}">${label}</label>
    </div>
  `).join("");
}

/* =========================================
   QUESTION 7: RECOMMENDATION
========================================= */

if ($("recommendOptions")) {
  $("recommendOptions").innerHTML = ["Yes", "No", "Maybe"].map((label, i) => `
    <div class="choice-option">
      <input
        type="radio"
        name="recommendation"
        id="recommend${i}"
        value="${label}"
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

/* =========================================
   TWO-STEP FORM NAVIGATION
========================================= */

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
    $("progressBar").style.width = number === 1 ? "50%" : "100%";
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

  if ($("formCard")) {
    window.scrollTo({
      top: $("formCard").offsetTop - 15,
      behavior: "smooth"
    });
  }
}

/* =========================================
   STEP 1 VALIDATION
========================================= */

function validateStep1() {
  const form = $("feedbackForm");

  if (!form) return false;

  const requiredNames = [
    "overall_rating",
    ...serviceNames.map((_, i) => "service_" + i)
  ];

  for (const name of requiredNames) {
    const selected = form.querySelector(
      `input[name="${name}"]:checked`
    );

    if (!selected) {
      return false;
    }
  }

  return true;
}

/* =========================================
   NEXT AND BACK BUTTONS
========================================= */

if ($("nextBtn")) {
  $("nextBtn").addEventListener("click", () => {
    if (!validateStep1()) {
      $("formError").textContent =
        "Please select an overall rating and a rating for every service before continuing.";

      return;
    }

    setStep(2);
  });
}

if ($("backBtn")) {
  $("backBtn").addEventListener("click", () => {
    setStep(1);
  });
}

/* =========================================
   SUPABASE CONNECTION
========================================= */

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

/* =========================================
   FEEDBACK SUBMISSION
========================================= */

if ($("feedbackForm")) {
  $("feedbackForm").addEventListener("submit", async event => {
    event.preventDefault();

    if (currentStep !== 2) return;

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const client = getClient();

    if (!client) {
      $("formError").textContent =
        "Supabase connection is unavailable. Please check config.js.";

      return;
    }

    const formData = new FormData(form);

    /* Prepare feedback data */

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

    /* Add month if the month selector exists */

    const monthInput = $("feedbackMonth");

    if (monthInput && monthInput.value) {
      payload.feedback_month = monthInput.value + "-01";
    }

    /* Add all service ratings */

    serviceNames.forEach((name, index) => {
      const selected = formData.get("service_" + index);

      payload.service_ratings[name] =
        selected ? Number(selected) : null;
    });

    const button = $("submitBtn");

    button.disabled = true;
    button.textContent = "Submitting...";

    $("formError").textContent = "";

    try {
      const { data, error } = await client
        .from("feedback_submissions")
        .insert(payload)
        .select();

      if (error) {
        throw error;
      }

      /* Successful submission */

      if ($("formCard")) {
        $("formCard").classList.add("hidden");
      }

      const hero = document.querySelector(".hero");

      if (hero) {
        hero.classList.add("hidden");
      }

      const privacy = document.querySelector(".privacy-strip");

      if (privacy) {
        privacy.classList.add("hidden");
      }

      if ($("successScreen")) {
        $("successScreen").classList.remove("hidden");
      }

    } catch (error) {

      console.error("BARACA SUPABASE ERROR:", error);

      const details = [
        error.message,
        error.code ? "Code: " + error.code : "",
        error.details ? "Details: " + error.details : "",
        error.hint ? "Hint: " + error.hint : ""
      ].filter(Boolean).join(" | ");

      $("formError").textContent =
        "Submission failed: " + (details || "Unknown error");

    } finally {

      /* Always restore the submit button */

      button.disabled = false;

      button.innerHTML =
        'Submit feedback <span>↗</span>';
    }
  });
}
