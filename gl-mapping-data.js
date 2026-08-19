/* ============================================================
   داده نمونه مشترک بین صفحهٔ فهرست و صفحهٔ تاریخچه تغییرات
   در پیاده‌سازی واقعی جای این فایل، فراخوانی API می‌نشیند.
   ============================================================ */
const GL_EVENTS = ["GL_PAYMENT", "GL_REFUND", "GL_SETTLEMENT", "GL_CHARGEBACK"];

const GL_RECORDS = [
  {
    id: "m-1001",
    eventName: "PaymentSucceeded",
    activityType: "Purchase",
    system: "Payment",
    glEvent: "GL_PAYMENT",
    mappingStatus: "defined",
    processStatus: "active",
    version: 3,
    createdAt: "1403/11/02 10:14",
    updatedAt: "1403/12/18 16:40",
    updatedBy: "z.hamdi",
    history: [
      { version: 3, date: "1403/12/18 16:40", by: "z.hamdi", glEvent: "GL_PAYMENT", note: "افزودن نگاشت آرایه chunks", rows: [
        { source: "trackingCode", target: "trackingCode", required: true, enrichType: "none", enrichFields: [] },
        { source: "amount", target: "amount", required: true, enrichType: "none", enrichFields: [] },
        { source: "userId", target: "user", required: true, enrichType: "GetUser", enrichFields: ["id", "nationalCode", "mobile"] },
        { source: "fundProviderId", target: "fundProvider", required: false, enrichType: "GetFundProvider", enrichFields: ["id", "name"] },
        { source: "chunks", target: "articles", required: true, enrichType: "none", enrichFields: [], items: [
          { source: "itemId", target: "itemId", required: true, enrichType: "none", enrichFields: [] },
          { source: "amount", target: "amount", required: true, enrichType: "none", enrichFields: [] }
        ]}
      ]},
      { version: 2, date: "1403/12/02 09:11", by: "a.rezaei", glEvent: "GL_PAYMENT", note: "افزودن منبع اطلاعات تکمیلی کاربر", rows: [
        { source: "trackingCode", target: "trackingCode", required: true, enrichType: "none", enrichFields: [] },
        { source: "amount", target: "amount", required: true, enrichType: "none", enrichFields: [] },
        { source: "userId", target: "user", required: true, enrichType: "GetUser", enrichFields: ["id", "mobile"] }
      ]},
      { version: 1, date: "1403/11/02 10:14", by: "system", glEvent: "GL_PAYMENT", note: "ایجاد اولیه", rows: [
        { source: "trackingCode", target: "trackingCode", required: true, enrichType: "none", enrichFields: [] },
        { source: "amount", target: "amount", required: true, enrichType: "none", enrichFields: [] }
      ]}
    ]
  },
  {
    id: "m-1002",
    eventName: "PaymentSucceeded",
    activityType: "Refund",
    system: "Payment",
    glEvent: "GL_REFUND",
    mappingStatus: "defined",
    processStatus: "stopped",
    version: 1,
    createdAt: "1403/11/08 09:22",
    updatedAt: "1403/12/01 11:05",
    updatedBy: "a.rezaei",
    history: [
      { version: 1, date: "1403/12/01 11:05", by: "a.rezaei", glEvent: "GL_REFUND", note: "ایجاد نگاشت", rows: [
        { source: "trackingCode", target: "trackingCode", required: true, enrichType: "none", enrichFields: [] },
        { source: "amount", target: "amount", required: true, enrichType: "none", enrichFields: [] },
        { source: "businessId", target: "business", required: true, enrichType: "GetBusiness", enrichFields: ["id", "name"] }
      ]}
    ]
  },
  {
    id: "m-1003",
    eventName: "SettlementCreated",
    activityType: "DailySettle",
    system: "Settlement",
    glEvent: "",
    mappingStatus: "undefined",
    processStatus: "stopped",
    version: null,
    createdAt: "1403/12/15 08:03",
    updatedAt: "1403/12/15 08:03",
    updatedBy: "system",
    history: []
  },
  {
    id: "m-1004",
    eventName: "ChargebackOpened",
    activityType: "Dispute",
    system: "Dispute",
    glEvent: "GL_CHARGEBACK",
    mappingStatus: "defined",
    processStatus: "stopped",
    version: 2,
    createdAt: "1403/10/21 14:55",
    updatedAt: "1403/12/10 19:12",
    updatedBy: "m.karimi",
    history: [
      { version: 2, date: "1403/12/10 19:12", by: "m.karimi", glEvent: "GL_CHARGEBACK", note: "اختیاری‌کردن amount", rows: [
        { source: "trackingCode", target: "trackingCode", required: true, enrichType: "none", enrichFields: [] },
        { source: "userId", target: "user", required: true, enrichType: "GetUser", enrichFields: ["id", "name"] },
        { source: "amount", target: "amount", required: false, enrichType: "none", enrichFields: [] },
        { source: "pspName", target: "pspName", required: false, enrichType: "none", enrichFields: [] }
      ]},
      { version: 1, date: "1403/10/21 14:55", by: "system", glEvent: "GL_CHARGEBACK", note: "ایجاد اولیه", rows: [
        { source: "trackingCode", target: "trackingCode", required: true, enrichType: "none", enrichFields: [] }
      ]}
    ]
  },
  {
    id: "m-1005",
    eventName: "WalletCharged",
    activityType: "TopUp",
    system: "Wallet",
    glEvent: "",
    mappingStatus: "undefined",
    processStatus: "stopped",
    version: null,
    createdAt: "1403/12/16 12:41",
    updatedAt: "1403/12/16 12:41",
    updatedBy: "system",
    history: []
  }
];
