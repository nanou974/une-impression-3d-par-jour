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
    { e: "🤖", t: "L'imprimante a demandé un jour de RTT. Elle revient demain, promis." },
    { e: "👨‍🔧", t: "Le papa des imprimantes est introuvable : on l'a vu partir avec une clé Allen entre les dents en marmonnant « c'est sûrement le Z-offset »." },
    { e: "☕", t: "Le technicien est en pause café prolongée. Officiellement, il « laisse refroidir la buse ». Officieusement, il finit le paquet de biscuits." }
  ];
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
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
  // Ordre aléatoire mais stable : chaque série de 10 jours mélange les 10 messages,
  // sans jamais répéter le même message deux jours de suite (même d'une série à l'autre).
  function hasard(graine) {
    let x = (graine * 2654435761 + 12345) >>> 0;
    return function () {
      x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
      return x / 4294967296;
    };
  }
  const SERIES = [];
  function serie(k) {
    while (SERIES.length <= k) {
      const n = SERIES.length;
      const r = hasard(n + 1);
      const ordre = HUMOUR.map((_, i) => i);
      for (let i = ordre.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
      }
      const prec = n > 0 ? SERIES[n - 1][HUMOUR.length - 1] : -1;
      if (ordre[0] === prec) [ordre[0], ordre[1]] = [ordre[1], ordre[0]];
      SERIES.push(ordre);
    }
    return SERIES[k];
  }
  function humour(iso) {
    const ref = Date.UTC(2026, 11, 13);
    const p = iso.split("-").map(Number);
    let i = Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - ref) / 86400000);
    const n = HUMOUR.length;
    i = ((i % (n * 1000)) + n * 1000) % (n * 1000);
    return HUMOUR[serie(Math.floor(i / n))[i % n]];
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

  function iso(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function calendrier(jours, debut, today, choisi) {
    const parDate = {};
    jours.forEach(j => { parDate[j.date] = j; });
    const min = new Date(debut.slice(0, 7) + "-01T12:00:00");
    const maxRef = today >= debut ? today : debut;
    const max = new Date(maxRef.slice(0, 7) + "-01T12:00:00");
    let mois = new Date(((choisi || maxRef).slice(0, 7)) + "-01T12:00:00");
    const titre = document.getElementById("cal-titre");
    const grille = document.getElementById("cal-grille");
    const prec = document.getElementById("cal-prec");
    const suiv = document.getElementById("cal-suiv");
    let vue = "jours"; // jours | mois | annees
    const semaine = document.querySelector(".cal-jours-semaine");
    function enMois(d) { return new Date(d.getFullYear(), d.getMonth(), 1, 12); }
    function borner(d) { return d < min ? enMois(min) : (d > max ? enMois(max) : d); }
    function dessiner() {
      grille.className = "cal-grille" + (vue === "jours" ? "" : " cal-choix");
      semaine.style.display = vue === "jours" ? "" : "none";
      if (vue === "jours") {
        titre.innerHTML = '<button type="button" class="cal-lien" data-vue="mois">' + MOIS[mois.getMonth()] + '</button> <button type="button" class="cal-lien" data-vue="annees">' + mois.getFullYear() + "</button>";
        prec.disabled = mois <= min;
        suiv.disabled = mois >= max;
        const decalage = (mois.getDay() + 6) % 7;
        const nb = new Date(mois.getFullYear(), mois.getMonth() + 1, 0).getDate();
        let h = "";
        for (let i = 0; i < decalage; i++) h += "<span></span>";
        for (let n = 1; n <= nb; n++) {
          const d = iso(new Date(mois.getFullYear(), mois.getMonth(), n, 12));
          const auj = d === today ? " aujourdhui" : "";
          if (d < debut || d > today) { h += '<span class="inactif' + auj + '">' + n + "</span>"; continue; }
          const j = parDate[d];
          const etat = j ? (j.photos && j.photos.length ? " imprime" : " en-cours") : "";
          const titreJ = j ? esc(j.titre) : "Pas d'impression";
          h += '<a href="?jour=' + d + '" class="' + etat + auj + (d === choisi ? " choisi" : "") + '" title="' + titreJ + '">' + n + "</a>";
        }
        grille.innerHTML = h;
      } else if (vue === "mois") {
        const an = mois.getFullYear();
        titre.innerHTML = '<button type="button" class="cal-lien" data-vue="annees">' + an + "</button>";
        prec.disabled = an <= min.getFullYear();
        suiv.disabled = an >= max.getFullYear();
        let h = "";
        for (let m = 0; m < 12; m++) {
          const d = new Date(an, m, 1, 12);
          const ok = d >= min && d <= max;
          h += ok
            ? '<button type="button" data-mois="' + m + '" class="' + (m === mois.getMonth() ? "choisi" : "") + '">' + MOIS_COURTS[m] + "</button>"
            : '<span class="inactif">' + MOIS_COURTS[m] + "</span>";
        }
        grille.innerHTML = h;
      } else {
        const a0 = min.getFullYear(), a1 = max.getFullYear();
        titre.textContent = a0 === a1 ? String(a0) : a0 + " – " + a1;
        prec.disabled = true;
        suiv.disabled = true;
        let h = "";
        for (let an = a0; an <= a1; an++) h += '<button type="button" data-annee="' + an + '" class="' + (an === mois.getFullYear() ? "choisi" : "") + '">' + an + "</button>";
        grille.innerHTML = h;
      }
    }
    titre.onclick = e => { const v = e.target.dataset && e.target.dataset.vue; if (v) { vue = v; dessiner(); } };
    grille.onclick = e => {
      const t = e.target;
      if (t.dataset.mois) { mois = new Date(mois.getFullYear(), +t.dataset.mois, 1, 12); vue = "jours"; dessiner(); }
      else if (t.dataset.annee) { mois = borner(new Date(+t.dataset.annee, mois.getMonth(), 1, 12)); vue = "mois"; dessiner(); }
    };
    prec.onclick = () => {
      mois = vue === "mois" ? borner(new Date(mois.getFullYear() - 1, mois.getMonth(), 1, 12)) : new Date(mois.getFullYear(), mois.getMonth() - 1, 1, 12);
      dessiner();
    };
    suiv.onclick = () => {
      mois = vue === "mois" ? borner(new Date(mois.getFullYear() + 1, mois.getMonth(), 1, 12)) : new Date(mois.getFullYear(), mois.getMonth() + 1, 1, 12);
      dessiner();
    };
    dessiner();
  }

  fetch("jours.json", { cache: "no-store" })
    .then(r => r.json())
    .then(data => {
      const today = aujourdhui();
      const jours = (data.jours || []).filter(j => j.date <= today).sort((a, b) => b.date.localeCompare(a.date));
      const debut = data.debut || "2026-12-13";
      const demande = new URLSearchParams(location.search).get("jour");
      const valide = demande && /^\d{4}-\d{2}-\d{2}$/.test(demande) && demande >= debut && demande <= today;
      const courant = jours.find(j => j.date === demande) || (valide ? null : jours[0]);
      const zone = document.getElementById("fiche");
      if (courant) {
        zone.innerHTML = fiche(courant);
        document.title = courant.titre + " · Une impression 3D par jour";
        zone.querySelectorAll(".vignettes button").forEach(b => b.addEventListener("click", () => {
          document.getElementById("photo-principale").src = courant.photos[+b.dataset.i];
        }));
      } else if (valide) {
        const m = humour(demande);
        zone.innerHTML = '<div class="attente" style="padding:3rem"><span class="emoji">' + m.e + '</span><p><strong>' + dateLongue(demande) + "</strong> : pas d'impression ce jour-là. " + esc(m.t) + "</p></div>";
      } else {
        zone.innerHTML = '<div class="attente" style="padding:3rem"><span class="emoji">🚀</span><p>Le tout premier modèle arrive ' + esc(data.lancement || "très bientôt") + ". L'imprimante préchauffe déjà.</p></div>";
      }
      calendrier(jours, debut, today, courant ? courant.date : (valide ? demande : null));
      const autres = jours.filter(j => j !== courant);
      document.getElementById("archive").innerHTML = autres.length
        ? autres.map(carte).join("")
        : '<p class="vide-archive">L\'archive se remplira jour après jour.</p>';
    })
    .catch(() => {
      document.getElementById("fiche").innerHTML = '<p class="chargement">Impossible de charger le modèle du jour. L\'imprimante a peut-être débranché le Wi-Fi.</p>';
    });
})();
