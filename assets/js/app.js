/* ============================================================
   app.js — shared UI helpers: portal shell wiring, badges,
   generic table + modal-form CRUD rendering, CMS content apply.
   ============================================================ */

/* ---------------- Portal shell (sidebar / topbar) ---------------- */
function lfPortalInit(){
  const session = Auth.session();
  const nameEl = document.getElementById("lfUserName");
  const roleEl = document.getElementById("lfUserRole");
  const avatarEl = document.getElementById("lfUserAvatar");
  if(session){
    if(nameEl) nameEl.textContent = session.name;
    if(roleEl) roleEl.textContent = session.role.charAt(0).toUpperCase() + session.role.slice(1);
    if(avatarEl) avatarEl.textContent = session.name.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
  }
  const logoutBtn = document.getElementById("lfLogoutBtn");
  if(logoutBtn){
    logoutBtn.addEventListener("click", function(e){
      e.preventDefault();
      Auth.logout();
      const depth = document.body.getAttribute("data-depth") || "";
      window.location.href = depth + "login.html";
    });
  }
  const toggleBtn = document.getElementById("lfSidebarToggle");
  const sidebar = document.getElementById("lfSidebar");
  const backdrop = document.getElementById("lfBackdrop");
  if(toggleBtn && sidebar){
    toggleBtn.addEventListener("click", function(){
      sidebar.classList.toggle("show");
      if(backdrop) backdrop.classList.toggle("show");
    });
  }
  if(backdrop){
    backdrop.addEventListener("click", function(){
      sidebar.classList.remove("show");
      backdrop.classList.remove("show");
    });
  }
  // highlight active link by matching current filename
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".portal-sidebar .nav-link[href]").forEach(function(link){
    const href = link.getAttribute("href").split("/").pop();
    if(href === current) link.classList.add("active");
  });
}

function lfGuard(roles){
  const loginPath = (document.body.getAttribute("data-depth") || "") + "login.html";
  const session = Auth.requireRole(roles, loginPath);
  if(session) lfPortalInit();
  return session;
}

/* ---------------- Status badges ---------------- */
const LF_STATUS_MAP = {
  "Active":["success","نشطة"], "Pending Hearing":["warning","بانتظار الجلسة"], "Closed - Won":["primary","مغلقة - كسب"],
  "Closed - Lost":["secondary","مغلقة - خسارة"], "Closed":["secondary","مغلقة"],
  "Paid":["success","مدفوعة"], "Unpaid":["danger","غير مدفوعة"], "Partially Paid":["warning","مدفوعة جزئيًا"],
  "Confirmed":["success","مؤكد"], "Pending":["warning","قيد الانتظار"], "Completed":["primary","مكتمل"], "Cancelled":["secondary","ملغى"],
  "In Progress":["warning","قيد التنفيذ"], "Not Started":["secondary","لم يبدأ"], "Overdue":["danger","متأخر"], "Done":["success","منجز"],
  "High":["danger","عالية"], "Medium":["warning","متوسطة"], "Low":["secondary","منخفضة"],
  "Contract":["primary","عقد"], "Legal Notice":["danger","إنذار"], "Corporate":["info","شركات"], "Notice":["danger","إنذار"]
};
function lfStatusBadge(status){
  const m = LF_STATUS_MAP[status] || ["secondary", status];
  return `<span class="badge bg-${m[0]}-subtle text-${m[0]}-emphasis border border-${m[0]}-subtle badge-status" data-ar="${m[1]}">${status}</span>`;
}

/* ---------------- Formatting ---------------- */
function lfMoney(amount, currency){ return `${Number(amount).toFixed(3)} ${currency || "KWD"}`; }
function lfDate(str){ if(!str) return "—"; return str; }
function lfInitials(name){ return (name||"").split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase(); }

