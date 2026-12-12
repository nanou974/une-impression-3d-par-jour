// Une impression 3D par jour : affiche la fiche du jour et l'archive depuis jours.json
(function () {
  const HUMOUR = [
    { e: "🛌", t: "L'imprimante fait la grasse matinée. Elle dit qu'elle chauffe… mais seulement sous la couette." },
    { e: "🧘", t: "La buse médite sur le sens de la vie, et surtout sur celui de la première couche." },
    { e: "🍝", t: "Le filament a décidé de se transformer en spaghetti. Le chef est en cuisine pour réparer." },
    { e: "🔧", t: "Séance de bricolage en cours : l'imprimante est sur la table d'opération, le pronostic est bon." },
    { e: "😴", t: "Le plateau refroidit ses idées. Retour prévu dès qu'il aura retrouvé sa planéité." },
    { e: "🫠", t: "Un blob sauvage est apparu. Il est très attaché à la buse, littéralement." },
    { e: "🧵", t: "La bobine fait grève : elle réclame plus de PETG et moins d'humidité." },
    { e: "⏳", t: "Impression en cours… ou pas. Le suspense fait partie du charme de l'impression 3D." },
    { e: "🐌", t: "L'imprimante a choisi le mode « vitesse escargot » aujourd'hui. La qualité, ça se mérite." },
    { e: "🤖", t: "L'imprimante a demandé un jour de RTT. Elle revient demain, promis." }
  ];
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function lienSur(url) {
    return /^https?:\/\//i.test(url || "") ? url : "#";
  }
  function dateLongue(iso) {
    const d = new Date(iso + "T12:00:00");
    return JOURS[d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()] + " " + d.getFullYear();
  }
  function humour(iso) {
    let h = 0;
    for (const c of iso) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return HUMOUR[h % HUMOUR.length];
  }
  function etoiles(n) {
    n = Math.max(0, Math.min(5, Math.round(n || 0)));
    return '<span class="etoiles" aria-label="' + n + ' sur 5">' + "★".repeat(n) + '<span class="vide">' + "★".repeat(5 - n) + "</span></span>";
  }
  function aujourdhui() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function fiche(j) {
    const imprime = j.photos && j.photos.length > 0;
    let photo;
    if (imprime) {
      const vign = j.photos.length > 1
        ? '<div class="vignettes">' + j.photos.map((p, i) => '<button type="button" data-i="' + i + '" aria-label="Photo ' + (i + 1) + '"><img src="' + esc(p) + '" alt=""></button>').join("") + "</div>"
        : "";
      photo = '<img id="photo-principale" src="' + esc(j.photos[0]) + '" alt="' + esc(j.titre) + ', imprimé">' + vign;
    } else {
      const m = humour(j.date);
      photo = '<div class="attente"><span class="emoji">' + m.e + "</span><p>" + esc(m.t) + "</p></div>";
    }
    const temps = j.temps_final
      ? esc(j.temps_final)
      : (j.temps_estime ? "≈ " + esc(j.temps_estime) : "—");
    const reglages = j.reglages && j.reglages.length
      ? '<div class="reglages"><h2>Réglages conseillés</h2><ul>' + j.reglages.map(r => "<li>" + esc(r) + "</li>").join("") + "</ul></div>"
      : "";
    const credit = j.createur || j.source
      ? '<p class="credit">Modèle ' + (j.createur ? "de <strong>" + esc(j.createur) + "</strong>" : "") + (j.source ? " sur " + esc(j.source) : "") + (j.licence ? " · licence " + esc(j.licence) : "") + "</p>"
      : "";
    return '<div class="fiche-corps">' +
      '<div class="photo">' + photo + "</div>" +
      '<div class="infos">' +
        '<p class="date">' + dateLongue(j.date) + '<span class="statut' + (imprime ? " imprime" : "") + '">' + (imprime ? "Imprimé ✔" : "En cours d'impression") + "</span></p>" +
        "<h1>" + esc(j.titre) + "</h1>" +
        (j.utilite ? '<p class="utilite">' + esc(j.utilite) + "</p>" : "") +
        '<dl class="recette">' +
          "<div><dt>" + (j.temps_final ? "Temps réel" : "Temps estimé") + "</dt><dd>" + temps + "</dd></div>" +
          "<div><dt>Difficulté</dt><dd>" + etoiles(j.difficulte) + "</dd></div>" +
          "<div><dt>Matière</dt><dd>" + esc(j.matiere || "PETG") + "</dd></div>" +
        "</dl>" +
        reglages +
        '<a class="bouton" href="' + esc(lienSur(j.lien)) + '" target="_blank" rel="noopener">Voir le modèle ↗</a>' +
        credit +
      "</div></div>";
  }

  function carte(j) {
    const mini = j.photos && j.photos.length ? '<img src="' + esc(j.photos[0]) + '" alt="" loading="lazy">' : humour(j.date).e;
    return '<a class="carte" href="?jour=' + esc(j.date) + '"><div class="mini">' + mini + '</div><div class="texte"><small>' + dateLongue(j.date) + "</small><strong>" + esc(j.titre) + "</strong></div></a>";
  }

  fetch("jours.json", { cache: "no-store" })
    .then(r => r.json())
    .then(data => {
      const today = aujourdhui();
      const jours = (data.jours || []).filter(j => j.date <= today).sort((a, b) => b.date.localeCompare(a.date));
      const demande = new URLSearchParams(location.search).get("jour");
      const courant = jours.find(j => j.date === demande) || jours[0];
      const zone = document.getElementById("fiche");
      if (!courant) {
        zone.innerHTML = '<div class="attente" style="padding:3rem"><span class="emoji">🚀</span><p>Le tout premier modèle arrive ' + esc(data.lancement || "très bientôt") + ". L'imprimante préchauffe déjà.</p></div>";
      } else {
        zone.innerHTML = fiche(courant);
        document.title = courant.titre + " · Une impression 3D par jour";
        zone.querySelectorAll(".vignettes button").forEach(b => b.addEventListener("click", () => {
          document.getElementById("photo-principale").src = courant.photos[+b.dataset.i];
        }));
      }
      const autres = jours.filter(j => j !== courant);
      document.getElementById("archive").innerHTML = autres.length
        ? autres.map(carte).join("")
        : '<p class="vide-archive">L\'archive se remplira jour après jour.</p>';
    })
    .catch(() => {
      document.getElementById("fiche").innerHTML = '<p class="chargement">Impossible de charger le modèle du jour. L\'imprimante a peut-être débranché le Wi-Fi.</p>';
    });
})();
