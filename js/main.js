(function () {
  var headerWrap = document.querySelector(".header_wrap");
  var menuBtn = document.querySelector(".menus_icon");
  var authorLinks = document.querySelector(".author-links");
  var socialBtn = document.querySelector(".m-social-links");
  var backToTop = document.getElementById("back-to-top");

  if (menuBtn && headerWrap) {
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = headerWrap.classList.toggle("menus-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  if (socialBtn && authorLinks) {
    socialBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = authorLinks.classList.toggle("is-open");
      socialBtn.setAttribute("aria-expanded", String(open));
    });
  }

  document.addEventListener("click", function (e) {
    if (headerWrap && !headerWrap.contains(e.target)) {
      headerWrap.classList.remove("menus-open");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    }
    if (authorLinks && !authorLinks.contains(e.target)) {
      authorLinks.classList.remove("is-open");
      if (socialBtn) socialBtn.setAttribute("aria-expanded", "false");
    }
  });

  if (backToTop) {
    window.addEventListener("scroll", function () {
      backToTop.classList.toggle("is-visible", window.scrollY > 120);
    }, { passive: true });

    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
