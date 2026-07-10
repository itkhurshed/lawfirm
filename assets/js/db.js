/* ============================================================
   db.js — localStorage mock database
   This is a FRONT-END PROTOTYPE. There is no real server or
   database: all data lives in the browser's localStorage under
   the LF_DB_KEY namespace below. It resets if the user clears
   browser data, and is not shared between devices/users.
   Replace this layer with real API calls to go to production.
   ============================================================ */

const LF_DB_KEY = "lf_db_v1";
// Bump this whenever seedDB() content changes (branding, contact info, team, etc.)
// so browsers with older cached data automatically pick up the latest defaults.
const LF_SEED_VERSION = 3;

const DB = {
  _read(){
    const raw = localStorage.getItem(LF_DB_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  _write(data){
    localStorage.setItem(LF_DB_KEY, JSON.stringify(data));
  },
  all(){
    let data = this._read();
    if(!data || data._seedVersion !== LF_SEED_VERSION){
      data = seedDB();
      data._seedVersion = LF_SEED_VERSION;
      this._write(data);
    }
    return data;
  },
  save(data){ this._write(data); },
  get(store){ return this.all()[store] || []; },
  setStore(store, arr){ const d = this.all(); d[store] = arr; this.save(d); return arr; },
  find(store, id){ return this.get(store).find(r => String(r.id) === String(id)); },
  add(store, obj){
    const d = this.all();
    if(!obj.id) obj.id = genId(store);
    d[store] = d[store] || [];
    d[store].push(obj);
    this.save(d);
    return obj;
  },
  update(store, id, patch){
    const d = this.all();
    const arr = d[store] || [];
    const idx = arr.findIndex(r => String(r.id) === String(id));
    if(idx === -1) return null;
    arr[idx] = Object.assign({}, arr[idx], patch);
    this.save(d);
    return arr[idx];
  },
  remove(store, id){
    const d = this.all();
    d[store] = (d[store] || []).filter(r => String(r.id) !== String(id));
    this.save(d);
  },
  reset(){
    localStorage.removeItem(LF_DB_KEY);
    return this.all();
  }
};

function genId(prefix){
  const map = { clients:"CL", cases:"CS", lawyers:"LW", invoices:"INV", appointments:"APT",
                documents:"DOC", tasks:"TSK", reminders:"RM", notes:"NT", templates:"TPL",
                messages:"MSG", users:"USR", hearings:"HRG" };
  const p = map[prefix] || prefix.slice(0,3).toUpperCase();
  const n = Math.floor(1000 + Math.random()*9000);
  return `${p}-${n}`;
}

function todayPlus(days){
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0,10);
}

function seedDB(){
  const lawyers = [
    { id:"LW-1001", name:"Hamza Ali", nameAr:"حمزة علي", specialty:"Corporate & Commercial Law", specialtyAr:"القانون التجاري والشركات", email:"hamza.ali@hamzaalilawfirm.com", phone:"+965 2222 1001", bio:"Founding partner with 20+ years advising GCC companies on formation, M&A and commercial disputes across Bahrain, Kuwait, Oman, Qatar and Saudi Arabia.", bioAr:"شريك مؤسس بخبرة تتجاوز 20 عامًا في استشارة الشركات الخليجية بشأن التأسيس والاندماج والاستحواذ والمنازعات التجارية في البحرين والكويت وعُمان وقطر والمملكة العربية السعودية.", photoInitials:"HA", username:"lawyer1" },
    { id:"LW-1002", name:"Fatima Al-Sabah", nameAr:"فاطمة الصباح", specialty:"Family & Personal Status Law", specialtyAr:"قانون الأحوال الشخصية والأسرة", email:"fatima.alsabah@hamzaalilawfirm.com", phone:"+965 2222 1002", bio:"Specialist in family law, inheritance, and personal status matters before the Kuwaiti courts.", bioAr:"متخصصة في قضايا الأحوال الشخصية والميراث والأسرة أمام المحاكم الكويتية.", photoInitials:"FA", username:"lawyer2" },
    { id:"LW-1003", name:"Yousef Al-Mutairi", nameAr:"يوسف المطيري", specialty:"Litigation & Dispute Resolution", specialtyAr:"التقاضي وتسوية المنازعات", email:"yousef.almutairi@hamzaalilawfirm.com", phone:"+965 2222 1003", bio:"Trial lawyer representing clients in civil, commercial and criminal litigation.", bioAr:"محامٍ مترافع يمثل الموكلين في القضايا المدنية والتجارية والجزائية.", photoInitials:"YM", username:"lawyer3" },
    { id:"LW-1004", name:"Sara Al-Rashidi", nameAr:"سارة الراشدي", specialty:"Real Estate & Construction", specialtyAr:"العقارات والمقاولات", email:"sara.alrashidi@hamzaalilawfirm.com", phone:"+965 2222 1004", bio:"Advises developers and investors on real estate transactions and construction contracts.", bioAr:"تقدم الاستشارات للمطورين والمستثمرين في المعاملات العقارية وعقود المقاولات.", photoInitials:"SR", username:"lawyer4" }
  ];

  const clients = [
    { id:"CL-2001", name:"Khaled Al-Ajmi", civilId:"287010112233", phone:"+965 9900 1122", email:"khaled.ajmi@example.com", username:"client1", password:"client123", address:"Salmiya, Block 4, Kuwait" },
    { id:"CL-2002", name:"Mariam Al-Enezi", civilId:"291020556677", phone:"+965 9900 3344", email:"mariam.enezi@example.com", username:"client2", password:"client123", address:"Hawally, Block 2, Kuwait" },
    { id:"CL-2003", name:"Gulf Trading Co. W.L.L.", civilId:"CR-44219", phone:"+965 2299 5566", email:"legal@gulftrading.com.kw", username:"client3", password:"client123", address:"Sharq, Kuwait City" }
  ];

  const cases = [
    { id:"CS-3001", caseNumber:"2026/CIV/0114", clientId:"CL-2001", courtName:"Kuwait Court of First Instance", courtNameAr:"محكمة الكويت الابتدائية", caseType:"Civil - Contract Dispute", caseTypeAr:"مدني - نزاع عقدي", lawyerId:"LW-1001", hearingDate:todayPlus(6), status:"Active", fees:1500, currency:"KWD", paymentStatus:"Partially Paid" },
    { id:"CS-3002", caseNumber:"2026/FAM/0089", clientId:"CL-2002", courtName:"Kuwait Family Court", courtNameAr:"محكمة الأسرة", caseType:"Personal Status - Inheritance", caseTypeAr:"أحوال شخصية - ميراث", lawyerId:"LW-1002", hearingDate:todayPlus(13), status:"Active", fees:800, currency:"KWD", paymentStatus:"Paid" },
    { id:"CS-3003", caseNumber:"2026/COM/0231", clientId:"CL-2003", courtName:"Kuwait Commercial Court", courtNameAr:"المحكمة التجارية", caseType:"Commercial - Debt Recovery", caseTypeAr:"تجاري - تحصيل ديون", lawyerId:"LW-1001", hearingDate:todayPlus(2), status:"Pending Hearing", fees:3200, currency:"KWD", paymentStatus:"Unpaid" },
    { id:"CS-3004", caseNumber:"2025/CRM/0450", clientId:"CL-2001", courtName:"Kuwait Court of Appeal", courtNameAr:"محكمة الاستئناف", caseType:"Criminal Defense", caseTypeAr:"دفاع جزائي", lawyerId:"LW-1003", hearingDate:todayPlus(-10), status:"Closed - Won", fees:2000, currency:"KWD", paymentStatus:"Paid" }
  ];

  const invoices = [
    { id:"INV-4001", caseId:"CS-3001", clientId:"CL-2001", amount:1500, paid:700, status:"Partially Paid", issuedDate:todayPlus(-20), dueDate:todayPlus(10) },
    { id:"INV-4002", caseId:"CS-3002", clientId:"CL-2002", amount:800, paid:800, status:"Paid", issuedDate:todayPlus(-30), dueDate:todayPlus(-10) },
    { id:"INV-4003", caseId:"CS-3003", clientId:"CL-2003", amount:3200, paid:0, status:"Unpaid", issuedDate:todayPlus(-5), dueDate:todayPlus(25) }
  ];

  const appointments = [
    { id:"APT-5001", clientId:"CL-2001", lawyerId:"LW-1001", date:todayPlus(3), time:"11:00", topic:"Contract review follow-up", status:"Confirmed" },
    { id:"APT-5002", clientId:"CL-2002", lawyerId:"LW-1002", date:todayPlus(5), time:"14:30", topic:"Inheritance documentation", status:"Pending" },
    { id:"APT-5003", clientId:"CL-2003", lawyerId:"LW-1001", date:todayPlus(-2), time:"10:00", topic:"Initial consultation", status:"Completed" }
  ];

  const documents = [
    { id:"DOC-6001", caseId:"CS-3001", clientId:"CL-2001", name:"Signed Contract.pdf", type:"Contract", uploadedBy:"Lawyer", date:todayPlus(-18), dataUrl:"" },
    { id:"DOC-6002", caseId:"CS-3001", clientId:"CL-2001", name:"Power of Attorney.pdf", type:"Legal Notice", uploadedBy:"Client", date:todayPlus(-15), dataUrl:"" },
    { id:"DOC-6003", caseId:"CS-3003", clientId:"CL-2003", name:"Company Commercial License.pdf", type:"Corporate", uploadedBy:"Client", date:todayPlus(-4), dataUrl:"" }
  ];

  const tasks = [
    { id:"TSK-7001", title:"Prepare pleadings for CS-3003 hearing", relatedCase:"CS-3003", assignedTo:"LW-1001", dueDate:todayPlus(1), status:"In Progress", priority:"High" },
    { id:"TSK-7002", title:"Draft inheritance settlement memo", relatedCase:"CS-3002", assignedTo:"LW-1002", dueDate:todayPlus(4), status:"Not Started", priority:"Medium" },
    { id:"TSK-7003", title:"Collect POA original copy from client", relatedCase:"CS-3001", assignedTo:"LW-1001", dueDate:todayPlus(-1), status:"Overdue", priority:"High" }
  ];

  const reminders = [
    { id:"RM-8001", message:"Hearing for case 2026/COM/0231 in 2 days", relatedTo:"CS-3003", date:todayPlus(2), type:"Hearing" },
    { id:"RM-8002", message:"Invoice INV-4003 due in 25 days", relatedTo:"INV-4003", date:todayPlus(25), type:"Payment" },
    { id:"RM-8003", message:"Client appointment tomorrow 11:00 with Khaled Al-Ajmi", relatedTo:"APT-5001", date:todayPlus(3), type:"Appointment" }
  ];

  const notes = [
    { id:"NT-9001", caseId:"CS-3001", lawyerId:"LW-1001", text:"Client provided additional evidence; reviewing before next session.", date:todayPlus(-3) },
    { id:"NT-9002", caseId:"CS-3003", lawyerId:"LW-1001", text:"Opposing counsel requested a 1-week extension; awaiting court decision.", date:todayPlus(-1) }
  ];

  const templates = [
    { id:"TPL-1", title:"Legal Notice — Payment Demand", titleAr:"إنذار قانوني - مطالبة بالسداد", category:"Notice", content:"To: [Recipient Name]\n\nThis letter serves as formal notice that you are in default of payment in the amount of [Amount] KWD due under [Agreement/Invoice Reference]. You are required to settle this amount within seven (7) days of this notice, failing which we will pursue all available legal remedies without further notice.\n\n[Law Firm Name]\n[Date]" },
    { id:"TPL-2", title:"Power of Attorney (General)", titleAr:"توكيل عام", category:"Contract", content:"I, the undersigned [Client Name], holder of Civil ID No. [Civil ID], hereby grant [Attorney Name] full power of attorney to represent me before all Kuwaiti courts and authorities in relation to [Matter Description].\n\nSigned: ______________\nDate: [Date]" },
    { id:"TPL-3", title:"Engagement Letter", titleAr:"خطاب توكيل / اتفاقية أتعاب", category:"Contract", content:"Dear [Client Name],\n\nWe are pleased to confirm our engagement to represent you in [Matter]. Our professional fees are estimated at [Amount] KWD, payable as follows: [Payment Terms].\n\nSincerely,\n[Lawyer Name]" }
  ];

  const messages = [
    { id:"MSG-1", caseId:"CS-3001", from:"CL-2001", to:"LW-1001", text:"Hello, do you have an update on my contract case?", date:todayPlus(-2), read:true },
    { id:"MSG-2", caseId:"CS-3001", from:"LW-1001", to:"CL-2001", text:"Yes, we filed the response yesterday. Next hearing is scheduled soon.", date:todayPlus(-1), read:true },
    { id:"MSG-3", caseId:"CS-3003", from:"CL-2003", to:"LW-1001", text:"Please confirm the documents you need from us before the hearing.", date:todayPlus(-1), read:false }
  ];

  const users = [
    { id:"USR-1", username:"admin", password:"admin123", role:"admin", name:"System Administrator", email:"admin@hamzaalilawfirm.com", refId:null, superAdmin:false },
    { id:"USR-2", username:"lawyer1", password:"lawyer123", role:"lawyer", name:"Hamza Ali", email:"hamza.ali@hamzaalilawfirm.com", refId:"LW-1001", superAdmin:false },
    { id:"USR-3", username:"lawyer2", password:"lawyer123", role:"lawyer", name:"Fatima Al-Sabah", email:"fatima.alsabah@hamzaalilawfirm.com", refId:"LW-1002", superAdmin:false },
    { id:"USR-4", username:"client1", password:"client123", role:"client", name:"Khaled Al-Ajmi", email:"khaled.ajmi@example.com", refId:"CL-2001", superAdmin:false },
    { id:"USR-5", username:"client2", password:"client123", role:"client", name:"Mariam Al-Enezi", email:"mariam.enezi@example.com", refId:"CL-2002", superAdmin:false },
    { id:"USR-6", username:"khurshed", password:"P@ssw0rd", role:"admin", name:"Mohammad Khurshed Alam", email:"itkhurshed@gmail.com", refId:null, superAdmin:true }
  ];

  const content = {
    siteName:"Hamza Ali Law Firm",
    siteNameAr:"مكتب حمزة علي للمحاماة",
    tagline:"Trusted Legal Counsel Across the GCC",
    taglineAr:"استشارات قانونية موثوقة في دول الخليج",
    phone:"+965 6664 8706",
    whatsapp:"96566648706",
    email:"itkhurshed@gmail.com",
    address:"Kuwait City, Kuwait",
    addressAr:"مدينة الكويت، الكويت",
    officeHours:"Sun – Thu: 8:00 AM – 5:00 PM",
    officeHoursAr:"الأحد - الخميس: 8:00 صباحًا - 5:00 مساءً",
    heroTitle:"Protecting Your Rights With Clarity and Confidence",
    heroTitleAr:"نحمي حقوقك بوضوح وثقة",
    heroSubtitle:"Full-service law firm covering corporate, litigation, family, real estate and labor law — serving individuals and businesses across Bahrain, Kuwait, Oman, Qatar and Saudi Arabia.",
    heroSubtitleAr:"مكتب محاماة متكامل الخدمات يغطي القانون التجاري والتقاضي وقضايا الأسرة والعقارات وقانون العمل - نخدم الأفراد والشركات في البحرين والكويت وعُمان وقطر والمملكة العربية السعودية.",
    aboutText:"Hamza Ali Law Firm was founded in Kuwait City with a single mission: deliver clear, dependable legal counsel. Today our team of specialist lawyers represents individuals, families and companies across every major practice area in Kuwait and across the wider GCC — including Bahrain, Oman, Qatar and Saudi Arabia — combining deep regional legal knowledge with responsive, client-first service.",
    aboutTextAr:"تأسس مكتب حمزة علي للمحاماة في مدينة الكويت برسالة واحدة: تقديم استشارات قانونية واضحة وموثوقة. اليوم يمثل فريقنا من المحامين المتخصصين الأفراد والعائلات والشركات في جميع مجالات الممارسة الرئيسية في الكويت وعبر دول الخليج - بما في ذلك البحرين وعُمان وقطر والمملكة العربية السعودية - جامعين بين المعرفة القانونية الإقليمية العميقة وخدمة سريعة تضع العميل أولاً."
  };

  return { lawyers, clients, cases, invoices, appointments, documents, tasks, reminders, notes, templates, messages, users, content };
}

// Ensure DB is initialized as soon as this script loads.
DB.all();
