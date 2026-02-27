const API_KEY = "32804b24a847407391c53709241010"; // Simpan key API untuk WeatherAPI di sini
const BASE_URL = `https://api.weatherapi.com/v1/forecast.json`; // URL dasar untuk mendapatkan data cuaca dengan lokasi default Malaysia

function get(id) {
  return document.getElementById(id); // Fungsi helper untuk mendapatkan elemen DOM berdasarkan ID dekat HTML.
}

const STORAGE_KEY = "weatherPlans"; // Nama localStorage untuk simpan planner.

function loadPlans() { // Fungsi untuk memuat rencana dari localStorage.
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; //mengembalikan array kosong jika tidak ada data.
}

function savePlans(plans) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans)); // simpan plans ke localStorage.
}

/* -------- DASHBOARD -------- */

if (get("searchBtn")) { // akan function bila ada button dengan id searchBtn di HTML, untuk mencegah error jika halaman tidak memiliki fitur ini.

  get("searchBtn").addEventListener("click", async () => { // make it async dengan data

    const city = get("cityInput").value;

    const res = await fetch(`${BASE_URL}?key=${API_KEY}&q=${city}&days=3`); // hantar request untuk 3 hari punya weather
    const data = await res.json(); // from API JSON to JS object

    const avg = // formula for calculate average temperature from 3 days forecast.
      (data.forecast.forecastday[0].day.avgtemp_c +
       data.forecast.forecastday[1].day.avgtemp_c +
       data.forecast.forecastday[2].day.avgtemp_c) / 3;

    const desc = data.current.condition.text.toLowerCase(); // jadikan description to lowercase untuk senang check keyword.

    let risk = "Low";
    if (desc.includes("rain")) risk = "High";
    if (desc.includes("cloud")) risk = "Medium";

    const suggest = risk === "High" ? "Indoor" : "Outdoor";

    get("location").innerText = data.location.name + ", " + data.location.country;
    get("temp").innerText = data.current.temp_c;
    get("desc").innerText = data.current.condition.text;
    get("avg").innerText = avg.toFixed(1);
    get("risk").innerText = risk;
    get("suggest").innerText = suggest;

    get("weatherCard").classList.remove("hidden"); // untuk buka function hidden.

    get("saveBtn").onclick = () => {
      const plans = loadPlans(); // display all the plans.
      plans.push({ // for edit the plan, we only need city, date, and type (indoor/outdoor).
        city: data.location.name,
        date: new Date().toISOString().split("T")[0],
        type: suggest
      });
      savePlans(plans);
      alert("Saved to Planner"); // simpan the updated plans.
    };

  });

}

/* -------- PLANNER FULL CRUD -------- */

if (get("addBtn")) { 

  let editingIndex = null; // variable untuk track index plan yang sedang diedit.

  function render() {
    const plans = loadPlans();
    const body = get("tableBody");
    body.innerHTML = ""; 
    // kosongkan table untuk update.

    plans.forEach((p, index) => {
      const row = `
        <tr>
          <td>${p.city}</td>
          <td>${p.date}</td>
          <td>${p.type}</td>
          <td>
            <button type="button" onclick="editPlan(${index})">Edit</button>
            <button type="button" onclick="deletePlan(${index})">Delete</button>
          </td>
        </tr>
      `;
      body.innerHTML += row;
    }); // loop for update table.
  }

  window.deletePlan = function(index) { // delete function.
    const plans = loadPlans();
    plans.splice(index, 1);
    savePlans(plans);
    render();
  }

  window.editPlan = function(index) {
    const plans = loadPlans();
    const plan = plans[index];

    get("pCity").value = plan.city;
    get("pDate").value = plan.date;
    get("pType").value = plan.type;

    editingIndex = index;

    get("updateBtn").disabled = false;
    get("cancelBtn").disabled = false;
    get("addBtn").disabled = true;

    get("message").innerText = "Editing mode activated.";
  }

  get("addBtn").addEventListener("click", () => {
    const city = get("pCity").value;
    const date = get("pDate").value;
    const type = get("pType").value;

    const plans = loadPlans();
    plans.push({ city, date, type });
    savePlans(plans);

    render();
    get("message").innerText = "Plan added successfully.";
  });

  get("updateBtn").addEventListener("click", () => {
    const plans = loadPlans();

    plans[editingIndex] = {
      city: get("pCity").value,
      date: get("pDate").value,
      type: get("pType").value
    };

    savePlans(plans);

    editingIndex = null;
    get("updateBtn").disabled = true;
    get("cancelBtn").disabled = true;
    get("addBtn").disabled = false;

    render();
    get("message").innerText = "Plan updated successfully.";
  });

  get("cancelBtn").addEventListener("click", () => {
    editingIndex = null;

    get("pCity").value = "";
    get("pDate").value = "";
    get("pType").value = "Indoor";

    get("updateBtn").disabled = true;
    get("cancelBtn").disabled = true;
    get("addBtn").disabled = false;

    get("message").innerText = "Edit cancelled.";
  });

  render();
}