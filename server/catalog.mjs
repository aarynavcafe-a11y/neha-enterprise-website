// Shared pure-JS ES module catalog (Services, Pricing Master & Notification Catalog) — zero TypeScript or src/ runtime dependencies.


// src/data/services.ts
var CATEGORY_META = [
  {
    id: "government",
    name: { en: "Government Services", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u0938\u0947\u0935\u093E\u090F\u0902" },
    tagline: {
      en: "Passport, Voter ID, Driving Licence, Ayushman, Ration & Social Security",
      hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F, \u0935\u094B\u091F\u0930 \u0906\u0908\u0921\u0940, \u0921\u094D\u0930\u093E\u0907\u0935\u093F\u0902\u0917 \u0932\u093E\u0907\u0938\u0947\u0902\u0938, \u0906\u092F\u0941\u0937\u094D\u092E\u093E\u0928, \u0930\u093E\u0936\u0928 \u090F\u0935\u0902 \u092A\u0947\u0902\u0936\u0928 \u0938\u0947\u0935\u093E\u090F\u0902"
    },
    icon: "ShieldCheck",
    gradientClass: "from-[#0B1D48] via-[#133275] to-[#1D4ED8]",
    accentTextClass: "text-[#1D4ED8] dark:text-blue-400",
    accentBgClass: "bg-blue-50 dark:bg-blue-500/15",
    accentBorderClass: "border-blue-200 dark:border-blue-500/30"
  },
  {
    id: "education",
    name: { en: "Education & Scholarships", hi: "\u0936\u093F\u0915\u094D\u0937\u093E \u090F\u0935\u0902 \u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F" },
    tagline: {
      en: "Student Credit Card, Scholarships, Competitive Exam Forms & Computer Courses",
      hi: "\u0938\u094D\u091F\u0942\u0921\u0947\u0902\u091F \u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0915\u093E\u0930\u094D\u0921, \u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F, \u0938\u0930\u0915\u093E\u0930\u0940 \u0928\u094C\u0915\u0930\u0940 \u092B\u0949\u0930\u094D\u092E \u090F\u0935\u0902 \u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u0936\u093F\u0915\u094D\u0937\u093E"
    },
    icon: "GraduationCap",
    gradientClass: "from-[#172554] via-[#1E40AF] to-[#0284C7]",
    accentTextClass: "text-[#0284C7] dark:text-sky-400",
    accentBgClass: "bg-sky-50 dark:bg-sky-500/15",
    accentBorderClass: "border-sky-200 dark:border-sky-500/30"
  },
  {
    id: "pan_tax",
    name: { en: "PAN & Taxation", hi: "\u092A\u0948\u0928 \u090F\u0935\u0902 \u091F\u0948\u0915\u094D\u0938 \u0938\u0947\u0935\u093E\u090F\u0902" },
    tagline: {
      en: "PAN Card, GST Filing, Income Tax Return (ITR), EPF & CIBIL Credit Reports",
      hi: "\u092A\u0948\u0928 \u0915\u093E\u0930\u094D\u0921, GST \u092B\u093E\u0907\u0932\u093F\u0902\u0917, \u0906\u092F\u0915\u0930 \u0930\u093F\u091F\u0930\u094D\u0928 (ITR), EPF \u090F\u0935\u0902 \u0938\u093F\u092C\u093F\u0932 \u0938\u094D\u0915\u094B\u0930 \u0938\u0939\u093E\u092F\u0924\u093E"
    },
    icon: "Calculator",
    gradientClass: "from-[#0F1E3D] via-[#1E3A5F] to-[#D97706]",
    accentTextClass: "text-[#C2410C] dark:text-amber-400",
    accentBgClass: "bg-amber-50 dark:bg-amber-500/15",
    accentBorderClass: "border-amber-200 dark:border-amber-500/30"
  },
  {
    id: "land_revenue",
    name: { en: "Land & Revenue", hi: "\u092D\u0942\u092E\u093F \u090F\u0935\u0902 \u0930\u093E\u091C\u0938\u094D\u0935 (RTPS)" },
    tagline: {
      en: "Bihar RTPS Certificates, Dakhil Kharij, Parimarjan, LPC, Lagan Rasid & DBT Kisan",
      hi: "\u092C\u093F\u0939\u093E\u0930 RTPS \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930, \u0926\u093E\u0916\u093F\u0932 \u0916\u093E\u0930\u093F\u091C, \u092A\u0930\u093F\u092E\u093E\u0930\u094D\u091C\u0928, LPC, \u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926 \u0935 \u0915\u093F\u0938\u093E\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923"
    },
    icon: "Landmark",
    gradientClass: "from-[#09243B] via-[#0F4C5C] to-[#0D9488]",
    accentTextClass: "text-[#0F766E] dark:text-teal-400",
    accentBgClass: "bg-teal-50 dark:bg-teal-500/15",
    accentBorderClass: "border-teal-200 dark:border-teal-500/30"
  },
  {
    id: "printing_photo",
    name: { en: "Printing & Photography", hi: "\u092A\u094D\u0930\u093F\u0902\u091F\u093F\u0902\u0917 \u090F\u0935\u0902 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940" },
    tagline: {
      en: "Passport/Postcard Photos, Old Photo Restoration, Photocopy, Lamination & Typing",
      hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F/\u092A\u094B\u0938\u094D\u091F\u0915\u093E\u0930\u094D\u0921 \u092B\u094B\u091F\u094B, \u092A\u0941\u0930\u093E\u0928\u0940 \u092B\u094B\u091F\u094B \u0938\u0941\u0927\u093E\u0930, \u092B\u094B\u091F\u094B\u0915\u0949\u092A\u0940, \u0932\u0948\u092E\u093F\u0928\u0947\u0936\u0928 \u0935 \u091F\u093E\u0907\u092A\u093F\u0902\u0917"
    },
    icon: "Camera",
    gradientClass: "from-[#172554] via-[#2B3A67] to-[#EA580C]",
    accentTextClass: "text-[#EA580C] dark:text-orange-400",
    accentBgClass: "bg-orange-50 dark:bg-orange-500/15",
    accentBorderClass: "border-orange-200 dark:border-orange-500/30"
  },
  {
    id: "business_reg",
    name: { en: "Business Registration", hi: "\u0935\u094D\u092F\u0935\u0938\u093E\u092F \u090F\u0935\u0902 NGO \u092A\u0902\u091C\u0940\u0915\u0930\u0923" },
    tagline: {
      en: "Udyam MSME, FSSAI, Trade Licence, NGO, NGO Darpan, Company, Trademark & ISO",
      hi: "\u0909\u0926\u094D\u092F\u092E MSME, FSSAI, \u091F\u094D\u0930\u0947\u0921 \u0932\u093E\u0907\u0938\u0947\u0902\u0938, NGO, \u0915\u0902\u092A\u0928\u0940, \u091F\u094D\u0930\u0947\u0921\u092E\u093E\u0930\u094D\u0915 \u0935 ISO \u092A\u094D\u0930\u092E\u093E\u0923\u0928"
    },
    icon: "Building2",
    gradientClass: "from-[#0E1A40] via-[#312E81] to-[#4F46E5]",
    accentTextClass: "text-[#4338CA] dark:text-indigo-400",
    accentBgClass: "bg-indigo-50 dark:bg-indigo-500/15",
    accentBorderClass: "border-indigo-200 dark:border-indigo-500/30"
  },
  {
    id: "computer_it",
    name: { en: "Computer & IT Support", hi: "\u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u090F\u0935\u0902 IT \u0938\u092A\u094B\u0930\u094D\u091F" },
    tagline: {
      en: "PC Assembling, Hardware Repair, Software Setup, Data Recovery & Doorstep Visits",
      hi: "\u0928\u092F\u093E PC \u0905\u0938\u0947\u0902\u092C\u0932, \u0939\u093E\u0930\u094D\u0921\u0935\u0947\u092F\u0930 \u0930\u093F\u092A\u0947\u092F\u0930, \u0938\u0949\u092B\u094D\u091F\u0935\u0947\u092F\u0930 \u0938\u0947\u091F\u0905\u092A, \u0921\u0947\u091F\u093E \u0930\u093F\u0915\u0935\u0930\u0940 \u0935 \u0939\u094B\u092E \u0935\u093F\u091C\u093F\u091F"
    },
    icon: "Cpu",
    gradientClass: "from-[#06142E] via-[#0B3B66] to-[#0EA5E9]",
    accentTextClass: "text-[#0369A1] dark:text-cyan-400",
    accentBgClass: "bg-cyan-50 dark:bg-cyan-500/15",
    accentBorderClass: "border-cyan-200 dark:border-cyan-500/30"
  },
  {
    id: "banking_utility",
    name: { en: "Banking & Utility Services", hi: "\u092C\u0948\u0902\u0915\u093F\u0902\u0917 \u090F\u0935\u0902 \u092C\u093F\u0932 \u092D\u0941\u0917\u0924\u093E\u0928" },
    tagline: {
      en: "Electricity Bills, Mobile/DTH Recharges, FASTag, Bank KYC & DBT Seeding Support",
      hi: "\u092C\u093F\u091C\u0932\u0940 \u092C\u093F\u0932 \u092D\u0941\u0917\u0924\u093E\u0928, \u092E\u094B\u092C\u093E\u0907\u0932/DTH \u0930\u093F\u091A\u093E\u0930\u094D\u091C, FASTag, \u092C\u0948\u0902\u0915 KYC \u090F\u0935\u0902 DBT \u0938\u0939\u093E\u092F\u0924\u093E"
    },
    icon: "Wallet",
    gradientClass: "from-[#091C3A] via-[#153E75] to-[#B45309]",
    accentTextClass: "text-[#B45309] dark:text-amber-300",
    accentBgClass: "bg-amber-50/90 dark:bg-amber-500/15",
    accentBorderClass: "border-amber-200 dark:border-amber-500/30"
  },
  {
    id: "media_events",
    name: { en: "Media, Events & Promotion", hi: "\u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940, \u0935\u0940\u0921\u093F\u092F\u094B\u0917\u094D\u0930\u093E\u092B\u0940 \u0935 \u0907\u0935\u0947\u0902\u091F" },
    tagline: {
      en: "Professional & Wedding Photography, Videography, Video Mixing, Event Management, Podcasting & Promotion",
      hi: "\u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932 \u0935 \u0935\u0947\u0921\u093F\u0902\u0917 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940, \u0935\u0940\u0921\u093F\u092F\u094B\u0917\u094D\u0930\u093E\u092B\u0940, \u0935\u0940\u0921\u093F\u092F\u094B \u092E\u093F\u0915\u094D\u0938\u093F\u0902\u0917, \u0907\u0935\u0947\u0902\u091F \u092E\u0948\u0928\u0947\u091C\u092E\u0947\u0902\u091F, \u092A\u0949\u0921\u0915\u093E\u0938\u094D\u091F\u093F\u0902\u0917 \u0935 \u092A\u094D\u0930\u092E\u094B\u0936\u0928"
    },
    icon: "Video",
    gradientClass: "from-[#0A1638] via-[#1E3A8A] to-[#7C3AED]",
    accentTextClass: "text-[#6D28D9] dark:text-violet-400",
    accentBgClass: "bg-violet-50 dark:bg-violet-500/15",
    accentBorderClass: "border-violet-200 dark:border-violet-500/30"
  }
];
var SERVICES = [
  // 1. Government Services
  {
    id: "passport",
    name: { en: "Passport Services", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F (Passport)" },
    shortDesc: {
      en: "Fresh passport, renewal, Tatkal slot booking & PSK appointment scheduling.",
      hi: "\u0928\u092F\u093E \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F, \u0928\u0935\u0940\u0928\u0940\u0915\u0930\u0923, \u0924\u0924\u094D\u0915\u093E\u0932 \u0938\u094D\u0932\u0949\u091F \u092C\u0941\u0915\u093F\u0902\u0917 \u090F\u0935\u0902 PSK \u0905\u092A\u0949\u0907\u0902\u091F\u092E\u0947\u0902\u091F \u0936\u0947\u0921\u094D\u092F\u0942\u0932\u093F\u0902\u0917\u0964"
    },
    category: "government",
    icon: "Globe",
    popular: true,
    delivery: "both",
    turnaround: { en: "Same-day online application & slot", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928 \u0914\u0930 \u0938\u094D\u0932\u0949\u091F" },
    documents: [
      { en: "Aadhaar Card & PAN / Voter ID", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 \u090F\u0935\u0902 \u092A\u0948\u0928 / \u0935\u094B\u091F\u0930 \u0906\u0908\u0921\u0940" },
      { en: "10th Marksheet (for ECNR) or Birth Proof", hi: "10\u0935\u0940\u0902 \u092E\u093E\u0930\u094D\u0915\u0936\u0940\u091F (ECNR \u0939\u0947\u0924\u0941) \u092F\u093E \u091C\u0928\u094D\u092E \u092A\u094D\u0930\u092E\u093E\u0923" },
      { en: "Bank Passbook / Address Proof", hi: "\u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915 / \u0928\u093F\u0935\u093E\u0938 \u092A\u094D\u0930\u092E\u093E\u0923" }
    ],
    keywords: ["passport", "psk", "tatkal", "travel", "visa", "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F"]
  },
  {
    id: "pcc",
    name: { en: "PCC (Police Clearance)", hi: "PCC (\u092A\u0941\u0932\u093F\u0938 \u0915\u094D\u0932\u0940\u092F\u0930\u0947\u0902\u0938 \u0938\u0930\u094D\u091F\u093F\u092B\u093F\u0915\u0947\u091F)" },
    shortDesc: {
      en: "Police Clearance Certificate filing for employment, abroad travel & verification.",
      hi: "\u0930\u094B\u091C\u0917\u093E\u0930, \u0935\u093F\u0926\u0947\u0936 \u092F\u093E\u0924\u094D\u0930\u093E \u0935 \u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0939\u0947\u0924\u0941 \u092A\u0941\u0932\u093F\u0938 \u0915\u094D\u0932\u0940\u092F\u0930\u0947\u0902\u0938 \u0938\u0930\u094D\u091F\u093F\u092B\u093F\u0915\u0947\u091F \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "government",
    icon: "ShieldCheck",
    delivery: "both",
    turnaround: { en: "Same-day online submission", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u0938\u092C\u092E\u093F\u0936\u0928" },
    documents: [
      { en: "Valid Passport / Aadhaar Card", hi: "\u092E\u093E\u0928\u094D\u092F \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F / \u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Current address proof", hi: "\u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u092A\u0924\u093E \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
      { en: "Passport size photograph", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u0938\u093E\u0907\u091C \u092B\u094B\u091F\u094B" }
    ],
    keywords: ["pcc", "police", "clearance", "character", "\u092A\u0941\u0932\u093F\u0938", "\u0938\u0924\u094D\u092F\u093E\u092A\u0928"]
  },
  {
    id: "voter-id",
    name: { en: "Voter ID Card", hi: "\u0935\u094B\u091F\u0930 \u0906\u0908\u0921\u0940 \u0915\u093E\u0930\u094D\u0921 (Voter ID)" },
    shortDesc: {
      en: "New voter registration, detail correction, address shift, deletion & e-EPIC download.",
      hi: "\u0928\u092F\u093E \u0935\u094B\u091F\u0930 \u092A\u0902\u091C\u0940\u0915\u0930\u0923, \u0928\u093E\u092E/\u092A\u0924\u093E \u0938\u0941\u0927\u093E\u0930, \u0935\u093F\u0932\u094B\u092A\u0928 \u0914\u0930 e-EPIC \u0921\u093E\u0909\u0928\u0932\u094B\u0921\u0964"
    },
    category: "government",
    icon: "Vote",
    popular: true,
    delivery: "both",
    turnaround: { en: "Same-day filing on ECI portal", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 ECI \u092A\u094B\u0930\u094D\u091F\u0932 \u092A\u0930 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Aadhaar Card / Age Proof", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 / \u0906\u092F\u0941 \u092A\u094D\u0930\u092E\u093E\u0923" },
      { en: "Residence proof & 1 Passport Photo", hi: "\u0928\u093F\u0935\u093E\u0938 \u092A\u094D\u0930\u092E\u093E\u0923 \u090F\u0935\u0902 1 \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B" },
      { en: "Family member EPIC number (if available)", hi: "\u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u0947 \u0938\u0926\u0938\u094D\u092F \u0915\u093E \u0935\u094B\u091F\u0930 \u0928\u0902\u092C\u0930 (\u092F\u0926\u093F \u0939\u094B)" }
    ],
    keywords: ["voter", "epic", "election", "correction", "delete", "\u0935\u094B\u091F\u0930", "\u092E\u0924\u0926\u093E\u0924\u093E"]
  },
  {
    id: "driving-licence",
    name: { en: "Driving Licence", hi: "\u0921\u094D\u0930\u093E\u0907\u0935\u093F\u0902\u0917 \u0932\u093E\u0907\u0938\u0947\u0902\u0938 (Driving Licence)" },
    shortDesc: {
      en: "Learner Licence (LL), Permanent DL, renewal & slot booking via Parivahan.",
      hi: "\u0932\u0930\u094D\u0928\u0930 \u0932\u093E\u0907\u0938\u0947\u0902\u0938 (LL), \u092A\u0930\u092E\u093E\u0928\u0947\u0902\u091F DL, \u0928\u0935\u0940\u0928\u0940\u0915\u0930\u0923 \u0914\u0930 \u092A\u0930\u093F\u0935\u0939\u0928 \u0938\u094D\u0932\u0949\u091F \u092C\u0941\u0915\u093F\u0902\u0917\u0964"
    },
    category: "government",
    icon: "Car",
    delivery: "centre",
    turnaround: { en: "Same-day Parivahan filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092A\u0930\u093F\u0935\u0939\u0928 \u092A\u094B\u0930\u094D\u091F\u0932 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Aadhaar Card with linked mobile", hi: "\u092E\u094B\u092C\u093E\u0907\u0932 \u0938\u0947 \u0932\u093F\u0902\u0915 \u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Age proof & Blood Group detail", hi: "\u0906\u092F\u0941 \u092A\u094D\u0930\u092E\u093E\u0923 \u0914\u0930 \u092C\u094D\u0932\u0921 \u0917\u094D\u0930\u0941\u092A \u091C\u093E\u0928\u0915\u093E\u0930\u0940" },
      { en: "Passport photo & Signature", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B \u090F\u0935\u0902 \u0939\u0938\u094D\u0924\u093E\u0915\u094D\u0937\u0930" }
    ],
    keywords: ["driving", "licence", "license", "dl", "ll", "parivahan", "\u0921\u094D\u0930\u093E\u0907\u0935\u093F\u0902\u0917", "\u0932\u093E\u0907\u0938\u0947\u0902\u0938"]
  },
  {
    id: "ayushman-card",
    name: { en: "Ayushman Bharat Card", hi: "\u0906\u092F\u0941\u0937\u094D\u092E\u093E\u0928 \u092D\u093E\u0930\u0924 \u0915\u093E\u0930\u094D\u0921" },
    shortDesc: {
      en: "Ayushman Bharat Golden Card eligibility check, e-KYC & laminated card print.",
      hi: "\u0906\u092F\u0941\u0937\u094D\u092E\u093E\u0928 \u0915\u093E\u0930\u094D\u0921 \u092A\u093E\u0924\u094D\u0930\u0924\u093E \u091C\u093E\u0902\u091A, e-KYC \u090F\u0935\u0902 \u0938\u094D\u092A\u0937\u094D\u091F \u092A\u094D\u0930\u093F\u0902\u091F/\u0932\u0948\u092E\u093F\u0928\u0947\u091F\u0947\u0921 \u0915\u093E\u0930\u094D\u0921 \u0938\u0941\u0935\u093F\u0927\u093E\u0964"
    },
    category: "government",
    icon: "HeartPulse",
    popular: true,
    delivery: "centre",
    turnaround: { en: "Same-day e-KYC & download", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 e-KYC \u0914\u0930 \u0921\u093E\u0909\u0928\u0932\u094B\u0921" },
    documents: [
      { en: "Aadhaar Card", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Ration Card / PMJAY Family ID", hi: "\u0930\u093E\u0936\u0928 \u0915\u093E\u0930\u094D\u0921 / PMJAY \u092B\u0948\u092E\u093F\u0932\u0940 \u0906\u0908\u0921\u0940" },
      { en: "Active mobile number", hi: "\u0938\u0915\u094D\u0930\u093F\u092F \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930" }
    ],
    keywords: ["ayushman", "aayushman", "pmjay", "health", "golden card", "\u0906\u092F\u0941\u0937\u094D\u092E\u093E\u0928", "\u0938\u094D\u0935\u093E\u0938\u094D\u0925\u094D\u092F"]
  },
  {
    id: "e-shram",
    name: { en: "E-Shram & Labour Card", hi: "\u0908-\u0936\u094D\u0930\u092E \u090F\u0935\u0902 \u0932\u0947\u092C\u0930 \u0915\u093E\u0930\u094D\u0921" },
    shortDesc: {
      en: "Unorganised worker E-Shram & Bihar Construction Labour Card registration, KYC update & print.",
      hi: "\u0905\u0938\u0902\u0917\u0920\u093F\u0924 \u0936\u094D\u0930\u092E\u093F\u0915 \u0908-\u0936\u094D\u0930\u092E \u0935 \u092C\u093F\u0939\u093E\u0930 \u0932\u0947\u092C\u0930 \u0915\u093E\u0930\u094D\u0921 \u092A\u0902\u091C\u0940\u0915\u0930\u0923, \u092C\u0948\u0902\u0915/KYC \u0905\u092A\u0921\u0947\u091F \u0914\u0930 \u092A\u094D\u0930\u093F\u0902\u091F\u0964"
    },
    category: "government",
    icon: "HardHat",
    delivery: "both",
    turnaround: { en: "Same-day registration & card print", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u090F\u0935\u0902 \u0915\u093E\u0930\u094D\u0921 \u092A\u094D\u0930\u093F\u0902\u091F" },
    documents: [
      { en: "Aadhaar Card & linked mobile number", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 \u0935 \u0932\u093F\u0902\u0915 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930" },
      { en: "Bank Account passbook with IFSC", hi: "IFSC \u0938\u0939\u093F\u0924 \u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915" },
      { en: "Occupation & Nominee details", hi: "\u0915\u093E\u0930\u094D\u092F \u090F\u0935\u0902 \u0928\u0949\u092E\u093F\u0928\u0940 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["eshram", "e-shram", "shram", "labour", "bocw", "worker", "\u0908-\u0936\u094D\u0930\u092E", "\u0932\u0947\u092C\u0930", "\u0936\u094D\u0930\u092E\u093F\u0915"]
  },
  {
    id: "ration-card",
    name: { en: "Ration Card", hi: "\u0930\u093E\u0936\u0928 \u0915\u093E\u0930\u094D\u0921 (Ration Card)" },
    shortDesc: {
      en: "New Bihar Ration Card online application, member addition, deletion & correction.",
      hi: "\u0928\u092F\u093E \u092C\u093F\u0939\u093E\u0930 \u0930\u093E\u0936\u0928 \u0915\u093E\u0930\u094D\u0921 \u0906\u0935\u0947\u0926\u0928, \u0938\u0926\u0938\u094D\u092F \u091C\u094B\u0921\u093C\u0928\u093E, \u0939\u091F\u093E\u0928\u093E \u090F\u0935\u0902 \u0935\u093F\u0935\u0930\u0923 \u0938\u0941\u0927\u093E\u0930\u0964"
    },
    category: "government",
    icon: "ShoppingBag",
    delivery: "both",
    turnaround: { en: "Same-day EPDS online filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 EPDS \u092A\u094B\u0930\u094D\u091F\u0932 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Aadhaar Cards of all family members", hi: "\u0938\u092D\u0940 \u092A\u0930\u093F\u0935\u093E\u0930 \u0938\u0926\u0938\u094D\u092F\u094B\u0902 \u0915\u0947 \u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Residence, Income & Caste certificates", hi: "\u0928\u093F\u0935\u093E\u0938, \u0906\u092F \u090F\u0935\u0902 \u091C\u093E\u0924\u093F \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
      { en: "Family group photo & Bank Passbook", hi: "\u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u0940 \u0938\u093E\u092E\u0942\u0939\u093F\u0915 \u092B\u094B\u091F\u094B \u0935 \u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915" }
    ],
    keywords: ["ration", "epds", "food", "family", "\u0930\u093E\u0936\u0928", "\u0915\u093E\u0930\u094D\u0921"]
  },
  {
    id: "pension",
    name: { en: "Pension Services", hi: "\u092A\u0947\u0902\u0936\u0928 \u0938\u0947\u0935\u093E\u090F\u0902 (\u0935\u0943\u0926\u094D\u0927\u093E / \u0935\u093F\u0927\u0935\u093E / \u0926\u093F\u0935\u094D\u092F\u093E\u0902\u0917)" },
    shortDesc: {
      en: "Old Age (Vridha), Widow & Disability pension new filing, life verification & status.",
      hi: "\u0935\u0943\u0926\u094D\u0927\u093E\u0935\u0938\u094D\u0925\u093E, \u0935\u093F\u0927\u0935\u093E \u090F\u0935\u0902 \u0926\u093F\u0935\u094D\u092F\u093E\u0902\u0917 \u092A\u0947\u0902\u0936\u0928 \u0906\u0935\u0947\u0926\u0928, \u091C\u0940\u0935\u0928 \u092A\u094D\u0930\u092E\u093E\u0923\u0940\u0915\u0930\u0923 \u0935 \u0938\u094D\u091F\u0947\u091F\u0938 \u091C\u093E\u0902\u091A\u0964"
    },
    category: "government",
    icon: "Users",
    delivery: "both",
    turnaround: { en: "Same-day SSPMIS online filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 SSPMIS \u092A\u094B\u0930\u094D\u091F\u0932 \u092A\u0930 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Aadhaar Card & Voter ID", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 \u090F\u0935\u0902 \u0935\u094B\u091F\u0930 \u0906\u0908\u0921\u0940" },
      { en: "Bank Passbook & Passport photo", hi: "\u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915 \u0935 \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B" },
      { en: "Age / Widow / Disability proof as applicable", hi: "\u092A\u093E\u0924\u094D\u0930\u0924\u093E \u0905\u0928\u0941\u0938\u093E\u0930 \u0906\u092F\u0941/\u0935\u093F\u0927\u0935\u093E/\u0926\u093F\u0935\u094D\u092F\u093E\u0902\u0917 \u092A\u094D\u0930\u092E\u093E\u0923" }
    ],
    keywords: ["pension", "old age", "vridha", "widow", "sspmis", "\u092A\u0947\u0902\u0936\u0928", "\u0935\u0943\u0926\u094D\u0927\u093E"]
  },
  // 2. Education & Scholarships
  {
    id: "student-credit-card",
    name: { en: "Student Credit Card", hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u094D\u091F\u0942\u0921\u0947\u0902\u091F \u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0915\u093E\u0930\u094D\u0921" },
    shortDesc: {
      en: "Bihar MNSSBY Student Credit Card registration, DRCC document checklist & tracking.",
      hi: "\u092C\u093F\u0939\u093E\u0930 MNSSBY \u0938\u094D\u091F\u0942\u0921\u0947\u0902\u091F \u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0915\u093E\u0930\u094D\u0921 \u092A\u0902\u091C\u0940\u0915\u0930\u0923, DRCC \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u0924\u0948\u092F\u093E\u0930\u0940 \u0935 \u091F\u094D\u0930\u0948\u0915\u093F\u0902\u0917\u0964"
    },
    category: "education",
    icon: "GraduationCap",
    popular: true,
    delivery: "both",
    turnaround: { en: "Same-day MNSSBY portal registration", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 MNSSBY \u092A\u094B\u0930\u094D\u091F\u0932 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "10th & 12th Marksheets + Admission Letter", hi: "10\u0935\u0940\u0902 \u0935 12\u0935\u0940\u0902 \u092E\u093E\u0930\u094D\u0915\u0936\u0940\u091F + \u0915\u0949\u0932\u0947\u091C \u0928\u093E\u092E\u093E\u0902\u0915\u0928 \u092A\u0924\u094D\u0930" },
      { en: "Student & Co-applicant Aadhaar, PAN & Photos", hi: "\u091B\u093E\u0924\u094D\u0930 \u0935 \u0938\u0939-\u0906\u0935\u0947\u0926\u0915 \u0915\u093E \u0906\u0927\u093E\u0930, \u092A\u0948\u0928 \u0935 \u092B\u094B\u091F\u094B" },
      { en: "Residence certificate & Fee Structure", hi: "\u0928\u093F\u0935\u093E\u0938 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 \u090F\u0935\u0902 \u0915\u0949\u0932\u0947\u091C \u092B\u0940\u0938 \u0938\u094D\u091F\u094D\u0930\u0915\u094D\u091A\u0930" }
    ],
    keywords: ["student", "credit", "card", "mnssby", "drcc", "education loan", "\u0938\u094D\u091F\u0942\u0921\u0947\u0902\u091F", "\u0915\u094D\u0930\u0947\u0921\u093F\u091F"]
  },
  {
    id: "berojgari-bhatta",
    name: { en: "Berojgari Bhatta (SHA)", hi: "\u092C\u0947\u0930\u094B\u091C\u093C\u0917\u093E\u0930\u0940 \u092D\u0924\u094D\u0924\u093E (\u0938\u094D\u0935\u092F\u0902 \u0938\u0939\u093E\u092F\u0924\u093E \u092D\u0924\u094D\u0924\u093E)" },
    shortDesc: {
      en: "Bihar Mukhyamantri Nishchay Swayam Sahayata Bhatta online form & KYP guidance.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092E\u0941\u0916\u094D\u092F\u092E\u0902\u0924\u094D\u0930\u0940 \u0928\u093F\u0936\u094D\u091A\u092F \u0938\u094D\u0935\u092F\u0902 \u0938\u0939\u093E\u092F\u0924\u093E \u092D\u0924\u094D\u0924\u093E (\u092C\u0947\u0930\u094B\u091C\u093C\u0917\u093E\u0930\u0940 \u092D\u0924\u094D\u0924\u093E) \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "education",
    icon: "Briefcase",
    delivery: "both",
    turnaround: { en: "Same-day online registration", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923" },
    documents: [
      { en: "10th & 12th Marksheet / Passing Certificate", hi: "10\u0935\u0940\u0902 \u0935 12\u0935\u0940\u0902 \u092E\u093E\u0930\u094D\u0915\u0936\u0940\u091F / \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
      { en: "Aadhaar Card & Residence Certificate", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 \u090F\u0935\u0902 \u0928\u093F\u0935\u093E\u0938 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
      { en: "Bank Passbook (Bihar branch)", hi: "\u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915 (\u092C\u093F\u0939\u093E\u0930 \u0936\u093E\u0916\u093E)" }
    ],
    keywords: ["berojgari", "bhatta", "sha", "mnssby", "unemployment", "\u092C\u0947\u0930\u094B\u091C\u0917\u093E\u0930\u0940", "\u092D\u0924\u094D\u0924\u093E"]
  },
  {
    id: "scholarships",
    name: { en: "Scholarships (PMS / NSP)", hi: "\u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0906\u0935\u0947\u0926\u0928 (Scholarships)" },
    shortDesc: {
      en: "Bihar Post-Matric (PMS), Medhasoft, Kanya Utthan & National Scholarship (NSP) forms.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092A\u094B\u0938\u094D\u091F-\u092E\u0948\u091F\u094D\u0930\u093F\u0915 (PMS), \u092E\u0947\u0927\u093E\u0938\u0949\u092B\u094D\u091F, \u0915\u0928\u094D\u092F\u093E \u0909\u0924\u094D\u0925\u093E\u0928 \u090F\u0935\u0902 NSP \u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "education",
    icon: "Award",
    delivery: "both",
    turnaround: { en: "Same-day portal submission", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092A\u094B\u0930\u094D\u091F\u0932 \u0938\u092C\u092E\u093F\u0936\u0928" },
    documents: [
      { en: "Previous Marksheet & Bonafide / Fee Receipt", hi: "\u092A\u093F\u091B\u0932\u0940 \u092E\u093E\u0930\u094D\u0915\u0936\u0940\u091F \u090F\u0935\u0902 \u092C\u094B\u0928\u093E\u092B\u093E\u0907\u0921/\u092B\u0940\u0938 \u0930\u0938\u0940\u0926" },
      { en: "Caste, Income & Residence Certificates", hi: "\u091C\u093E\u0924\u093F, \u0906\u092F \u090F\u0935\u0902 \u0928\u093F\u0935\u093E\u0938 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
      { en: "Aadhaar seeded Bank Account & Photo", hi: "\u0906\u0927\u093E\u0930 \u0938\u0940\u0921\u0947\u0921 \u092C\u0948\u0902\u0915 \u0916\u093E\u0924\u093E \u090F\u0935\u0902 \u092B\u094B\u091F\u094B" }
    ],
    keywords: ["scholarship", "pms", "nsp", "medhasoft", "kanya utthan", "\u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F", "\u0938\u094D\u0915\u0949\u0932\u0930\u0936\u093F\u092A"]
  },
  {
    id: "online-exam-forms",
    name: { en: "Online Exam & Job Forms", hi: "\u0911\u0928\u0932\u093E\u0907\u0928 \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0935 \u0938\u0930\u0915\u093E\u0930\u0940 \u0928\u094C\u0915\u0930\u0940 \u092B\u0949\u0930\u094D\u092E" },
    shortDesc: {
      en: "BPSC, SSC, Railway, Bihar Police, Board, University admissions & admit card printing.",
      hi: "BPSC, SSC, \u0930\u0947\u0932\u0935\u0947, \u092C\u093F\u0939\u093E\u0930 \u092A\u0941\u0932\u093F\u0938, \u092C\u094B\u0930\u094D\u0921/\u0915\u0949\u0932\u0947\u091C \u0928\u093E\u092E\u093E\u0902\u0915\u0928 \u092B\u0949\u0930\u094D\u092E \u0935 \u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921 \u092A\u094D\u0930\u093F\u0902\u091F\u0964"
    },
    category: "education",
    icon: "FileText",
    delivery: "both",
    turnaround: { en: "Same-day submission with receipt", hi: "\u0930\u0938\u0940\u0926 \u0938\u0939\u093F\u0924 \u0909\u0938\u0940 \u0926\u093F\u0928 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Educational marksheets & certificates", hi: "\u0936\u0948\u0915\u094D\u0937\u0923\u093F\u0915 \u092E\u093E\u0930\u094D\u0915\u0936\u0940\u091F \u090F\u0935\u0902 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
      { en: "Passport photo, signature & Aadhaar", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B, \u0939\u0938\u094D\u0924\u093E\u0915\u094D\u0937\u0930 \u090F\u0935\u0902 \u0906\u0927\u093E\u0930" },
      { en: "Category / EWS certificate (if applicable)", hi: "\u091C\u093E\u0924\u093F / EWS \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 (\u092F\u0926\u093F \u0932\u093E\u0917\u0942 \u0939\u094B)" }
    ],
    keywords: ["form", "exam", "job", "vacancy", "ssc", "bpsc", "railway", "admit card", "\u0911\u0928\u0932\u093E\u0907\u0928", "\u092B\u0949\u0930\u094D\u092E", "\u092A\u0930\u0940\u0915\u094D\u0937\u093E"]
  },
  {
    id: "computer-education",
    name: { en: "Computer Education & Certificate", hi: "\u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u0936\u093F\u0915\u094D\u0937\u093E \u090F\u0935\u0902 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
    shortDesc: {
      en: "Practical DCA, ADCA, Tally, Hindi-English typing & foundational computer courses.",
      hi: "DCA, ADCA, \u091F\u0948\u0932\u0940, \u0939\u093F\u0902\u0926\u0940-\u0905\u0902\u0917\u094D\u0930\u0947\u091C\u093C\u0940 \u091F\u093E\u0907\u092A\u093F\u0902\u0917 \u0935 \u092C\u0947\u0938\u093F\u0915 \u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u0915\u094B\u0930\u094D\u0938 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 \u0938\u0939\u093F\u0924\u0964"
    },
    category: "education",
    icon: "Laptop",
    delivery: "centre",
    turnaround: { en: "Flexible daily batches in Laukaha", hi: "\u0932\u094C\u0915\u0939\u093E \u092E\u0947\u0902 \u0938\u0941\u0935\u093F\u0927\u093E\u091C\u0928\u0915 \u0926\u0948\u0928\u093F\u0915 \u092C\u0948\u091A" },
    documents: [
      { en: "Aadhaar Card & 2 Passport Photos", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 \u090F\u0935\u0902 2 \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B" },
      { en: "Last educational marksheet copy", hi: "\u0905\u0902\u0924\u093F\u092E \u0936\u0948\u0915\u094D\u0937\u0923\u093F\u0915 \u092E\u093E\u0930\u094D\u0915\u0936\u0940\u091F \u0915\u0940 \u092A\u094D\u0930\u0924\u093F" }
    ],
    keywords: ["computer education", "dca", "adca", "tally", "course", "certificate", "\u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930", "\u0936\u093F\u0915\u094D\u0937\u093E"]
  },
  // 3. PAN & Taxation
  {
    id: "pan-card",
    name: { en: "PAN Card Services", hi: "\u092A\u0948\u0928 \u0915\u093E\u0930\u094D\u0921 (PAN Card)" },
    shortDesc: {
      en: "New PAN application, name/DOB correction, reprint & Aadhaar-PAN linking.",
      hi: "\u0928\u092F\u093E \u092A\u0948\u0928 \u0906\u0935\u0947\u0926\u0928, \u0928\u093E\u092E/\u091C\u0928\u094D\u092E\u0924\u093F\u0925\u093F \u0938\u0941\u0927\u093E\u0930, \u0930\u0940-\u092A\u094D\u0930\u093F\u0902\u091F \u0914\u0930 \u0906\u0927\u093E\u0930-\u092A\u0948\u0928 \u0932\u093F\u0902\u0915\u093F\u0902\u0917\u0964"
    },
    category: "pan_tax",
    icon: "CreditCard",
    popular: true,
    delivery: "both",
    turnaround: { en: "Same-day filing \xB7 e-PAN in 3\u20137 days", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0906\u0935\u0947\u0926\u0928 \xB7 3\u20137 \u0926\u093F\u0928 \u092E\u0947\u0902 e-PAN" },
    documents: [
      { en: "Aadhaar Card (clear copy)", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 (\u0938\u093E\u092B\u093C \u092A\u094D\u0930\u0924\u093F)" },
      { en: "2 Passport size photographs", hi: "2 \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u0938\u093E\u0907\u091C \u092B\u094B\u091F\u094B" },
      { en: "Active mobile number & email ID", hi: "\u0938\u0915\u094D\u0930\u093F\u092F \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930 \u090F\u0935\u0902 \u0908\u092E\u0947\u0932 \u0906\u0908\u0921\u0940" }
    ],
    keywords: ["pan", "card", "nsdl", "uti", "income tax", "\u092A\u0948\u0928", "\u0915\u093E\u0930\u094D\u0921"]
  },
  {
    id: "gst",
    name: { en: "GST Registration & Filing", hi: "GST \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u090F\u0935\u0902 \u0930\u093F\u091F\u0930\u094D\u0928" },
    shortDesc: {
      en: "New GSTIN registration, monthly/quarterly return filing, amendment & compliance.",
      hi: "\u0928\u092F\u093E GST \u092A\u0902\u091C\u0940\u0915\u0930\u0923, \u092E\u093E\u0938\u093F\u0915/\u0924\u094D\u0930\u0948\u092E\u093E\u0938\u093F\u0915 \u0930\u093F\u091F\u0930\u094D\u0928 \u092B\u093E\u0907\u0932\u093F\u0902\u0917, \u0938\u0902\u0936\u094B\u0927\u0928 \u090F\u0935\u0902 \u0905\u0928\u0941\u092A\u093E\u0932\u0928\u0964"
    },
    category: "pan_tax",
    icon: "FileSpreadsheet",
    delivery: "both",
    turnaround: { en: "Application filed within 24 hours", hi: "24 \u0918\u0902\u091F\u0947 \u0915\u0947 \u092D\u0940\u0924\u0930 \u0906\u0935\u0947\u0926\u0928 \u092B\u093E\u0907\u0932\u093F\u0902\u0917" },
    documents: [
      { en: "PAN Card & Aadhaar of Proprietor/Partners", hi: "\u092A\u094D\u0930\u094B\u092A\u0930\u093E\u0907\u091F\u0930/\u092A\u093E\u0930\u094D\u091F\u0928\u0930 \u0915\u093E \u092A\u0948\u0928 \u0935 \u0906\u0927\u093E\u0930" },
      { en: "Electricity Bill / Rent Agreement of shop", hi: "\u0926\u0941\u0915\u093E\u0928 \u0915\u093E \u092C\u093F\u091C\u0932\u0940 \u092C\u093F\u0932 / \u0915\u093F\u0930\u093E\u092F\u093E\u0928\u093E\u092E\u093E" },
      { en: "Bank Cancelled Cheque / Passbook & Photo", hi: "\u0915\u0948\u0902\u0938\u0932\u094D\u0921 \u091A\u0947\u0915 / \u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915 \u0935 \u092B\u094B\u091F\u094B" }
    ],
    keywords: ["gst", "gstin", "tax", "return", "business", "\u091C\u0940\u090F\u0938\u091F\u0940", "\u091F\u0948\u0915\u094D\u0938"]
  },
  {
    id: "itr",
    name: { en: "ITR Filing", hi: "\u0906\u092F\u0915\u0930 \u0930\u093F\u091F\u0930\u094D\u0928 (ITR Filing)" },
    shortDesc: {
      en: "Income Tax Return preparation & e-filing for salaried individuals, shops & businesses.",
      hi: "\u0935\u0947\u0924\u0928\u092D\u094B\u0917\u0940, \u0926\u0941\u0915\u093E\u0928\u0926\u093E\u0930 \u090F\u0935\u0902 \u0935\u094D\u092F\u0935\u0938\u093E\u092F\u093F\u092F\u094B\u0902 \u0939\u0947\u0924\u0941 \u0906\u092F\u0915\u0930 \u0930\u093F\u091F\u0930\u094D\u0928 (ITR) \u0908-\u092B\u093E\u0907\u0932\u093F\u0902\u0917\u0964"
    },
    category: "pan_tax",
    icon: "Calculator",
    delivery: "both",
    turnaround: { en: "1\u20132 working days", hi: "1\u20132 \u0915\u093E\u0930\u094D\u092F \u0926\u093F\u0935\u0938" },
    documents: [
      { en: "PAN, Aadhaar & Bank Statements", hi: "\u092A\u0948\u0928, \u0906\u0927\u093E\u0930 \u090F\u0935\u0902 \u092C\u0948\u0902\u0915 \u0938\u094D\u091F\u0947\u091F\u092E\u0947\u0902\u091F" },
      { en: "Form 16 / Income & Deduction details", hi: "\u092B\u0949\u0930\u094D\u092E 16 / \u0906\u092F \u0935 \u092C\u091A\u0924 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["itr", "income tax", "return", "tax", "form 16", "\u0906\u092F\u0915\u0930", "\u0930\u093F\u091F\u0930\u094D\u0928"]
  },
  {
    id: "epf",
    name: { en: "EPF / PF Related Work", hi: "EPF / \u092A\u0940\u090F\u092B \u0938\u0902\u092C\u0902\u0927\u093F\u0924 \u0915\u093E\u0930\u094D\u092F" },
    shortDesc: {
      en: "UAN activation, KYC update, PF advance/withdrawal claim, transfer & passbook check.",
      hi: "UAN \u090F\u0915\u094D\u091F\u093F\u0935\u0947\u0936\u0928, KYC \u0905\u092A\u0921\u0947\u091F, PF \u0928\u093F\u0915\u093E\u0938\u0940/\u090F\u0921\u0935\u093E\u0902\u0938 \u0915\u094D\u0932\u0947\u092E, \u091F\u094D\u0930\u093E\u0902\u0938\u092B\u0930 \u0935 \u092A\u093E\u0938\u092C\u0941\u0915 \u091C\u093E\u0902\u091A\u0964"
    },
    category: "pan_tax",
    icon: "Wallet",
    delivery: "both",
    turnaround: { en: "Same-day claim submission", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u0915\u094D\u0932\u0947\u092E \u0938\u092C\u092E\u093F\u0936\u0928" },
    documents: [
      { en: "UAN Number & linked mobile number", hi: "UAN \u0928\u0902\u092C\u0930 \u090F\u0935\u0902 \u0932\u093F\u0902\u0915 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930" },
      { en: "Aadhaar, PAN & Bank Cheque/Passbook", hi: "\u0906\u0927\u093E\u0930, \u092A\u0948\u0928 \u0935 \u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915/\u091A\u0947\u0915" }
    ],
    keywords: ["epf", "epfo", "pf", "uan", "withdrawal", "\u092A\u0940\u090F\u092B"]
  },
  {
    id: "cibil-score",
    name: { en: "CIBIL Score Services", hi: "\u0938\u093F\u092C\u093F\u0932 \u0938\u094D\u0915\u094B\u0930 \u091C\u093E\u0902\u091A \u0935 \u0938\u0941\u0927\u093E\u0930" },
    shortDesc: {
      en: "Official CIBIL credit report lookup, score analysis & dispute resolution guidance.",
      hi: "\u0938\u093F\u092C\u093F\u0932 \u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u091C\u093E\u0902\u091A, \u0938\u094D\u0915\u094B\u0930 \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u0923 \u090F\u0935\u0902 \u0938\u0941\u0927\u093E\u0930 \u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928 \u0938\u0947\u0935\u093E\u090F\u0902\u0964"
    },
    category: "pan_tax",
    icon: "Shield",
    delivery: "both",
    turnaround: { en: "Same-day report & guidance", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u090F\u0935\u0902 \u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928" },
    documents: [
      { en: "PAN Card & Aadhaar Card (mobile linked)", hi: "\u092A\u0948\u0928 \u0915\u093E\u0930\u094D\u0921 \u0935 \u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 (\u092E\u094B\u092C\u093E\u0907\u0932 \u0932\u093F\u0902\u0915)" },
      { en: "Active email address for credit report", hi: "\u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0939\u0947\u0924\u0941 \u0938\u0915\u094D\u0930\u093F\u092F \u0908\u092E\u0947\u0932 \u092A\u0924\u093E" }
    ],
    keywords: ["cibil", "cybil", "credit score", "loan", "report", "\u0938\u093F\u092C\u093F\u0932", "\u0915\u094D\u0930\u0947\u0921\u093F\u091F"]
  },
  // 4. Land & Revenue
  {
    id: "rtps-certificates",
    name: { en: "RTPS Certificates", hi: "RTPS \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 (\u091C\u093E\u0924\u093F/\u0906\u092F/\u0928\u093F\u0935\u093E\u0938/\u0906\u091A\u0930\u0923)" },
    shortDesc: {
      en: "Bihar RTPS Residence, Income, Caste, Non-Creamy Layer (NCL) & Character certificates.",
      hi: "\u092C\u093F\u0939\u093E\u0930 RTPS \u0928\u093F\u0935\u093E\u0938, \u0906\u092F, \u091C\u093E\u0924\u093F, NCL \u090F\u0935\u0902 \u0906\u091A\u0930\u0923 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "land_revenue",
    icon: "FileCheck2",
    popular: true,
    delivery: "both",
    turnaround: { en: "Same-day filing \xB7 Delivery per RTPS timeline", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0906\u0935\u0947\u0926\u0928 \xB7 RTPS \u0938\u092E\u092F-\u0938\u0940\u092E\u093E \u0905\u0928\u0941\u0938\u093E\u0930" },
    documents: [
      { en: "Aadhaar Card (self-attested)", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 (\u0938\u094D\u0935-\u0905\u092D\u093F\u092A\u094D\u0930\u092E\u093E\u0923\u093F\u0924)" },
      { en: "Passport size photograph", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u0938\u093E\u0907\u091C \u092B\u094B\u091F\u094B" },
      { en: "Mobile number for OTP & SMS update", hi: "OTP \u0935 SMS \u0905\u092A\u0921\u0947\u091F \u0939\u0947\u0924\u0941 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930" }
    ],
    keywords: ["rtps", "residence", "income", "caste", "character", "ncl", "bihar", "\u091C\u093E\u0924\u093F", "\u0906\u092F", "\u0928\u093F\u0935\u093E\u0938", "\u0906\u091A\u0930\u0923"]
  },
  {
    id: "dakhil-kharij",
    name: { en: "Dakhil Kharij (Mutation)", hi: "\u0926\u093E\u0916\u093F\u0932 \u0916\u093E\u0930\u093F\u091C (Dakhil Kharij)" },
    shortDesc: {
      en: "Online Bihar land mutation application, deed scanning & case status tracking.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092D\u0942\u092E\u093F \u0926\u093E\u0916\u093F\u0932 \u0916\u093E\u0930\u093F\u091C \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928, \u0915\u0947\u0935\u093E\u0932\u093E \u0938\u094D\u0915\u0948\u0928\u093F\u0902\u0917 \u0935 \u0938\u094D\u091F\u0947\u091F\u0938 \u091C\u093E\u0902\u091A\u0964"
    },
    category: "land_revenue",
    icon: "Landmark",
    popular: true,
    delivery: "both",
    turnaround: { en: "Same-day BiharBhumi online filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092C\u093F\u0939\u093E\u0930\u092D\u0942\u092E\u093F \u092A\u094B\u0930\u094D\u091F\u0932 \u092A\u0930 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Registered Sale Deed (Kewala) PDF/Original", hi: "\u0930\u091C\u093F\u0938\u094D\u091F\u0930\u094D\u0921 \u0915\u0947\u0935\u093E\u0932\u093E / \u092C\u0948\u0928\u093E\u092E\u093E \u092A\u094D\u0930\u0924\u093F" },
      { en: "Previous Lagan Rasid / Jamabandi detail", hi: "\u092A\u0942\u0930\u094D\u0935 \u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926 / \u091C\u092E\u093E\u092C\u0902\u0926\u0940 \u0935\u093F\u0935\u0930\u0923" },
      { en: "Buyer & Seller Aadhaar details", hi: "\u0915\u094D\u0930\u0947\u0924\u093E \u090F\u0935\u0902 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E \u0915\u093E \u0906\u0927\u093E\u0930 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["dakhil", "kharij", "mutation", "land", "biharbhumi", "kewala", "\u0926\u093E\u0916\u093F\u0932", "\u0916\u093E\u0930\u093F\u091C", "\u091C\u093C\u092E\u0940\u0928"]
  },
  {
    id: "parimarjan",
    name: { en: "Parimarjan Plus", hi: "\u092A\u0930\u093F\u092E\u093E\u0930\u094D\u091C\u0928 (Parimarjan)" },
    shortDesc: {
      en: "Correction of digital Jamabandi name, Khata, Khesra & Rakba on BiharBhumi.",
      hi: "\u0911\u0928\u0932\u093E\u0907\u0928 \u091C\u092E\u093E\u092C\u0902\u0926\u0940 \u092E\u0947\u0902 \u0928\u093E\u092E, \u0916\u093E\u0924\u093E, \u0916\u0947\u0938\u0930\u093E \u090F\u0935\u0902 \u0930\u0915\u092C\u093E \u0938\u0941\u0927\u093E\u0930 \u0939\u0947\u0924\u0941 \u092A\u0930\u093F\u092E\u093E\u0930\u094D\u091C\u0928 \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "land_revenue",
    icon: "FileEdit",
    delivery: "both",
    turnaround: { en: "Same-day Parimarjan Plus submission", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092A\u0930\u093F\u092E\u093E\u0930\u094D\u091C\u0928 \u092A\u094D\u0932\u0938 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Jamabandi Panji copy & Lagan Receipt", hi: "\u091C\u092E\u093E\u092C\u0902\u0926\u0940 \u092A\u0902\u091C\u0940 \u092A\u094D\u0930\u0924\u093F \u090F\u0935\u0902 \u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926" },
      { en: "Supporting Khatian / Deed document", hi: "\u0916\u0924\u093F\u092F\u093E\u0928 / \u0915\u0947\u0935\u093E\u0932\u093E \u092A\u094D\u0930\u092E\u093E\u0923 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C" },
      { en: "Applicant Aadhaar & mobile number", hi: "\u0906\u0935\u0947\u0926\u0915 \u0915\u093E \u0906\u0927\u093E\u0930 \u0935 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930" }
    ],
    keywords: ["parimarjan", "jamabandi", "khata", "khesra", "land", "\u092A\u0930\u093F\u092E\u093E\u0930\u094D\u091C\u0928", "\u091C\u092E\u093E\u092C\u0902\u0926\u0940"]
  },
  {
    id: "lpc",
    name: { en: "LPC (Land Possession)", hi: "LPC (\u092D\u0942-\u0938\u094D\u0935\u093E\u092E\u093F\u0924\u094D\u0935 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930)" },
    shortDesc: {
      en: "Online Land Possession Certificate application for bank loans & land verification.",
      hi: "\u092C\u0948\u0902\u0915 \u090B\u0923 \u0935 \u092D\u0942\u092E\u093F \u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0939\u0947\u0924\u0941 \u0911\u0928\u0932\u093E\u0907\u0928 \u092D\u0942-\u0938\u094D\u0935\u093E\u092E\u093F\u0924\u094D\u0935 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 (LPC) \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "land_revenue",
    icon: "MapPin",
    delivery: "both",
    turnaround: { en: "Same-day online filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Updated Lagan Rasid (Current financial year)", hi: "\u0905\u0926\u094D\u092F\u0924\u0928 \u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926 (\u091A\u093E\u0932\u0942 \u0935\u0930\u094D\u0937)" },
      { en: "Self-declaration affidavit & Aadhaar", hi: "\u0938\u094D\u0935-\u0918\u094B\u0937\u0923\u093E \u092A\u0924\u094D\u0930 \u090F\u0935\u0902 \u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Jamabandi & Mauza details", hi: "\u091C\u092E\u093E\u092C\u0902\u0926\u0940 \u090F\u0935\u0902 \u092E\u094C\u091C\u093E \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["lpc", "land", "possession", "certificate", "biharbhumi", "\u092D\u0942-\u0938\u094D\u0935\u093E\u092E\u093F\u0924\u094D\u0935"]
  },
  {
    id: "lagan-rasid",
    name: { en: "Lagan Rasid (Malguzari)", hi: "\u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926 / \u092E\u093E\u0932\u0917\u0941\u091C\u093E\u0930\u0940" },
    shortDesc: {
      en: "Online Bihar land revenue receipt lookup, payment assistance & clean printed copy.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092D\u0942\u092E\u093F \u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926 (\u092E\u093E\u0932\u0917\u0941\u091C\u093E\u0930\u0940) \u0911\u0928\u0932\u093E\u0907\u0928 \u092D\u0941\u0917\u0924\u093E\u0928 \u0938\u0939\u093E\u092F\u0924\u093E \u0935 \u0938\u094D\u092A\u0937\u094D\u091F \u092A\u094D\u0930\u093F\u0902\u091F\u0964"
    },
    category: "land_revenue",
    icon: "Receipt",
    delivery: "both",
    turnaround: { en: "Instant at counter (subject to portal)", hi: "\u0915\u093E\u0909\u0902\u091F\u0930 \u092A\u0930 \u0924\u0941\u0930\u0902\u0924 (\u092A\u094B\u0930\u094D\u091F\u0932 \u0909\u092A\u0932\u092C\u094D\u0927\u0924\u093E \u0905\u0928\u0941\u0938\u093E\u0930)" },
    documents: [
      { en: "Previous Lagan Rasid or Jamabandi / Bhumi details", hi: "\u092A\u0941\u0930\u093E\u0928\u0940 \u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926 \u092F\u093E \u091C\u092E\u093E\u092C\u0902\u0926\u0940 / \u0916\u093E\u0924\u093E \u0938\u0902\u0916\u094D\u092F\u093E" },
      { en: "Anchal, Halka & Mauza name", hi: "\u0905\u0902\u091A\u0932, \u0939\u0932\u094D\u0915\u093E \u090F\u0935\u0902 \u092E\u094C\u091C\u093E \u0915\u093E \u0928\u093E\u092E" }
    ],
    keywords: ["lagan", "rasid", "malguzari", "land", "rent", "receipt", "\u0932\u0917\u093E\u0928", "\u0930\u0938\u0940\u0926", "\u092E\u093E\u0932\u0917\u0941\u091C\u093E\u0930\u0940"]
  },
  {
    id: "farmer-registration",
    name: { en: "Farmer Registration (DBT)", hi: "\u0915\u093F\u0938\u093E\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 (DBT Agriculture)" },
    shortDesc: {
      en: "Bihar DBT Agriculture farmer ID, PM-Kisan KYC & seed subsidy online applications.",
      hi: "\u092C\u093F\u0939\u093E\u0930 DBT \u0915\u093F\u0938\u093E\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923, \u092A\u0940\u090F\u092E-\u0915\u093F\u0938\u093E\u0928 KYC \u090F\u0935\u0902 \u0915\u0943\u0937\u093F \u0905\u0928\u0941\u0926\u093E\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "land_revenue",
    icon: "Sprout",
    delivery: "both",
    turnaround: { en: "Same-day filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923" },
    documents: [
      { en: "Aadhaar Card linked with mobile", hi: "\u092E\u094B\u092C\u093E\u0907\u0932 \u0938\u0947 \u0932\u093F\u0902\u0915 \u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Bank Passbook (NPCI / DBT enabled)", hi: "\u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915 (DBT \u0938\u0915\u094D\u0930\u093F\u092F)" },
      { en: "Land Receipt / LPC (for PM-Kisan)", hi: "\u0932\u0917\u093E\u0928 \u0930\u0938\u0940\u0926 / LPC (\u092A\u0940\u090F\u092E-\u0915\u093F\u0938\u093E\u0928 \u0939\u0947\u0924\u0941)" }
    ],
    keywords: ["farmer", "kisan", "dbt", "pm kisan", "agriculture", "\u0915\u093F\u0938\u093E\u0928", "\u092A\u0902\u091C\u0940\u0915\u0930\u0923"]
  },
  // 5. Printing & Photography
  {
    id: "photo-editing",
    name: { en: "Photo Editing & Restoration", hi: "\u092B\u094B\u091F\u094B \u090F\u0921\u093F\u091F\u093F\u0902\u0917 \u0935 \u092A\u0941\u0930\u093E\u0928\u0940 \u092B\u094B\u091F\u094B \u0938\u0941\u0927\u093E\u0930" },
    shortDesc: {
      en: "Damaged photo restoration, B&W to natural colour conversion, retouching & acrylic work.",
      hi: "\u092A\u0941\u0930\u093E\u0928\u0940 \u092B\u091F\u0940 \u092B\u094B\u091F\u094B \u0938\u0941\u0927\u093E\u0930, \u092C\u094D\u0932\u0948\u0915 \u090F\u0902\u0921 \u0935\u094D\u0939\u093E\u0907\u091F \u0938\u0947 \u0930\u0902\u0917\u0940\u0928 \u092B\u094B\u091F\u094B \u0914\u0930 \u090F\u0915\u094D\u0930\u0947\u0932\u093F\u0915 \u092B\u094B\u091F\u094B \u0915\u093E\u0930\u094D\u092F\u0964"
    },
    category: "printing_photo",
    icon: "Sparkles",
    delivery: "both",
    turnaround: { en: "Same-day to 24 hours", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0938\u0947 24 \u0918\u0902\u091F\u0947 \u092E\u0947\u0902 \u0924\u0948\u092F\u093E\u0930" },
    documents: [
      { en: "Original printed photo or digital photo file", hi: "\u092E\u0942\u0932 \u092A\u0941\u0930\u093E\u0928\u0940 \u092B\u094B\u091F\u094B \u092F\u093E \u0921\u093F\u091C\u093F\u091F\u0932 \u092B\u093E\u0907\u0932" }
    ],
    keywords: ["photo", "editing", "restoration", "colour", "black and white", "acrylic", "\u092B\u094B\u091F\u094B", "\u090F\u0921\u093F\u091F\u093F\u0902\u0917"]
  },
  {
    id: "passport-photo",
    name: { en: "Passport Size Photo", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u0938\u093E\u0907\u091C \u092B\u094B\u091F\u094B" },
    shortDesc: {
      en: "Instant crisp passport, stamp & visa size photographs on high-gloss photo paper.",
      hi: "\u0917\u094D\u0932\u0949\u0938\u0940 \u092B\u094B\u091F\u094B \u092A\u0947\u092A\u0930 \u092A\u0930 \u0924\u0941\u0930\u0902\u0924 \u0938\u094D\u092A\u0937\u094D\u091F \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F, \u0938\u094D\u091F\u093E\u092E\u094D\u092A \u0935 \u0935\u0940\u091C\u093C\u093E \u0938\u093E\u0907\u091C \u092B\u094B\u091F\u094B\u0964"
    },
    category: "printing_photo",
    icon: "Camera",
    popular: true,
    delivery: "centre",
    turnaround: { en: "Ready in 10 minutes", hi: "10 \u092E\u093F\u0928\u091F \u092E\u0947\u0902 \u0924\u0948\u092F\u093E\u0930" },
    documents: [
      { en: "Walk-in photo click or share existing photo via WhatsApp", hi: "\u0915\u0947\u0902\u0926\u094D\u0930 \u092A\u0930 \u0924\u0941\u0930\u0902\u0924 \u092B\u094B\u091F\u094B \u0916\u093F\u0902\u091A\u0935\u093E\u090F\u0902 \u092F\u093E \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u092A\u0930 \u092D\u0947\u091C\u0947\u0902" }
    ],
    keywords: ["passport photo", "photo", "print", "instant", "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F", "\u092B\u094B\u091F\u094B"]
  },
  {
    id: "postcard-photo",
    name: { en: "Postcard Size Photo (4x6)", hi: "\u092A\u094B\u0938\u094D\u091F\u0915\u093E\u0930\u094D\u0921 \u0938\u093E\u0907\u091C \u092B\u094B\u091F\u094B (4x6)" },
    shortDesc: {
      en: "NEET, exam & family 4x6 postcard high-resolution photo prints with date/name option.",
      hi: "NEET, \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0935 \u092A\u093E\u0930\u093F\u0935\u093E\u0930\u093F\u0915 \u0909\u092A\u092F\u094B\u0917 \u0939\u0947\u0924\u0941 \u0928\u093E\u092E/\u0924\u093F\u0925\u093F \u0938\u0939\u093F\u0924 \u0909\u091A\u094D\u091A \u0917\u0941\u0923\u0935\u0924\u094D\u0924\u093E 4x6 \u092A\u094B\u0938\u094D\u091F\u0915\u093E\u0930\u094D\u0921 \u092B\u094B\u091F\u094B\u0964"
    },
    category: "printing_photo",
    icon: "Image",
    delivery: "centre",
    turnaround: { en: "Ready in 15 minutes", hi: "15 \u092E\u093F\u0928\u091F \u092E\u0947\u0902 \u0924\u0948\u092F\u093E\u0930" },
    documents: [
      { en: "Walk-in photo click or digital image file", hi: "\u0915\u0947\u0902\u0926\u094D\u0930 \u092A\u0930 \u092B\u094B\u091F\u094B \u092F\u093E \u0921\u093F\u091C\u093F\u091F\u0932 \u092B\u093E\u0907\u0932" }
    ],
    keywords: ["postcard", "4x6", "neet", "photo", "print", "\u092A\u094B\u0938\u094D\u091F\u0915\u093E\u0930\u094D\u0921", "\u092B\u094B\u091F\u094B"]
  },
  {
    id: "photocopy",
    name: { en: "Photocopy & Printing", hi: "\u092B\u094B\u091F\u094B\u0915\u0949\u092A\u0940 \u090F\u0935\u0902 \u0915\u0932\u0930/\u092C\u094D\u0932\u0948\u0915 \u092A\u094D\u0930\u093F\u0902\u091F\u0906\u0909\u091F" },
    shortDesc: {
      en: "High-clarity B&W and colour photocopy, document scanning, PDF print & exam sets.",
      hi: "\u0938\u093E\u092B\u093C \u092C\u094D\u0932\u0948\u0915-\u090F\u0902\u0921-\u0935\u094D\u0939\u093E\u0907\u091F \u0935 \u0915\u0932\u0930 \u092B\u094B\u091F\u094B\u0915\u0949\u092A\u0940, \u0938\u094D\u0915\u0948\u0928\u093F\u0902\u0917, PDF \u092A\u094D\u0930\u093F\u0902\u091F \u0914\u0930 \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0938\u0947\u091F \u092A\u094D\u0930\u093F\u0902\u091F\u093F\u0902\u0917\u0964"
    },
    category: "printing_photo",
    icon: "Printer",
    delivery: "centre",
    turnaround: { en: "Instant at counter", hi: "\u0915\u093E\u0909\u0902\u091F\u0930 \u092A\u0930 \u0924\u0941\u0930\u0902\u0924" },
    documents: [
      { en: "Original document or PDF/file to print", hi: "\u092E\u0942\u0932 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u092F\u093E \u092A\u094D\u0930\u093F\u0902\u091F \u0915\u0930\u0928\u0947 \u0939\u0947\u0924\u0941 PDF \u092B\u093E\u0907\u0932" }
    ],
    keywords: ["photocopy", "xerox", "print", "scan", "pdf", "\u092B\u094B\u091F\u094B\u0915\u0949\u092A\u0940", "\u092A\u094D\u0930\u093F\u0902\u091F"]
  },
  {
    id: "lamination",
    name: { en: "Thermal & Chemical Lamination", hi: "\u0932\u0948\u092E\u093F\u0928\u0947\u0936\u0928 (\u0925\u0930\u094D\u092E\u0932 \u0935 \u0915\u0947\u092E\u093F\u0915\u0932)" },
    shortDesc: {
      en: "Waterproof thermal & heavy-duty chemical lamination for marksheets, deeds & ID cards.",
      hi: "\u092E\u093E\u0930\u094D\u0915\u0936\u0940\u091F, \u091C\u093C\u092E\u0940\u0928 \u0915\u0947 \u0915\u093E\u0917\u093C\u091C\u093C\u093E\u0924 \u0914\u0930 \u0906\u0908\u0921\u0940 \u0915\u093E\u0930\u094D\u0921 \u0939\u0947\u0924\u0941 \u092E\u091C\u092C\u0942\u0924 \u0925\u0930\u094D\u092E\u0932 \u0935 \u0915\u0947\u092E\u093F\u0915\u0932 \u0932\u0948\u092E\u093F\u0928\u0947\u0936\u0928\u0964"
    },
    category: "printing_photo",
    icon: "Layers",
    delivery: "centre",
    turnaround: { en: "Ready in 10\u201315 minutes", hi: "10\u201315 \u092E\u093F\u0928\u091F \u092E\u0947\u0902 \u0924\u0948\u092F\u093E\u0930" },
    documents: [
      { en: "Original certificate, card or document to laminate", hi: "\u0932\u0948\u092E\u093F\u0928\u0947\u0936\u0928 \u0939\u0947\u0924\u0941 \u092E\u0942\u0932 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 \u092F\u093E \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C" }
    ],
    keywords: ["lamination", "chemical", "thermal", "lemination", "\u0932\u0948\u092E\u093F\u0928\u0947\u0936\u0928"]
  },
  {
    id: "typing",
    name: { en: "Hindi & English Typing", hi: "\u0939\u093F\u0902\u0926\u0940 \u090F\u0935\u0902 \u0905\u0902\u0917\u094D\u0930\u0947\u091C\u093C\u0940 \u091F\u093E\u0907\u092A\u093F\u0902\u0917" },
    shortDesc: {
      en: "Accurate Hindi (Kruti Dev / Mangal) & English typing for applications, resumes & drafts.",
      hi: "\u0906\u0935\u0947\u0926\u0928 \u092A\u0924\u094D\u0930, \u0930\u093F\u091C\u094D\u092F\u0942\u092E\u0947, \u0936\u092A\u0925-\u092A\u0924\u094D\u0930 \u0935 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C\u094B\u0902 \u0915\u0940 \u0938\u091F\u0940\u0915 \u0939\u093F\u0902\u0926\u0940 (\u092E\u0902\u0917\u0932/\u0915\u0943\u0924\u093F\u0926\u0947\u0935) \u0914\u0930 \u0905\u0902\u0917\u094D\u0930\u0947\u091C\u093C\u0940 \u091F\u093E\u0907\u092A\u093F\u0902\u0917\u0964"
    },
    category: "printing_photo",
    icon: "Keyboard",
    delivery: "both",
    turnaround: { en: "Same-day delivery (print & PDF)", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092A\u094D\u0930\u093F\u0902\u091F \u090F\u0935\u0902 PDF \u0921\u093F\u0932\u0940\u0935\u0930\u0940" },
    documents: [
      { en: "Handwritten draft or matter details", hi: "\u0939\u0938\u094D\u0924\u0932\u093F\u0916\u093F\u0924 \u092E\u0938\u094C\u0926\u093E \u092F\u093E \u091F\u093E\u0907\u092A\u093F\u0902\u0917 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["typing", "hindi", "english", "resume", "affidavit", "\u091F\u093E\u0907\u092A\u093F\u0902\u0917", "\u0939\u093F\u0902\u0926\u0940"]
  },
  // 6. Business Registration
  {
    id: "udyam",
    name: { en: "Udyam Registration (MSME)", hi: "\u0909\u0926\u094D\u092F\u092E \u092A\u0902\u091C\u0940\u0915\u0930\u0923 (MSME)" },
    shortDesc: {
      en: "Official MSME Udyam Registration certificate for micro, small & medium enterprises.",
      hi: "\u0938\u0942\u0915\u094D\u0937\u094D\u092E, \u0932\u0918\u0941 \u0935 \u092E\u0927\u094D\u092F\u092E \u0909\u0926\u094D\u092F\u092E\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 MSME \u0909\u0926\u094D\u092F\u092E \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930\u0964"
    },
    category: "business_reg",
    icon: "Factory",
    delivery: "both",
    turnaround: { en: "Same-day registration", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923" },
    documents: [
      { en: "Aadhaar Card (with OTP mobile) & PAN", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 (OTP \u092E\u094B\u092C\u093E\u0907\u0932 \u0938\u0939\u093F\u0924) \u0935 \u092A\u0948\u0928" },
      { en: "Bank account details & business activity info", hi: "\u092C\u0948\u0902\u0915 \u0916\u093E\u0924\u093E \u0935\u093F\u0935\u0930\u0923 \u0935 \u0935\u094D\u092F\u0935\u0938\u093E\u092F \u091C\u093E\u0928\u0915\u093E\u0930\u0940" }
    ],
    keywords: ["udyam", "udyog", "aadhar", "msme", "business", "\u0909\u0926\u094D\u092F\u092E", "\u0909\u0926\u094D\u092F\u094B\u0917"]
  },
  {
    id: "trade-licence",
    name: { en: "Trade Licence / Shop Reg.", hi: "\u091F\u094D\u0930\u0947\u0921 \u0932\u093E\u0907\u0938\u0947\u0902\u0938 / \u0926\u0941\u0915\u093E\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923" },
    shortDesc: {
      en: "Shop & Establishment (Dukan Panjikaran) and municipal Trade Licence registration.",
      hi: "\u0926\u0941\u0915\u093E\u0928 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u090F\u0935\u0902 \u0928\u0917\u0930 \u0928\u093F\u0915\u093E\u092F \u091F\u094D\u0930\u0947\u0921 \u0932\u093E\u0907\u0938\u0947\u0902\u0938 \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928 \u0935 \u0928\u0935\u0940\u0928\u0940\u0915\u0930\u0923\u0964"
    },
    category: "business_reg",
    icon: "Store",
    delivery: "both",
    turnaround: { en: "Same-day online filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Owner Aadhaar, PAN & Photo", hi: "\u0938\u094D\u0935\u093E\u092E\u0940 \u0915\u093E \u0906\u0927\u093E\u0930, \u092A\u0948\u0928 \u090F\u0935\u0902 \u092B\u094B\u091F\u094B" },
      { en: "Shop photo, electricity bill / rent agreement", hi: "\u0926\u0941\u0915\u093E\u0928 \u0915\u0940 \u092B\u094B\u091F\u094B, \u092C\u093F\u091C\u0932\u0940 \u092C\u093F\u0932 / \u0915\u093F\u0930\u093E\u092F\u093E\u0928\u093E\u092E\u093E" }
    ],
    keywords: ["trade", "licence", "license", "shop", "dukan", "\u091F\u094D\u0930\u0947\u0921", "\u0926\u0941\u0915\u093E\u0928", "\u0932\u093E\u0907\u0938\u0947\u0902\u0938"]
  },
  {
    id: "fssai",
    name: { en: "FSSAI (Food Licence)", hi: "FSSAI (\u092B\u0942\u0921 \u0932\u093E\u0907\u0938\u0947\u0902\u0938)" },
    shortDesc: {
      en: "Basic & State FSSAI food licence registration for restaurants, dairies, kirana & caterers.",
      hi: "\u0939\u094B\u091F\u0932, \u0915\u093F\u0930\u093E\u0928\u093E, \u0921\u0947\u092F\u0930\u0940 \u0935 \u0916\u093E\u0926\u094D\u092F \u0935\u094D\u092F\u0935\u0938\u093E\u092F \u0915\u0947 \u0932\u093F\u090F \u092C\u0947\u0938\u093F\u0915/\u0938\u094D\u091F\u0947\u091F FSSAI \u092B\u0942\u0921 \u0932\u093E\u0907\u0938\u0947\u0902\u0938\u0964"
    },
    category: "business_reg",
    icon: "UtensilsCrossed",
    delivery: "both",
    turnaround: { en: "Same-day FoSCoS filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 FoSCoS \u092A\u094B\u0930\u094D\u091F\u0932 \u092A\u0930 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "Aadhaar, PAN & Passport Photo", hi: "\u0906\u0927\u093E\u0930, \u092A\u0948\u0928 \u090F\u0935\u0902 \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B" },
      { en: "Business address proof & food category list", hi: "\u0935\u094D\u092F\u0935\u0938\u093E\u092F \u092A\u0924\u093E \u092A\u094D\u0930\u092E\u093E\u0923 \u0935 \u0916\u093E\u0926\u094D\u092F \u0936\u094D\u0930\u0947\u0923\u0940 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["fssai", "food", "licence", "foscos", "restaurant", "\u092B\u0942\u0921", "\u0932\u093E\u0907\u0938\u0947\u0902\u0938"]
  },
  {
    id: "ngo-registration",
    name: { en: "NGO / Society Registration", hi: "NGO / \u091F\u094D\u0930\u0938\u094D\u091F / \u0938\u094B\u0938\u093E\u0907\u091F\u0940 \u092A\u0902\u091C\u0940\u0915\u0930\u0923" },
    shortDesc: {
      en: "Trust, Society & Section-8 NGO documentation, bylaws drafting & registration guidance.",
      hi: "\u091F\u094D\u0930\u0938\u094D\u091F, \u0938\u094B\u0938\u093E\u0907\u091F\u0940 \u090F\u0935\u0902 NGO \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u0939\u0947\u0924\u0941 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C\u0940\u0915\u0930\u0923 \u0914\u0930 \u0911\u0928\u0932\u093E\u0907\u0928 \u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u0938\u0939\u093E\u092F\u0924\u093E\u0964"
    },
    category: "business_reg",
    icon: "Building2",
    delivery: "both",
    turnaround: { en: "Filing initiated within 2\u20133 days", hi: "2\u20133 \u0926\u093F\u0928 \u092E\u0947\u0902 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u0935 \u092B\u093E\u0907\u0932\u093F\u0902\u0917" },
    documents: [
      { en: "Aadhaar, PAN & Photos of governing members", hi: "\u092A\u0926\u093E\u0927\u093F\u0915\u093E\u0930\u093F\u092F\u094B\u0902 \u0915\u0947 \u0906\u0927\u093E\u0930, \u092A\u0948\u0928 \u0935 \u092B\u094B\u091F\u094B" },
      { en: "Registered office address proof & NOC", hi: "\u0915\u093E\u0930\u094D\u092F\u093E\u0932\u092F \u092A\u0924\u093E \u092A\u094D\u0930\u092E\u093E\u0923 \u0935 NOC" },
      { en: "Proposed NGO name & objectives", hi: "\u092A\u094D\u0930\u0938\u094D\u0924\u093E\u0935\u093F\u0924 NGO \u0915\u093E \u0928\u093E\u092E \u090F\u0935\u0902 \u0909\u0926\u094D\u0926\u0947\u0936\u094D\u092F" }
    ],
    keywords: ["ngo", "trust", "society", "registration", "\u090F\u0928\u091C\u0940\u0913", "\u0938\u094B\u0938\u093E\u0907\u091F\u0940"]
  },
  {
    id: "ngo-darpan",
    name: { en: "NGO Darpan", hi: "NGO \u0926\u0930\u094D\u092A\u0923 \u092A\u0902\u091C\u0940\u0915\u0930\u0923" },
    shortDesc: {
      en: "NITI Aayog NGO Darpan Unique ID registration & profile update for registered NGOs.",
      hi: "\u0928\u0940\u0924\u093F \u0906\u092F\u094B\u0917 NGO \u0926\u0930\u094D\u092A\u0923 \u092F\u0942\u0928\u093F\u0915 \u0906\u0908\u0921\u0940 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u090F\u0935\u0902 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u0905\u092A\u0921\u0947\u091F \u0938\u0947\u0935\u093E\u0964"
    },
    category: "business_reg",
    icon: "BookOpenCheck",
    delivery: "both",
    turnaround: { en: "Same-day portal filing", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u092A\u094B\u0930\u094D\u091F\u0932 \u092A\u0930 \u0906\u0935\u0947\u0926\u0928" },
    documents: [
      { en: "NGO Registration Certificate & PAN Card", hi: "NGO \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930 \u0935 \u092A\u0948\u0928 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Office bearers Aadhaar & PAN details", hi: "\u092A\u0926\u093E\u0927\u093F\u0915\u093E\u0930\u093F\u092F\u094B\u0902 \u0915\u0947 \u0906\u0927\u093E\u0930 \u0935 \u092A\u0948\u0928 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["ngo darpan", "niti aayog", "darpan", "ngo", "\u0926\u0930\u094D\u092A\u0923"]
  },
  {
    id: "company-registration",
    name: { en: "Company Registration", hi: "\u0915\u0902\u092A\u0928\u0940 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 (Pvt Ltd / OPC / LLP)" },
    shortDesc: {
      en: "Private Limited, OPC, LLP & Partnership registration documentation & filing support.",
      hi: "\u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F \u0932\u093F\u092E\u093F\u091F\u0947\u0921, OPC, LLP \u0935 \u092A\u093E\u0930\u094D\u091F\u0928\u0930\u0936\u093F\u092A \u0915\u0902\u092A\u0928\u0940 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u0939\u0947\u0924\u0941 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u090F\u0935\u0902 \u092B\u093E\u0907\u0932\u093F\u0902\u0917 \u0938\u0939\u093E\u092F\u0924\u093E\u0964"
    },
    category: "business_reg",
    icon: "BriefcaseBusiness",
    delivery: "both",
    turnaround: { en: "Documentation initiated in 24\u201348 hrs", hi: "24\u201348 \u0918\u0902\u091F\u0947 \u092E\u0947\u0902 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u092A\u094D\u0930\u093E\u0930\u0902\u092D" },
    documents: [
      { en: "Directors PAN, Aadhaar, Photo & Bank Statement", hi: "\u0928\u093F\u0926\u0947\u0936\u0915\u094B\u0902 \u0915\u093E \u092A\u0948\u0928, \u0906\u0927\u093E\u0930, \u092B\u094B\u091F\u094B \u0935 \u092C\u0948\u0902\u0915 \u0938\u094D\u091F\u0947\u091F\u092E\u0947\u0902\u091F" },
      { en: "Registered office utility bill & NOC", hi: "\u092A\u0902\u091C\u0940\u0915\u0943\u0924 \u0915\u093E\u0930\u094D\u092F\u093E\u0932\u092F \u0915\u093E \u092C\u093F\u091C\u0932\u0940 \u092C\u093F\u0932 \u0935 NOC" }
    ],
    keywords: ["company", "pvt ltd", "llp", "opc", "mca", "\u0915\u0902\u092A\u0928\u0940", "\u0930\u091C\u093F\u0938\u094D\u091F\u094D\u0930\u0947\u0936\u0928"]
  },
  {
    id: "trademark",
    name: { en: "Trademark Registration", hi: "\u091F\u094D\u0930\u0947\u0921\u092E\u093E\u0930\u094D\u0915 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 (TM)" },
    shortDesc: {
      en: "Brand name & logo availability search and Trademark application filing assistance.",
      hi: "\u092C\u094D\u0930\u093E\u0902\u0921 \u0928\u093E\u092E \u0935 \u0932\u094B\u0917\u094B \u0915\u0940 \u0909\u092A\u0932\u092C\u094D\u0927\u0924\u093E \u091C\u093E\u0902\u091A \u0914\u0930 \u091F\u094D\u0930\u0947\u0921\u092E\u093E\u0930\u094D\u0915 \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u0906\u0935\u0947\u0926\u0928 \u0938\u0939\u093E\u092F\u0924\u093E\u0964"
    },
    category: "business_reg",
    icon: "BadgeCheck",
    delivery: "both",
    turnaround: { en: "Search & filing in 1\u20132 working days", hi: "1\u20132 \u0915\u093E\u0930\u094D\u092F \u0926\u093F\u0935\u0938 \u092E\u0947\u0902 \u091C\u093E\u0902\u091A \u0935 \u092B\u093E\u0907\u0932\u093F\u0902\u0917" },
    documents: [
      { en: "Applicant PAN, Aadhaar / Udyam Certificate", hi: "\u0906\u0935\u0947\u0926\u0915 \u0915\u093E \u092A\u0948\u0928, \u0906\u0927\u093E\u0930 / \u0909\u0926\u094D\u092F\u092E \u092A\u094D\u0930\u092E\u093E\u0923-\u092A\u0924\u094D\u0930" },
      { en: "Brand name / Logo file & Business Class", hi: "\u092C\u094D\u0930\u093E\u0902\u0921 \u0928\u093E\u092E / \u0932\u094B\u0917\u094B \u092B\u093E\u0907\u0932 \u0935 \u0935\u094D\u092F\u0935\u0938\u093E\u092F \u0936\u094D\u0930\u0947\u0923\u0940" }
    ],
    keywords: ["trademark", "tm", "brand", "logo", "ip", "\u091F\u094D\u0930\u0947\u0921\u092E\u093E\u0930\u094D\u0915"]
  },
  {
    id: "iso-certification",
    name: { en: "ISO Certification", hi: "ISO \u092A\u094D\u0930\u092E\u093E\u0923\u0928 (ISO Certification)" },
    shortDesc: {
      en: "ISO 9001 and quality management certification documentation for enterprises & institutes.",
      hi: "\u0935\u094D\u092F\u0935\u0938\u093E\u092F\u094B\u0902, \u0938\u0902\u0938\u094D\u0925\u093E\u0928\u094B\u0902 \u0914\u0930 NGO \u0915\u0947 \u0932\u093F\u090F ISO 9001 \u0935 \u0917\u0941\u0923\u0935\u0924\u094D\u0924\u093E \u092A\u094D\u0930\u092E\u093E\u0923\u0928 \u0938\u0939\u093E\u092F\u0924\u093E\u0964"
    },
    category: "business_reg",
    icon: "Shield",
    delivery: "both",
    turnaround: { en: "Application filed within 24\u201348 hrs", hi: "24\u201348 \u0918\u0902\u091F\u0947 \u092E\u0947\u0902 \u0906\u0935\u0947\u0926\u0928 \u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E" },
    documents: [
      { en: "Business / NGO Registration & PAN", hi: "\u0935\u094D\u092F\u0935\u0938\u093E\u092F / NGO \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u0935 \u092A\u0948\u0928" },
      { en: "Letterhead & scope of work details", hi: "\u0932\u0947\u091F\u0930\u0939\u0947\u0921 \u090F\u0935\u0902 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0937\u0947\u0924\u094D\u0930 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["iso", "9001", "certification", "quality", "\u0906\u0908\u090F\u0938\u0913"]
  },
  // 7. Computer & IT Support
  {
    id: "computer-repair",
    name: { en: "Computer Repair & Assembling", hi: "\u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u0930\u093F\u092A\u0947\u092F\u0930 \u0935 \u0905\u0938\u0947\u0902\u092C\u0932\u093F\u0902\u0917" },
    shortDesc: {
      en: "Desktop & laptop hardware diagnostics, SSD/RAM upgrades, custom PC build & doorstep visit.",
      hi: "\u0921\u0947\u0938\u094D\u0915\u091F\u0949\u092A \u0935 \u0932\u0948\u092A\u091F\u0949\u092A \u0939\u093E\u0930\u094D\u0921\u0935\u0947\u092F\u0930 \u0930\u093F\u092A\u0947\u092F\u0930, SSD/RAM \u0905\u092A\u0917\u094D\u0930\u0947\u0921, \u0928\u092F\u093E PC \u0905\u0938\u0947\u0902\u092C\u0932 \u0914\u0930 \u0939\u094B\u092E \u0935\u093F\u091C\u093F\u091F\u0964"
    },
    category: "computer_it",
    icon: "Cpu",
    popular: true,
    delivery: "both",
    turnaround: { en: "Same-day diagnosis \xB7 Doorstep available", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u091C\u093E\u0902\u091A \xB7 \u0939\u094B\u092E \u0935\u093F\u091C\u093F\u091F \u0909\u092A\u0932\u092C\u094D\u0927" },
    documents: [
      { en: "Brief description of hardware issue or PC requirements", hi: "\u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u0938\u092E\u0938\u094D\u092F\u093E \u092F\u093E \u0928\u090F PC \u0915\u0940 \u0906\u0935\u0936\u094D\u092F\u0915\u0924\u093E \u0915\u093E \u0935\u093F\u0935\u0930\u0923" },
      { en: "Address & preferred visit time (for doorstep)", hi: "\u0939\u094B\u092E \u0935\u093F\u091C\u093F\u091F \u0939\u0947\u0924\u0941 \u092A\u0924\u093E \u0935 \u0909\u092A\u092F\u0941\u0915\u094D\u0924 \u0938\u092E\u092F" }
    ],
    keywords: ["computer", "repair", "assembling", "pc", "laptop", "hardware", "doorstep", "\u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930", "\u0930\u093F\u092A\u0947\u092F\u0930"]
  },
  {
    id: "software-installation",
    name: { en: "Software Installation & Care", hi: "\u0938\u0949\u092B\u094D\u091F\u0935\u0947\u092F\u0930 \u0907\u0902\u0938\u094D\u091F\u0949\u0932\u0947\u0936\u0928 \u0935 \u092E\u0947\u0902\u091F\u0947\u0928\u0947\u0902\u0938" },
    shortDesc: {
      en: "OS installation, printer/biometric drivers, office tools, antivirus & system optimization.",
      hi: "\u0935\u093F\u0902\u0921\u094B\u091C\u093C \u0938\u0947\u091F\u0905\u092A, \u092A\u094D\u0930\u093F\u0902\u091F\u0930/\u092C\u093E\u092F\u094B\u092E\u0947\u091F\u094D\u0930\u093F\u0915 \u0921\u094D\u0930\u093E\u0907\u0935\u0930, \u0911\u092B\u093F\u0938 \u091F\u0942\u0932, \u090F\u0902\u091F\u0940\u0935\u093E\u092F\u0930\u0938 \u0935 \u0938\u093F\u0938\u094D\u091F\u092E \u092E\u0947\u0902\u091F\u0947\u0928\u0947\u0902\u0938\u0964"
    },
    category: "computer_it",
    icon: "Settings",
    delivery: "both",
    turnaround: { en: "Same-day centre or home service", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u0915\u0947\u0902\u0926\u094D\u0930 \u092F\u093E \u0918\u0930 \u092A\u0930 \u0938\u0947\u0935\u093E" },
    documents: [
      { en: "System / Laptop with charger & software list needed", hi: "\u0932\u0948\u092A\u091F\u0949\u092A/\u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u0914\u0930 \u0906\u0935\u0936\u094D\u092F\u0915 \u0938\u0949\u092B\u094D\u091F\u0935\u0947\u092F\u0930 \u0915\u0940 \u0938\u0942\u091A\u0940" }
    ],
    keywords: ["software", "windows", "install", "driver", "antivirus", "maintenance", "\u0938\u0949\u092B\u094D\u091F\u0935\u0947\u092F\u0930"]
  },
  {
    id: "data-recovery",
    name: { en: "Professional Data Recovery", hi: "\u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932 \u0921\u0947\u091F\u093E \u0930\u093F\u0915\u0935\u0930\u0940" },
    shortDesc: {
      en: "Recovery of lost or deleted files, photos & documents from HDD, SSD, USB & SD cards.",
      hi: "\u0939\u093E\u0930\u094D\u0921 \u0921\u093F\u0938\u094D\u0915, SSD, \u092A\u0947\u0928 \u0921\u094D\u0930\u093E\u0907\u0935 \u0914\u0930 \u092E\u0947\u092E\u094B\u0930\u0940 \u0915\u093E\u0930\u094D\u0921 \u0938\u0947 \u0921\u093F\u0932\u0940\u091F \u0939\u0941\u0908 \u092B\u093E\u0907\u0932\u094B\u0902 \u0935 \u092B\u094B\u091F\u094B \u0915\u0940 \u0930\u093F\u0915\u0935\u0930\u0940\u0964"
    },
    category: "computer_it",
    icon: "HardDrive",
    delivery: "centre",
    turnaround: { en: "Assessment within 24 hours", hi: "24 \u0918\u0902\u091F\u0947 \u0915\u0947 \u092D\u0940\u0924\u0930 \u091C\u093E\u0902\u091A \u0930\u093F\u092A\u094B\u0930\u094D\u091F" },
    documents: [
      { en: "Affected drive / pen drive / memory card", hi: "\u092A\u094D\u0930\u092D\u093E\u0935\u093F\u0924 \u0939\u093E\u0930\u094D\u0921 \u0921\u093F\u0938\u094D\u0915 / \u092A\u0947\u0928 \u0921\u094D\u0930\u093E\u0907\u0935 / \u092E\u0947\u092E\u094B\u0930\u0940 \u0915\u093E\u0930\u094D\u0921" },
      { en: "Backup storage drive for recovered files", hi: "\u0930\u093F\u0915\u0935\u0930 \u0921\u0947\u091F\u093E \u0930\u0916\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u0921\u094D\u0930\u093E\u0907\u0935" }
    ],
    keywords: ["data", "recovery", "hard disk", "deleted", "files", "\u0921\u0947\u091F\u093E", "\u0930\u093F\u0915\u0935\u0930\u0940"]
  },
  // 8. Banking & Utility Services
  {
    id: "bill-payments-recharges",
    name: { en: "Electricity Bill & Recharges", hi: "\u092C\u093F\u091C\u0932\u0940 \u092C\u093F\u0932 \u092D\u0941\u0917\u0924\u093E\u0928 \u090F\u0935\u0902 \u0930\u093F\u091A\u093E\u0930\u094D\u091C" },
    shortDesc: {
      en: "NBPDCL electricity bill payment, mobile/DTH recharge, FASTag & instant printed receipts.",
      hi: "\u092C\u093F\u091C\u0932\u0940 \u092C\u093F\u0932 \u092D\u0941\u0917\u0924\u093E\u0928 (NBPDCL), \u092E\u094B\u092C\u093E\u0907\u0932/DTH \u0930\u093F\u091A\u093E\u0930\u094D\u091C, FASTag \u0935 \u0924\u0941\u0930\u0902\u0924 \u0930\u0938\u0940\u0926 \u0938\u0941\u0935\u093F\u0927\u093E\u0964"
    },
    category: "banking_utility",
    icon: "Receipt",
    delivery: "centre",
    turnaround: { en: "Instant confirmation & receipt", hi: "\u0924\u0941\u0930\u0902\u0924 \u092A\u0941\u0937\u094D\u091F\u093F \u090F\u0935\u0902 \u092A\u094D\u0930\u093F\u0902\u091F\u0947\u0921 \u0930\u0938\u0940\u0926" },
    documents: [
      { en: "Consumer / CA Number (for electricity bill)", hi: "\u0915\u0902\u091C\u094D\u092F\u0942\u092E\u0930 / CA \u0928\u0902\u092C\u0930 (\u092C\u093F\u091C\u0932\u0940 \u092C\u093F\u0932 \u0939\u0947\u0924\u0941)" },
      { en: "Mobile / DTH subscriber number", hi: "\u092E\u094B\u092C\u093E\u0907\u0932 / DTH \u0938\u092C\u094D\u0938\u0915\u094D\u0930\u093E\u0907\u092C\u0930 \u0928\u0902\u092C\u0930" }
    ],
    keywords: ["bill", "electricity", "bijli", "recharge", "dth", "fastag", "nbpdcl", "\u092C\u093F\u091C\u0932\u0940", "\u092C\u093F\u0932", "\u0930\u093F\u091A\u093E\u0930\u094D\u091C"]
  },
  {
    id: "banking-dbt-assistance",
    name: { en: "Banking KYC & DBT Seeding Help", hi: "\u092C\u0948\u0902\u0915 KYC \u090F\u0935\u0902 \u0906\u0927\u093E\u0930-DBT \u0938\u0940\u0921\u093F\u0902\u0917 \u0938\u0939\u093E\u092F\u0924\u093E" },
    shortDesc: {
      en: "NPCI Aadhaar-bank seeding status check, KYC form preparation & government subsidy guidance.",
      hi: "NPCI \u0906\u0927\u093E\u0930-\u092C\u0948\u0902\u0915 \u0938\u0940\u0921\u093F\u0902\u0917 \u0938\u094D\u091F\u0947\u091F\u0938 \u091C\u093E\u0902\u091A, KYC \u092B\u0949\u0930\u094D\u092E \u0924\u0948\u092F\u093E\u0930\u0940 \u0935 \u0938\u0930\u0915\u093E\u0930\u0940 \u0938\u092C\u094D\u0938\u093F\u0921\u0940 \u0938\u0939\u093E\u092F\u0924\u093E\u0964"
    },
    category: "banking_utility",
    icon: "Wallet",
    delivery: "centre",
    turnaround: { en: "Same-day check & form preparation", hi: "\u0909\u0938\u0940 \u0926\u093F\u0928 \u091C\u093E\u0902\u091A \u090F\u0935\u0902 \u092B\u0949\u0930\u094D\u092E \u0924\u0948\u092F\u093E\u0930\u0940" },
    documents: [
      { en: "Aadhaar Card & Bank Passbook", hi: "\u0906\u0927\u093E\u0930 \u0915\u093E\u0930\u094D\u0921 \u090F\u0935\u0902 \u092C\u0948\u0902\u0915 \u092A\u093E\u0938\u092C\u0941\u0915" },
      { en: "Mobile number linked with Aadhaar", hi: "\u0906\u0927\u093E\u0930 \u0938\u0947 \u0932\u093F\u0902\u0915 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930" }
    ],
    keywords: ["bank", "kyc", "dbt", "npci", "aadhaar seeding", "banking", "\u092C\u0948\u0902\u0915", "\u0916\u093E\u0924\u093E", "\u0938\u0940\u0921\u093F\u0902\u0917"]
  },
  {
    id: "insurance-utility-support",
    name: { en: "Utility & Ticket Booking Help", hi: "\u092F\u0942\u091F\u093F\u0932\u093F\u091F\u0940 \u090F\u0935\u0902 \u0911\u0928\u0932\u093E\u0907\u0928 \u091F\u093F\u0915\u091F \u0938\u0939\u093E\u092F\u0924\u093E" },
    shortDesc: {
      en: "Train/bus/flight ticket reservation printouts, LPG KYC & online utility applications.",
      hi: "\u0930\u0947\u0932/\u092C\u0938/\u092B\u094D\u0932\u093E\u0907\u091F \u091F\u093F\u0915\u091F \u092A\u094D\u0930\u093F\u0902\u091F \u0938\u0939\u093E\u092F\u0924\u093E, LPG KYC \u0935 \u0911\u0928\u0932\u093E\u0907\u0928 \u092F\u0942\u091F\u093F\u0932\u093F\u091F\u0940 \u0906\u0935\u0947\u0926\u0928\u0964"
    },
    category: "banking_utility",
    icon: "Globe",
    delivery: "centre",
    turnaround: { en: "Instant counter support", hi: "\u0915\u093E\u0909\u0902\u091F\u0930 \u092A\u0930 \u0924\u094D\u0935\u0930\u093F\u0924 \u0938\u0939\u093E\u092F\u0924\u093E" },
    documents: [
      { en: "Passenger ID / Consumer ID details", hi: "\u092F\u093E\u0924\u094D\u0930\u0940 \u092A\u0939\u091A\u093E\u0928 \u092A\u0924\u094D\u0930 / \u0915\u0902\u091C\u094D\u092F\u0942\u092E\u0930 \u0906\u0908\u0921\u0940 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: ["ticket", "train", "utility", "lpg", "booking", "\u091F\u093F\u0915\u091F", "\u092F\u0942\u091F\u093F\u0932\u093F\u091F\u0940"]
  },
  // 9. Media, Events & Promotion
  {
    id: "professional-photography",
    name: {
      en: "Professional Photography",
      hi: "\u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940 (Professional Photography)"
    },
    shortDesc: {
      en: "Studio & outdoor DSLR/mirrorless photography for portraits, families, products, school functions & corporate events with retouching.",
      hi: "\u092A\u094B\u0930\u094D\u091F\u094D\u0930\u0947\u091F, \u092A\u093E\u0930\u093F\u0935\u093E\u0930\u093F\u0915, \u092A\u094D\u0930\u094B\u0921\u0915\u094D\u091F, \u0938\u094D\u0915\u0942\u0932 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E \u0935 \u0915\u092E\u0930\u094D\u0936\u093F\u092F\u0932 \u0907\u0935\u0947\u0902\u091F\u094D\u0938 \u0915\u0947 \u0932\u093F\u090F \u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932 DSLR \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940 \u090F\u0935\u0902 \u0930\u0940\u091F\u091A\u093F\u0902\u0917\u0964"
    },
    category: "media_events",
    icon: "Camera",
    popular: true,
    delivery: "both",
    turnaround: { en: "Edited high-res delivery in 2\u20134 days", hi: "2\u20134 \u0926\u093F\u0928\u094B\u0902 \u092E\u0947\u0902 \u090F\u0921\u093F\u091F\u0947\u0921 \u0939\u093E\u0908-\u0930\u0947\u091C\u093C \u0921\u093F\u0932\u0940\u0935\u0930\u0940" },
    documents: [
      { en: "Shoot date, venue & photography style preference", hi: "\u0936\u0942\u091F \u0915\u0940 \u0924\u093F\u0925\u093F, \u0938\u094D\u0925\u093E\u0928 \u0935 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940 \u0936\u0948\u0932\u0940 \u0915\u093E \u0935\u093F\u0935\u0930\u0923" },
      { en: "Required print / album or digital copy count", hi: "\u0906\u0935\u0936\u094D\u092F\u0915 \u092A\u094D\u0930\u093F\u0902\u091F / \u090F\u0932\u094D\u092C\u092E \u092F\u093E \u0921\u093F\u091C\u093F\u091F\u0932 \u0915\u0949\u092A\u0940 \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: [
      "professional photography",
      "photography",
      "photoshoot",
      "dslr",
      "portrait",
      "studio",
      "photographer",
      "\u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940",
      "\u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940",
      "\u092B\u094B\u091F\u094B\u0936\u0942\u091F"
    ]
  },
  {
    id: "wedding-photography",
    name: {
      en: "Wedding Photography & Candid Shoots",
      hi: "\u0935\u0947\u0921\u093F\u0902\u0917 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940 \u090F\u0935\u0902 \u0915\u0948\u0902\u0921\u093F\u0921 \u0936\u0942\u091F (Wedding Photography)"
    },
    shortDesc: {
      en: "Complete traditional & candid wedding photography, pre-wedding shoots, Haldi/Mehendi/Tilak coverage & premium Karizma album design.",
      hi: "\u0938\u0902\u092A\u0942\u0930\u094D\u0923 \u092A\u093E\u0930\u0902\u092A\u0930\u093F\u0915 \u0935 \u0915\u0948\u0902\u0921\u093F\u0921 \u0936\u093E\u0926\u0940 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940, \u092A\u094D\u0930\u0940-\u0935\u0947\u0921\u093F\u0902\u0917 \u0936\u0942\u091F, \u0939\u0932\u094D\u0926\u0940/\u092E\u0947\u0939\u0902\u0926\u0940/\u0924\u093F\u0932\u0915 \u0915\u0935\u0930\u0947\u091C \u090F\u0935\u0902 \u092A\u094D\u0930\u0940\u092E\u093F\u092F\u092E \u0915\u0930\u093F\u0936\u094D\u092E\u093E \u090F\u0932\u094D\u092C\u092E \u0921\u093F\u091C\u093C\u093E\u0907\u0928\u0964"
    },
    category: "media_events",
    icon: "Image",
    popular: true,
    delivery: "doorstep",
    turnaround: { en: "Advance wedding date booking", hi: "\u0936\u093E\u0926\u0940 \u0924\u093F\u0925\u093F \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0905\u0917\u094D\u0930\u093F\u092E \u092C\u0941\u0915\u093F\u0902\u0917" },
    documents: [
      { en: "Wedding ceremonies schedule (Tilak, Haldi, Baraat, Reception)", hi: "\u0935\u093F\u0935\u093E\u0939 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E \u0938\u0942\u091A\u0940 (\u0924\u093F\u0932\u0915, \u0939\u0932\u094D\u0926\u0940, \u092C\u093E\u0930\u093E\u0924, \u0930\u093F\u0938\u0947\u092A\u094D\u0936\u0928)" },
      { en: "Venue address & preferred album / print package", hi: "\u0906\u092F\u094B\u091C\u0928 \u0938\u094D\u0925\u0932 \u0915\u093E \u092A\u0924\u093E \u0935 \u092A\u0938\u0902\u0926\u0940\u0926\u093E \u090F\u0932\u094D\u092C\u092E \u092A\u0948\u0915\u0947\u091C" }
    ],
    keywords: [
      "wedding photography",
      "wedding",
      "shadi",
      "shaadi",
      "candid",
      "pre-wedding",
      "album",
      "karizma",
      "photographer",
      "\u0935\u0947\u0921\u093F\u0902\u0917 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940",
      "\u0936\u093E\u0926\u0940 \u092B\u094B\u091F\u094B\u0917\u094D\u0930\u093E\u092B\u0940",
      "\u0935\u093F\u0935\u093E\u0939",
      "\u0915\u0948\u0902\u0921\u093F\u0921",
      "\u090F\u0932\u094D\u092C\u092E"
    ]
  },
  {
    id: "videography-video-mixing",
    name: {
      en: "Professional Videography & Video Mixing",
      hi: "\u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932 \u0935\u0940\u0921\u093F\u092F\u094B\u0917\u094D\u0930\u093E\u092B\u0940 \u090F\u0935\u0902 \u0935\u0940\u0921\u093F\u092F\u094B \u092E\u093F\u0915\u094D\u0938\u093F\u0902\u0917"
    },
    shortDesc: {
      en: "HD/4K wedding, cultural, school & commercial videography with cinematic video mixing, titles & colour grading.",
      hi: "\u0936\u093E\u0926\u0940, \u0938\u093E\u0902\u0938\u094D\u0915\u0943\u0924\u093F\u0915, \u0938\u094D\u0915\u0942\u0932 \u0935 \u0915\u092E\u0930\u094D\u0936\u093F\u092F\u0932 \u0906\u092F\u094B\u091C\u0928\u094B\u0902 \u0915\u0940 HD/4K \u0935\u0940\u0921\u093F\u092F\u094B\u0917\u094D\u0930\u093E\u092B\u0940, \u0938\u093F\u0928\u0947\u092E\u0948\u091F\u093F\u0915 \u0935\u0940\u0921\u093F\u092F\u094B \u092E\u093F\u0915\u094D\u0938\u093F\u0902\u0917, \u091F\u093E\u0907\u091F\u0932 \u0935 \u0915\u0932\u0930 \u0917\u094D\u0930\u0947\u0921\u093F\u0902\u0917\u0964"
    },
    category: "media_events",
    icon: "Video",
    popular: true,
    delivery: "both",
    turnaround: { en: "Custom shoot & editing schedule", hi: "\u0907\u0935\u0947\u0902\u091F \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0936\u0942\u091F \u0935 \u090F\u0921\u093F\u091F\u093F\u0902\u0917 \u0938\u092E\u092F" },
    documents: [
      { en: "Event date, venue & duration details", hi: "\u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E \u0915\u0940 \u0924\u093F\u0925\u093F, \u0938\u094D\u0925\u093E\u0928 \u0935 \u0938\u092E\u092F \u0905\u0935\u0927\u093F" },
      { en: "Raw footage / memory card (for mixing-only orders)", hi: "\u0930\u0949 \u092B\u0941\u091F\u0947\u091C / \u092E\u0947\u092E\u094B\u0930\u0940 \u0915\u093E\u0930\u094D\u0921 (\u0915\u0947\u0935\u0932 \u092E\u093F\u0915\u094D\u0938\u093F\u0902\u0917 \u0911\u0930\u094D\u0921\u0930 \u0939\u0947\u0924\u0941)" }
    ],
    keywords: [
      "videography",
      "video mixing",
      "video editing",
      "wedding video",
      "cinematic",
      "shoot",
      "mixing",
      "\u0935\u0940\u0921\u093F\u092F\u094B\u0917\u094D\u0930\u093E\u092B\u0940",
      "\u0935\u0940\u0921\u093F\u092F\u094B \u092E\u093F\u0915\u094D\u0938\u093F\u0902\u0917",
      "\u090F\u0921\u093F\u091F\u093F\u0902\u0917",
      "\u0936\u093E\u0926\u0940 \u0935\u0940\u0921\u093F\u092F\u094B"
    ]
  },
  {
    id: "event-management",
    name: {
      en: "Event Management & Program Coordination",
      hi: "\u0907\u0935\u0947\u0902\u091F \u092E\u0948\u0928\u0947\u091C\u092E\u0947\u0902\u091F \u090F\u0935\u0902 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E \u0938\u0902\u091A\u093E\u0932\u0928"
    },
    shortDesc: {
      en: "Complete planning, stage & media coordination for weddings, seminars, cultural shows, school events & launches.",
      hi: "\u0936\u093E\u0926\u0940 \u0938\u092E\u093E\u0930\u094B\u0939, \u0938\u0947\u092E\u093F\u0928\u093E\u0930, \u0938\u093E\u0902\u0938\u094D\u0915\u0943\u0924\u093F\u0915 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E, \u0938\u094D\u0915\u0942\u0932 \u092B\u0902\u0915\u094D\u0936\u0928 \u0935 \u0926\u0941\u0915\u093E\u0928 \u0936\u0941\u092D\u093E\u0930\u0902\u092D \u0915\u093E \u0938\u0902\u092A\u0942\u0930\u094D\u0923 \u092A\u094D\u0930\u092C\u0902\u0927\u0928 \u090F\u0935\u0902 \u092E\u0940\u0921\u093F\u092F\u093E \u0938\u092E\u0928\u094D\u0935\u092F\u0964"
    },
    category: "media_events",
    icon: "Clapperboard",
    delivery: "doorstep",
    turnaround: { en: "Advance booking recommended", hi: "\u0905\u0917\u094D\u0930\u093F\u092E \u092C\u0941\u0915\u093F\u0902\u0917 \u0905\u0928\u0941\u0936\u0902\u0938\u093F\u0924" },
    documents: [
      { en: "Event type, date, guest count & venue location", hi: "\u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E \u0915\u093E \u092A\u094D\u0930\u0915\u093E\u0930, \u0924\u093F\u0925\u093F, \u0938\u094D\u0925\u093E\u0928 \u0935 \u0905\u0924\u093F\u0925\u093F \u0938\u0902\u0916\u094D\u092F\u093E" },
      { en: "Stage, audio-visual & coverage requirements", hi: "\u092E\u0902\u091A, \u0911\u0921\u093F\u092F\u094B-\u0935\u093F\u091C\u0941\u0905\u0932 \u0935 \u0915\u0935\u0930\u0947\u091C \u0906\u0935\u0936\u094D\u092F\u0915\u0924\u093E\u090F\u0902" }
    ],
    keywords: [
      "event",
      "event management",
      "wedding",
      "stage",
      "program",
      "function",
      "coordination",
      "\u0907\u0935\u0947\u0902\u091F",
      "\u0907\u0935\u0947\u0902\u091F \u092E\u0948\u0928\u0947\u091C\u092E\u0947\u0902\u091F",
      "\u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E",
      "\u0938\u092E\u093E\u0930\u094B\u0939"
    ]
  },
  {
    id: "podcasting-broadcasting",
    name: {
      en: "Podcasting & Live Broadcasting",
      hi: "\u092A\u0949\u0921\u0915\u093E\u0938\u094D\u091F\u093F\u0902\u0917 \u090F\u0935\u0902 \u0932\u093E\u0907\u0935 \u092C\u094D\u0930\u0949\u0921\u0915\u093E\u0938\u094D\u091F\u093F\u0902\u0917"
    },
    shortDesc: {
      en: "Audio-video podcast production, voice recording, interview shoots & YouTube/Facebook live broadcasting setup.",
      hi: "\u0911\u0921\u093F\u092F\u094B-\u0935\u0940\u0921\u093F\u092F\u094B \u092A\u0949\u0921\u0915\u093E\u0938\u094D\u091F \u0930\u093F\u0915\u0949\u0930\u094D\u0921\u093F\u0902\u0917, \u0907\u0902\u091F\u0930\u0935\u094D\u092F\u0942 \u0936\u0942\u091F, \u0935\u0949\u092F\u0938 \u092A\u094D\u0930\u094B\u0921\u0915\u094D\u0936\u0928 \u090F\u0935\u0902 YouTube/Facebook \u0932\u093E\u0907\u0935 \u092C\u094D\u0930\u0949\u0921\u0915\u093E\u0938\u094D\u091F\u093F\u0902\u0917 \u0938\u0947\u091F\u0905\u092A\u0964"
    },
    category: "media_events",
    icon: "Radio",
    delivery: "both",
    turnaround: { en: "Scheduled studio or on-site session", hi: "\u0928\u093F\u0930\u094D\u0927\u093E\u0930\u093F\u0924 \u0938\u094D\u091F\u0942\u0921\u093F\u092F\u094B \u092F\u093E \u0911\u0928-\u0938\u093E\u0907\u091F \u0938\u0947\u0936\u0928" },
    documents: [
      { en: "Topic, episode format or live stream schedule", hi: "\u0935\u093F\u0937\u092F, \u090F\u092A\u093F\u0938\u094B\u0921 \u092B\u0949\u0930\u094D\u092E\u0947\u091F \u092F\u093E \u0932\u093E\u0907\u0935 \u0938\u094D\u091F\u094D\u0930\u0940\u092E \u0938\u092E\u092F" },
      { en: "Channel / page access details (for live broadcast)", hi: "\u0932\u093E\u0907\u0935 \u092A\u094D\u0930\u0938\u093E\u0930\u0923 \u0939\u0947\u0924\u0941 \u091A\u0948\u0928\u0932 / \u092A\u0947\u091C \u0935\u093F\u0935\u0930\u0923" }
    ],
    keywords: [
      "podcast",
      "podcasting",
      "prodcasting",
      "broadcasting",
      "live stream",
      "youtube live",
      "audio",
      "interview",
      "\u092A\u0949\u0921\u0915\u093E\u0938\u094D\u091F",
      "\u092A\u0949\u0921\u0915\u093E\u0938\u094D\u091F\u093F\u0902\u0917",
      "\u092C\u094D\u0930\u0949\u0921\u0915\u093E\u0938\u094D\u091F\u093F\u0902\u0917",
      "\u0932\u093E\u0907\u0935"
    ]
  },
  {
    id: "advertising-promotion",
    name: {
      en: "Advertising & Digital Promotion",
      hi: "\u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u090F\u0935\u0902 \u0921\u093F\u091C\u093F\u091F\u0932 \u092A\u094D\u0930\u092E\u094B\u0936\u0928"
    },
    shortDesc: {
      en: "Local business advertising, promotional video ads, reels, flex/poster design & social media brand promotion.",
      hi: "\u0938\u094D\u0925\u093E\u0928\u0940\u092F \u0935\u094D\u092F\u0935\u0938\u093E\u092F \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928, \u092A\u094D\u0930\u094B\u092E\u094B \u0935\u0940\u0921\u093F\u092F\u094B \u0910\u0921, \u0930\u0940\u0932, \u092A\u094B\u0938\u094D\u091F\u0930/\u092C\u0948\u0928\u0930 \u0921\u093F\u091C\u093C\u093E\u0907\u0928 \u090F\u0935\u0902 \u0938\u094B\u0936\u0932 \u092E\u0940\u0921\u093F\u092F\u093E \u092C\u094D\u0930\u093E\u0902\u0921 \u092A\u094D\u0930\u092E\u094B\u0936\u0928\u0964"
    },
    category: "media_events",
    icon: "Megaphone",
    delivery: "both",
    turnaround: { en: "Campaign creatives ready in 1\u20133 days", hi: "1\u20133 \u0926\u093F\u0928\u094B\u0902 \u092E\u0947\u0902 \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u0915\u094D\u0930\u093F\u090F\u091F\u093F\u0935 \u0924\u0948\u092F\u093E\u0930" },
    documents: [
      { en: "Business / brand name, logo & offer details", hi: "\u0935\u094D\u092F\u0935\u0938\u093E\u092F / \u092C\u094D\u0930\u093E\u0902\u0921 \u0915\u093E \u0928\u093E\u092E, \u0932\u094B\u0917\u094B \u0935 \u0911\u092B\u0930 \u0935\u093F\u0935\u0930\u0923" },
      { en: "Target audience, contact info & preferred platforms", hi: "\u0932\u0915\u094D\u0937\u093F\u0924 \u0915\u094D\u0937\u0947\u0924\u094D\u0930, \u0938\u0902\u092A\u0930\u094D\u0915 \u091C\u093E\u0928\u0915\u093E\u0930\u0940 \u0935 \u092A\u094D\u0932\u0947\u091F\u092B\u0949\u0930\u094D\u092E \u092A\u0938\u0902\u0926" }
    ],
    keywords: [
      "advertising",
      "advertisement",
      "promotion",
      "permossion",
      "marketing",
      "branding",
      "reel",
      "poster",
      "ads",
      "\u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928",
      "\u092A\u094D\u0930\u092E\u094B\u0936\u0928",
      "\u092E\u093E\u0930\u094D\u0915\u0947\u091F\u093F\u0902\u0917",
      "\u092C\u094D\u0930\u093E\u0902\u0921\u093F\u0902\u0917"
    ]
  }
];
var POPULAR_SERVICES = SERVICES.filter((s) => s.popular);

// src/data/pricingMaster.ts
var INITIAL_PRICING_TIMESTAMP = "2026-01-01T00:00:00.000Z";
var ORDER_STATUS_FLOW = [
  {
    id: "booking_received",
    label: { en: "Booking Received", hi: "\u092C\u0941\u0915\u093F\u0902\u0917 \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0939\u0941\u0908" },
    shortDesc: {
      en: "Request logged with Booking ID at NEHA ENTERPRISE desk.",
      hi: "\u092C\u0941\u0915\u093F\u0902\u0917 \u0906\u0908\u0921\u0940 \u0915\u0947 \u0938\u093E\u0925 \u0928\u0947\u0939\u093E \u090F\u0902\u091F\u0930\u092A\u094D\u0930\u093E\u0907\u091C \u0921\u0947\u0938\u094D\u0915 \u092A\u0930 \u0905\u0928\u0941\u0930\u094B\u0927 \u0926\u0930\u094D\u091C \u0939\u0941\u0906\u0964"
    }
  },
  {
    id: "price_confirmed",
    label: { en: "Price Confirmed", hi: "\u092E\u0942\u0932\u094D\u092F \u0915\u0940 \u092A\u0941\u0937\u094D\u091F\u093F \u0939\u0941\u0908" },
    shortDesc: {
      en: "Service charge, govt fee & pickup/delivery charge verified.",
      hi: "\u0938\u0947\u0935\u093E \u0936\u0941\u0932\u094D\u0915, \u0938\u0930\u0915\u093E\u0930\u0940 \u0936\u0941\u0932\u094D\u0915 \u0935 \u092A\u093F\u0915\u0905\u092A/\u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0936\u0941\u0932\u094D\u0915 \u0915\u0940 \u092A\u0941\u0937\u094D\u091F\u093F \u0939\u0941\u0908\u0964"
    }
  },
  {
    id: "documents_received",
    label: { en: "Documents Received", hi: "\u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0939\u0941\u090F" },
    shortDesc: {
      en: "Required documents received at shop or via home pickup.",
      hi: "\u0906\u0935\u0936\u094D\u092F\u0915 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u0926\u0941\u0915\u093E\u0928 \u092F\u093E \u0939\u094B\u092E \u092A\u093F\u0915\u0905\u092A \u0926\u094D\u0935\u093E\u0930\u093E \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0939\u0941\u090F\u0964"
    }
  },
  {
    id: "work_in_progress",
    label: { en: "Work in Progress", hi: "\u0915\u093E\u0930\u094D\u092F \u092A\u094D\u0930\u0917\u0924\u093F \u092A\u0930 \u0939\u0948" },
    shortDesc: {
      en: "Application filing, printing, or technical service underway.",
      hi: "\u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928, \u092A\u094D\u0930\u093F\u0902\u091F\u093F\u0902\u0917 \u092F\u093E \u0924\u0915\u0928\u0940\u0915\u0940 \u0938\u0947\u0935\u093E \u0915\u093E\u0930\u094D\u092F \u092A\u094D\u0930\u0917\u0924\u093F \u092A\u0930 \u0939\u0948\u0964"
    }
  },
  {
    id: "completed",
    label: { en: "Completed", hi: "\u0915\u093E\u0930\u094D\u092F \u092A\u0942\u0930\u094D\u0923 \u0939\u0941\u0906" },
    shortDesc: {
      en: "Work completed and verified for quality & accuracy.",
      hi: "\u0938\u0947\u0935\u093E \u0915\u093E\u0930\u094D\u092F \u092A\u0942\u0930\u094D\u0923 \u0939\u0941\u0906 \u0914\u0930 \u0917\u0941\u0923\u0935\u0924\u094D\u0924\u093E \u091C\u093E\u0902\u091A \u0915\u0940 \u0917\u0908\u0964"
    }
  },
  {
    id: "ready_for_handover",
    label: { en: "Ready for Pickup/Delivery", hi: "\u092A\u093F\u0915\u0905\u092A / \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0915\u0947 \u0932\u093F\u090F \u0924\u0948\u092F\u093E\u0930" },
    shortDesc: {
      en: "Ready for shop collection or scheduled doorstep delivery.",
      hi: "\u0926\u0941\u0915\u093E\u0928 \u0938\u0947 \u0938\u0902\u0917\u094D\u0930\u0939 \u092F\u093E \u0939\u094B\u092E \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0915\u0947 \u0932\u093F\u090F \u0924\u0948\u092F\u093E\u0930\u0964"
    }
  },
  {
    id: "delivered",
    label: { en: "Delivered", hi: "\u0921\u093F\u0932\u0940\u0935\u0930 \u0915\u093F\u092F\u093E \u0917\u092F\u093E" },
    shortDesc: {
      en: "Final documents/prints handed over to the customer.",
      hi: "\u0905\u0902\u0924\u093F\u092E \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C/\u092A\u094D\u0930\u093F\u0902\u091F \u0917\u094D\u0930\u093E\u0939\u0915 \u0915\u094B \u0938\u094C\u0902\u092A \u0926\u093F\u090F \u0917\u090F\u0964"
    }
  },
  {
    id: "closed",
    label: { en: "Closed", hi: "\u092A\u0942\u0930\u094D\u0923 \u090F\u0935\u0902 \u092C\u0902\u0926" },
    shortDesc: {
      en: "Order completed, payment settled, and ticket closed.",
      hi: "\u0911\u0930\u094D\u0921\u0930 \u092A\u0942\u0930\u094D\u0923, \u092D\u0941\u0917\u0924\u093E\u0928 \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0914\u0930 \u091F\u093F\u0915\u091F \u092C\u0902\u0926 \u0915\u093F\u092F\u093E \u0917\u092F\u093E\u0964"
    }
  }
];
var FULFILLMENT_OPTIONS = [
  {
    id: "visit_shop",
    label: { en: "Visit Our Shop", hi: "\u0926\u0941\u0915\u093E\u0928 \u092A\u0930 \u0906\u090F\u0902" },
    desc: {
      en: "Bring documents & collect at NEHA ENTERPRISE, Laukaha",
      hi: "\u0928\u0947\u0939\u093E \u090F\u0902\u091F\u0930\u092A\u094D\u0930\u093E\u0907\u091C, \u0932\u094C\u0915\u0939\u093E \u0915\u0947\u0902\u0926\u094D\u0930 \u092A\u0930 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u0932\u093E\u090F\u0902 \u0935 \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0915\u0930\u0947\u0902"
    },
    requiresAddress: false
  },
  {
    id: "home_pickup",
    label: { en: "Home Pickup", hi: "\u0939\u094B\u092E \u092A\u093F\u0915\u0905\u092A" },
    desc: {
      en: "Our representative collects documents from your address",
      hi: "\u0939\u092E\u093E\u0930\u0947 \u092A\u094D\u0930\u0924\u093F\u0928\u093F\u0927\u093F \u0906\u092A\u0915\u0947 \u092A\u0924\u0947 \u0938\u0947 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u0938\u0902\u0917\u094D\u0930\u0939 \u0915\u0930\u0947\u0902\u0917\u0947"
    },
    requiresAddress: true
  },
  {
    id: "home_delivery",
    label: { en: "Home Delivery", hi: "\u0939\u094B\u092E \u0921\u093F\u0932\u0940\u0935\u0930\u0940" },
    desc: {
      en: "Completed prints / documents delivered to your doorstep",
      hi: "\u092A\u0942\u0930\u094D\u0923 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C / \u092A\u094D\u0930\u093F\u0902\u091F \u0906\u092A\u0915\u0947 \u092A\u0924\u0947 \u092A\u0930 \u0921\u093F\u0932\u0940\u0935\u0930 \u0915\u093F\u090F \u091C\u093E\u090F\u0902\u0917\u0947"
    },
    requiresAddress: true
  },
  {
    id: "home_pickup_delivery",
    label: { en: "Home Pickup + Home Delivery", hi: "\u0939\u094B\u092E \u092A\u093F\u0915\u0905\u092A + \u0939\u094B\u092E \u0921\u093F\u0932\u0940\u0935\u0930\u0940" },
    desc: {
      en: "Complete doorstep document collection & final delivery",
      hi: "\u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u092A\u093F\u0915\u0905\u092A \u0914\u0930 \u092A\u0942\u0930\u094D\u0923 \u0915\u093E\u0930\u094D\u092F \u0915\u0940 \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0926\u094B\u0928\u094B\u0902 \u0918\u0930 \u092A\u0930"
    },
    requiresAddress: true
  }
];
var PAYMENT_METHODS = [
  {
    id: "shop_cash",
    label: { en: "Pay at Shop \u2013 Cash", hi: "\u0926\u0941\u0915\u093E\u0928 \u092A\u0930 \u092D\u0941\u0917\u0924\u093E\u0928 \u2013 \u0928\u0915\u0926 (Cash)" },
    channel: "shop",
    instrument: "cash"
  },
  {
    id: "shop_upi",
    label: { en: "Pay at Shop \u2013 UPI", hi: "\u0926\u0941\u0915\u093E\u0928 \u092A\u0930 \u092D\u0941\u0917\u0924\u093E\u0928 \u2013 UPI" },
    channel: "shop",
    instrument: "upi"
  },
  {
    id: "doorstep_cash",
    label: { en: "Pay at Doorstep \u2013 Cash", hi: "\u0921\u094B\u0930\u0938\u094D\u091F\u0947\u092A \u092A\u0930 \u092D\u0941\u0917\u0924\u093E\u0928 \u2013 \u0928\u0915\u0926 (Cash)" },
    channel: "doorstep",
    instrument: "cash"
  },
  {
    id: "doorstep_upi",
    label: { en: "Pay at Doorstep \u2013 UPI", hi: "\u0921\u094B\u0930\u0938\u094D\u091F\u0947\u092A \u092A\u0930 \u092D\u0941\u0917\u0924\u093E\u0928 \u2013 UPI" },
    channel: "doorstep",
    instrument: "upi"
  }
];
var PAYMENT_STATUS_LABELS = {
  pending: { en: "Pending", hi: "\u0932\u0902\u092C\u093F\u0924 (Pending)" },
  paid: { en: "Paid", hi: "\u092D\u0941\u0917\u0924\u093E\u0928 \u092A\u0942\u0930\u094D\u0923 (Paid)" },
  partially_paid: { en: "Partially Paid", hi: "\u0906\u0902\u0936\u093F\u0915 \u092D\u0941\u0917\u0924\u093E\u0928 (Partially Paid)" },
  refunded: { en: "Refunded", hi: "\u0930\u093F\u092B\u0902\u0921 \u0915\u093F\u092F\u093E \u0917\u092F\u093E (Refunded)" }
};
var PRICING_TYPE_LABELS = {
  fixed: { en: "Fixed Price", hi: "\u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u092E\u0942\u0932\u094D\u092F (Fixed)" },
  starting: { en: "Starting Price", hi: "\u0936\u0941\u0930\u0941\u0906\u0924\u0940 \u092E\u0942\u0932\u094D\u092F (Starting)" },
  custom_quotation: { en: "Custom Quotation", hi: "\u0915\u0938\u094D\u091F\u092E \u0915\u094B\u091F\u0947\u0936\u0928" }
};
var PRICING_STATUS_LABELS = {
  not_finalized: { en: "Price Not Finalized", hi: "\u092E\u0942\u0932\u094D\u092F \u0905\u092D\u0940 \u0924\u092F \u0928\u0939\u0940\u0902" },
  draft: { en: "Draft (Admin Only)", hi: "\u0921\u094D\u0930\u093E\u092B\u094D\u091F (\u0915\u0947\u0935\u0932 \u090F\u0921\u092E\u093F\u0928)" },
  pending_approval: { en: "Pending Approval", hi: "\u0938\u094D\u0935\u0940\u0915\u0943\u0924\u093F \u0932\u0902\u092C\u093F\u0924" },
  approved: { en: "Approved", hi: "\u0938\u094D\u0935\u0940\u0915\u0943\u0924 (Approved)" },
  published: { en: "Published Live", hi: "\u0932\u093E\u0907\u0935 \u092A\u094D\u0930\u0915\u093E\u0936\u093F\u0924 (Published)" }
};
var DELIVERY_UNCONFIRMED_MESSAGE = {
  en: "Charge will be confirmed by our team before booking confirmation.",
  hi: "\u092C\u0941\u0915\u093F\u0902\u0917 \u0915\u0928\u094D\u092B\u0930\u094D\u092E \u0939\u094B\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0939\u092E\u093E\u0930\u0940 \u091F\u0940\u092E \u0926\u094D\u0935\u093E\u0930\u093E \u0936\u0941\u0932\u094D\u0915 \u0915\u0940 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0940 \u091C\u093E\u090F\u0917\u0940\u0964"
};
function computeCustomerPrice(serviceCharge, govtFee, additionalCharges) {
  if (serviceCharge === null) return null;
  const safeService = Math.max(0, Number(serviceCharge) || 0);
  const safeGovt = govtFee !== null ? Math.max(0, Number(govtFee) || 0) : 0;
  const safeExtra = Math.max(0, Number(additionalCharges) || 0);
  return safeService + safeGovt + safeExtra;
}
function isLiveApprovedStatus(status) {
  return status === "approved" || status === "published";
}
function isPublishedLiveStatus(status) {
  return status === "published";
}
function createInitialDeliveryRates() {
  return {
    homePickupCharge: null,
    homeDeliveryCharge: null,
    pickupAndDeliveryCharge: null,
    status: "not_finalized",
    updatedAt: INITIAL_PRICING_TIMESTAMP,
    history: []
  };
}
var MULTI_VARIANT_SERVICES = {
  photocopy: [
    {
      id: "photocopy-bw-print",
      serviceId: "photocopy",
      itemName: { en: "B&W Print", hi: "\u092C\u094D\u0932\u0948\u0915 \u090F\u0902\u0921 \u0935\u094D\u0939\u093E\u0907\u091F \u092A\u094D\u0930\u093F\u0902\u091F (B&W Print)" },
      unitLabel: { en: "Per Page", hi: "\u092A\u094D\u0930\u0924\u093F \u092A\u0947\u091C" },
      serviceCharge: 10,
      pricingType: "fixed",
      notes: "Initial proposed draft rate (\u20B910) \u2014 pending admin approval before publishing."
    },
    {
      id: "photocopy-colour-print",
      serviceId: "photocopy",
      itemName: { en: "Colour Print", hi: "\u0915\u0932\u0930 \u092A\u094D\u0930\u093F\u0902\u091F (Colour Print)" },
      unitLabel: { en: "Per Page", hi: "\u092A\u094D\u0930\u0924\u093F \u092A\u0947\u091C" },
      serviceCharge: 20,
      pricingType: "fixed",
      notes: "Initial proposed draft rate (\u20B920) \u2014 pending admin approval before publishing."
    },
    {
      id: "photocopy-single-side",
      serviceId: "photocopy",
      itemName: { en: "Photocopy Single Side", hi: "\u092B\u094B\u091F\u094B\u0915\u0949\u092A\u0940 (\u0938\u093F\u0902\u0917\u0932 \u0938\u093E\u0907\u0921)" },
      unitLabel: { en: "Per Side", hi: "\u092A\u094D\u0930\u0924\u093F \u0938\u093E\u0907\u0921" },
      serviceCharge: 3,
      pricingType: "fixed",
      notes: "Initial proposed draft rate (\u20B93) \u2014 pending admin approval before publishing."
    },
    {
      id: "photocopy-both-side",
      serviceId: "photocopy",
      itemName: { en: "Photocopy Both Side", hi: "\u092B\u094B\u091F\u094B\u0915\u0949\u092A\u0940 (\u0926\u094B\u0928\u094B\u0902 \u0924\u0930\u092B)" },
      unitLabel: { en: "Per Sheet", hi: "\u092A\u094D\u0930\u0924\u093F \u0936\u0940\u091F" },
      serviceCharge: 5,
      pricingType: "fixed",
      notes: "Initial proposed draft rate (\u20B95) \u2014 pending admin approval before publishing."
    }
  ],
  "passport-photo": [
    {
      id: "passport-photo-12",
      serviceId: "passport-photo",
      itemName: { en: "Passport Photo (12 Copies)", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B (12 \u0915\u0949\u092A\u0940)" },
      unitLabel: { en: "12 Copies Pack", hi: "12 \u0915\u0949\u092A\u0940 \u0938\u0947\u091F" },
      serviceCharge: 50,
      pricingType: "fixed",
      notes: "Initial proposed draft rate (\u20B950) \u2014 pending admin approval before publishing."
    },
    {
      id: "passport-photo-6",
      serviceId: "passport-photo",
      itemName: { en: "Passport Photo (6 Copies)", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u092B\u094B\u091F\u094B (6 \u0915\u0949\u092A\u0940)" },
      unitLabel: { en: "6 Copies Pack", hi: "6 \u0915\u0949\u092A\u0940 \u0938\u0947\u091F" },
      serviceCharge: 30,
      pricingType: "fixed",
      notes: "Initial proposed draft rate (\u20B930) \u2014 pending admin approval before publishing."
    }
  ]
};
var SINGLE_SERVICE_DRAFT_SEEDS = {
  lamination: {
    itemName: { en: "A4 Lamination", hi: "A4 \u0932\u0948\u092E\u093F\u0928\u0947\u0936\u0928" },
    unitLabel: { en: "Per Sheet", hi: "\u092A\u094D\u0930\u0924\u093F \u0936\u0940\u091F" },
    serviceCharge: 25,
    pricingType: "fixed",
    notes: "Initial proposed draft rate (\u20B925) \u2014 pending admin approval before publishing."
  },
  "online-exam-forms": {
    itemName: { en: "Online Form Filling", hi: "\u0911\u0928\u0932\u093E\u0907\u0928 \u092B\u0949\u0930\u094D\u092E \u092D\u0930\u0928\u093E (Online Form Filling)" },
    unitLabel: { en: "Per Application", hi: "\u092A\u094D\u0930\u0924\u093F \u0906\u0935\u0947\u0926\u0928" },
    serviceCharge: 100,
    govtFeeApplicable: true,
    govtFeeNote: {
      en: "+ Actual Government / Exam Form Fee as applicable on official portal",
      hi: "+ \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092A\u094B\u0930\u094D\u091F\u0932 \u0905\u0928\u0941\u0938\u093E\u0930 \u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0938\u0930\u0915\u093E\u0930\u0940 / \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u092B\u0949\u0930\u094D\u092E \u0936\u0941\u0932\u094D\u0915"
    },
    pricingType: "starting",
    notes: "Initial proposed draft rate (\u20B9100 + Government/Form Fee) \u2014 pending admin approval."
  },
  "pan-card": {
    itemName: { en: "PAN Work", hi: "\u092A\u0948\u0928 \u0915\u093E\u0930\u094D\u0921 \u0915\u093E\u0930\u094D\u092F (PAN Work)" },
    unitLabel: { en: "Per Application", hi: "\u092A\u094D\u0930\u0924\u093F \u0906\u0935\u0947\u0926\u0928" },
    serviceCharge: 200,
    pricingType: "fixed",
    notes: "Initial proposed draft rate (\u20B9200) \u2014 pending admin approval before publishing."
  },
  "dakhil-kharij": {
    itemName: { en: "Dakhil Kharij", hi: "\u0926\u093E\u0916\u093F\u0932 \u0916\u093E\u0930\u093F\u091C (Dakhil Kharij)" },
    unitLabel: { en: "Per Case", hi: "\u092A\u094D\u0930\u0924\u093F \u0906\u0935\u0947\u0926\u0928" },
    serviceCharge: 200,
    pricingType: "fixed",
    notes: "Initial proposed draft rate (\u20B9200) \u2014 pending admin approval before publishing."
  },
  gst: {
    itemName: { en: "GST Registration & Filing (GST / ITR)", hi: "GST \u092A\u0902\u091C\u0940\u0915\u0930\u0923 \u0935 \u092B\u093E\u0907\u0932\u093F\u0902\u0917 (GST / ITR)" },
    unitLabel: { en: "Per Filing / Registration", hi: "\u092A\u094D\u0930\u0924\u093F \u092A\u0902\u091C\u0940\u0915\u0930\u0923 / \u0930\u093F\u091F\u0930\u094D\u0928" },
    serviceCharge: 1200,
    pricingType: "starting",
    notes: "Initial proposed draft rate (\u20B91,200) \u2014 pending admin approval before publishing."
  },
  itr: {
    itemName: { en: "ITR Filing (GST / ITR)", hi: "\u0906\u092F\u0915\u0930 \u0930\u093F\u091F\u0930\u094D\u0928 \u092B\u093E\u0907\u0932\u093F\u0902\u0917 (GST / ITR)" },
    unitLabel: { en: "Per Return", hi: "\u092A\u094D\u0930\u0924\u093F \u0930\u093F\u091F\u0930\u094D\u0928" },
    serviceCharge: 1200,
    pricingType: "starting",
    notes: "Initial proposed draft rate (\u20B91,200) \u2014 pending admin approval before publishing."
  },
  passport: {
    itemName: { en: "Passport Application", hi: "\u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u0906\u0935\u0947\u0926\u0928 (Passport Application)" },
    unitLabel: { en: "Per Application", hi: "\u092A\u094D\u0930\u0924\u093F \u0906\u0935\u0947\u0926\u0928" },
    serviceCharge: 3e3,
    govtFeeApplicable: true,
    govtFeeNote: {
      en: "+ Actual Government Passport Fee as per Passport Seva portal",
      hi: "+ \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u0938\u0947\u0935\u093E \u092A\u094B\u0930\u094D\u091F\u0932 \u0905\u0928\u0941\u0938\u093E\u0930 \u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0938\u0930\u0915\u093E\u0930\u0940 \u092A\u093E\u0938\u092A\u094B\u0930\u094D\u091F \u0936\u0941\u0932\u094D\u0915"
    },
    pricingType: "starting",
    notes: "Initial proposed draft rate (\u20B93,000 + Government Passport Fee) \u2014 pending admin approval."
  }
};
function createInitialPricingMaster() {
  const items = [];
  for (const service of SERVICES) {
    const variants = MULTI_VARIANT_SERVICES[service.id];
    if (variants) {
      for (const variant of variants) {
        items.push({
          id: variant.id,
          serviceId: service.id,
          deskId: service.category,
          itemName: variant.itemName,
          unitLabel: variant.unitLabel,
          serviceCharge: variant.serviceCharge,
          govtFee: null,
          govtFeeApplicable: Boolean(variant.govtFeeApplicable),
          govtFeeNote: variant.govtFeeNote,
          additionalCharges: 0,
          customerPrice: computeCustomerPrice(variant.serviceCharge, null, 0),
          pricingType: variant.pricingType,
          status: "draft",
          notes: variant.notes,
          updatedAt: INITIAL_PRICING_TIMESTAMP,
          priceHistory: [
            {
              id: `hist-${variant.id}-init`,
              timestamp: INITIAL_PRICING_TIMESTAMP,
              actor: "Initial Draft Seed",
              action: "created",
              previousServiceCharge: null,
              newServiceCharge: variant.serviceCharge,
              previousGovtFee: null,
              newGovtFee: null,
              previousAdditionalCharges: 0,
              newAdditionalCharges: 0,
              previousStatus: "not_finalized",
              newStatus: "draft",
              note: "Seeded from proposed initial draft list (not live until admin approval)."
            }
          ]
        });
      }
      continue;
    }
    const singleDraft = SINGLE_SERVICE_DRAFT_SEEDS[service.id];
    if (singleDraft) {
      items.push({
        id: service.id,
        serviceId: service.id,
        deskId: service.category,
        itemName: singleDraft.itemName || service.name,
        unitLabel: singleDraft.unitLabel,
        serviceCharge: singleDraft.serviceCharge,
        govtFee: null,
        govtFeeApplicable: Boolean(singleDraft.govtFeeApplicable),
        govtFeeNote: singleDraft.govtFeeNote,
        additionalCharges: 0,
        customerPrice: computeCustomerPrice(singleDraft.serviceCharge, null, 0),
        pricingType: singleDraft.pricingType,
        status: "draft",
        notes: singleDraft.notes,
        updatedAt: INITIAL_PRICING_TIMESTAMP,
        priceHistory: [
          {
            id: `hist-${service.id}-init`,
            timestamp: INITIAL_PRICING_TIMESTAMP,
            actor: "Initial Draft Seed",
            action: "created",
            previousServiceCharge: null,
            newServiceCharge: singleDraft.serviceCharge,
            previousGovtFee: null,
            newGovtFee: null,
            previousAdditionalCharges: 0,
            newAdditionalCharges: 0,
            previousStatus: "not_finalized",
            newStatus: "draft",
            note: "Seeded from proposed initial draft list (not live until admin approval)."
          }
        ]
      });
      continue;
    }
    items.push({
      id: service.id,
      serviceId: service.id,
      deskId: service.category,
      itemName: service.name,
      serviceCharge: null,
      govtFee: null,
      govtFeeApplicable: service.category === "government" || service.category === "land_revenue",
      additionalCharges: 0,
      customerPrice: null,
      pricingType: "custom_quotation",
      status: "not_finalized",
      notes: "",
      updatedAt: INITIAL_PRICING_TIMESTAMP,
      priceHistory: []
    });
  }
  return items;
}
function toPublicPricingItem(item) {
  const isPublished = isPublishedLiveStatus(item.status) && (item.serviceCharge !== null || item.pricingType === "custom_quotation");
  if (!isPublished) {
    return {
      id: item.id,
      serviceId: item.serviceId,
      deskId: item.deskId,
      itemName: item.itemName,
      unitLabel: item.unitLabel,
      isApproved: false,
      serviceCharge: null,
      govtFee: null,
      govtFeeApplicable: item.govtFeeApplicable,
      govtFeeNote: item.govtFeeNote,
      additionalCharges: 0,
      customerPrice: null,
      pricingType: item.pricingType,
      status: "price_not_finalized"
    };
  }
  return {
    id: item.id,
    serviceId: item.serviceId,
    deskId: item.deskId,
    itemName: item.itemName,
    unitLabel: item.unitLabel,
    isApproved: true,
    serviceCharge: item.serviceCharge,
    govtFee: item.govtFee,
    govtFeeApplicable: item.govtFeeApplicable,
    govtFeeNote: item.govtFeeNote,
    additionalCharges: item.additionalCharges,
    customerPrice: computeCustomerPrice(item.serviceCharge, item.govtFee, item.additionalCharges),
    pricingType: item.pricingType,
    status: "published"
  };
}
function toPublicDeliveryRates(config) {
  const published = isPublishedLiveStatus(config.status);
  if (!published) {
    return {
      isApproved: false,
      homePickupCharge: null,
      homeDeliveryCharge: null,
      pickupAndDeliveryCharge: null
    };
  }
  return {
    isApproved: true,
    homePickupCharge: config.homePickupCharge,
    homeDeliveryCharge: config.homeDeliveryCharge,
    pickupAndDeliveryCharge: config.pickupAndDeliveryCharge
  };
}
function getDeliveryChargeForMode(mode, rates) {
  if (mode === "visit_shop") {
    return { charge: 0, confirmed: true };
  }
  if (!rates.isApproved) {
    return { charge: null, confirmed: false };
  }
  const value = mode === "home_pickup" ? rates.homePickupCharge : mode === "home_delivery" ? rates.homeDeliveryCharge : rates.pickupAndDeliveryCharge;
  if (value === null || Number.isNaN(value)) {
    return { charge: null, confirmed: false };
  }
  return { charge: Math.max(0, value), confirmed: true };
}
function formatINR(amount) {
  return `\u20B9${amount.toLocaleString("en-IN")}`;
}

// src/data/notificationCatalog.ts
var NOTIFICATION_CATEGORIES = [
  {
    id: "govt_job",
    label: { en: "Government Job Notifications", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u0928\u094C\u0915\u0930\u0940 \u0938\u0942\u091A\u0928\u093E\u090F\u0902" },
    group: "jobs_exams",
    sortOrder: 1,
    active: true
  },
  {
    id: "bihar_govt",
    label: { en: "Bihar Government Recruitment", hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u0930\u0915\u093E\u0930 \u092D\u0930\u094D\u0924\u0940" },
    group: "jobs_exams",
    sortOrder: 2,
    active: true
  },
  {
    id: "central_govt",
    label: { en: "Central Government Recruitment", hi: "\u0915\u0947\u0902\u0926\u094D\u0930 \u0938\u0930\u0915\u093E\u0930 \u092D\u0930\u094D\u0924\u0940" },
    group: "jobs_exams",
    sortOrder: 3,
    active: true
  },
  {
    id: "exam_recruitment",
    label: {
      en: "BPSC, SSC, Railway, Banking, Police, Teaching & CTET",
      hi: "BPSC, SSC, \u0930\u0947\u0932\u0935\u0947, \u092C\u0948\u0902\u0915\u093F\u0902\u0917, \u092A\u0941\u0932\u093F\u0938, \u0936\u093F\u0915\u094D\u0937\u0915 \u0935 CTET"
    },
    group: "jobs_exams",
    sortOrder: 4,
    active: true
  },
  {
    id: "online_form",
    label: { en: "Online Application Forms", hi: "\u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928 \u092B\u0949\u0930\u094D\u092E" },
    group: "jobs_exams",
    sortOrder: 5,
    active: true
  },
  {
    id: "university_admission",
    label: { en: "University Admissions", hi: "\u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F / \u0915\u0949\u0932\u0947\u091C \u0928\u093E\u092E\u093E\u0902\u0915\u0928" },
    group: "education_schemes",
    sortOrder: 6,
    active: true
  },
  {
    id: "scholarship",
    label: { en: "Scholarship Applications", hi: "\u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F (\u0938\u094D\u0915\u0949\u0932\u0930\u0936\u093F\u092A) \u0906\u0935\u0947\u0926\u0928" },
    group: "education_schemes",
    sortOrder: 7,
    active: true
  },
  {
    id: "admit_card",
    label: { en: "Admit Cards", hi: "\u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921 (\u092A\u094D\u0930\u0935\u0947\u0936 \u092A\u0924\u094D\u0930)" },
    group: "jobs_exams",
    sortOrder: 8,
    active: true
  },
  {
    id: "exam_date",
    label: { en: "Exam Dates & Exam City", hi: "\u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0924\u093F\u0925\u093F \u090F\u0935\u0902 \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0936\u0939\u0930" },
    group: "jobs_exams",
    sortOrder: 9,
    active: true
  },
  {
    id: "answer_key",
    label: { en: "Answer Keys", hi: "\u0909\u0924\u094D\u0924\u0930 \u0915\u0941\u0902\u091C\u0940 (Answer Key)" },
    group: "jobs_exams",
    sortOrder: 10,
    active: true
  },
  {
    id: "result_merit",
    label: { en: "Results & Merit Lists", hi: "\u092A\u0930\u093F\u0923\u093E\u092E \u090F\u0935\u0902 \u092E\u0947\u0930\u093F\u091F \u0932\u093F\u0938\u094D\u091F" },
    group: "jobs_exams",
    sortOrder: 11,
    active: true
  },
  {
    id: "govt_scheme",
    label: { en: "Government Schemes", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u092F\u094B\u091C\u0928\u093E\u090F\u0902" },
    group: "education_schemes",
    sortOrder: 12,
    active: true
  },
  {
    id: "neha_service",
    label: { en: "New NEHA ENTERPRISE Services", hi: "\u0928\u0947\u0939\u093E \u090F\u0902\u091F\u0930\u092A\u094D\u0930\u093E\u0907\u091C \u0928\u0908 \u0938\u0947\u0935\u093E\u090F\u0902" },
    group: "neha_updates",
    sortOrder: 13,
    active: true
  },
  {
    id: "service_rate_update",
    label: { en: "Service Price Increase / Decrease", hi: "\u0938\u0947\u0935\u093E \u0936\u0941\u0932\u094D\u0915 \u0905\u092A\u0921\u0947\u091F (\u092E\u0942\u0932\u094D\u092F \u092A\u0930\u093F\u0935\u0930\u094D\u0924\u0928)" },
    group: "neha_updates",
    sortOrder: 14,
    active: true
  },
  {
    id: "private_job",
    label: { en: "Private Jobs (Bihar & India)", hi: "\u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F \u091C\u0949\u092C (\u092C\u093F\u0939\u093E\u0930 \u0935 \u092D\u093E\u0930\u0924)" },
    group: "jobs_exams",
    sortOrder: 16,
    active: true
  },
  {
    id: "board_exam",
    label: { en: "Board Exams (BSEB Matric & Inter)", hi: "\u092C\u094B\u0930\u094D\u0921 \u092A\u0930\u0940\u0915\u094D\u0937\u093E (BSEB \u092E\u0948\u091F\u094D\u0930\u093F\u0915 \u0935 \u0907\u0902\u091F\u0930)" },
    group: "education_schemes",
    sortOrder: 17,
    active: true
  },
  {
    id: "entrance_exam",
    label: { en: "Entrance Exams (BCECE / ITI / CET-B.Ed)", hi: "\u092A\u094D\u0930\u0935\u0947\u0936 \u092A\u0930\u0940\u0915\u094D\u0937\u093E (BCECE / ITI / CET-B.Ed)" },
    group: "education_schemes",
    sortOrder: 18,
    active: true
  },
  {
    id: "university_update",
    label: { en: "Bihar University Updates", hi: "\u092C\u093F\u0939\u093E\u0930 \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0905\u092A\u0921\u0947\u091F" },
    group: "education_schemes",
    sortOrder: 19,
    active: true
  },
  {
    id: "competitive_exam",
    label: { en: "Competitive Exams", hi: "\u092A\u094D\u0930\u0924\u093F\u092F\u094B\u0917\u0940 \u092A\u0930\u0940\u0915\u094D\u0937\u093E\u090F\u0902" },
    group: "jobs_exams",
    sortOrder: 20,
    active: true
  },
  {
    id: "employment_news",
    label: { en: "Employment News (Rojgar Samachar)", hi: "\u0930\u094B\u091C\u0917\u093E\u0930 \u0938\u092E\u093E\u091A\u093E\u0930" },
    group: "jobs_exams",
    sortOrder: 21,
    active: true
  },
  {
    id: "offer_announcement",
    label: { en: "Special Offers & Announcements", hi: "\u0935\u093F\u0936\u0947\u0937 \u0911\u092B\u0930 \u090F\u0935\u0902 \u0918\u094B\u0937\u0923\u093E\u090F\u0902" },
    group: "neha_updates",
    sortOrder: 22,
    active: true
  }
];
var JOB_ALERT_CATEGORIES = [
  { id: "bpsc", label: { en: "BPSC", hi: "BPSC (\u092C\u093F\u0939\u093E\u0930 \u0932\u094B\u0915 \u0938\u0947\u0935\u093E \u0906\u092F\u094B\u0917)" }, defaultNotificationCategory: "bihar_govt" },
  { id: "bssc", label: { en: "BSSC", hi: "BSSC (\u092C\u093F\u0939\u093E\u0930 \u0915\u0930\u094D\u092E\u091A\u093E\u0930\u0940 \u091A\u092F\u0928 \u0906\u092F\u094B\u0917)" }, defaultNotificationCategory: "bihar_govt" },
  { id: "btsc", label: { en: "BTSC (Technical)", hi: "BTSC (\u092C\u093F\u0939\u093E\u0930 \u0924\u0915\u0928\u0940\u0915\u0940 \u0938\u0947\u0935\u093E \u0906\u092F\u094B\u0917)" }, defaultNotificationCategory: "bihar_govt" },
  { id: "bihar_police", label: { en: "Bihar Police (CSBC / BPSSC)", hi: "\u092C\u093F\u0939\u093E\u0930 \u092A\u0941\u0932\u093F\u0938 (CSBC / BPSSC)" }, defaultNotificationCategory: "bihar_govt" },
  { id: "bihar_vidhan_sabha", label: { en: "Bihar Vidhan Sabha", hi: "\u092C\u093F\u0939\u093E\u0930 \u0935\u093F\u0927\u093E\u0928 \u0938\u092D\u093E" }, defaultNotificationCategory: "bihar_govt" },
  { id: "bihar_health", label: { en: "Bihar Health Department", hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u094D\u0935\u093E\u0938\u094D\u0925\u094D\u092F \u0935\u093F\u092D\u093E\u0917" }, defaultNotificationCategory: "bihar_govt" },
  { id: "bihar_panchayati_raj", label: { en: "Bihar Panchayati Raj", hi: "\u092C\u093F\u0939\u093E\u0930 \u092A\u0902\u091A\u093E\u092F\u0924\u0940 \u0930\u093E\u091C \u0935\u093F\u092D\u093E\u0917" }, defaultNotificationCategory: "bihar_govt" },
  { id: "teaching_recruitment", label: { en: "Bihar Education / Teaching (BPSC TRE)", hi: "\u092C\u093F\u0939\u093E\u0930 \u0936\u093F\u0915\u094D\u0937\u0915 \u092D\u0930\u094D\u0924\u0940 (BPSC TRE)" }, defaultNotificationCategory: "bihar_govt" },
  { id: "ctet_stet", label: { en: "CTET / Bihar STET", hi: "CTET / \u092C\u093F\u0939\u093E\u0930 STET" }, defaultNotificationCategory: "competitive_exam" },
  { id: "bihar_govt_jobs", label: { en: "Bihar Govt & District Jobs", hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u0930\u0915\u093E\u0930 \u0935 \u091C\u093F\u0932\u093E \u092D\u0930\u094D\u0924\u0940" }, defaultNotificationCategory: "bihar_govt" },
  { id: "upsc", label: { en: "UPSC", hi: "UPSC" }, defaultNotificationCategory: "central_govt" },
  { id: "ssc", label: { en: "SSC", hi: "SSC (\u0915\u0930\u094D\u092E\u091A\u093E\u0930\u0940 \u091A\u092F\u0928 \u0906\u092F\u094B\u0917)" }, defaultNotificationCategory: "central_govt" },
  { id: "railway", label: { en: "Railway (RRB / RRC)", hi: "\u0930\u0947\u0932\u0935\u0947 (RRB / RRC)" }, defaultNotificationCategory: "central_govt" },
  { id: "banking", label: { en: "Banking (IBPS / SBI / RBI)", hi: "\u092C\u0948\u0902\u0915\u093F\u0902\u0917 (IBPS / SBI / RBI)" }, defaultNotificationCategory: "central_govt" },
  { id: "defence_recruitment", label: { en: "Defence (Army / Navy / Airforce)", hi: "\u0930\u0915\u094D\u0937\u093E \u092D\u0930\u094D\u0924\u0940 (Army / Navy / Airforce)" }, defaultNotificationCategory: "central_govt" },
  { id: "india_post", label: { en: "India Post (GDS)", hi: "\u092D\u093E\u0930\u0924\u0940\u092F \u0921\u093E\u0915 (India Post GDS)" }, defaultNotificationCategory: "central_govt" },
  { id: "central_govt_jobs", label: { en: "Central Government Jobs", hi: "\u0915\u0947\u0902\u0926\u094D\u0930 \u0938\u0930\u0915\u093E\u0930 \u0928\u094C\u0915\u0930\u093F\u092F\u093E\u0902" }, defaultNotificationCategory: "central_govt" },
  { id: "private_sector", label: { en: "Private Sector Jobs", hi: "\u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F \u0938\u0947\u0915\u094D\u091F\u0930 \u091C\u0949\u092C" }, defaultNotificationCategory: "private_job" },
  { id: "bseb_board", label: { en: "BSEB Bihar Board (10th / 12th)", hi: "\u092C\u093F\u0939\u093E\u0930 \u092C\u094B\u0930\u094D\u0921 (BSEB 10\u0935\u0940\u0902 / 12\u0935\u0940\u0902)" }, defaultNotificationCategory: "board_exam" },
  { id: "university_admissions", label: { en: "Bihar University Admissions & Exams", hi: "\u092C\u093F\u0939\u093E\u0930 \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0928\u093E\u092E\u093E\u0902\u0915\u0928 \u0935 \u092A\u0930\u0940\u0915\u094D\u0937\u093E" }, defaultNotificationCategory: "university_admission" },
  { id: "iti_polytechnic_admissions", label: { en: "ITI / Polytechnic / Engineering (BCECEB)", hi: "ITI / \u092A\u0949\u0932\u093F\u091F\u0947\u0915\u094D\u0928\u093F\u0915 / \u0907\u0902\u091C\u0940\u0928\u093F\u092F\u0930\u093F\u0902\u0917 (BCECEB)" }, defaultNotificationCategory: "entrance_exam" },
  { id: "scholarship_applications", label: { en: "Scholarships & Student Credit Card", hi: "\u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0935 \u0938\u094D\u091F\u0942\u0921\u0947\u0902\u091F \u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0915\u093E\u0930\u094D\u0921" }, defaultNotificationCategory: "scholarship" },
  { id: "government_schemes", label: { en: "Government Schemes", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u092F\u094B\u091C\u0928\u093E\u090F\u0902" }, defaultNotificationCategory: "govt_scheme" },
  { id: "other_online_applications", label: { en: "Other Online Applications", hi: "\u0905\u0928\u094D\u092F \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928" }, defaultNotificationCategory: "online_form" }
];
var PORTAL_SECTIONS = [
  {
    id: "latest-updates",
    label: { en: "Latest Updates", hi: "\u0924\u093E\u091C\u093E \u0905\u092A\u0921\u0947\u091F" },
    shortLabel: { en: "Latest", hi: "\u0924\u093E\u091C\u093E" },
    description: {
      en: "All verified live Bihar government jobs, board & university notices, admit cards, results, and scholarships.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u0930\u0915\u093E\u0930\u0940 \u0928\u094C\u0915\u0930\u0940, \u092C\u094B\u0930\u094D\u0921 \u0935 \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0938\u0942\u091A\u0928\u093E, \u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921, \u0930\u093F\u091C\u0932\u094D\u091F \u0914\u0930 \u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0915\u0947 \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0905\u092A\u0921\u0947\u091F\u094D\u0938\u0964"
    },
    categories: [
      "govt_job", "bihar_govt", "central_govt", "private_job", "exam_recruitment",
      "online_form", "admit_card", "exam_date", "result_merit", "answer_key",
      "university_admission", "university_update", "board_exam", "entrance_exam",
      "competitive_exam", "employment_news", "scholarship", "govt_scheme"
    ],
    defaultCategory: "bihar_govt",
    isJobSection: true,
    isEducationSection: true
  },
  {
    id: "government-jobs",
    label: { en: "Government Jobs", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u0928\u094C\u0915\u0930\u093F\u092F\u093E\u0902" },
    shortLabel: { en: "Govt Jobs", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u091C\u0949\u092C" },
    description: {
      en: "BPSC, BSSC, CSBC, BPSSC, BTSC, Bihar Police, Health, Education, Panchayati Raj, SSC, UPSC, Railway, Banking, Defence & India Post.",
      hi: "BPSC, BSSC, CSBC, BPSSC, BTSC, \u092C\u093F\u0939\u093E\u0930 \u092A\u0941\u0932\u093F\u0938, \u0938\u094D\u0935\u093E\u0938\u094D\u0925\u094D\u092F, \u0936\u093F\u0915\u094D\u0937\u093E, \u092A\u0902\u091A\u093E\u092F\u0924\u0940 \u0930\u093E\u091C, SSC, UPSC, \u0930\u0947\u0932\u0935\u0947, \u092C\u0948\u0902\u0915\u093F\u0902\u0917 \u0935 \u0921\u093E\u0915 \u092D\u0930\u094D\u0924\u0940\u0964"
    },
    categories: ["govt_job", "bihar_govt", "central_govt", "exam_recruitment", "online_form"],
    defaultCategory: "bihar_govt",
    isJobSection: true,
    isEducationSection: false
  },
  {
    id: "private-jobs",
    label: { en: "Private Jobs", hi: "\u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F \u091C\u0949\u092C" },
    shortLabel: { en: "Private Jobs", hi: "\u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F" },
    description: {
      en: "Verified private sector job fairs, Rojgar Mela Bihar, and reputable employer openings.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0930\u094B\u091C\u0917\u093E\u0930 \u092E\u0947\u0932\u093E \u0914\u0930 \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F \u0915\u0902\u092A\u0928\u0940 \u092D\u0930\u094D\u0924\u0940 \u0938\u0942\u091A\u0928\u093E\u090F\u0902\u0964"
    },
    categories: ["private_job"],
    defaultCategory: "private_job",
    isJobSection: true,
    isEducationSection: false
  },
  {
    id: "admit-cards",
    label: { en: "Admit Cards", hi: "\u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921" },
    shortLabel: { en: "Admit Cards", hi: "\u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921" },
    description: {
      en: "Official exam hall tickets, exam city intimations, and exam date schedules.",
      hi: "\u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092A\u094D\u0930\u0935\u0947\u0936 \u092A\u0924\u094D\u0930, \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0936\u0939\u0930 \u0914\u0930 \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0924\u093F\u0925\u093F \u0938\u0942\u091A\u0928\u093E\u0964"
    },
    categories: ["admit_card", "exam_date"],
    defaultCategory: "admit_card",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "results",
    label: { en: "Results", hi: "\u092A\u0930\u093F\u0923\u093E\u092E (\u0930\u093F\u091C\u0932\u094D\u091F)" },
    shortLabel: { en: "Results", hi: "\u0930\u093F\u091C\u0932\u094D\u091F" },
    description: {
      en: "Bihar recruitment results, BSEB board results, university semester results, and merit lists.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092D\u0930\u094D\u0924\u0940 \u0930\u093F\u091C\u0932\u094D\u091F, \u092C\u093F\u0939\u093E\u0930 \u092C\u094B\u0930\u094D\u0921 \u0930\u093F\u091C\u0932\u094D\u091F, \u092F\u0942\u0928\u093F\u0935\u0930\u094D\u0938\u093F\u091F\u0940 \u0938\u0947\u092E\u0947\u0938\u094D\u091F\u0930 \u0930\u093F\u091C\u0932\u094D\u091F \u0935 \u092E\u0947\u0930\u093F\u091F \u0932\u093F\u0938\u094D\u091F\u0964"
    },
    categories: ["result_merit"],
    defaultCategory: "result_merit",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "answer-keys",
    label: { en: "Answer Keys", hi: "\u0909\u0924\u094D\u0924\u0930 \u0915\u0941\u0902\u091C\u0940" },
    shortLabel: { en: "Answer Keys", hi: "\u0909\u0924\u094D\u0924\u0930 \u0915\u0941\u0902\u091C\u0940" },
    description: {
      en: "Official provisional and final answer keys with objection submission dates.",
      hi: "\u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092A\u094D\u0930\u094B\u0935\u093F\u091C\u0928\u0932 \u0935 \u092B\u093E\u0907\u0928\u0932 \u0906\u0902\u0938\u0930 \u0915\u0940 \u0914\u0930 \u0906\u092A\u0924\u094D\u0924\u093F \u0924\u093F\u0925\u093F\u092F\u093E\u0902\u0964"
    },
    categories: ["answer_key"],
    defaultCategory: "answer_key",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "admissions",
    label: { en: "Admissions", hi: "\u0928\u093E\u092E\u093E\u0902\u0915\u0928 (Admissions)" },
    shortLabel: { en: "Admissions", hi: "\u0928\u093E\u092E\u093E\u0902\u0915\u0928" },
    description: {
      en: "Bihar UG/PG admissions, OFSS Inter admission, ITI, Polytechnic, B.Ed & Engineering counselling.",
      hi: "\u092C\u093F\u0939\u093E\u0930 UG/PG \u0928\u093E\u092E\u093E\u0902\u0915\u0928, OFSS \u0907\u0902\u091F\u0930, ITI, \u092A\u0949\u0932\u093F\u091F\u0947\u0915\u094D\u0928\u093F\u0915, B.Ed \u0935 \u0907\u0902\u091C\u0940\u0928\u093F\u092F\u0930\u093F\u0902\u0917 \u0915\u093E\u0909\u0902\u0938\u0932\u093F\u0902\u0917\u0964"
    },
    categories: ["university_admission"],
    defaultCategory: "university_admission",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "scholarships",
    label: { en: "Scholarships", hi: "\u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F" },
    shortLabel: { en: "Scholarships", hi: "\u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F" },
    description: {
      en: "Bihar Post Matric Scholarship, NSP Scholarship, Mukhyamantri Kanya Utthan & Bihar Student Credit Card.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092A\u094B\u0938\u094D\u091F \u092E\u0948\u091F\u094D\u0930\u093F\u0915 \u0938\u094D\u0915\u0949\u0932\u0930\u0936\u093F\u092A, NSP, \u0915\u0928\u094D\u092F\u093E \u0909\u0924\u094D\u0925\u093E\u0928 \u0935 \u092C\u093F\u0939\u093E\u0930 \u0938\u094D\u091F\u0942\u0921\u0947\u0902\u091F \u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0915\u093E\u0930\u094D\u0921\u0964"
    },
    categories: ["scholarship"],
    defaultCategory: "scholarship",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "entrance-exams",
    label: { en: "Entrance Exams", hi: "\u092A\u094D\u0930\u0935\u0947\u0936 \u092A\u0930\u0940\u0915\u094D\u0937\u093E\u090F\u0902" },
    shortLabel: { en: "Entrance", hi: "\u092A\u094D\u0930\u0935\u0947\u0936 \u092A\u0930\u0940\u0915\u094D\u0937\u093E" },
    description: {
      en: "BCECE, DCECE Polytechnic, ITICAT, Bihar CET-B.Ed, D.El.Ed, NEET, JEE & CUET entrance notifications.",
      hi: "BCECE, DCECE \u092A\u0949\u0932\u093F\u091F\u0947\u0915\u094D\u0928\u093F\u0915, ITICAT, Bihar CET-B.Ed, D.El.Ed, NEET, JEE \u0935 CUET\u0964"
    },
    categories: ["entrance_exam"],
    defaultCategory: "entrance_exam",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "board-exams",
    label: { en: "Board Exams", hi: "\u092C\u094B\u0930\u094D\u0921 \u092A\u0930\u0940\u0915\u094D\u0937\u093E" },
    shortLabel: { en: "Board Exams", hi: "\u092C\u094B\u0930\u094D\u0921 \u092A\u0930\u0940\u0915\u094D\u0937\u093E" },
    description: {
      en: "BSEB Bihar Board Matric (10th) & Intermediate (12th) registration, dummy admit cards, timetables & results.",
      hi: "BSEB \u092C\u093F\u0939\u093E\u0930 \u092C\u094B\u0930\u094D\u0921 \u092E\u0948\u091F\u094D\u0930\u093F\u0915 (10\u0935\u0940\u0902) \u0935 \u0907\u0902\u091F\u0930 (12\u0935\u0940\u0902) \u092A\u0902\u091C\u0940\u092F\u0928, \u0921\u092E\u0940 \u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921, \u091F\u093E\u0907\u092E-\u091F\u0947\u092C\u0932 \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    categories: ["board_exam"],
    defaultCategory: "board_exam",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "university-updates",
    label: { en: "University Updates", hi: "\u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0905\u092A\u0921\u0947\u091F" },
    shortLabel: { en: "Universities", hi: "\u092F\u0942\u0928\u093F\u0935\u0930\u094D\u0938\u093F\u091F\u0940" },
    description: {
      en: "LNMU Darbhanga, BRABU Muzaffarpur, Patna University, Magadh, PPU, VKSU, Munger, Purnea & BNMU updates.",
      hi: "LNMU \u0926\u0930\u092D\u0902\u0917\u093E, BRABU, \u092A\u091F\u0928\u093E \u092F\u0942\u0928\u093F\u0935\u0930\u094D\u0938\u093F\u091F\u0940, \u092E\u0917\u0927, PPU, VKSU, \u092E\u0941\u0902\u0917\u0947\u0930, \u092A\u0942\u0930\u094D\u0923\u093F\u092F\u093E \u0935 BNMU \u0905\u092A\u0921\u0947\u091F\u0964"
    },
    categories: ["university_update", "university_admission"],
    defaultCategory: "university_update",
    isJobSection: false,
    isEducationSection: true
  },
  {
    id: "competitive-exams",
    label: { en: "Competitive Exams", hi: "\u092A\u094D\u0930\u0924\u093F\u092F\u094B\u0917\u0940 \u092A\u0930\u0940\u0915\u094D\u0937\u093E\u090F\u0902" },
    shortLabel: { en: "Competitive", hi: "\u092A\u094D\u0930\u0924\u093F\u092F\u094B\u0917\u0940" },
    description: {
      en: "BPSC CCE, TRE, STET, CTET, SSC CGL/CHSL/GD, RRB NTPC/Group D, IBPS & UPSC exam notifications.",
      hi: "BPSC CCE, TRE, STET, CTET, SSC CGL/CHSL/GD, RRB NTPC/Group D, IBPS \u0935 UPSC \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0938\u0942\u091A\u0928\u093E\u090F\u0902\u0964"
    },
    categories: ["competitive_exam", "exam_recruitment"],
    defaultCategory: "competitive_exam",
    isJobSection: true,
    isEducationSection: true
  },
  {
    id: "employment-news",
    label: { en: "Employment News", hi: "\u0930\u094B\u091C\u0917\u093E\u0930 \u0938\u092E\u093E\u091A\u093E\u0930" },
    shortLabel: { en: "Employment News", hi: "\u0930\u094B\u091C\u0917\u093E\u0930 \u0938\u092E\u093E\u091A\u093E\u0930" },
    description: {
      en: "Weekly Employment News / Rojgar Samachar highlights relevant to Bihar candidates.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0915\u0947 \u0905\u092D\u094D\u092F\u0930\u094D\u0925\u093F\u092F\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u0938\u093E\u092A\u094D\u0924\u093E\u0939\u093F\u0915 \u0930\u094B\u091C\u0917\u093E\u0930 \u0938\u092E\u093E\u091A\u093E\u0930 \u0915\u0947 \u092E\u0941\u0916\u094D\u092F \u0905\u092A\u0921\u0947\u091F\u0964"
    },
    categories: ["employment_news"],
    defaultCategory: "employment_news",
    isJobSection: true,
    isEducationSection: false
  },
  {
    id: "government-schemes",
    label: { en: "Government Schemes", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u092F\u094B\u091C\u0928\u093E\u090F\u0902" },
    shortLabel: { en: "Schemes", hi: "\u092F\u094B\u091C\u0928\u093E\u090F\u0902" },
    description: {
      en: "Bihar State and Central Government welfare schemes, Udyami Yojana, PM-KISAN, Ayushman & student benefits.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0930\u093E\u091C\u094D\u092F \u0935 \u0915\u0947\u0902\u0926\u094D\u0930 \u0938\u0930\u0915\u093E\u0930 \u0915\u0940 \u0915\u0932\u094D\u092F\u093E\u0923\u0915\u093E\u0930\u0940 \u092F\u094B\u091C\u0928\u093E\u090F\u0902, \u0909\u0926\u094D\u092F\u092E\u0940 \u092F\u094B\u091C\u0928\u093E, PM-KISAN \u0935 \u091B\u093E\u0924\u094D\u0930 \u0932\u093E\u092D\u0964"
    },
    categories: ["govt_scheme"],
    defaultCategory: "govt_scheme",
    isJobSection: false,
    isEducationSection: true
  }
];
var BIHAR_DISTRICTS = [
  "All Bihar",
  "All India",
  "Madhubani",
  "Darbhanga",
  "Patna",
  "Araria",
  "Arwal",
  "Aurangabad",
  "Banka",
  "Begusarai",
  "Bhagalpur",
  "Bhojpur",
  "Buxar",
  "East Champaran",
  "Gaya",
  "Gopalganj",
  "Jamui",
  "Jehanabad",
  "Kaimur",
  "Katihar",
  "Khagaria",
  "Kishanganj",
  "Lakhisarai",
  "Madhepura",
  "Munger",
  "Muzaffarpur",
  "Nalanda",
  "Nawada",
  "Purnia",
  "Rohtas",
  "Saharsa",
  "Samastipur",
  "Saran",
  "Sheikhpura",
  "Sheohar",
  "Sitamarhi",
  "Siwan",
  "Supaul",
  "Vaishali",
  "West Champaran"
];
var QUALIFICATION_OPTIONS = [
  "8th / 10th Pass (Matric)",
  "12th Pass (Intermediate)",
  "ITI / Diploma / Polytechnic",
  "Graduate (BA / BSc / BCom)",
  "Post Graduate (MA / MSc / MCom)",
  "B.Ed / D.El.Ed / CTET / STET",
  "B.Tech / Engineering",
  "Medical / Nursing / ANM / GNM",
  "Any / Check Official Notification"
];
var OFFICIAL_PORTAL_DIRECTORY = [
  {
    id: "dir-bpsc",
    name: "Bihar Public Service Commission (BPSC)",
    shortName: "BPSC",
    group: "bihar_recruitment",
    url: "https://bpsc.bihar.gov.in/",
    description: {
      en: "BPSC CCE, Teacher Recruitment (TRE), Assistant, Judicial & State Civil Services.",
      hi: "BPSC CCE, \u0936\u093F\u0915\u094D\u0937\u0915 \u092D\u0930\u094D\u0924\u0940 (TRE), \u0938\u0939\u093E\u092F\u0915 \u0935 \u0930\u093E\u091C\u094D\u092F \u0938\u093F\u0935\u093F\u0932 \u0938\u0947\u0935\u093E\u090F\u0902\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-bssc",
    name: "Bihar Staff Selection Commission (BSSC)",
    shortName: "BSSC",
    group: "bihar_recruitment",
    url: "https://bssc.bihar.gov.in/",
    description: {
      en: "Bihar Inter Level, Graduate Level (CGL) & State Clerical recruitments.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0907\u0902\u091F\u0930 \u0938\u094D\u0924\u0930\u0940\u092F, \u0938\u094D\u0928\u093E\u0924\u0915 \u0938\u094D\u0924\u0930\u0940\u092F (CGL) \u0935 \u0915\u0930\u094D\u092E\u091A\u093E\u0930\u0940 \u092D\u0930\u094D\u0924\u0940\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-csbc",
    name: "Central Selection Board of Constable (CSBC)",
    shortName: "CSBC",
    group: "bihar_recruitment",
    url: "https://csbc.bihar.gov.in/",
    description: {
      en: "Bihar Police Constable, Prohibition Constable, Fireman & Home Guard.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092A\u0941\u0932\u093F\u0938 \u0938\u093F\u092A\u093E\u0939\u0940, \u092E\u0926\u094D\u092F \u0928\u093F\u0937\u0947\u0927, \u0905\u0917\u094D\u0928\u093F\u0936\u092E\u0928 \u0935 \u0939\u094B\u092E\u0917\u093E\u0930\u094D\u0921\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-bpssc",
    name: "Bihar Police Subordinate Services Commission (BPSSC)",
    shortName: "BPSSC",
    group: "bihar_recruitment",
    url: "https://bpssc.bihar.gov.in/",
    description: {
      en: "Bihar Police Sub-Inspector (Daroga), Sergeant & Enforcement SI.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092A\u0941\u0932\u093F\u0938 \u0926\u0930\u094B\u0917\u093E (SI), \u0938\u093E\u0930\u094D\u091C\u0947\u0902\u091F \u0935 \u092A\u094D\u0930\u0935\u0930\u094D\u0924\u0928 \u0905\u0935\u0930 \u0928\u093F\u0930\u0940\u0915\u094D\u0937\u0915\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-btsc",
    name: "Bihar Technical Service Commission (BTSC)",
    shortName: "BTSC",
    group: "bihar_recruitment",
    url: "https://btsc.bihar.gov.in/",
    description: {
      en: "ANM, Staff Nurse, Junior Engineer, ITI Instructor & Technical Officers.",
      hi: "ANM, \u0938\u094D\u091F\u093E\u092B \u0928\u0930\u094D\u0938, JE, ITI \u0905\u0928\u0941\u0926\u0947\u0936\u0915 \u0935 \u0924\u0915\u0928\u0940\u0915\u0940 \u092D\u0930\u094D\u0924\u0940\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-state-bihar",
    name: "Bihar Government Departments & District Portals",
    shortName: "State Bihar",
    group: "bihar_recruitment",
    url: "https://state.bihar.gov.in/",
    description: {
      en: "Bihar Health, Education, Panchayati Raj, Vidhan Sabha & 38 District recruitment notices.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u094D\u0935\u093E\u0938\u094D\u0925\u094D\u092F, \u0936\u093F\u0915\u094D\u0937\u093E, \u092A\u0902\u091A\u093E\u092F\u0924\u0940 \u0930\u093E\u091C, \u0935\u093F\u0927\u093E\u0928 \u0938\u092D\u093E \u0935 \u091C\u093F\u0932\u093E \u0938\u0942\u091A\u0928\u093E\u090F\u0902\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-bseb",
    name: "Bihar School Examination Board (BSEB)",
    shortName: "BSEB",
    group: "bihar_education",
    url: "https://biharboardonline.bihar.gov.in/",
    description: {
      en: "Bihar Board Matric (10th), Intermediate (12th), D.El.Ed & STET results and notices.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u092C\u094B\u0930\u094D\u0921 \u092E\u0948\u091F\u094D\u0930\u093F\u0915 (10\u0935\u0940\u0902), \u0907\u0902\u091F\u0930 (12\u0935\u0940\u0902), D.El.Ed \u0935 STET \u0930\u093F\u091C\u0932\u094D\u091F \u0935 \u0938\u0942\u091A\u0928\u093E\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-bseb-secondary",
    name: "BSEB Secondary / Matric Portal",
    shortName: "BSEB Matric",
    group: "bihar_education",
    url: "https://secondary.biharboardonline.com/",
    description: {
      en: "BSEB Matric Registration, Admit Cards, Scrutiny & Compartmental updates.",
      hi: "BSEB \u092E\u0948\u091F\u094D\u0930\u093F\u0915 \u092A\u0902\u091C\u0940\u092F\u0928, \u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921, \u0938\u094D\u0915\u094D\u0930\u0942\u091F\u0928\u0940 \u0935 \u0915\u092E\u094D\u092A\u093E\u0930\u094D\u091F\u092E\u0947\u0902\u091F\u0932\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-bceceb",
    name: "BCECEB Bihar (Engineering, Polytechnic & ITI)",
    shortName: "BCECEB",
    group: "bihar_education",
    url: "https://bceceboard.bihar.gov.in/",
    description: {
      en: "Bihar Engineering (UGEAC), Polytechnic (DCECE), Paramedical & ITI (ITICAT) admissions.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0907\u0902\u091C\u0940\u0928\u093F\u092F\u0930\u093F\u0902\u0917, \u092A\u0949\u0932\u093F\u091F\u0947\u0915\u094D\u0928\u093F\u0915, \u092A\u0948\u0930\u093E\u092E\u0947\u0921\u093F\u0915\u0932 \u0935 ITI \u0928\u093E\u092E\u093E\u0902\u0915\u0928\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-cetbed",
    name: "Bihar CET-B.Ed Entrance (LNMU Nodal)",
    shortName: "CET-B.Ed",
    group: "bihar_education",
    url: "https://biharcetbed-lnmu.in/",
    description: {
      en: "Combined Entrance Test for 2-Year B.Ed & Shiksha Shastri admissions in Bihar.",
      hi: "\u092C\u093F\u0939\u093E\u0930 B.Ed \u092A\u094D\u0930\u0935\u0947\u0936 \u092A\u0930\u0940\u0915\u094D\u0937\u093E, \u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921, \u0930\u093F\u091C\u0932\u094D\u091F \u0935 \u0915\u093E\u0909\u0902\u0938\u0932\u093F\u0902\u0917\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-lnmu",
    name: "Lalit Narayan Mithila University (LNMU) Darbhanga",
    shortName: "LNMU",
    group: "bihar_universities",
    url: "https://lnmu.ac.in/",
    description: {
      en: "Madhubani, Darbhanga, Samastipur & Begusarai UG/PG Admissions, Exam Forms & Results.",
      hi: "\u092E\u0927\u0941\u092C\u0928\u0940, \u0926\u0930\u092D\u0902\u0917\u093E, \u0938\u092E\u0938\u094D\u0924\u0940\u092A\u0941\u0930 \u0935 \u092C\u0947\u0917\u0942\u0938\u0930\u093E\u092F UG/PG \u0928\u093E\u092E\u093E\u0902\u0915\u0928, \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u092B\u0949\u0930\u094D\u092E \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Madhubani"
  },
  {
    id: "dir-brabu",
    name: "Babasaheb Bhimrao Ambedkar Bihar University (BRABU)",
    shortName: "BRABU",
    group: "bihar_universities",
    url: "https://brabu.ac.in/",
    description: {
      en: "Muzaffarpur region UG/PG Merit Lists, Semester Exam Forms & Results.",
      hi: "\u092E\u0941\u091C\u092B\u094D\u092B\u0930\u092A\u0941\u0930 \u0915\u094D\u0937\u0947\u0924\u094D\u0930 UG/PG \u092E\u0947\u0930\u093F\u091F \u0932\u093F\u0938\u094D\u091F, \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u092B\u0949\u0930\u094D\u092E \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Muzaffarpur"
  },
  {
    id: "dir-pu",
    name: "Patna University",
    shortName: "Patna Univ",
    group: "bihar_universities",
    url: "https://pup.ac.in/",
    description: {
      en: "Patna University Admissions, Entrance Tests & Semester Results.",
      hi: "\u092A\u091F\u0928\u093E \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0928\u093E\u092E\u093E\u0902\u0915\u0928, \u092A\u094D\u0930\u0935\u0947\u0936 \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Patna"
  },
  {
    id: "dir-ppu",
    name: "Patliputra University (PPU) Patna",
    shortName: "PPU Patna",
    group: "bihar_universities",
    url: "https://ppup.ac.in/",
    description: {
      en: "PPU Patna UG/PG Admission, Registration, Exam Forms & Results.",
      hi: "\u092A\u093E\u091F\u0932\u093F\u092A\u0941\u0924\u094D\u0930 \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u092A\u091F\u0928\u093E \u0928\u093E\u092E\u093E\u0902\u0915\u0928, \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u092B\u0949\u0930\u094D\u092E \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Patna"
  },
  {
    id: "dir-magadh",
    name: "Magadh University Bodh Gaya",
    shortName: "Magadh Univ",
    group: "bihar_universities",
    url: "https://magadhuniversity.ac.in/",
    description: {
      en: "Magadh University UG/PG Notifications, Admit Cards & Results.",
      hi: "\u092E\u0917\u0927 \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u092C\u094B\u0927\u0917\u092F\u093E \u0938\u0942\u091A\u0928\u093E, \u090F\u0921\u092E\u093F\u091F \u0915\u093E\u0930\u094D\u0921 \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Gaya"
  },
  {
    id: "dir-vksu",
    name: "Veer Kunwar Singh University (VKSU) Ara",
    shortName: "VKSU Ara",
    group: "bihar_universities",
    url: "https://vksu.ac.in/",
    description: {
      en: "VKSU Ara UG/PG Admissions, Semester Exams & Merit Lists.",
      hi: "\u0935\u0940\u0930 \u0915\u0941\u0902\u0935\u0930 \u0938\u093F\u0902\u0939 \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0906\u0930\u093E \u0928\u093E\u092E\u093E\u0902\u0915\u0928 \u0935 \u092A\u0930\u0940\u0915\u094D\u0937\u093E\u0964"
    },
    districtScope: "Bhojpur"
  },
  {
    id: "dir-munger",
    name: "Munger University",
    shortName: "Munger Univ",
    group: "bihar_universities",
    url: "https://mungeruniversity.ac.in/",
    description: {
      en: "Munger University UG/PG Admissions, Examination Forms & Results.",
      hi: "\u092E\u0941\u0902\u0917\u0947\u0930 \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0928\u093E\u092E\u093E\u0902\u0915\u0928, \u092A\u0930\u0940\u0915\u094D\u0937\u093E \u092B\u0949\u0930\u094D\u092E \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Munger"
  },
  {
    id: "dir-purnea",
    name: "Purnea University",
    shortName: "Purnea Univ",
    group: "bihar_universities",
    url: "https://purneauniversity.ac.in/",
    description: {
      en: "Purnea University Admissions, Merit Lists & Semester Updates.",
      hi: "\u092A\u0942\u0930\u094D\u0923\u093F\u092F\u093E \u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0928\u093E\u092E\u093E\u0902\u0915\u0928, \u092E\u0947\u0930\u093F\u091F \u0932\u093F\u0938\u094D\u091F \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Purnia"
  },
  {
    id: "dir-bnmu",
    name: "Bhupendra Narayan Mandal University (BNMU) Madhepura",
    shortName: "BNMU",
    group: "bihar_universities",
    url: "https://bnmu.ac.in/",
    description: {
      en: "BNMU Madhepura, Saharsa & Supaul UG/PG Admissions, Forms & Results.",
      hi: "BNMU \u092E\u0927\u0947\u092A\u0941\u0930\u093E, \u0938\u0939\u0930\u0938\u093E \u0935 \u0938\u0941\u092A\u094C\u0932 UG/PG \u0928\u093E\u092E\u093E\u0902\u0915\u0928, \u092B\u0949\u0930\u094D\u092E \u0935 \u0930\u093F\u091C\u0932\u094D\u091F\u0964"
    },
    districtScope: "Madhepura"
  },
  {
    id: "dir-pms-bihar",
    name: "Bihar Post Matric Scholarship Portal",
    shortName: "Bihar PMS",
    group: "scholarships_schemes",
    url: "https://pmsonline.bih.nic.in/",
    description: {
      en: "SC / ST / BC / EBC Post Matric Scholarship Registration & Verification.",
      hi: "SC / ST / BC / EBC \u092A\u094B\u0938\u094D\u091F \u092E\u0948\u091F\u094D\u0930\u093F\u0915 \u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0906\u0935\u0947\u0926\u0928 \u0935 \u0938\u094D\u0924\u093F\u0925\u093F\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-nsp",
    name: "National Scholarship Portal (NSP)",
    shortName: "NSP",
    group: "scholarships_schemes",
    url: "https://scholarships.gov.in/",
    description: {
      en: "Central & State Pre-Matric, Post-Matric & Merit-cum-Means Scholarships.",
      hi: "\u0915\u0947\u0902\u0926\u094D\u0930 \u0935 \u0930\u093E\u091C\u094D\u092F \u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0906\u0935\u0947\u0926\u0928 \u092A\u094B\u0930\u094D\u091F\u0932\u0964"
    },
    districtScope: "All India"
  },
  {
    id: "dir-bscc",
    name: "Bihar Student Credit Card (MNSSBY)",
    shortName: "Student Credit Card",
    group: "scholarships_schemes",
    url: "https://www.7nishchay-yuvaupmission.bihar.gov.in/",
    description: {
      en: "Bihar Student Credit Card, Mukhyamantri Nischay Swayam Sahayata Bhatta & KYP.",
      hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u094D\u091F\u0942\u0921\u0947\u0902\u091F \u0915\u094D\u0930\u0947\u0921\u093F\u091F \u0915\u093E\u0930\u094D\u0921, \u0938\u094D\u0935\u092F\u0902 \u0938\u0939\u093E\u092F\u0924\u093E \u092D\u0924\u094D\u0924\u093E \u0935 KYP\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-ssc",
    name: "Staff Selection Commission (SSC)",
    shortName: "SSC",
    group: "central_govt",
    url: "https://ssc.gov.in/",
    description: {
      en: "SSC CGL, CHSL, MTS, GD Constable, CPO & Selection Post recruitments.",
      hi: "SSC CGL, CHSL, MTS, GD \u0915\u0949\u0928\u094D\u0938\u094D\u091F\u0947\u092C\u0932 \u0935 \u0938\u093F\u0932\u0947\u0915\u094D\u0936\u0928 \u092A\u094B\u0938\u094D\u091F\u0964"
    },
    districtScope: "All India"
  },
  {
    id: "dir-upsc",
    name: "Union Public Service Commission (UPSC)",
    shortName: "UPSC",
    group: "central_govt",
    url: "https://upsc.gov.in/",
    description: {
      en: "UPSC Civil Services (IAS/IPS), NDA, CDS, CAPF & IES examinations.",
      hi: "UPSC \u0938\u093F\u0935\u093F\u0932 \u0938\u0947\u0935\u093E, NDA, CDS, CAPF \u0935 IES \u092A\u0930\u0940\u0915\u094D\u0937\u093E\u090F\u0902\u0964"
    },
    districtScope: "All India"
  },
  {
    id: "dir-rrb",
    name: "Railway Recruitment Board (RRB Patna / Muzaffarpur)",
    shortName: "Railway RRB",
    group: "central_govt",
    url: "https://www.rrbpatna.gov.in/",
    description: {
      en: "Railway ALP, Technician, NTPC, JE, RPF & Group D recruitment notices.",
      hi: "\u0930\u0947\u0932\u0935\u0947 ALP, \u091F\u0947\u0915\u094D\u0928\u0940\u0936\u093F\u092F\u0928, NTPC, JE, RPF \u0935 \u0917\u094D\u0930\u0941\u092A D \u092D\u0930\u094D\u0924\u0940\u0964"
    },
    districtScope: "All India"
  },
  {
    id: "dir-indiapost",
    name: "India Post GDS Online",
    shortName: "India Post",
    group: "central_govt",
    url: "https://indiapostgdsonline.gov.in/",
    description: {
      en: "Gramin Dak Sevak (GDS) Bihar Circle recruitment & merit lists.",
      hi: "\u0917\u094D\u0930\u093E\u092E\u0940\u0923 \u0921\u093E\u0915 \u0938\u0947\u0935\u0915 (GDS) \u092C\u093F\u0939\u093E\u0930 \u0938\u0930\u094D\u0915\u093F\u0932 \u092D\u0930\u094D\u0924\u0940 \u0935 \u092E\u0947\u0930\u093F\u091F \u0932\u093F\u0938\u094D\u091F\u0964"
    },
    districtScope: "All Bihar"
  },
  {
    id: "dir-employment-news",
    name: "Employment News (Govt. of India)",
    shortName: "Employment News",
    group: "central_govt",
    url: "https://employmentnews.gov.in/",
    description: {
      en: "Official weekly Government of India Employment News / Rojgar Samachar.",
      hi: "\u092D\u093E\u0930\u0924 \u0938\u0930\u0915\u093E\u0930 \u0915\u093E \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0938\u093E\u092A\u094D\u0924\u093E\u0939\u093F\u0915 \u0930\u094B\u091C\u0917\u093E\u0930 \u0938\u092E\u093E\u091A\u093E\u0930\u0964"
    },
    districtScope: "All India"
  }
];
var ALL_NOTIFICATION_CATEGORY_IDS = NOTIFICATION_CATEGORIES.map(
  (c) => c.id
);
var DEFAULT_CUSTOMER_CATEGORIES = [
  "govt_job",
  "bihar_govt",
  "central_govt",
  "exam_recruitment",
  "admit_card",
  "result_merit",
  "answer_key",
  "board_exam",
  "university_update",
  "university_admission",
  "entrance_exam",
  "scholarship",
  "govt_scheme",
  "neha_service",
  "service_rate_update",
  "offer_announcement"
];
var NOTIFICATION_STATUS_LABELS = {
  draft: { en: "Draft", hi: "\u0921\u094D\u0930\u093E\u092B\u094D\u091F" },
  pending_verification: { en: "Pending Verification", hi: "\u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0932\u0902\u092C\u093F\u0924" },
  approved: { en: "Approved", hi: "\u0938\u094D\u0935\u0940\u0915\u0943\u0924" },
  scheduled: { en: "Scheduled", hi: "\u0928\u093F\u0930\u094D\u0927\u093E\u0930\u093F\u0924 (Scheduled)" },
  published: { en: "Published Live", hi: "\u092A\u094D\u0930\u0915\u093E\u0936\u093F\u0924 (\u0932\u093E\u0907\u0935)" },
  expired: { en: "Expired", hi: "\u0938\u092E\u093E\u092A\u094D\u0924" },
  archived: { en: "Archived", hi: "\u0906\u0930\u094D\u0915\u093E\u0907\u0935" }
};
var VERIFICATION_STATUS_LABELS = {
  pending_verification: { en: "Pending Verification", hi: "\u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0932\u0902\u092C\u093F\u0924" },
  verified: { en: "Verified Official Source", hi: "\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0938\u094D\u0930\u094B\u0924" },
  rejected: { en: "Rejected", hi: "\u0905\u0938\u094D\u0935\u0940\u0915\u0943\u0924" }
};
function getNotificationCategoryLabel(id, lang) {
  const found = NOTIFICATION_CATEGORIES.find((c) => c.id === id);
  return found ? found.label[lang] : id;
}
function getJobCategoryLabel(id, lang) {
  if (!id) return "";
  const found = JOB_ALERT_CATEGORIES.find((c) => c.id === id);
  return found ? found.label[lang] : id;
}
var INITIAL_SOURCE_TIMESTAMP = "2025-10-02T00:00:00.000Z";
function createInitialNotificationSources() {
  return [
    {
      id: "src-pib-india-rss",
      name: "Press Information Bureau (PIB India) \u2014 Official Releases RSS",
      department: "Government of India (PIB)",
      sourceType: "rss_feed",
      url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3",
      category: "govt_scheme",
      jobCategory: "government_schemes",
      enabled: true,
      lastStatus: "Ready to fetch (requires Admin review before publishing)",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-bpsc-bihar",
      name: "Bihar Public Service Commission (BPSC)",
      department: "BPSC, Government of Bihar",
      sourceType: "official_portal",
      url: "https://bpsc.bihar.gov.in/",
      category: "bihar_govt",
      jobCategory: "bpsc",
      enabled: true,
      lastStatus: "Official portal reference (manual verification or RSS)",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-bssc-bihar",
      name: "Bihar Staff Selection Commission (BSSC)",
      department: "BSSC, Government of Bihar",
      sourceType: "official_portal",
      url: "https://bssc.bihar.gov.in/",
      category: "bihar_govt",
      jobCategory: "bssc",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-csbc-bihar-police",
      name: "Central Selection Board of Constable (CSBC Bihar Police)",
      department: "CSBC, Bihar Police",
      sourceType: "official_portal",
      url: "https://csbc.bihar.gov.in/",
      category: "bihar_govt",
      jobCategory: "bihar_police",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-bpssc-bihar-police",
      name: "Bihar Police Subordinate Services Commission (BPSSC)",
      department: "BPSSC, Bihar Police",
      sourceType: "official_portal",
      url: "https://bpssc.bihar.gov.in/",
      category: "bihar_govt",
      jobCategory: "bihar_police",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-btsc-bihar",
      name: "Bihar Technical Service Commission (BTSC)",
      department: "BTSC, Government of Bihar",
      sourceType: "official_portal",
      url: "https://btsc.bihar.gov.in/",
      category: "bihar_govt",
      jobCategory: "btsc",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-state-bihar",
      name: "Government of Bihar State Portal (Health, Education, Panchayati Raj)",
      department: "Government of Bihar",
      sourceType: "official_portal",
      url: "https://state.bihar.gov.in/",
      category: "bihar_govt",
      jobCategory: "bihar_govt_jobs",
      enabled: true,
      lastStatus: "Official state portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-bseb-bihar",
      name: "Bihar School Examination Board (BSEB)",
      department: "BSEB Patna",
      sourceType: "official_portal",
      url: "https://biharboardonline.bihar.gov.in/",
      category: "board_exam",
      jobCategory: "bseb_board",
      enabled: true,
      lastStatus: "Official board portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-bseb-secondary",
      name: "BSEB Matric / Secondary Portal",
      department: "BSEB Patna",
      sourceType: "official_portal",
      url: "https://secondary.biharboardonline.com/",
      category: "board_exam",
      jobCategory: "bseb_board",
      enabled: true,
      lastStatus: "Official board portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-bceceb-bihar",
      name: "BCECEB Bihar \u2014 ITI / Polytechnic / Engineering Entrance",
      department: "BCECEB, Government of Bihar",
      sourceType: "official_portal",
      url: "https://bceceboard.bihar.gov.in/",
      category: "entrance_exam",
      jobCategory: "iti_polytechnic_admissions",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-lnmu-darbhanga",
      name: "Lalit Narayan Mithila University (LNMU) Darbhanga",
      department: "LNMU Darbhanga (Madhubani / Mithila Region)",
      sourceType: "university_feed",
      url: "https://lnmu.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-cetbed-lnmu",
      name: "Bihar CET-B.Ed Entrance Portal (LNMU)",
      department: "LNMU Nodal University, Bihar",
      sourceType: "university_feed",
      url: "https://biharcetbed-lnmu.in/",
      category: "entrance_exam",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official entrance portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-brabu-muzaffarpur",
      name: "BRABU Muzaffarpur (Bihar University)",
      department: "BRABU Muzaffarpur",
      sourceType: "university_feed",
      url: "https://brabu.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-patna-university",
      name: "Patna University",
      department: "Patna University",
      sourceType: "university_feed",
      url: "https://pup.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-ppu-patna",
      name: "Patliputra University (PPU) Patna",
      department: "PPU Patna",
      sourceType: "university_feed",
      url: "https://ppup.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-magadh-university",
      name: "Magadh University Bodh Gaya",
      department: "Magadh University",
      sourceType: "university_feed",
      url: "https://magadhuniversity.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-vksu-ara",
      name: "Veer Kunwar Singh University (VKSU) Ara",
      department: "VKSU Ara",
      sourceType: "university_feed",
      url: "https://vksu.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-munger-university",
      name: "Munger University",
      department: "Munger University",
      sourceType: "university_feed",
      url: "https://mungeruniversity.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-purnea-university",
      name: "Purnea University",
      department: "Purnea University",
      sourceType: "university_feed",
      url: "https://purneauniversity.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-bnmu-madhepura",
      name: "BN Mandal University (BNMU) Madhepura",
      department: "BNMU Madhepura",
      sourceType: "university_feed",
      url: "https://bnmu.ac.in/",
      category: "university_update",
      jobCategory: "university_admissions",
      enabled: true,
      lastStatus: "Official university portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-nsp-scholarship",
      name: "National Scholarship Portal (NSP) India",
      department: "Ministry of Electronics & IT, Govt. of India",
      sourceType: "official_portal",
      url: "https://scholarships.gov.in/",
      category: "scholarship",
      jobCategory: "scholarship_applications",
      enabled: true,
      lastStatus: "Official scholarship portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-pms-bihar",
      name: "Bihar Post Matric Scholarship Portal",
      department: "Education Department, Government of Bihar",
      sourceType: "official_portal",
      url: "https://pmsonline.bih.nic.in/",
      category: "scholarship",
      jobCategory: "scholarship_applications",
      enabled: true,
      lastStatus: "Official Bihar scholarship portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-ssc-india",
      name: "Staff Selection Commission (SSC)",
      department: "Staff Selection Commission, Govt. of India",
      sourceType: "official_portal",
      url: "https://ssc.gov.in/",
      category: "central_govt",
      jobCategory: "ssc",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-upsc-india",
      name: "Union Public Service Commission (UPSC)",
      department: "UPSC, Govt. of India",
      sourceType: "official_portal",
      url: "https://upsc.gov.in/",
      category: "central_govt",
      jobCategory: "upsc",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-rrb-patna",
      name: "Railway Recruitment Board (RRB Patna)",
      department: "Ministry of Railways, Govt. of India",
      sourceType: "official_portal",
      url: "https://www.rrbpatna.gov.in/",
      category: "central_govt",
      jobCategory: "railway",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-india-post-gds",
      name: "India Post GDS Online",
      department: "Department of Posts, Govt. of India",
      sourceType: "official_portal",
      url: "https://indiapostgdsonline.gov.in/",
      category: "central_govt",
      jobCategory: "india_post",
      enabled: true,
      lastStatus: "Official portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    },
    {
      id: "src-employment-news",
      name: "Employment News (Govt. of India)",
      department: "Publications Division, Govt. of India",
      sourceType: "official_portal",
      url: "https://employmentnews.gov.in/",
      category: "employment_news",
      jobCategory: "central_govt_jobs",
      enabled: true,
      lastStatus: "Official employment news portal reference",
      createdAt: INITIAL_SOURCE_TIMESTAMP,
      updatedAt: INITIAL_SOURCE_TIMESTAMP
    }
  ];
}
export {
  ALL_NOTIFICATION_CATEGORY_IDS,
  BIHAR_DISTRICTS,
  CATEGORY_META,
  DEFAULT_CUSTOMER_CATEGORIES,
  DELIVERY_UNCONFIRMED_MESSAGE,
  FULFILLMENT_OPTIONS,
  INITIAL_PRICING_TIMESTAMP,
  INITIAL_SOURCE_TIMESTAMP,
  JOB_ALERT_CATEGORIES,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_STATUS_LABELS,
  OFFICIAL_PORTAL_DIRECTORY,
  ORDER_STATUS_FLOW,
  PAYMENT_METHODS,
  PAYMENT_STATUS_LABELS,
  POPULAR_SERVICES,
  PORTAL_SECTIONS,
  PRICING_STATUS_LABELS,
  PRICING_TYPE_LABELS,
  QUALIFICATION_OPTIONS,
  SERVICES,
  VERIFICATION_STATUS_LABELS,
  computeCustomerPrice,
  createInitialDeliveryRates,
  createInitialNotificationSources,
  createInitialPricingMaster,
  formatINR,
  getDeliveryChargeForMode,
  getJobCategoryLabel,
  getNotificationCategoryLabel,
  isLiveApprovedStatus,
  isPublishedLiveStatus,
  toPublicDeliveryRates,
  toPublicPricingItem
};
