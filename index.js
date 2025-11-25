// === Constants ===
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
// Replace "2510-FTB-CT-WEB-PT" with your assigned cohort string, which should be provided by your instructor or in your assignment instructions.
const COHORT = "2510-FTB-CT-WEB-PT"; // Make sure to change this!
const API = BASE + "/" + COHORT;

// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

/** Updates state with all parties from the API */
async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();
    parties = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with a single party from the API */
async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all RSVPs from the API */
async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();
    rsvps = result.data;
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all guests from the API */
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
    // Removed render() to avoid unnecessary re-renders
  } catch (e) {
    console.error(e);
  }
}

// === Components ===

/** Party name that shows more details about the party when clicked */
function PartyListItem(party) {
  const $li = document.createElement("li");

  if (party.id === selectedParty?.id) {
    $li.classList.add("selected");
  }

  $li.innerHTML = `
    <a href="#selected">${party.name}</a>
  `;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

/** A list of names of all parties */
function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");

  const $parties = parties.map(PartyListItem);
  $ul.replaceChildren(...$parties);

  return $ul;
}

/** Detailed information about the selected party */
function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $party = document.createElement("section");
  $party.innerHTML = `
    <h3>${selectedParty.name}</h3>
    <!-- If you want to show the id, style it differently below -->
    <!-- <span style="color: #888; font-size: 0.9em;">ID: ${
      selectedParty.id
    }</span> -->
    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>
    <address>${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
    <div id="guest-list-placeholder"></div>
    <button id="delete-party-btn">Delete Party</button>
  `;
  $party.querySelector("#guest-list-placeholder").replaceWith(GuestList());

  // Add delete button functionality
  const $deleteBtn = $party.querySelector("#delete-party-btn");
  $deleteBtn.addEventListener("click", async () => {
    if (confirm("Are you sure you want to delete this party?")) {
      try {
        const response = await fetch(API + "/events/" + selectedParty.id, {
          method: "DELETE",
        });
        if (!response.ok) throw new Error("Failed to delete party");
        selectedParty = null;
        await getParties();
        render();
      } catch (err) {
        alert("Error deleting party: " + err.message);
      }
    }
  });

  return $party;
}

/** List of guests attending the selected party */
function GuestList() {
  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id
    )
  );

  // Simple components can also be created anonymously:
  const $guests = guestsAtParty.map((guest) => {
    const $guest = document.createElement("li");
    $guest.textContent = guest.name;
    return $guest;
  });
  $ul.replaceChildren(...$guests);

  return $ul;
}

/** Renders a form for creating a new party and handles submission */
function PartyForm() {
  const $form = document.createElement("form");
  $form.innerHTML = `
    <h2>Create New Party</h2>
    <label>
      Name
      <input type="text" name="name" required />
    </label>
    <label>
      Description
      <input type ="text" name="description" required />
    </label>
    <label>
      Date
      <input name="date" type="date" required />
    </label>
    <label>
      Location
      <input type="text" name="location" required />
    </label>
    <button type="submit">Add Party</button>
  `;

  $form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData($form);
    const isoDate = new Date(formData.get("date")).toISOString();
    const newParty = {
      name: formData.get("name"),
      description: formData.get("description"),
      date: isoDate,
      location: formData.get("location"),
    };
    try {
      const response = await fetch(API + "/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newParty),
      });
      if (!response.ok) throw new Error("Failed to create party");
      await getParties();
      $form.reset();
    } catch (err) {
      alert("Error creating party: " + err.message);
    }
  });
  return $form;
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>Party Planner</h1>
    <main>
      <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
      </section>
      <section>
        <PartyForm></PartyForm>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
    </main>
  `;

  $app.querySelector("PartyList").replaceWith(PartyList());
  $app.querySelector("PartyForm").replaceWith(PartyForm());
  $app.querySelector("SelectedParty").replaceWith(SelectedParty());
}

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();
