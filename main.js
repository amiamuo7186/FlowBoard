import {
  afficher,
  ressailler,
  ValiderText,
  ValideList,
  valideDate,
  dialog,
  ObjectA,
  Convertir,
  filterMember,filterPriority,afficherLoading,cacherLoading
} from "./ui.js";
import {
  loadCard,
  filter,
  recupre_data,
  MOdifierCarte,
  glissement,
  Delete,
  generateAi,
} from "./service/api.js";
import { ai } from "./service/ApiKey.js";
let cards = null;
let dataAi = {};
const dialog2 = document.getElementById("search");
const resultat = document.getElementById("resultat");
const inputCHercher = document.getElementById("chercher");
const btnChercher = document.getElementById("cherche");
const btnAjouter = document.getElementById("new");
const btnRess = document.getElementById("ressailler");
const btnUpdate = document.getElementById("modif");
const btnAjout = document.getElementById("btnajout");
const form = document.getElementById("form_Saisie");
const dialog3 = document.getElementById("generAI");
const btnAI = document.getElementById("IA");
const btndoneAi = document.getElementById("sumbit-Ai");
const formAi = document.getElementById("from_Ai");
const btnTheme=document.getElementById("theme")
  const theme = localStorage.getItem("theme");
const loading = document.getElementById("loading");
if (theme === "dark") {
    document.documentElement.classList.add("dark");
    btnTheme.textContent = "☀️ Light Mode";
} else {
    document.documentElement.classList.remove("dark");
    btnTheme.textContent = "🌙 Dark Mode";
}

  console.log(localStorage.getItem("Priotity"))
  console.log(localStorage.getItem("Membre"));
  filterPriority.value=localStorage.getItem("Priotity")
  filterMember.value= localStorage.getItem("Membre")
  appliquerFiltres()
 const datae = await loadCard()
async function appel() {
  try {
    afficherLoading();
    const datae = await loadCard();
    afficher(datae);
  } catch (error) {
    console.log("Erreur :", error);
    ressailler();
  }
  finally {
        cacherLoading();
    }
}
appel();