/* ---------------- Toast ---------------- */
function lfToast(msgEn, msgAr, type){
  let wrap = document.getElementById("lfToastWrap");
  if(!wrap){
    wrap = document.createElement("div");
    wrap.id = "lfToastWrap";
    wrap.className = "toast-container position-fixed bottom-0 end-0 p-3";
    wrap.style.zIndex = 2000;
    document.body.appendChild(wrap);
  }
  const el = document.createElement("div");
  el.className = `toast align-items-center text-bg-${type || "success"} border-0`;
  el.setAttribute("role","alert");
  el.innerHTML = `<div class="d-flex"><div class="toast-body" data-ar="${msgAr||msgEn}">${msgEn}</div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
  wrap.appendChild(el);
  applyLang(getLang());
  const toast = new bootstrap.Toast(el, { delay: 2500 });
  toast.show();
  el.addEventListener("hidden.bs.toast", () => el.remove());
}

function lfConfirm(msgEn, msgAr){
  return window.confirm(getLang() === "ar" ? msgAr : msgEn);
}

/* ---------------- Generic table renderer ---------------- */
// columns: [{label, labelAr, render:(row)=>htmlString}]
function lfRenderTable(tbodyId, rows, columns, emptyMsg, emptyMsgAr){
  const tbody = document.getElementById(tbodyId);
  if(!tbody) return;
  if(!rows.length){
    tbody.innerHTML = `<tr><td colspan="${columns.length}" class="text-center text-muted py-4" data-ar="${emptyMsgAr||'لا توجد بيانات'}">${emptyMsg||"No records found."}</td></tr>`;
    applyLang(getLang());
    return;
  }
  tbody.innerHTML = rows.map(row => `<tr>${columns.map(c => `<td>${c.render(row)}</td>`).join("")}</tr>`).join("");
  applyLang(getLang());
}

/* ---------------- Generic modal form ---------------- */
// fields: [{key,label,labelAr,type:'text|number|date|time|select|textarea|file',options:[{value,label,labelAr}],required}]
let LF_MODAL_INSTANCE = null;
function lfOpenForm(opts){
  // opts: {titleEn, titleAr, fields, values, onSave}
  const modalEl = document.getElementById("lfModal");
  document.getElementById("lfModalTitle").textContent = opts.titleEn;
  document.getElementById("lfModalTitle").dataset.ar = opts.titleAr || opts.titleEn;
  delete document.getElementById("lfModalTitle").dataset.en;

  const body = document.getElementById("lfModalBody");
  const values = opts.values || {};
  body.innerHTML = opts.fields.map(f => {
    const val = values[f.key] !== undefined ? values[f.key] : "";
    const req = f.required ? "required" : "";
    let input = "";
    if(f.type === "select"){
      input = `<select class="form-select" id="fld_${f.key}" ${req}>` +
        f.options.map(o => `<option value="${o.value}" ${String(val)===String(o.value)?"selected":""}>${o.label}</option>`).join("") +
        `</select>`;
    } else if(f.type === "textarea"){
      input = `<textarea class="form-control" id="fld_${f.key}" rows="${f.rows||3}" ${req}>${val}</textarea>`;
    } else if(f.type === "file"){
      input = `<input type="file" class="form-control" id="fld_${f.key}" ${f.accept ? `accept="${f.accept}"` : ""}>` +
        (f.hint ? `<div class="form-text" data-ar="${f.hintAr||f.hint}">${f.hint}</div>` : "");
    } else {
      input = `<input type="${f.type}" class="form-control" id="fld_${f.key}" value="${val}" ${req} ${f.step?`step="${f.step}"`:""}>`;
    }
    return `<div class="mb-3"><label class="form-label" data-ar="${f.labelAr||f.label}">${f.label}</label>${input}</div>`;
  }).join("");
  applyLang(getLang());

  const saveBtn = document.getElementById("lfModalSaveBtn");
  const newBtn = saveBtn.cloneNode(true);
  saveBtn.parentNode.replaceChild(newBtn, saveBtn);
  newBtn.addEventListener("click", function(){
    const data = {};
    let valid = true;
    opts.fields.forEach(f => {
      const el = document.getElementById(`fld_${f.key}`);
      if(f.type === "file"){
        data[f.key] = el.files[0] || null;
      } else {
        data[f.key] = el.value;
        if(f.required && !el.value){ el.classList.add("is-invalid"); valid = false; }
        else { el.classList.remove("is-invalid"); }
      }
    });
    if(!valid) return;
    opts.onSave(data);
  });

  if(!LF_MODAL_INSTANCE || LF_MODAL_INSTANCE._element !== modalEl){
    LF_MODAL_INSTANCE = new bootstrap.Modal(modalEl);
  }
  LF_MODAL_INSTANCE.show();
}
function lfCloseForm(){ if(LF_MODAL_INSTANCE) LF_MODAL_INSTANCE.hide(); }

/* ---------------- CMS content on public pages ---------------- */
function lfApplyContent(){
  const content = DB.get("content");
  document.querySelectorAll("[data-cms]").forEach(function(el){
    const key = el.getAttribute("data-cms");
    if(content[key] !== undefined){
      el.dataset.en = content[key];
      el.dataset.ar = content[key + "Ar"] !== undefined ? content[key + "Ar"] : content[key];
    }
  });
  applyLang(getLang());
}
document.addEventListener("DOMContentLoaded", lfApplyContent);

/* ---------------- Search filter helper ---------------- */
function lfWireSearch(inputId, cb){
  const input = document.getElementById(inputId);
  if(!input) return;
  input.addEventListener("input", function(){ cb(input.value.trim().toLowerCase()); });
}

/* ---------- WhatsApp floating button ---------- */
function lfInitWhatsapp(){
  const btn = document.getElementById("lfWhatsappBtn");
  if(!btn) return;
  const content = DB.get("content");
  const number = (content.whatsapp || "96566648706").replace(/[^0-9]/g, "");
  const msgEn = "Hello, I'd like to speak with a lawyer at Hamza Ali Law Firm.";
  const msgAr = "مرحبًا، أرغب في التحدث مع محامٍ في مكتب حمزة علي للمحاماة.";
  const msg = getLang() === "ar" ? msgAr : msgEn;
  btn.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(msg);
}
document.addEventListener("DOMContentLoaded", lfInitWhatsapp);
document.addEventListener("lf:langchanged", lfInitWhatsapp);

/* ---------- Avatar helper (photo if present, else initials) ---------- */
function lfAvatarHtml(person, sizeClass, colorClass){
  sizeClass = sizeClass || "";
  const cls = ["avatar-circle", sizeClass, colorClass || ""].filter(Boolean).join(" ");
  const safeName = (person.name || "").replace(/"/g, "");
  if(person.photoUrl){
    return `<div class="${cls}"><img src="${person.photoUrl}" alt="${safeName}"></div>`;
  }
  return `<div class="${cls}">${person.photoInitials || lfInitials(person.name)}</div>`;
}

/* ---------- File-type icon helper (pdf / word / other) ---------- */
function lfFileIconHtml(filename){
  const ext = (filename || "").split(".").pop().toLowerCase();
  if(ext === "pdf"){
    return '<div class="doc-icon" style="background:#fdeaea;color:#c0392b"><i class="bi bi-file-earmark-pdf"></i></div>';
  }
  if(ext === "doc" || ext === "docx"){
    return '<div class="doc-icon" style="background:#e8f0fd;color:#2b579a"><i class="bi bi-file-earmark-word"></i></div>';
  }
  return '<div class="doc-icon"><i class="bi bi-file-earmark"></i></div>';
}
