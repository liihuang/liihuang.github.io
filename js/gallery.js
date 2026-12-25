(function () {
  var dataEl = document.getElementById("gallery-data");
  if (!dataEl) return;

  var photos = JSON.parse(dataEl.textContent || "[]");
  if (!photos.length) return;

  var grid = document.getElementById("gallery-grid");
  var viewer = document.getElementById("gallery-viewer");
  var photoWrap = viewer.querySelector(".gallery-photo-wrap");
  var photoImg = document.getElementById("viewer-photo");
  var prevBtn = document.getElementById("viewer-prev");
  var nextBtn = document.getElementById("viewer-next");
  var counterEl = document.getElementById("viewer-counter");
  var closeBtn = document.getElementById("viewer-close");
  var metaEl = document.getElementById("viewer-meta");
  var dateEl = document.getElementById("meta-date");
  var locationEl = document.getElementById("meta-location");
  var cameraEl = document.getElementById("meta-camera");
  var lensEl = document.getElementById("meta-lens");
  var noteEl = document.getElementById("viewer-note");
  var filmstrip = document.getElementById("gallery-filmstrip");
  var filmItems = Array.prototype.slice.call(filmstrip.querySelectorAll(".filmstrip-item"));

  var activeIndex = -1;
  var savedScrollY = 0;

  function preload(index) {
    if (index < 0 || index >= photos.length) return;
    var img = new Image();
    img.src = photos[index].display;
  }

  function setMeta(el, value) {
    var text = (value || "").trim();
    el.textContent = text;
    el.hidden = !text;
    return Boolean(text);
  }

  function renderNote(noteText) {
    noteEl.innerHTML = "";
    var trimmed = (noteText || "").trim();
    if (!trimmed) {
      noteEl.hidden = true;
      return;
    }
    trimmed.split(/\n\s*\n/).forEach(function (para) {
      var p = document.createElement("p");
      p.textContent = para.trim();
      noteEl.appendChild(p);
    });
    noteEl.hidden = false;
    noteEl.scrollTop = 0;
  }

  function openPhoto(index, pushHash) {
    if (index < 0 || index >= photos.length) return;
    var wasPinned = activeIndex !== -1;
    if (!wasPinned) {
      savedScrollY = window.scrollY;
      document.body.classList.add("gallery-pinned");
      grid.hidden = true;
      viewer.hidden = false;
    }

    activeIndex = index;
    var photo = photos[index];

    photoImg.src = photo.display;
    photoImg.alt = photo.location || photo.date || photo.id;
    counterEl.textContent = (index + 1) + " / " + photos.length;
    if (prevBtn) {
      var atFirst = index <= 0;
      prevBtn.classList.toggle("is-disabled", atFirst);
      prevBtn.setAttribute("aria-disabled", String(atFirst));
    }
    if (nextBtn) {
      var atLast = index >= photos.length - 1;
      nextBtn.classList.toggle("is-disabled", atLast);
      nextBtn.setAttribute("aria-disabled", String(atLast));
    }

    var hasDate = setMeta(dateEl, photo.date);
    var hasLoc = setMeta(locationEl, photo.location);
    var hasCam = setMeta(cameraEl, photo.camera);
    var hasLens = setMeta(lensEl, photo.lens);
    if (metaEl) metaEl.hidden = !(hasDate || hasLoc || hasCam || hasLens);
    renderNote(photo.note);

    filmItems.forEach(function (btn, i) {
      var isCurrent = i === index;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-selected", String(isCurrent));
    });

    if (filmItems[index]) {
      filmItems[index].scrollIntoView({
        behavior: wasPinned ? "smooth" : "auto",
        block: "nearest",
        inline: "center"
      });
    }

    if (pushHash !== false && photo.id) {
      history.replaceState(null, "", "#" + encodeURIComponent(photo.id));
    }

    preload(index - 1);
    preload(index + 1);
  }

  function closeViewer() {
    if (activeIndex === -1) return;
    activeIndex = -1;
    document.body.classList.remove("gallery-pinned");
    viewer.hidden = true;
    grid.hidden = false;
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo(0, savedScrollY);
  }

  grid.addEventListener("click", function (e) {
    var tile = e.target.closest(".gallery-tile");
    if (!tile) return;
    openPhoto(parseInt(tile.dataset.index, 10));
  });

  filmstrip.addEventListener("click", function (e) {
    var item = e.target.closest(".filmstrip-item");
    if (!item) return;
    openPhoto(parseInt(item.dataset.index, 10));
  });

  closeBtn.addEventListener("click", closeViewer);
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      if (activeIndex > 0) openPhoto(activeIndex - 1);
    });
  }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (activeIndex < photos.length - 1) openPhoto(activeIndex + 1);
      });
    }

  if (photoWrap && counterEl) {
    photoWrap.addEventListener("mousemove", function (e) {
      var rect = photoWrap.getBoundingClientRect();
      var inBottomZone = rect.height > 0 && (e.clientY - rect.top) >= rect.height * 0.8;
      counterEl.classList.toggle("is-visible", inBottomZone);
    });
    photoWrap.addEventListener("mouseleave", function () {
      counterEl.classList.remove("is-visible");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (activeIndex === -1) return;
    if (e.key === "Escape") {
      closeViewer();
    } else if (e.key === "ArrowLeft" && activeIndex > 0) {
      e.preventDefault();
      openPhoto(activeIndex - 1);
    } else if (e.key === "ArrowRight" && activeIndex < photos.length - 1) {
      e.preventDefault();
      openPhoto(activeIndex + 1);
    }
  });

  if (window.location.hash) {
    var targetId = decodeURIComponent(window.location.hash.slice(1));
    var found = photos.findIndex(function (p) { return p.id === targetId; });
    if (found !== -1) openPhoto(found, false);
  }
})();
