/* Golden Loop Wunschkette, mobile Ansicht (07.12.2026):
   Die Bühne klebt so weit oben, dass Knöpfe und Musterhinweis beim Scrollen wegrutschen und nur die Bilder stehen bleiben.
   Dafür wird gemessen, wie weit die Büste unter der Oberkante der Bühne beginnt. */
(function () {
  var wk = document.getElementById("wunschkette");
  var buehne = wk && wk.querySelector(".buehne");
  var foto = buehne && buehne.querySelector(".foto");
  if (!foto) return;
  function messen() {
    var weg = matchMedia("(max-width:900px)").matches
      ? foto.getBoundingClientRect().top - buehne.getBoundingClientRect().top - parseFloat(getComputedStyle(buehne).paddingTop)
      : 0;
    wk.style.setProperty("--wk-ueber", Math.max(0, Math.round(weg)) + "px");
  }
  messen();
  addEventListener("resize", messen);
  if (window.ResizeObserver) new ResizeObserver(messen).observe(buehne);
})();
