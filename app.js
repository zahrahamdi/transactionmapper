const GL_FIELDS = [
  "userId",
  "nationalCode",
  "mobile",
  "fundProviderId",
  "fundProviderName",
  "businessId",
  "businessName",
  "pspName",
  "amount",
  "trackingCode",
  "eventDate",
];

const INFO_TYPES = {
  userId: [
    { value: "id", label: "شناسه" },
    { value: "nationalCode", label: "کد ملی" },
    { value: "mobile", label: "شماره موبایل" },
  ],
  fundProviderId: [
    { value: "id", label: "شناسه" },
    { value: "name", label: "نام (از منبع ثابت)" },
  ],
  businessId: [
    { value: "id", label: "شناسه" },
    { value: "name", label: "نام" },
  ],
};

/** @type {Array<any>} */
let sourceTree = [
  { path: "trackingCode", type: "String" },
  { path: "amount", type: "Integer" },
  { path: "userId", type: "String" },
  { path: "fundProviderId", type: "String" },
  { path: "businessId", type: "String" },
  { path: "pspName", type: "String" },
  { path: "isSuccessful", type: "Boolean" },
  {
    path: "chunks",
    type: "Array",
    children: [
      { path: "chunks[].itemId", type: "String" },
      { path: "chunks[].qty", type: "Integer" },
      { path: "chunks[].unitPrice", type: "Integer" },
      {
        path: "chunks[].meta",
        type: "Object",
        children: [{ path: "chunks[].meta.sku", type: "String" }],
      },
    ],
  },
  {
    path: "metadata",
    type: "Object",
    children: [
      { path: "metadata.channel", type: "String" },
      { path: "metadata.terminalId", type: "String" },
    ],
  },
];

const SAMPLE_TX = {
  trackingCode: "TRX-1403-88421",
  amount: 250000,
  userId: "USR-9921",
  fundProviderId: "FP-17",
  businessId: "BIZ-440",
  pspName: "PSP Alpha",
  isSuccessful: true,
  chunks: [
    { itemId: "ITM-1", qty: 2, unitPrice: 100000, meta: { sku: "SKU-A" } },
    { itemId: "ITM-2", qty: 1, unitPrice: 50000, meta: { sku: "SKU-B" } },
  ],
  metadata: { channel: "APP", terminalId: null },
};

function mapItem(source, infoType, target, required = true, anticipated = false) {
  return { source, infoType, target, required, anticipated };
}

function snapshotVersion(row, version, mappings, glEvent, by, date) {
  return {
    version,
    status: "آرشیو",
    date,
    by,
    glEvent,
    mappings: JSON.parse(JSON.stringify(mappings)),
  };
}

/** @type {Array<any>} */
let rows = [
  {
    id: 1,
    eventName: "PaymentSucceeded",
    activityType: "Purchase",
    system: "Payment",
    glEvent: "GL_PAYMENT",
    mappingStatus: "defined",
    processStatus: "active",
    method: "mapper",
    version: 3,
    createdAt: "1403/11/02 10:14",
    updatedAt: "1403/12/18 16:40",
    updatedBy: "z.hamdi",
    mappings: [
      mapItem("userId", "nationalCode", "nationalCode", true),
      mapItem("userId", "mobile", "mobile", true),
      mapItem("fundProviderId", "name", "fundProviderName", true),
      mapItem("amount", "", "amount", true),
      mapItem("trackingCode", "", "trackingCode", true),
    ],
    versions: [],
  },
  {
    id: 2,
    eventName: "PaymentSucceeded",
    activityType: "Refund",
    system: "Payment",
    glEvent: "GL_REFUND",
    mappingStatus: "defined",
    processStatus: "stopped",
    method: "legacy",
    version: 1,
    createdAt: "1403/11/08 09:22",
    updatedAt: "1403/12/01 11:05",
    updatedBy: "a.rezaei",
    mappings: [
      mapItem("amount", "", "amount", true),
      mapItem("trackingCode", "", "trackingCode", true),
      mapItem("businessId", "id", "businessId", true),
    ],
    versions: [],
  },
  {
    id: 3,
    eventName: "SettlementCreated",
    activityType: "DailySettle",
    system: "Settlement",
    glEvent: "—",
    mappingStatus: "undefined",
    processStatus: "stopped",
    method: "legacy",
    version: "—",
    createdAt: "1403/12/15 08:03",
    updatedAt: "1403/12/15 08:03",
    updatedBy: "system",
    mappings: [],
    versions: [],
  },
  {
    id: 4,
    eventName: "ChargebackOpened",
    activityType: "Dispute",
    system: "Dispute",
    glEvent: "GL_CHARGEBACK",
    mappingStatus: "defined",
    processStatus: "stopped",
    method: "legacy",
    version: 2,
    createdAt: "1403/10/21 14:55",
    updatedAt: "1403/12/10 19:12",
    updatedBy: "m.karimi",
    mappings: [
      mapItem("pspName", "", "pspName", true),
      mapItem("userId", "id", "userId", true),
      mapItem("amount", "", "amount", false),
    ],
    versions: [],
  },
];