document.addEventListener("click", async function (e) {
  const next = e.target.closest("[data-idn]");
  if (next) {
    const id = Number(next.dataset.idn);
    const card = datae.find((c) => c.id === id);
    if (!card) return;
    let newStatus;
    if (card.status === "todo") {
      newStatus = "in-progress";
    } else if (card.status === "in-progress") {
      newStatus = "done";
    }

    if (newStatus) {
      await glissement(id, newStatus);
      card.status = newStatus;
      afficher(datae);
    }
  }
  const previous = e.target.closest("[data-idp]");
  if (previous) {
    const id = Number(previous.dataset.idp);
    const card = datae.find((c) => c.id === id);
    if (!card) return;
    let newStatus;
    if (card.status === "done") {
      newStatus = "in-progress";
    } else if (card.status === "in-progress") {
      newStatus = "todo";
    }

    if (newStatus) {
      await glissement(id, newStatus);
      card.status = newStatus;
      const datae = await loadCard();
      afficher(datae);
    }
  }
  const modifier = e.target.closest("[data-id]");
  if (modifier) {
    btnAjout.hidden = true;
    btnUpdate.hidden = false;
    dialog.showModal();
    let { data } = await recupre_data(modifier.dataset.id);
    btnUpdate.setAttribute("data-id", modifier.dataset.id);
    document.querySelector('[name="title"]').value = data.title;
    document.querySelector('[name="description"]').value = data.description;
    document.querySelector('[name="assignee"]').value = data.assignee;
    document.querySelector('[name="status"]').value = data.status;
    document.querySelector('[name="priority"]').value = data.priority;
    document.querySelector('[name="dueDate"]').value = data.dueDate;
    document.querySelector('[name="tags"]').value = data.tags;
     btnUpdate.disabled = false;
  }
  // btnUpdate.addEventListener("click",function(){
  //   btnUpdate.disabled=true
  // })
  const suprime = e.target.closest("[data-idd]");
  if (suprime) {
    const msg = document.getElementById("message d'erreur");
    let idDeltete = suprime.dataset.idd;
    Swal.fire({
      title: "vous etre sur ",
      text: "voulez vous suprimer la tache ",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Oui,suprime",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          msg.textContent = "";
          await Delete(idDeltete);
          const datae = await loadCard();
          afficher(datae);
          Swal.fire({
            title: "Deleted!",
            text: "Votre tache etait suprimée.",
            icon: "success",
          });
        } catch (error) {
          msg.textContent = "Erreur : impossible de supprimer cette carte.";
        }
      }
    });
  }
});
btnRess.addEventListener("click", () => appel());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    dialog.close();
  }
});
btnAjouter.addEventListener("click", function () {
  dialog.showModal();
  btnAjout.hidden = false;
  btnUpdate.hidden = true;
});
form.addEventListener("submit", function (event) {
  event.preventDefault();
  const titre = document.getElementById("titre");
  const assignee = document.getElementById("assign");
  const Tags = document.getElementById("tags");
  const status = document.getElementById("status");
  const priority = document.getElementById("priority");
  const description = document.getElementById("desc");
  const dueDate = document.getElementById("Dudate");
  const msg = document.createElement("small");
  if (!ValiderText(titre, assignee, Tags)) {
    msg.remove();
    console.log(invalides);
    invalides.forEach((input) => {
      console.log(input.parentElement);
      msg.style.color = "red";
      input.style.borderColor = "red";
      msg.textContent = "Veuillez remplir le champ avec un format valide.";
      const parent = input.parentElement;
      parent.insertBefore(msg, input.nextSibling);
    });
    console.log("faux");
  } else {
    msg.remove();
    console.log("vrai");
  }
  if (ValideList(status)) {
    ObjectA.status = status.value;
  }
  if (ValideList(priority)) {
    ObjectA.priority = priority.value;
  }
  if (valideDate(dueDate)) {
    ObjectA.dueDate = dueDate.value;
  }
  if (
    ValiderText(titre, assignee, Tags) &&
    ValideList(status) &&
    ValideList(priority) &&
    valideDate(dueDate)
  ) {
    ObjectA.title = titre.value;
    ObjectA.assignee = assignee.value;
    if (description.value !== null) {
      ObjectA.description = description.value;
    }
    let array_tag = Convertir(Tags.value);
    ObjectA.tags = array_tag;
    console.log(ObjectA);
    datae.push(ObjectA);
    // // cards.push(ObjectA);
    // // console.log(cards);
    // afficher(cards);
    afficher(datae);
    form.reset();
    dialog.close();
  }

  // const donnees = Object.fromEntries(new FormData(form));
  // console.log(donnees)
});
btnChercher.addEventListener("click", function () {
  dialog2.showModal();
});
dialog2.addEventListener("click", (e) => {
  if (e.target === dialog2) {
    // console.log(e.target)
    dialog2.close();
  }
});
inputCHercher.addEventListener("input", function () {
  const valeur = inputCHercher.value.toLowerCase();

  let cardsDemande = cards.filter((c) =>
    c.title.toLowerCase().includes(valeur),
  );

  resultat.innerHTML = "";
  if (valeur == "") {
    cardsDemande = [];
    resultat.innerHTML = "<p>Choisir un choix</p>";
  }
  cardsDemande.forEach((c) => {
    resultat.innerHTML += `<h2 class="cards"> <strong >Titre:</strong>${c.title}</h2> ===> <h2 class="cards"><strong >Assigne:</strong >${c.assignee}
      <p><strong>Description:</strong> ${c.description}</p>
      <p><strong>Priority:</strong>${c.priority}</p>
      <p><strong>DueDate:</strong> ${c.dueDate}</p>
      <p>****************************************************************</p>`;
  });
});
// const filterMember = document.getElementById("filterMember");
// const filterPriority = document.getElementById("filrepriority");
function appliquerFiltres() {
 
  const valeurMembre = filterMember.value;
  const valeurPriority = filterPriority.value;
 localStorage.setItem("Membre",valeurMembre)
 localStorage.setItem("Priotity",valeurPriority)
  filter(valeurPriority, valeurMembre);
  const tabFilter = filter(valeurPriority, valeurMembre)
    .then((tasks) => {
      console.log(tasks);
      afficher(tasks);
    })
    .catch((error) => {
      console.log("Impossible de filtrer les tâches :", error);
    });
  console.log(tabFilter);
}
filterMember.addEventListener("input", appliquerFiltres);
filterPriority.addEventListener("change", appliquerFiltres);
// modification
let data_update = {};
btnUpdate.addEventListener("click", async function () {
   
btnUpdate.disabled=true
console.log(btnUpdate.disabled)
  console.log(btnUpdate);
  let idModify = btnUpdate.dataset.id;
  console.log(idModify);
  data_update = {
    title: document.querySelector('[name="title"]').value,
    status: document.querySelector('[name="status"]').value,
    description: document.querySelector('[name="description"]').value,
    priority: document.getElementById("priority").value,
    assignee: document.querySelector('[name="assignee"]').value,
    dueDate: document.querySelector('[name="dueDate"]').value,
    tags: Convertir(document.querySelector('[name="tags"]').value),
  };
  console.log(data_update);
  await MOdifierCarte(idModify, data_update);
  
  try{
      Swal.fire({
  title: "Good job!",
  text: "votre modification a bien passer ",
  icon: "success"
});
  }
  catch(e){
     Swal.fire({
  icon: "error",
  title: "Oops...",
  text: "Something went wrong!",
  footer: "<a href=\"#\">Why do I have this issue?</a>"
});
  }
  const datae = await loadCard();
  afficher(datae);
});
btnAI.addEventListener("click", function () {
  dialog3.showModal();
});
dialog3.addEventListener("click", (e) => {
  if (e.target === dialog3) {
    // console.log(e.target)
    dialog3.close();
  }
});
btndoneAi.addEventListener("click", function () {
  dialog3.close();
});

formAi.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (formAi.checkValidity()) {
    console.log("Formulaire valide !");
    dataAi.description = document.querySelector("#descAi").value;
    dataAi.apiKey = ai;
    dataAi.count = Number(document.querySelector("#Section_Ai").value);
    console.log(dataAi);
    await generateAi(dataAi);
      try{
      Swal.fire({
  title: "Good job!",
  text: "votre ajout a Ai a bien passer ",
  icon: "success"
});
  }
  catch(e){
     Swal.fire({
  icon: "error",
  title: "Oops...",
  text: "Something went wrong!",
  footer: "<a href=\"#\">Why do I have this issue?</a>"
});
  }
    const datae = await loadCard();
    afficher(datae);
  } else {
    formAi.reportValidity();
  }
});

btnTheme.addEventListener("click", function () {

    document.documentElement.classList.toggle("dark");

    const isDark = document.documentElement.classList.contains("dark");

    localStorage.setItem("theme", isDark ? "dark" : "light");

    btnTheme.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

});