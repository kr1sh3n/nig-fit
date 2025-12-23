/* ===============================
   ELEMENTS
================================ */
const calorieInput = document.getElementById("calorieInput");
const proteinInput = document.getElementById("proteinInput");

const saveCaloriesBtn = document.getElementById("saveCaloriesBtn");
const saveProteinBtn = document.getElementById("saveProteinBtn");

const savedCaloriesText = document.getElementById("savedCaloriesText");
const savedProteinText = document.getElementById("savedProteinText");

const mealNameInput = document.getElementById("mealNameInput");
const mealCaloriesInput = document.getElementById("mealCaloriesInput");
const mealProteinInput = document.getElementById("mealProteinInput");

const addMealBtn = document.getElementById("addMealBtn");
const mealList = document.getElementById("mealList");

const totalCaloriesEl = document.getElementById("totalCalories");
const remainingCaloriesEl = document.getElementById("remainingCalories");
const totalProteinEl = document.getElementById("totalProtein");
const remainingProteinEl = document.getElementById("remainingProtein");

const newDayBtn = document.getElementById("newDayBtn");
const dayStatus = document.getElementById("dayStatus");

const themeToggle = document.getElementById("themeToggle");
const weeklySummaryEl = document.getElementById("weeklySummary");

/* ===============================
   STATE
================================ */
let calorieTarget = Number(localStorage.getItem("calorieTarget")) || 0;
let proteinTarget = Number(localStorage.getItem("proteinTarget")) || 0;
let mealsByDate = JSON.parse(localStorage.getItem("mealsByDate")) || {};

/* ===============================
   HELPERS
================================ */
function getToday() {
  return new Date().toISOString().split("T")[0];
}

/* ===============================
   THEME
================================ */
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
};

/* ===============================
   TARGETS
================================ */
saveCaloriesBtn.onclick = () => {
  calorieTarget = Number(calorieInput.value);
  localStorage.setItem("calorieTarget", calorieTarget);
  render();
};

saveProteinBtn.onclick = () => {
  proteinTarget = Number(proteinInput.value);
  localStorage.setItem("proteinTarget", proteinTarget);
  render();
};

/* ===============================
   MEALS
================================ */
addMealBtn.onclick = () => {
  const name = mealNameInput.value.trim();
  const calories = Number(mealCaloriesInput.value);
  const protein = Number(mealProteinInput.value);

  if (!name || !calories) return;

  const today = getToday();
  if (!mealsByDate[today]) mealsByDate[today] = [];

  mealsByDate[today].push({ name, calories, protein });
  localStorage.setItem("mealsByDate", JSON.stringify(mealsByDate));

  mealNameInput.value = "";
  mealCaloriesInput.value = "";
  mealProteinInput.value = "";

  render();
};

function deleteMeal(index) {
  const today = getToday();
  mealsByDate[today].splice(index, 1);
  localStorage.setItem("mealsByDate", JSON.stringify(mealsByDate));
  render();
}

/* ===============================
   NEW DAY
================================ */
newDayBtn.onclick = () => {
  const today = getToday();
  mealsByDate[today] = [];
  localStorage.setItem("mealsByDate", JSON.stringify(mealsByDate));
  dayStatus.innerText = "New day started. Meals cleared.";
  render();
};

/* ===============================
   WEEKLY SUMMARY
================================ */
function renderWeeklySummary() {
  weeklySummaryEl.innerHTML = "";

  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split("T")[0];

    const meals = mealsByDate[key] || [];
    let calories = 0;
    let protein = 0;

    meals.forEach(m => {
      calories += m.calories;
      protein += m.protein || 0;
    });

    const li = document.createElement("li");
    li.textContent = `${key} — ${calories} cal, ${protein} g protein`;
    weeklySummaryEl.appendChild(li);
  }
}

/* ===============================
   RENDER
================================ */
function render() {
  calorieInput.value = calorieTarget || "";
  proteinInput.value = proteinTarget || "";

  savedCaloriesText.innerText = calorieTarget
    ? `Saved calorie target: ${calorieTarget}`
    : "";

  savedProteinText.innerText = proteinTarget
    ? `Saved protein target: ${proteinTarget} g`
    : "";

  mealList.innerHTML = "";

  const today = getToday();
  const todaysMeals = mealsByDate[today] || [];

  let totalCalories = 0;
  let totalProtein = 0;

  todaysMeals.forEach((meal, index) => {
    totalCalories += meal.calories;
    totalProtein += meal.protein || 0;

    const li = document.createElement("li");
    li.innerHTML = `
      ${meal.name} – ${meal.calories} cal, ${meal.protein || 0} g protein
      <button onclick="deleteMeal(${index})">Delete</button>
    `;
    mealList.appendChild(li);
  });

  totalCaloriesEl.innerText = totalCalories;
  remainingCaloriesEl.innerText = calorieTarget - totalCalories;
  totalProteinEl.innerText = totalProtein;
  remainingProteinEl.innerText = proteinTarget - totalProtein;

  renderWeeklySummary();
}

render();
