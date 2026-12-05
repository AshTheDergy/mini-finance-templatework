/* profile.js: Profile page: section tabs, Edit profile mode, saved settings */
(function () {
  "use strict";

  /* ---------- Section tabs (slide in when opened) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role=tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[role=tabpanel]"));

  function openTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      var on = p.id === tab.getAttribute("aria-controls");
      p.hidden = !on;
      p.classList.remove("slide-in");
      if (on) { void p.offsetWidth; p.classList.add("slide-in"); }
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { openTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
      if (next === null) return;
      e.preventDefault();
      openTab(tabs[(next + tabs.length) % tabs.length], true);
    });
  });
  if (tabs.length) openTab(tabs[0]);

  /* ---------- Edit profile: read-only until the button is selected ---------- */
  var form = document.getElementById("profileForm");
  if (form) {
    var fields = form.querySelectorAll("input.field");
    var editBtn = document.getElementById("editBtn");
    var actions = document.getElementById("editActions");
    var cancelBtn = document.getElementById("cancelBtn");
    var msg = document.getElementById("savedMsg");
    var email = document.getElementById("pEmail");
    var saved = {}, timer;

    var remember = function () { fields.forEach(function (f) { saved[f.id] = f.value; }); };
    var restore = function () { fields.forEach(function (f) { f.value = saved[f.id]; }); };

    function setEditing(on, quiet) {
      fields.forEach(function (f) { f.readOnly = !on; });
      actions.hidden = !on;
      editBtn.hidden = on;
      form.classList.toggle("is-viewing", !on);
      form.classList.toggle("is-editing", on);
      email.removeAttribute("aria-invalid");
      if (quiet) return;
      if (on) { msg.textContent = ""; fields[0].focus(); } else { editBtn.focus(); }
    }

    function say(text, kind) {
      clearTimeout(timer);
      msg.className = "saved-msg mt-3 mb-0 " + (kind || "");
      msg.textContent = text;
      timer = setTimeout(function () { msg.textContent = ""; }, 3000);
    }

    editBtn.addEventListener("click", function () { remember(); setEditing(true); });
    cancelBtn.addEventListener("click", function () { restore(); setEditing(false); say("Changes discarded", "ok"); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) {
        email.setAttribute("aria-invalid", "true");
        clearTimeout(timer);
        msg.className = "saved-msg mt-3 mb-0 bad";
        msg.textContent = "Enter a valid email address";
        email.focus();
        return;
      }
      remember();
      setEditing(false);
      say("Changes saved", "ok");
    });

    /* Start in viewing mode */
    remember();
    setEditing(false, true);
    msg.textContent = "";
  }

  /* ---------- Settings: every control with data-setting is saved and applied at once ---------- */
  var note = document.getElementById("settingNote");
  var noteTimer;

  document.querySelectorAll("[data-setting]").forEach(function (el) {
    var key = el.getAttribute("data-setting");
    var current = MF.settings[key];

    if (el.type === "checkbox") el.checked = current; else el.value = current;

    el.addEventListener("change", function () {
      var value;
      if (el.type === "checkbox") value = el.checked;
      else if (typeof current === "number") {
        value = parseFloat(el.value);
        if (isNaN(value) || value < parseFloat(el.min || 0)) { el.value = MF.settings[key]; return; }
      } else value = el.value;

      MF.set(key, value);

      if (note) {
        note.textContent = "Setting saved";
        clearTimeout(noteTimer);
        noteTimer = setTimeout(function () { note.textContent = ""; }, 2000);
      }
    });
  });
})();
