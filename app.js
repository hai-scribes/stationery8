/* Grade 8 supply list — local-first checklist.
   State lives in localStorage; backup/restore moves it as a JSON file. */
(function () {
  "use strict";

  var STORE_KEY = "grade8-supplies-v1";

  var DEFAULTS = [
    { name: "Writing", vi: "Bút & viết", items: [
      { en: "Ballpoint pens", vi: "bút bi", note: "blue, black, red" },
      { en: "Fountain pen", vi: "bút máy", note: "" },
      { en: "Ink cartridges", vi: "ống mực", note: "" },
      { en: "Pencils", vi: "bút chì", note: "2B and HB" },
      { en: "Mechanical pencil", vi: "bút chì kim", note: "" },
      { en: "Lead refills", vi: "ruột chì", note: "0.5 mm" },
      { en: "Eraser", vi: "gôm / tẩy", note: "BrE: rubber" },
      { en: "Pencil sharpener", vi: "gọt bút chì", note: "" },
      { en: "Correction tape", vi: "bút xóa kéo", note: "" },
      { en: "Highlighters", vi: "bút dạ quang", note: "" },
      { en: "Pencil case", vi: "hộp bút / bóp viết", note: "" }
    ]},
    { name: "Paper & notebooks", vi: "Vở & giấy", items: [
      { en: "Lined notebooks", vi: "vở kẻ ngang", note: "one per subject" },
      { en: "Graph-paper notebook", vi: "vở ô ly", note: "for maths" },
      { en: "Textbooks & workbooks", vi: "sách giáo khoa & sách bài tập", note: "" },
      { en: "Loose-leaf paper", vi: "giấy kiểm tra", note: "" },
      { en: "Sticky notes", vi: "giấy note", note: "" },
      { en: "Book covers & labels", vi: "bao vở & nhãn vở", note: "" }
    ]},
    { name: "Maths & science", vi: "Toán & Khoa học tự nhiên", items: [
      { en: "Scientific calculator", vi: "máy tính cầm tay", note: "Casio fx-580VN X or fx-880BTG" },
      { en: "Ruler", vi: "thước kẻ", note: "30 cm" },
      { en: "Set squares", vi: "ê ke", note: "" },
      { en: "Protractor", vi: "thước đo độ", note: "" },
      { en: "Compass", vi: "compa", note: "" }
    ]},
    { name: "Art & tech", vi: "Mỹ thuật & Công nghệ", items: [
      { en: "Coloured pencils", vi: "bút chì màu", note: "" },
      { en: "Watercolours", vi: "màu nước", note: "" },
      { en: "Paintbrush set", vi: "bộ cọ vẽ", note: "" },
      { en: "Drawing pad", vi: "giấy vẽ", note: "A4" },
      { en: "Scissors", vi: "kéo", note: "" },
      { en: "Glue stick", vi: "hồ khô", note: "" }
    ]},
    { name: "Organising", vi: "Sắp xếp & lưu trữ", items: [
      { en: "Document folder", vi: "bìa nhựa đựng tài liệu", note: "" },
      { en: "Ring binder", vi: "bìa còng", note: "" },
      { en: "Stapler & staples", vi: "dập ghim & ghim", note: "" },
      { en: "Paper clips", vi: "kẹp giấy", note: "" },
      { en: "Student planner", vi: "sổ tay / sổ kế hoạch", note: "" }
    ]},
    { name: "Personal", vi: "Đồ dùng cá nhân", items: [
      { en: "Backpack", vi: "ba lô", note: "" },
      { en: "Water bottle", vi: "bình nước", note: "" },
      { en: "USB flash drive", vi: "USB", note: "for IT class" },
      { en: "Name tag / student ID", vi: "bảng tên / thẻ học sinh", note: "" }
    ]}
  ];

  // ---------- state ----------

  var seq = 0;
  function uid() {
    seq += 1;
    return "i" + Date.now().toString(36) + "-" + seq.toString(36);
  }

  function buildDefaults() {
    return DEFAULTS.map(function (cat) {
      return {
        id: uid(),
        name: cat.name,
        vi: cat.vi,
        items: cat.items.map(function (it) {
          return { id: uid(), en: it.en, vi: it.vi, note: it.note, done: false };
        })
      };
    });
  }

  var state = { categories: [] };
  var filter = "all";
  // editing: null | {type:"item",id} | {type:"category",id} | {type:"newItem",catId} | {type:"newCategory"}
  var editing = null;
  var formError = "";
  var storageOK = true;
  var lastSavedAt = null;

  // ---------- persistence ----------

  function load() {
    var raw = null;
    try {
      raw = window.localStorage.getItem(STORE_KEY);
    } catch (err) {
      storageOK = false;
      state.categories = buildDefaults();
      return;
    }
    if (!raw) {
      state.categories = buildDefaults();
      writeNow();
      return;
    }
    var parsed = null;
    try { parsed = JSON.parse(raw); } catch (err) { parsed = null; }
    state.categories = normalise(parsed) || buildDefaults();
  }

  function normalise(parsed) {
    var list = parsed && Array.isArray(parsed.categories) ? parsed.categories : null;
    if (!list) return null;
    return list.map(function (cat) {
      cat = cat || {};
      return {
        id: typeof cat.id === "string" ? cat.id : uid(),
        name: String(cat.name || "Untitled"),
        vi: String(cat.vi || ""),
        items: (Array.isArray(cat.items) ? cat.items : []).map(function (it) {
          it = it || {};
          return {
            id: typeof it.id === "string" ? it.id : uid(),
            en: String(it.en || ""),
            vi: String(it.vi || ""),
            note: String(it.note || ""),
            done: it.done === true
          };
        })
      };
    });
  }

  function writeNow() {
    if (!storageOK) return;
    try {
      window.localStorage.setItem(
        STORE_KEY,
        JSON.stringify({ version: 1, categories: state.categories })
      );
      lastSavedAt = new Date();
    } catch (err) {
      storageOK = false;
      toast("This browser is blocking saving. Use Save backup to keep your list.", true);
    }
  }

  var saveTimer = null;
  function save() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      writeNow();
      paintSaveState();
    }, 150);
  }

  function paintSaveState() {
    var el = document.getElementById("saveState");
    if (!storageOK) {
      el.textContent = "Saving is blocked in this browser — your edits will be lost when you close the tab. Turn off Private Browsing, or use Save backup.";
      el.classList.add("warn");
      return;
    }
    el.classList.remove("warn");
    if (!lastSavedAt) { el.textContent = ""; return; }
    var hh = String(lastSavedAt.getHours()).padStart(2, "0");
    var mm = String(lastSavedAt.getMinutes()).padStart(2, "0");
    el.textContent = "Saved at " + hh + ":" + mm;
  }

  // ---------- lookups ----------

  function findCat(id) {
    for (var i = 0; i < state.categories.length; i++) {
      if (state.categories[i].id === id) return state.categories[i];
    }
    return null;
  }

  function findItem(id) {
    for (var i = 0; i < state.categories.length; i++) {
      var items = state.categories[i].items;
      for (var j = 0; j < items.length; j++) {
        if (items[j].id === id) return { cat: state.categories[i], item: items[j], index: j };
      }
    }
    return null;
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function visible(item) {
    if (filter === "todo") return !item.done;
    if (filter === "done") return item.done;
    return true;
  }

  var toastTimer = null;
  function toast(message, isWarning) {
    var el = document.getElementById("status");
    el.textContent = message;
    el.classList.toggle("warn", isWarning === true);
    el.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("show"); }, 3600);
  }

  // ---------- markup ----------

  var TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function errorFor(fieldName) {
    return formError && formError.field === fieldName ? formError.message : "";
  }

  function field(opts) {
    var err = errorFor(opts.name);
    return '' +
      '<div class="field' + (err ? " has-error" : "") + '">' +
        '<label for="f-' + opts.name + '">' + opts.label +
          (opts.required ? '<span class="req" aria-hidden="true">*</span>' : "") +
          (opts.optional ? ' <span class="opt">optional</span>' : "") +
        '</label>' +
        '<input type="text" id="f-' + opts.name + '" data-f="' + opts.name + '"' +
          ' value="' + esc(opts.value || "") + '"' +
          (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : "") +
          (opts.vi ? ' class="vi-field" lang="vi"' : "") +
          (opts.required ? ' aria-required="true"' : "") +
          (err ? ' aria-invalid="true" aria-describedby="err-' + opts.name + '"' : "") +
          ' autocomplete="off" autocapitalize="sentences" spellcheck="false">' +
        (err ? '<span class="field-error" id="err-' + opts.name + '">' + esc(err) + "</span>" : "") +
      '</div>';
  }

  function itemForm(values, submitLabel, meta) {
    return '' +
      '<div class="form" data-form="' + meta + '">' +
        '<div class="field-row">' +
          field({ name: "en", label: "Item in English", value: values.en, required: true, placeholder: "Graph-paper notebook" }) +
          field({ name: "vi", label: "Tên tiếng Việt", value: values.vi, vi: true, optional: true, placeholder: "vở ô ly" }) +
        '</div>' +
        field({ name: "note", label: "Note", value: values.note, optional: true, placeholder: "How many, which brand, roughly how much" }) +
        '<div class="form-actions">' +
          '<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button>' +
          '<button type="button" class="btn btn-primary" data-act="submit">' + submitLabel + "</button>" +
        "</div>" +
      "</div>";
  }

  function categoryForm(values, submitLabel, meta) {
    return '' +
      '<div class="form" data-form="' + meta + '">' +
        '<div class="field-row">' +
          field({ name: "name", label: "Category in English", value: values.name, required: true, placeholder: "Music" }) +
          field({ name: "vi", label: "Tên tiếng Việt", value: values.vi, vi: true, optional: true, placeholder: "Âm nhạc" }) +
        '</div>' +
        '<div class="form-actions">' +
          '<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button>' +
          '<button type="button" class="btn btn-primary" data-act="submit">' + submitLabel + "</button>" +
        "</div>" +
      "</div>";
  }

  function emptyState(cat, total) {
    if (total === 0) {
      return '<div class="empty">' +
        '<p class="empty-title">Nothing in this category yet.</p>' +
        '<p>Add the first thing you need to buy for ' + esc(cat.name) + ".</p>" +
        '<button type="button" class="btn" data-act="new-item" data-id="' + cat.id + '">+ Add the first item</button>' +
        "</div>";
    }
    if (filter === "todo") {
      return '<div class="empty">' +
        '<p class="empty-title">All bought. 🎉</p>' +
        "<p>Every item in " + esc(cat.name) + " is ticked off.</p>" +
        "</div>";
    }
    return '<div class="empty">' +
      '<p class="empty-title">Nothing bought here yet.</p>' +
      '<p>Switch to <strong>To buy</strong> to see what is still on the list.</p>' +
      "</div>";
  }

  // ---------- render ----------

  function render() {
    var board = document.getElementById("board");
    var html = "";

    state.categories.forEach(function (cat) {
      var total = cat.items.length;
      var done = cat.items.filter(function (i) { return i.done; }).length;
      var complete = total > 0 && done === total;

      html += '<section class="section' + (complete ? " is-complete" : "") + '">';

      if (editing && editing.type === "category" && editing.id === cat.id) {
        html += categoryForm({ name: cat.name, vi: cat.vi }, "Save category", "category:" + cat.id);
      } else {
        html += '<div class="section-head">' +
            "<h2>" + esc(cat.name) + "</h2>" +
            '<span class="vi" lang="vi">' + esc(cat.vi) + "</span>" +
            '<span class="count' + (complete ? " done" : "") + '">' + done + "/" + total + "</span>" +
            '<button type="button" class="btn btn-quiet" data-act="edit-cat" data-id="' + cat.id + '">Rename</button>' +
            '<button type="button" class="btn btn-quiet btn-danger" data-act="del-cat" data-id="' + cat.id + '">Delete</button>' +
          "</div>";
      }

      var shown = cat.items.filter(visible);
      var addingHere = editing && editing.type === "newItem" && editing.catId === cat.id;
      // An untouched category already carries its own "add the first item"
      // call to action, so the standing add row would just repeat it.
      var ctaInEmptyState = false;

      if (shown.length > 0) {
        html += '<ul class="items">';
        shown.forEach(function (item) {
          if (editing && editing.type === "item" && editing.id === item.id) {
            html += "<li>" + itemForm(item, "Save item", "item:" + item.id) + "</li>";
            return;
          }
          html += '<li class="item' + (item.done ? " done" : "") + '">' +
              '<button type="button" class="check" data-act="toggle" data-id="' + item.id + '"' +
                ' aria-pressed="' + item.done + '"' +
                ' aria-label="Mark ' + esc(item.en) + ' as bought">' +
                '<span class="box">' + TICK + "</span>" +
              "</button>" +
              '<div class="item-body">' +
                '<span class="item-en">' + esc(item.en) + "</span>" +
                (item.vi ? '<span class="item-vi" lang="vi">' + esc(item.vi) + "</span>" : "") +
                (item.note ? '<span class="item-note">' + esc(item.note) + "</span>" : "") +
              "</div>" +
              '<div class="item-tools">' +
                '<button type="button" class="icon-btn" data-act="edit-item" data-id="' + item.id + '"' +
                  ' aria-label="Edit ' + esc(item.en) + '">Edit</button>' +
                '<button type="button" class="icon-btn del" data-act="del-item" data-id="' + item.id + '"' +
                  ' aria-label="Delete ' + esc(item.en) + '">Delete</button>' +
              "</div>" +
            "</li>";
        });
        html += "</ul>";
      } else if (!addingHere) {
        html += emptyState(cat, total);
        ctaInEmptyState = total === 0;
      }

      if (addingHere) {
        html += itemForm({ en: "", vi: "", note: "" }, "Add item", "newItem:" + cat.id);
      } else if (!ctaInEmptyState) {
        html += '<div class="add-row">' +
          '<button type="button" class="btn" data-act="new-item" data-id="' + cat.id + '">+ Add item</button>' +
          "</div>";
      }

      html += "</section>";
    });

    if (editing && editing.type === "newCategory") {
      html += '<section class="section">' +
        categoryForm({ name: "", vi: "" }, "Add category", "newCategory:") +
        "</section>";
    }

    if (state.categories.length === 0 && !(editing && editing.type === "newCategory")) {
      html += '<div class="board-empty">' +
        "<h2>Your list is empty</h2>" +
        "<p>Start a category of your own, or bring back the full grade 8 list we started from.</p>" +
        '<button type="button" class="btn btn-primary" data-act="restore-defaults">Bring back the grade 8 list</button>' +
        "</div>";
    }

    board.innerHTML = html;
    paintMeter();

    var firstField = board.querySelector(".form input[type=text]");
    if (firstField) {
      firstField.focus();
      var caret = firstField.value.length;
      try { firstField.setSelectionRange(caret, caret); } catch (err) { /* not selectable */ }
    }
  }

  function paintMeter() {
    var total = 0;
    var done = 0;
    state.categories.forEach(function (cat) {
      total += cat.items.length;
      done += cat.items.filter(function (i) { return i.done; }).length;
    });
    var pct = total === 0 ? 0 : Math.round((done / total) * 100);
    document.getElementById("meterFill").style.width = pct + "%";
    document.getElementById("meter").setAttribute("aria-valuenow", String(pct));
    document.getElementById("meterLabel").innerHTML =
      "<strong>" + done + "</strong> / " + total + " bought";
  }

  // ---------- form submission ----------

  function readForm(formEl) {
    var out = {};
    Array.prototype.forEach.call(formEl.querySelectorAll("input[data-f]"), function (input) {
      out[input.getAttribute("data-f")] = input.value.trim();
    });
    return out;
  }

  function submitForm(formEl) {
    var meta = formEl.getAttribute("data-form") || "";
    var split = meta.indexOf(":");
    var kind = meta.slice(0, split);
    var id = meta.slice(split + 1);
    var values = readForm(formEl);
    formError = "";

    if (kind === "item" || kind === "newItem") {
      if (!values.en) {
        formError = { field: "en", message: "Give the item a name in English so you can find it later." };
        render();
        return;
      }
    } else if (!values.name) {
      formError = { field: "name", message: "Give the category a name in English." };
      render();
      return;
    }

    if (kind === "newItem") {
      var cat = findCat(id);
      if (cat) {
        cat.items.push({ id: uid(), en: values.en, vi: values.vi, note: values.note, done: false });
      }
      editing = { type: "newItem", catId: id }; // stay open to type the next one
      commit();
      toast("Added " + values.en + ".");
      return;
    }

    if (kind === "item") {
      var found = findItem(id);
      if (found) {
        found.item.en = values.en;
        found.item.vi = values.vi;
        found.item.note = values.note;
      }
    } else if (kind === "newCategory") {
      state.categories.push({ id: uid(), name: values.name, vi: values.vi, items: [] });
    } else if (kind === "category") {
      var target = findCat(id);
      if (target) {
        target.name = values.name;
        target.vi = values.vi;
      }
    }

    editing = null;
    commit();
  }

  function commit() {
    save();
    render();
  }

  function closeForm() {
    editing = null;
    formError = "";
    render();
  }

  // ---------- events ----------

  var board = document.getElementById("board");

  board.addEventListener("click", function (evt) {
    var btn = evt.target.closest("[data-act]");
    if (!btn) return;
    var act = btn.getAttribute("data-act");
    var id = btn.getAttribute("data-id");

    if (act === "toggle") {
      var found = findItem(id);
      if (found) found.item.done = !found.item.done;
      commit();
      return;
    }
    if (act === "edit-item") { formError = ""; editing = { type: "item", id: id }; render(); return; }
    if (act === "new-item")  { formError = ""; editing = { type: "newItem", catId: id }; render(); return; }
    if (act === "edit-cat")  { formError = ""; editing = { type: "category", id: id }; render(); return; }
    if (act === "cancel")    { closeForm(); return; }
    if (act === "submit")    { submitForm(btn.closest(".form")); return; }

    if (act === "del-item") {
      var target = findItem(id);
      if (!target) return;
      if (!window.confirm('Delete "' + target.item.en + '"?')) return;
      target.cat.items.splice(target.index, 1);
      commit();
      toast("Deleted " + target.item.en + ".");
      return;
    }
    if (act === "del-cat") {
      var doomed = findCat(id);
      if (!doomed) return;
      var msg = doomed.items.length
        ? 'Delete "' + doomed.name + '" and the ' + doomed.items.length + " item(s) inside it?"
        : 'Delete "' + doomed.name + '"?';
      if (!window.confirm(msg)) return;
      state.categories = state.categories.filter(function (c) { return c.id !== id; });
      commit();
      toast("Deleted " + doomed.name + ".");
      return;
    }
    if (act === "restore-defaults") {
      state.categories = buildDefaults();
      editing = null;
      formError = "";
      commit();
      toast("Grade 8 list restored.");
    }
  });

  board.addEventListener("keydown", function (evt) {
    var form = evt.target.closest(".form");
    if (!form) return;
    if (evt.key === "Enter") { evt.preventDefault(); submitForm(form); }
    if (evt.key === "Escape") { evt.preventDefault(); closeForm(); }
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-filter]"), function (btn) {
    btn.addEventListener("click", function () {
      filter = btn.getAttribute("data-filter");
      Array.prototype.forEach.call(document.querySelectorAll("[data-filter]"), function (other) {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      closeForm();
    });
  });

  document.getElementById("btnAddCategory").addEventListener("click", function () {
    formError = "";
    editing = { type: "newCategory" };
    render();
    var fields = document.querySelectorAll(".form input[type=text]");
    if (fields.length) fields[0].focus();
  });

  document.getElementById("btnReset").addEventListener("click", function () {
    if (!window.confirm("Reset to the original grade 8 list? Your ticks and your own items will be lost.")) return;
    state.categories = buildDefaults();
    closeForm();
    save();
    toast("Back to the starter list.");
  });

  // ---------- backup / restore ----------

  document.getElementById("btnBackup").addEventListener("click", function () {
    var payload = JSON.stringify({ version: 1, categories: state.categories }, null, 2);
    try {
      var blob = new Blob([payload], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "grade8-supplies.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast("Backup saved to your Files app.");
    } catch (err) {
      toast("Could not save the backup file here. Try again in Safari rather than a private window.", true);
    }
  });

  document.getElementById("btnRestore").addEventListener("click", function () {
    document.getElementById("fileInput").click();
  });

  document.getElementById("fileInput").addEventListener("change", function (evt) {
    var file = evt.target.files && evt.target.files[0];
    evt.target.value = "";
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = null;
      try { parsed = JSON.parse(String(reader.result)); } catch (err) { parsed = null; }
      var cats = normalise(parsed);
      if (!cats) {
        toast("That file is not a supply-list backup. Pick the grade8-supplies.json file.", true);
        return;
      }
      state.categories = cats;
      closeForm();
      save();
      toast("List restored from backup.");
    };
    reader.onerror = function () {
      toast("Could not read that file. Try picking it again from the Files app.", true);
    };
    reader.readAsText(file);
  });

  // ---------- iPad install hint ----------

  function showInstallHint() {
    var standalone =
      window.navigator.standalone === true ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
    if (standalone) return;
    var ua = window.navigator.userAgent;
    var isApple = /iPad|iPhone|iPod/.test(ua) ||
      (/Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1); // iPadOS reports as Mac
    if (!isApple) return;
    document.getElementById("installHint").hidden = false;
  }

  // ---------- offline ----------

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {
        /* offline support is a bonus; the app works without it */
      });
    });
  }

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () { /* best effort */ });
  }

  // ---------- go ----------

  load();
  render();
  paintSaveState();
  showInstallHint();
})();