// Seed historical versions for demo
rows.forEach((row) => {
  if (row.mappingStatus !== "defined") return;
  const current = Number(row.version) || 1;
  row.versions = [];
  for (let v = 1; v <= current; v += 1) {
    const isCurrent = v === current;
    row.versions.push({
      version: v,
      status: isCurrent ? (row.processStatus === "active" ? "فعال" : "فعلی") : "آرشیو",
      date: isCurrent ? row.updatedAt : row.createdAt,
      by: isCurrent ? row.updatedBy : "system",
      glEvent: row.glEvent,
      mappings: JSON.parse(JSON.stringify(row.mappings)),
    });
  }
});

let editingId = null;
let importTargetId = null;
let versionsRowId = null;
/** @type {Array<{uid:string, source:string, infoType:string, target:string, customTarget:string, required:boolean, anticipated:boolean}>} */
let draftMappings = [];

const el = {
  tbody: document.querySelector("#mappingTable tbody"),
  rowCount: document.querySelector("#rowCount"),
  filters: {
    event: document.querySelector("#filterEvent"),
    activity: document.querySelector("#filterActivity"),
    system: document.querySelector("#filterSystem"),
    mappingStatus: document.querySelector("#filterMappingStatus"),
    processStatus: document.querySelector("#filterProcessStatus"),
    method: document.querySelector("#filterMethod"),
    glEvent: document.querySelector("#filterGlEvent"),
  },
  modal: document.querySelector("#mappingModal"),
  versionsModal: document.querySelector("#versionsModal"),
  versionDetailModal: document.querySelector("#versionDetailModal"),
  importFile: document.querySelector("#importFile"),
  toast: document.querySelector("#toast"),
  metaEvent: document.querySelector("#metaEvent"),
  metaActivity: document.querySelector("#metaActivity"),
  metaSystem: document.querySelector("#metaSystem"),
  metaProcessStatus: document.querySelector("#metaProcessStatus"),
  metaGlEvent: document.querySelector("#metaGlEvent"),
  sourceTree: document.querySelector("#sourceTree"),
  usedFields: document.querySelector("#usedFields"),
  targetFields: document.querySelector("#targetFields"),
  trackingCode: document.querySelector("#trackingCode"),
  previewOutput: document.querySelector("#previewOutput"),
  validationHint: document.querySelector("#validationHint"),
  modalModeLabel: document.querySelector("#modalModeLabel"),
  modalTitle: document.querySelector("#modalTitle"),
  newFieldPath: document.querySelector("#newFieldPath"),
  newFieldType: document.querySelector("#newFieldType"),
};

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function mappingLabel(status) {
  return status === "defined" ? "تعریف‌شده" : "تعریف‌نشده";
}

function processLabel(status) {
  return status === "active" ? "فعال" : "متوقف";
}

function methodLabel(method) {
  return method === "mapper" ? "Mapper" : "Legacy Handler";
}

function badgeForMapping(status) {
  return status === "defined" ? "ok" : "warn";
}

function badgeForProcess(status) {
  return status === "active" ? "ok" : "muted";
}

