/* Golden Loop Wunschkette, mobile Ansicht (07.12.2026) */
(function () {
  var wk = document.getElementById("wunschkette");
  var buehne = wk && wk.querySelector(".buehne");
  var foto = buehne && buehne.querySelector(".foto");
  var box = document.getElementById("lupe-box");
  var lupe = document.getElementById("lupe");
  if (!foto || !box || !lupe) return;
  var handy = matchMedia("(max-width:900px)");

  /* 1. Die Bühne klebt so weit oben, dass Knöpfe und Musterhinweis beim Scrollen wegrutschen
        und nur die Bilder stehen bleiben. Dafür wird gemessen, wie weit die Büste unter der Oberkante der Bühne beginnt. */
  function messen() {
    var weg = handy.matches
      ? foto.getBoundingClientRect().top - buehne.getBoundingClientRect().top - parseFloat(getComputedStyle(buehne).paddingTop)
      : 0;
    wk.style.setProperty("--wk-ueber", Math.max(0, Math.round(weg)) + "px");
  }
  messen();
  addEventListener("resize", messen);
  if (window.ResizeObserver) new ResizeObserver(messen).observe(buehne);

  /* 2. Nahansicht in zwei Stufen: zuerst etwas weiter weg, damit auch bei „Zart“ mehrere Perlen
        neben dem Anhänger zu sehen sind; ein Tippen holt sie ganz nah heran (wie bisher), noch ein Tippen zurück.
        Der Konfigurator setzt den Ausschnitt (viewBox) bei jeder Änderung neu; hier wird er nur vergrößert
        und an das hochformatige Feld angepasst. */
  var WEITER = 2.2, MIN_BREITE = 300; // Stufe 1: 2,2-mal so viel Ausschnitt wie bisher, mindestens 300 Einheiten breit
  var stufe = 1, basis = null, gesetzt = ""; // gesetzt: zuletzt von hier gesetzter Ausschnitt

  function setzen() {
    if (!basis || !handy.matches) return;
    var r = box.getBoundingClientRect(), hoch = r.width ? r.height / r.width : 1;
    var b = stufe === 1 ? Math.max(basis.w * WEITER, MIN_BREITE) : basis.w;
    var h = b * hoch;
    var mx = basis.x + basis.w / 2, my = basis.y + basis.h / 2;
    if (stufe === 1) my -= h * 0.12; // etwas nach oben, damit mehr Kette über dem Anhänger zu sehen ist
    gesetzt = [mx - b / 2, my - h / 2, b, h].map(function (n) { return n.toFixed(1); }).join(" ");
    lupe.setAttribute("viewBox", gesetzt);
    box.setAttribute("data-stufe", stufe);
    box.setAttribute("aria-label", stufe === 1 ? "Nahansicht, tippen für näher" : "Nahansicht, tippen für weiter weg");
  }

  new MutationObserver(function () {
    var wert = lupe.getAttribute("viewBox") || "";
    if (wert === gesetzt) return; // eigene Änderung
    var v = wert.split(/[\s,]+/).map(Number);
    if (v.length !== 4 || v.some(isNaN)) return;
    if (foto.classList.contains("nah")) { // Maus über der Büste: Ausschnitt nur an das hochformatige Feld anpassen
      if (!handy.matches) return;
      var r = box.getBoundingClientRect(), h = r.width ? v[2] * r.height / r.width : v[3];
      gesetzt = [v[0], v[1] + v[3] / 2 - h / 2, v[2], h].map(function (n) { return n.toFixed(1); }).join(" ");
      lupe.setAttribute("viewBox", gesetzt);
      return;
    }
    basis = { x: v[0], y: v[1], w: v[2], h: v[3] };
    setzen();
  }).observe(lupe, { attributes: true, attributeFilter: ["viewBox"] });

  /* 3. Mit Maus über dem rechten Feld passiert nichts: die Bewegung erreicht die Maus-Lupe des Themes nicht
        (das Feld liegt im Code innerhalb der Büste, sonst würde die Lupe Stellen außerhalb des Bildes zeigen). */
  box.addEventListener("pointermove", function (e) { if (handy.matches) e.stopPropagation(); });
  // Springt die Maus direkt von der Büste ins rechte Feld, zurück zur normalen Ansicht (wie beim Verlassen der Büste)
  box.addEventListener("pointerenter", function (e) {
    if (!handy.matches || e.pointerType !== "mouse" || !foto.classList.contains("nah")) return;
    foto.classList.remove("nah");
    box.style.left = box.style.top = "";
    if (window.GLW && GLW.neuZeichnen) GLW.neuZeichnen();
  });

  box.setAttribute("role", "button");
  box.setAttribute("tabindex", "0");
  function wechseln() { if (!handy.matches) return; stufe = stufe === 1 ? 2 : 1; setzen(); }
  box.addEventListener("click", wechseln);
  box.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); wechseln(); } });
  if (window.GLW && GLW.neuZeichnen) GLW.neuZeichnen();
})();