function filteredRows() {
  const f = el.filters;
  return rows.filter((row) => {
    if (f.event.value && !row.eventName.toLowerCase().includes(f.event.value.toLowerCase())) return false;
    if (f.activity.value && !row.activityType.toLowerCase().includes(f.activity.value.toLowerCase())) return false;
    if (f.system.value && row.system !== f.system.value) return false;
    if (f.mappingStatus.value && row.mappingStatus !== f.mappingStatus.value) return false;
    if (f.processStatus.value && row.processStatus !== f.processStatus.value) return false;
    if (f.method.value && row.method !== f.method.value) return false;
    if (f.glEvent.value && row.glEvent !== f.glEvent.value) return false;
    return true;
  });
}

function renderTable() {
  const data = filteredRows();
  el.rowCount.textContent = `${toFa(data.length)} ردیف`;
  el.tbody.innerHTML = data
    .map((row) => {
      const canActivate = row.mappingStatus === "defined" && row.processStatus === "stopped";
      const canStop = row.processStatus === "active";
      const editLabel = row.mappingStatus === "defined" ? "ویرایش نگاشت" : "تعریف نگاشت";
      return `
        <tr data-id="${row.id}">
          <td>${row.eventName}</td>
          <td>${row.activityType}</td>
          <td>${row.system}</td>
          <td>${row.glEvent}</td>
          <td><span class="badge ${badgeForMapping(row.mappingStatus)}">${mappingLabel(row.mappingStatus)}</span></td>
          <td><span class="badge ${badgeForProcess(row.processStatus)}">${processLabel(row.processStatus)}</span></td>
          <td><span class="badge info">${methodLabel(row.method)}</span></td>
          <td>${row.version}</td>
          <td>${row.createdAt}</td>
          <td>${row.updatedAt}</td>
          <td>${row.updatedBy}</td>
          <td>
            <div class="actions">
              <button class="mini-btn" data-action="edit">${editLabel}</button>
              <button class="mini-btn" data-action="activate" ${canActivate ? "" : "disabled"}>فعال‌کردن</button>
              <button class="mini-btn" data-action="stop" ${canStop ? "" : "disabled"}>متوقف‌کردن</button>
              <button class="mini-btn" data-action="versions">نسخه‌ها</button>
              <button class="mini-btn" data-action="export">Export</button>
              <button class="mini-btn" data-action="import">Import</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function toFa(n) {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.toast.hidden = true;
  }, 2800);
}

function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `1403/12/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getRow(id) {
  return rows.find((r) => r.id === id);
}

function findPathInTree(nodes, path) {
  for (const node of nodes) {
    if (node.path === path) return true;
    if (node.children && findPathInTree(node.children, path)) return true;
  }
  return false;
}

function openModal(row, options = {}) {
  editingId = row.id;
  const importedMappings = options.mappings;
  const importedGlEvent = options.glEvent;
  const fromImport = !!options.fromImport;
  const isDefined = row.mappingStatus === "defined";

  el.modalModeLabel.textContent = fromImport
    ? "بازبینی Import"
    : isDefined
      ? "ویرایش نگاشت"
      : "تعریف نگاشت";
  el.modalTitle.textContent = `${row.eventName} + ${row.activityType}`;
  el.metaEvent.value = row.eventName;
  el.metaActivity.value = row.activityType;
  el.metaSystem.value = row.system;
  el.metaProcessStatus.value = row.processStatus;
  el.metaGlEvent.value =
    importedGlEvent !== undefined
      ? importedGlEvent || ""
      : row.glEvent === "—"
        ? ""
        : row.glEvent;
  el.validationHint.textContent = fromImport
    ? "نگاشت از فایل Import پر شده است. پس از بررسی، «تأیید اطلاعات» را بزنید."
    : "";
  el.previewOutput.textContent = "خروجی نمونه GL پس از اجرای آزمایش اینجا نمایش داده می‌شود.";
  el.newFieldPath.value = "";

  Array.from(el.metaProcessStatus.options).forEach((opt) => {
    if (opt.value === "active") {
      opt.disabled = row.mappingStatus === "undefined" && !fromImport;
    }
  });

  const sourceMappings = importedMappings || row.mappings || [];
  draftMappings = sourceMappings.map((m) => ({
    uid: uid(),
    source: m.source,
    infoType: m.infoType || "",
    target: GL_FIELDS.includes(m.target) ? m.target : "__custom__",
    customTarget: GL_FIELDS.includes(m.target) ? "" : m.target,
    required: m.required !== false,
    anticipated: !!m.anticipated,
  }));

  renderSourceTree();
  renderDraftColumns();
  el.modal.hidden = false;
}

function closeModal() {
  el.modal.hidden = true;
  editingId = null;
  draftMappings = [];
}

function renderSourceTree() {
  el.sourceTree.innerHTML = sourceTree.map((node) => renderTreeNode(node)).join("");
}

function renderTreeNode(node) {
  const children = node.children?.length
    ? `<div class="tree-children">${node.children.map(renderTreeNode).join("")}</div>`
    : "";
  const canAdd = node.type !== "Object" && node.type !== "Array";
  const futureBadge = node.anticipated
    ? `<span class="badge warn">آینده / اختیاری</span>`
    : "";
  return `
    <div class="tree-node">
      <div class="tree-row">
        <div class="tree-meta">
          <strong>${node.path}</strong>
          <span class="type-chip">${node.type}</span>
          ${futureBadge}
        </div>
        ${
          canAdd
            ? `<button type="button" class="mini-btn add" data-add="${node.path}" data-anticipated="${node.anticipated ? "1" : "0"}">افزودن</button>`
            : `<span class="type-chip">گروه</span>`
        }
      </div>
      ${children}
    </div>
  `;
}

function leafName(path) {
  const parts = path.split(".");
  const last = parts[parts.length - 1].replace("[]", "");
  return last;
}

function renderDraftColumns() {
  if (!draftMappings.length) {
    el.usedFields.innerHTML = `<div class="empty-state">هنوز فیلدی اضافه نشده. از ستون اول «افزودن» را بزنید.</div>`;
    el.targetFields.innerHTML = `<div class="empty-state">با افزودن فیلد مبدأ، تنظیمات مقصد اینجا ساخته می‌شود.</div>`;
    return;
  }

  el.usedFields.innerHTML = draftMappings
    .map(
      (item, index) => `
      <div class="used-item" data-uid="${item.uid}">
        <div class="path">${index + 1}. ${item.source}</div>
        ${item.anticipated ? `<span class="badge warn">فیلد آینده</span>` : ""}
        <div class="item-actions">
          <button type="button" class="mini-btn" data-move="up" ${index === 0 ? "disabled" : ""}>بالا</button>
          <button type="button" class="mini-btn" data-move="down" ${index === draftMappings.length - 1 ? "disabled" : ""}>پایین</button>
          <button type="button" class="mini-btn danger" data-remove>حذف</button>
        </div>
      </div>
    `
    )
    .join("");

  el.targetFields.innerHTML = draftMappings
    .map((item) => {
      const base = leafName(item.source);
      const infoOptions = INFO_TYPES[base];
      const infoBlock = infoOptions
        ? `
          <label>
            نوع اطلاعات موردنیاز
            <select data-field="infoType">
              <option value="">انتخاب کنید…</option>
              ${infoOptions
                .map((o) => `<option value="${o.value}" ${item.infoType === o.value ? "selected" : ""}>${o.label}</option>`)
                .join("")}
            </select>
          </label>
        `
        : "";

      return `
        <div class="target-item" data-uid="${item.uid}">
          <div class="path">مقصد برای: ${item.source}</div>
          ${infoBlock}
          <label>
            الزام فیلد
            <select data-field="required">
              <option value="true" ${item.required ? "selected" : ""}>اجباری</option>
              <option value="false" ${!item.required ? "selected" : ""}>اختیاری</option>
            </select>
          </label>
          <label>
            فیلد مقصد در GL <span class="required">*</span>
            <select data-field="target">
              ${
                item.target && item.target !== "__custom__" && !GL_FIELDS.includes(item.target)
                  ? `<option value="${item.target}" selected>${item.target} (از JSON)</option>`
                  : ""
              }
              ${GL_FIELDS.map(
                (f) => `<option value="${f}" ${item.target === f ? "selected" : ""}>${f}</option>`
              ).join("")}
              <option value="__custom__" ${item.target === "__custom__" ? "selected" : ""}>+ تعریف عنوان جدید</option>
            </select>
          </label>
          ${
            item.target === "__custom__"
              ? `<label>
                  عنوان سفارشی
                  <input type="text" data-field="customTarget" value="${item.customTarget || base}" placeholder="مثلاً customFieldX" />
                </label>`
              : `<p class="target-default-hint">پیش‌فرض: همان نام فیلد JSON (<strong>${base}</strong>)</p>`
          }
        </div>
      `;
    })
    .join("");
}

function defaultGlTarget(path) {
  const name = leafName(path);
  if (GL_FIELDS.includes(name)) {
    return { target: name, customTarget: "" };
  }
  return { target: "__custom__", customTarget: name };
}

function addSourceField(path, anticipated = false) {
  const { target, customTarget } = defaultGlTarget(path);
  draftMappings.push({
    uid: uid(),
    source: path,
    infoType: "",
    target,
    customTarget,
    required: anticipated ? false : true,
    anticipated: !!anticipated,
  });
  renderDraftColumns();
}

function addFutureFieldToTree() {
  const path = el.newFieldPath.value.trim();
  const type = el.newFieldType.value;
  if (!path) {
    showToast("مسیر فیلد را وارد کنید.");
    return;
  }
  if (findPathInTree(sourceTree, path)) {
    showToast("این فیلد از قبل در درخت وجود دارد.");
    return;
  }

  // nested under known parent if possible
  const parentPath = path.includes(".") ? path.slice(0, path.lastIndexOf(".")) : "";
  let inserted = false;
  if (parentPath) {
    const walk = (nodes) => {
      for (const node of nodes) {
        if (node.path === parentPath && (node.type === "Object" || node.type === "Array")) {
          node.children = node.children || [];
          node.children.push({ path, type, anticipated: true });
          inserted = true;
          return;
        }
        if (node.children) walk(node.children);
      }
    };
    walk(sourceTree);
  }
  if (!inserted) {
    sourceTree.push({ path, type, anticipated: true });
  }

  el.newFieldPath.value = "";
  renderSourceTree();
  showToast(`فیلد «${path}» برای آینده اضافه شد (پیش‌فرض اختیاری).`);
}

function moveItem(id, direction) {
  const index = draftMappings.findIndex((m) => m.uid === id);
  if (index < 0) return;
  const next = direction === "up" ? index - 1 : index + 1;
  if (next < 0 || next >= draftMappings.length) return;
  const [item] = draftMappings.splice(index, 1);
  draftMappings.splice(next, 0, item);
  renderDraftColumns();
}

function validateDraft() {
  if (!el.metaGlEvent.value) {
    return "ذخیره نگاشت بدون انتخاب رویداد مقصد GL مجاز نیست.";
  }
  if (!draftMappings.length) {
    return "ذخیره نگاشت بدون حداقل یک فیلد در ستون دوم مجاز نیست.";
  }

  for (const item of draftMappings) {
    const base = leafName(item.source);
    if (INFO_TYPES[base] && !item.infoType) {
      return `برای فیلد ${item.source} باید «نوع اطلاعات موردنیاز» انتخاب شود.`;
    }
    const target = item.target === "__custom__" ? item.customTarget.trim() : item.target;
    if (!target) {
      return "هر ردیف ستون دوم باید یک فیلد مقصد GL معتبر داشته باشد.";
    }
  }

  const keys = new Set();
  for (const item of draftMappings) {
    const info = item.infoType || "_raw";
    const key = `${item.source}::${info}`;
    if (keys.has(key)) {
      return `استفاده تکراری غیرمجاز: ${item.source} با نوع اطلاعات یکسان بیش از یک‌بار اضافه شده است.`;
    }
    keys.add(key);
  }

  return "";
}

function resolveTarget(item) {
  return item.target === "__custom__" ? item.customTarget.trim() : item.target;
}

function serializeMappings() {
  return draftMappings.map((m) => ({
    source: m.source,
    infoType: m.infoType,
    target: resolveTarget(m),
    required: m.required !== false,
    anticipated: !!m.anticipated,
  }));
}

function confirmMapping() {
  const error = validateDraft();
  el.validationHint.textContent = error;
  if (error) return;

  const row = getRow(editingId);
  if (!row) return;

  const wasUndefined = row.mappingStatus === "undefined";
  const mappings = serializeMappings();
  row.glEvent = el.metaGlEvent.value;
  row.mappings = mappings;
  row.mappingStatus = "defined";
  row.updatedAt = nowStamp();
  row.updatedBy = "z.hamdi";
  row.version = wasUndefined ? 1 : Number(row.version || 0) + 1;
  row.versions = row.versions || [];

  // mark previous current as archive
  row.versions.forEach((v) => {
    if (v.status === "فعلی" || v.status === "فعال") v.status = "آرشیو";
  });
  row.versions.push({
    version: row.version,
    status: "فعلی",
    date: row.updatedAt,
    by: row.updatedBy,
    glEvent: row.glEvent,
    mappings: JSON.parse(JSON.stringify(mappings)),
  });

  if (wasUndefined) {
    row.processStatus = "stopped";
    row.method = "legacy";
  } else {
    const nextStatus = el.metaProcessStatus.value;
    if (nextStatus === "active") {
      row.processStatus = "active";
      row.method = "mapper";
      const last = row.versions[row.versions.length - 1];
      if (last) last.status = "فعال";
    } else {
      row.processStatus = "stopped";
      row.method = "legacy";
    }
  }

  renderTable();
  closeModal();
  showToast(
    wasUndefined
      ? "نگاشت ذخیره شد: وضعیت «تعریف‌شده» و پردازش «متوقف»."
      : `نگاشت نسخه ${row.version} ذخیره شد.`
  );
}

function activateRow(id) {
  const row = getRow(id);
  if (!row || row.mappingStatus !== "defined") {
    showToast("نگاشت تعریف‌نشده قابل فعال‌سازی نیست.");
    return;
  }
  row.processStatus = "active";
  row.method = "mapper";
  row.updatedAt = nowStamp();
  row.updatedBy = "z.hamdi";
  (row.versions || []).forEach((v) => {
    if (v.version === row.version) v.status = "فعال";
    else if (v.status === "فعال") v.status = "آرشیو";
  });
  renderTable();
  showToast("نگاشت فعال شد. تراکنش‌های معلق Inbox برای ساخت سند GL واکشی می‌شوند.");
}

function stopRow(id) {
  const row = getRow(id);
  if (!row) return;
  row.processStatus = "stopped";
  row.method = "legacy";
  row.updatedAt = nowStamp();
  row.updatedBy = "z.hamdi";
  (row.versions || []).forEach((v) => {
    if (v.version === row.version && v.status === "فعال") v.status = "فعلی";
  });
  renderTable();
  showToast("پردازش متوقف شد. از این پس Legacy Handler استفاده می‌شود.");
}

function openVersions(row) {
  versionsRowId = row.id;
  document.querySelector("#versionsTitle").textContent = `نسخه‌ها — ${row.eventName} / ${row.activityType}`;
  const tbody = document.querySelector("#versionsTable tbody");
  const versions = [...(row.versions || [])].sort((a, b) => b.version - a.version);

  tbody.innerHTML = versions.length
    ? versions
        .map(
          (v) => `
        <tr data-version="${v.version}">
          <td>v${v.version}</td>
          <td>${v.status}</td>
          <td>${v.date}</td>
          <td>${v.by}</td>
          <td>${v.glEvent}</td>
          <td><button type="button" class="mini-btn" data-action="version-detail">مشاهده جزئیات</button></td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="6">هنوز نسخه‌ای ثبت نشده است.</td></tr>`;

  el.versionsModal.hidden = false;
}

function openVersionDetail(rowId, versionNumber) {
  const row = getRow(rowId);
  if (!row) return;
  const version = (row.versions || []).find((v) => v.version === versionNumber);
  if (!version) {
    showToast("جزئیات این نسخه یافت نشد.");
    return;
  }

  document.querySelector("#versionDetailTitle").textContent = `مپر نسخه v${version.version} — ${row.eventName} / ${row.activityType}`;
  document.querySelector("#versionMeta").innerHTML = `
    <div class="version-meta-grid">
      <div><span class="muted">وضعیت:</span> ${version.status}</div>
      <div><span class="muted">تاریخ:</span> ${version.date}</div>
      <div><span class="muted">تغییر‌دهنده:</span> ${version.by}</div>
      <div><span class="muted">رویداد GL:</span> ${version.glEvent}</div>
      <div><span class="muted">سیستم:</span> ${row.system}</div>
    </div>
  `;

  const tbody = document.querySelector("#versionDetailTable tbody");
  const mappings = version.mappings || [];
  tbody.innerHTML = mappings.length
    ? mappings
        .map(
          (m, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${m.source}${m.anticipated ? ' <span class="badge warn">آینده</span>' : ""}</td>
          <td>${m.infoType || "—"}</td>
          <td>${m.target}</td>
          <td>${m.required === false ? "اختیاری" : "اجباری"}</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="5">مپری برای این نسخه ثبت نشده است.</td></tr>`;

  el.versionDetailModal.hidden = false;
}

function exportRow(row) {
  const payload = {
    format: "oa-transaction-mapper-v1",
    exportedAt: nowStamp(),
    eventName: row.eventName,
    activityType: row.activityType,
    system: row.system,
    glEvent: row.glEvent === "—" ? "" : row.glEvent,
    mappings: row.mappings || [],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mapper-${row.eventName}-${row.activityType}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("فایل Export دانلود شد.");
}

function importIntoRow(row, payload) {
  if (!payload || !Array.isArray(payload.mappings) || !payload.mappings.length) {
    showToast("فایل Import نامعتبر است.");
    return;
  }
  if (!payload.glEvent) {
    showToast("رویداد مقصد GL در فایل Import وجود ندارد.");
    return;
  }

  const mappings = payload.mappings.map((m) => ({
    source: m.source,
    infoType: m.infoType || "",
    target: m.target,
    required: m.required !== false,
    anticipated: !!m.anticipated,
  }));

  // فقط مودال را با داده‌های Import پر می‌کند؛ ذخیره بعد از تأیید کاربر است
  openModal(row, {
    fromImport: true,
    glEvent: payload.glEvent,
    mappings,
  });
  showToast("نگاشت Import شده را بررسی و در صورت تأیید ذخیره کنید.");
}

function runPreview() {
  const error = validateDraft();
  if (error) {
    el.validationHint.textContent = error;
    el.previewOutput.textContent = "ابتدا نگاشت معتبر تعریف کنید، سپس آزمایش را اجرا کنید.";
    return;
  }

  const code = el.trackingCode.value.trim();
  if (!code) {
    el.previewOutput.textContent = "کد رهگیری را وارد کنید.";
    return;
  }

  const tx = { ...SAMPLE_TX, trackingCode: code };
  if (code.endsWith("0")) {
    tx.metadata = { ...tx.metadata, terminalId: null };
  }

  const lookup = {
    userId: {
      id: tx.userId,
      nationalCode: "0012345678",
      mobile: "09121234567",
    },
    fundProviderId: {
      id: tx.fundProviderId,
      name: "تأمین‌کننده نمونه",
    },
    businessId: {
      id: tx.businessId,
      name: "کسب‌وکار نمونه",
    },
  };

  const output = {
    glEvent: el.metaGlEvent.value,
    trackingCode: code,
    previewOnly: true,
    fields: {},
  };

  for (const item of draftMappings) {
    const target = resolveTarget(item);
    const base = leafName(item.source);
    let value = null;

    if (item.anticipated) {
      value = null;
    } else if (item.source.includes("chunks[]")) {
      value = tx.chunks?.map((c) => {
        if (item.source.endsWith("itemId")) return c.itemId;
        if (item.source.endsWith("qty")) return c.qty;
        if (item.source.endsWith("unitPrice")) return c.unitPrice;
        if (item.source.endsWith("sku")) return c.meta?.sku ?? null;
        return null;
      });
    } else if (item.source.startsWith("metadata.")) {
      const key = item.source.split(".")[1];
      value = tx.metadata?.[key] ?? null;
    } else if (INFO_TYPES[base] && item.infoType) {
      value = lookup[base]?.[item.infoType] ?? null;
    } else {
      value = tx[item.source] ?? null;
    }

    output.fields[target] = {
      value: value === undefined ? null : value,
      required: item.required !== false,
    };
  }

  el.validationHint.textContent = "";
  el.previewOutput.textContent = JSON.stringify(output, null, 2);
}

// Events
Object.values(el.filters).forEach((input) => input.addEventListener("input", renderTable));
document.querySelector("#resetFilters").addEventListener("click", () => {
  Object.values(el.filters).forEach((input) => {
    input.value = "";
  });
  renderTable();
});

el.tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.closest("tr").dataset.id);
  const row = getRow(id);
  if (!row) return;

  switch (btn.dataset.action) {
    case "edit":
      openModal(row);
      break;
    case "activate":
      activateRow(id);
      break;
    case "stop":
      stopRow(id);
      break;
    case "versions":
      openVersions(row);
      break;
    case "export":
      exportRow(row);
      break;
    case "import":
      importTargetId = id;
      el.importFile.value = "";
      el.importFile.click();
      break;
  }
});

el.importFile.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file || !importTargetId) return;
  try {
    const text = await file.text();
    const payload = JSON.parse(text);
    const row = getRow(importTargetId);
    if (row) importIntoRow(row, payload);
  } catch {
    showToast("خواندن فایل Import ناموفق بود.");
  } finally {
    importTargetId = null;
  }
});

el.sourceTree.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;
  addSourceField(btn.dataset.add, btn.dataset.anticipated === "1");
});

document.querySelector("#addFutureField").addEventListener("click", addFutureFieldToTree);

el.usedFields.addEventListener("click", (e) => {
  const item = e.target.closest(".used-item");
  if (!item) return;
  const id = item.dataset.uid;
  if (e.target.closest("[data-remove]")) {
    draftMappings = draftMappings.filter((m) => m.uid !== id);
    renderDraftColumns();
  }
  const move = e.target.closest("[data-move]");
  if (move) moveItem(id, move.dataset.move);
});

el.targetFields.addEventListener("change", (e) => {
  const wrap = e.target.closest(".target-item");
  if (!wrap) return;
  const item = draftMappings.find((m) => m.uid === wrap.dataset.uid);
  if (!item) return;
  const field = e.target.dataset.field;
  if (!field) return;
  if (field === "required") {
    item.required = e.target.value === "true";
    return;
  }
  item[field] = e.target.value;
  if (field === "target") renderDraftColumns();
});

el.targetFields.addEventListener("input", (e) => {
  const wrap = e.target.closest(".target-item");
  if (!wrap) return;
  const item = draftMappings.find((m) => m.uid === wrap.dataset.uid);
  if (!item || e.target.dataset.field !== "customTarget") return;
  item.customTarget = e.target.value;
});

document.querySelector("#versionsTable").addEventListener("click", (e) => {
  const btn = e.target.closest('[data-action="version-detail"]');
  if (!btn) return;
  const version = Number(btn.closest("tr").dataset.version);
  openVersionDetail(versionsRowId, version);
});

document.querySelector("#closeModal").addEventListener("click", closeModal);
document.querySelector("#cancelModal").addEventListener("click", closeModal);
document.querySelector("#confirmMapping").addEventListener("click", confirmMapping);
document.querySelector("#runPreview").addEventListener("click", runPreview);
document.querySelector("#closeVersions").addEventListener("click", () => {
  el.versionsModal.hidden = true;
});
document.querySelector("#closeVersionDetail").addEventListener("click", () => {
  el.versionDetailModal.hidden = true;
});
document.querySelector("#closeVersionDetailBtn").addEventListener("click", () => {
  el.versionDetailModal.hidden = true;
});

el.modal.addEventListener("click", (e) => {
  if (e.target === el.modal) closeModal();
});
el.versionsModal.addEventListener("click", (e) => {
  if (e.target === el.versionsModal) el.versionsModal.hidden = true;
});
el.versionDetailModal.addEventListener("click", (e) => {
  if (e.target === el.versionDetailModal) el.versionDetailModal.hidden = true;
});

renderTable();
