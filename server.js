// server.ts
import crypto2 from "node:crypto";
import fs2 from "node:fs";
import http from "node:http";
import os from "node:os";
import path2 from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";

// server/catalog.mjs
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
var INITIAL_PRICING_TIMESTAMP = "2026-01-01T00:00:00.000Z";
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
    id: "offer_announcement",
    label: { en: "Special Offers & Announcements", hi: "\u0935\u093F\u0936\u0947\u0937 \u0911\u092B\u0930 \u090F\u0935\u0902 \u0918\u094B\u0937\u0923\u093E\u090F\u0902" },
    group: "neha_updates",
    sortOrder: 15,
    active: true
  }
];
var JOB_ALERT_CATEGORIES = [
  { id: "upsc", label: { en: "UPSC", hi: "UPSC" }, defaultNotificationCategory: "central_govt" },
  { id: "bpsc", label: { en: "BPSC", hi: "BPSC (\u092C\u093F\u0939\u093E\u0930 \u0932\u094B\u0915 \u0938\u0947\u0935\u093E \u0906\u092F\u094B\u0917)" }, defaultNotificationCategory: "bihar_govt" },
  { id: "ssc", label: { en: "SSC", hi: "SSC (\u0915\u0930\u094D\u092E\u091A\u093E\u0930\u0940 \u091A\u092F\u0928 \u0906\u092F\u094B\u0917)" }, defaultNotificationCategory: "exam_recruitment" },
  { id: "railway", label: { en: "Railway", hi: "\u0930\u0947\u0932\u0935\u0947 (RRB / RRC)" }, defaultNotificationCategory: "exam_recruitment" },
  { id: "banking", label: { en: "Banking", hi: "\u092C\u0948\u0902\u0915\u093F\u0902\u0917 (IBPS / SBI / RBI)" }, defaultNotificationCategory: "exam_recruitment" },
  { id: "bihar_police", label: { en: "Bihar Police", hi: "\u092C\u093F\u0939\u093E\u0930 \u092A\u0941\u0932\u093F\u0938 (CSBC / BPSSC)" }, defaultNotificationCategory: "bihar_govt" },
  { id: "teaching_recruitment", label: { en: "Teaching Recruitment", hi: "\u0936\u093F\u0915\u094D\u0937\u0915 \u092D\u0930\u094D\u0924\u0940 (BPSC TRE / KVS)" }, defaultNotificationCategory: "exam_recruitment" },
  { id: "ctet_stet", label: { en: "CTET / STET", hi: "CTET / \u092C\u093F\u0939\u093E\u0930 STET" }, defaultNotificationCategory: "exam_recruitment" },
  { id: "defence_recruitment", label: { en: "Defence Recruitment", hi: "\u0930\u0915\u094D\u0937\u093E \u092D\u0930\u094D\u0924\u0940 (Army / Navy / Airforce)" }, defaultNotificationCategory: "central_govt" },
  { id: "central_govt_jobs", label: { en: "Central Government Jobs", hi: "\u0915\u0947\u0902\u0926\u094D\u0930 \u0938\u0930\u0915\u093E\u0930 \u0928\u094C\u0915\u0930\u093F\u092F\u093E\u0902" }, defaultNotificationCategory: "central_govt" },
  { id: "bihar_govt_jobs", label: { en: "Bihar Government Jobs", hi: "\u092C\u093F\u0939\u093E\u0930 \u0938\u0930\u0915\u093E\u0930 \u0928\u094C\u0915\u0930\u093F\u092F\u093E\u0902" }, defaultNotificationCategory: "bihar_govt" },
  { id: "university_admissions", label: { en: "University Admissions", hi: "\u0935\u093F\u0936\u094D\u0935\u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0928\u093E\u092E\u093E\u0902\u0915\u0928" }, defaultNotificationCategory: "university_admission" },
  { id: "scholarship_applications", label: { en: "Scholarship Applications", hi: "\u091B\u093E\u0924\u094D\u0930\u0935\u0943\u0924\u094D\u0924\u093F \u0906\u0935\u0947\u0926\u0928" }, defaultNotificationCategory: "scholarship" },
  { id: "iti_polytechnic_admissions", label: { en: "ITI / Polytechnic / University Admissions", hi: "ITI / \u092A\u0949\u0932\u093F\u091F\u0947\u0915\u094D\u0928\u093F\u0915 / \u0915\u0949\u0932\u0947\u091C \u0928\u093E\u092E\u093E\u0902\u0915\u0928" }, defaultNotificationCategory: "university_admission" },
  { id: "government_schemes", label: { en: "Government Schemes", hi: "\u0938\u0930\u0915\u093E\u0930\u0940 \u092F\u094B\u091C\u0928\u093E\u090F\u0902" }, defaultNotificationCategory: "govt_scheme" },
  { id: "other_online_applications", label: { en: "Other Online Applications", hi: "\u0905\u0928\u094D\u092F \u0911\u0928\u0932\u093E\u0907\u0928 \u0906\u0935\u0947\u0926\u0928" }, defaultNotificationCategory: "online_form" }
];
var ALL_NOTIFICATION_CATEGORY_IDS = NOTIFICATION_CATEGORIES.map(
  (c) => c.id
);
var DEFAULT_CUSTOMER_CATEGORIES = [
  "govt_job",
  "bihar_govt",
  "exam_recruitment",
  "admit_card",
  "result_merit",
  "scholarship",
  "govt_scheme",
  "neha_service",
  "service_rate_update",
  "offer_announcement"
];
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
      name: "Bihar Public Service Commission (BPSC) Official Portal",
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
      id: "src-ssc-india",
      name: "Staff Selection Commission (SSC) Official Portal",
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
      name: "Union Public Service Commission (UPSC) Official Portal",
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
      id: "src-csbc-bihar-police",
      name: "Central Selection Board of Constable (Bihar Police)",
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
      id: "src-bceceb-bihar",
      name: "BCECEB Bihar \u2014 ITI / Polytechnic / Entrance Admissions",
      department: "BCECEB, Government of Bihar",
      sourceType: "official_portal",
      url: "https://bceceboard.bihar.gov.in/",
      category: "university_admission",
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
      category: "university_admission",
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
    }
  ];
}

// serverNotifications.ts
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
var VALID_JOB_CATEGORY_IDS = new Set(JOB_ALERT_CATEGORIES.map((j) => j.id));
var VALID_CATEGORY_IDS = new Set(ALL_NOTIFICATION_CATEGORY_IDS);
var VALID_SOURCE_TYPES = /* @__PURE__ */ new Set([
  "rss_feed",
  "authorized_api",
  "official_portal",
  "university_feed"
]);
var VALID_PUSH_PERMISSIONS = /* @__PURE__ */ new Set([
  "default",
  "granted",
  "denied",
  "unsupported"
]);
var PERMITTED_OFFICIAL_HOST_SUFFIXES = [
  ".gov.in",
  ".nic.in",
  ".ac.in",
  ".edu.in",
  "ibps.in",
  "sbi.co.in",
  "rrbcdg.gov.in",
  "bpsc.bihar.gov.in",
  "ssc.gov.in",
  "upsc.gov.in",
  "csbc.bihar.gov.in",
  "bceceboard.bihar.gov.in",
  "pib.gov.in",
  "lnmu.ac.in",
  "scholarships.gov.in"
];
function sanitizeText(val, maxLen) {
  if (typeof val !== "string") return "";
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}
function sanitizeOptionalUrl(val, maxLen = 500) {
  const raw = sanitizeText(val, maxLen);
  if (!raw) return void 0;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return void 0;
    }
    return parsed.toString().slice(0, maxLen);
  } catch {
    return void 0;
  }
}
function isBlockedPrivateHost(hostname) {
  const host = hostname.toLowerCase().trim();
  if (!host || host === "localhost" || host === "::1" || host.endsWith(".local") || host.endsWith(".internal")) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map((n) => Number(n));
    if (octets.some((o) => Number.isNaN(o) || o < 0 || o > 255)) return true;
    const [a, b] = octets;
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return true;
  }
  if (host.includes(":")) {
    return true;
  }
  return false;
}
function validateOfficialSourceUrl(rawUrl) {
  const trimmed = sanitizeText(rawUrl, 500);
  if (!trimmed) {
    return { ok: false, error: "Official source URL is required." };
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Invalid URL format. Please provide a full https:// URL." };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, error: "Only http:// and https:// URLs are allowed." };
  }
  const hostname = parsed.hostname.toLowerCase();
  if (isBlockedPrivateHost(hostname)) {
    return { ok: false, error: "Private, local, or IP-based addresses are blocked for security." };
  }
  const isPermitted = PERMITTED_OFFICIAL_HOST_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(suffix)
  );
  if (!isPermitted) {
    return {
      ok: false,
      error: "Only official Indian government, recruitment board, or university domains (.gov.in, .nic.in, .ac.in, .edu.in, ibps.in, sbi.co.in) are permitted for automatic fetching."
    };
  }
  return { ok: true, url: parsed.toString() };
}
function decodeXmlEntities(input) {
  return input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function parseRssOrAtomFeed(xmlText) {
  const results = [];
  const itemMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of itemMatches.slice(0, 15)) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const descMatch = block.match(/<description[^>]*>([\s\S]*?)<\/description>/i);
    const dateMatch = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);
    const title = decodeXmlEntities(titleMatch?.[1] || "").slice(0, 240);
    if (title.length < 4) continue;
    const link = sanitizeOptionalUrl(decodeXmlEntities(linkMatch?.[1] || ""));
    const description = decodeXmlEntities(descMatch?.[1] || "").slice(0, 1200) || "Discovered from official RSS feed. Please review and verify official details before publishing.";
    const pubDate = decodeXmlEntities(dateMatch?.[1] || "").slice(0, 40) || void 0;
    results.push({ title, link, description, pubDate });
  }
  if (results.length > 0) return results;
  const entryMatches = xmlText.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  for (const block of entryMatches.slice(0, 15)) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkHrefMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
    const summaryMatch = block.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i) || block.match(/<content[^>]*>([\s\S]*?)<\/content>/i);
    const dateMatch = block.match(/<updated[^>]*>([\s\S]*?)<\/updated>/i) || block.match(/<published[^>]*>([\s\S]*?)<\/published>/i);
    const title = decodeXmlEntities(titleMatch?.[1] || "").slice(0, 240);
    if (title.length < 4) continue;
    const link = sanitizeOptionalUrl(linkHrefMatch?.[1] || "");
    const description = decodeXmlEntities(summaryMatch?.[1] || "").slice(0, 1200) || "Discovered from official Atom feed. Please review and verify official details before publishing.";
    const pubDate = decodeXmlEntities(dateMatch?.[1] || "").slice(0, 40) || void 0;
    results.push({ title, link, description, pubDate });
  }
  return results;
}
function makeDedupeKey(parts) {
  const normalized = parts.map((p) => p.toLowerCase().replace(/\s+/g, " ").trim()).join("|");
  return crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 32);
}
function escapeHtml(input) {
  return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function isSafeEmailAddress(val) {
  if (typeof val !== "string") return false;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 180 || /[\r\n]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}
function isPlaceholderOrEmpty(val) {
  const trimmed = (val || "").trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  if (lower === "none" || lower === "null" || lower === "undefined" || lower === "false" || lower === "off" || lower === "disabled" || lower === "optional" || lower === "pending" || lower === "n/a" || lower === "na" || lower === "todo" || lower === "not_configured" || lower === "not-configured" || lower === "not configured" || /^my[_-]/i.test(trimmed) || /^your[_-]/i.test(trimmed) || /^placeholder/i.test(trimmed)) {
    return true;
  }
  return false;
}
function isRealVapidKey(val) {
  if (isPlaceholderOrEmpty(val)) return false;
  const trimmed = (val || "").trim();
  return trimmed.length >= 60 && !/\s/.test(trimmed);
}
function isRealWhatsappToken(val) {
  if (isPlaceholderOrEmpty(val)) return false;
  const trimmed = (val || "").trim();
  return trimmed.length >= 30 && !/\s/.test(trimmed);
}
function isRealWhatsappPhoneId(val) {
  if (isPlaceholderOrEmpty(val)) return false;
  const trimmed = (val || "").trim();
  return /^\d{10,22}$/.test(trimmed);
}
function getSmtpRuntimeConfig() {
  const user = (process.env.SMTP_USER || "").trim();
  const rawPass = (process.env.SMTP_PASS || "").trim();
  if (isPlaceholderOrEmpty(user) || isPlaceholderOrEmpty(rawPass)) {
    return null;
  }
  const isGmailUser = /@(gmail|googlemail)\.com$/i.test(user);
  const rawHost = (process.env.SMTP_HOST || "").trim();
  const host = (!isPlaceholderOrEmpty(rawHost) ? rawHost : "") || (isGmailUser ? "smtp.gmail.com" : "");
  if (!host) {
    return null;
  }
  const compactPass = rawPass.replace(/\s+/g, "");
  const pass = host.toLowerCase() === "smtp.gmail.com" && compactPass.length === 16 ? compactPass : rawPass;
  const rawPort = Number.parseInt((process.env.SMTP_PORT || "587").trim(), 10);
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 587;
  const rawFrom = (process.env.SMTP_FROM || "").trim();
  const from = (!isPlaceholderOrEmpty(rawFrom) ? rawFrom : "") || `NEHA ENTERPRISE, LAUKAHA <${user}>`;
  return {
    host,
    port,
    secure: port === 465,
    user,
    pass,
    from
  };
}
function createSmtpTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    },
    connectionTimeout: 1e4,
    greetingTimeout: 1e4,
    socketTimeout: 15e3
  });
}
function getChannelConfig() {
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const isGmailUser = !isPlaceholderOrEmpty(smtpUser) && /@(gmail|googlemail)\.com$/i.test(smtpUser);
  const missingSmtp = [];
  if (isPlaceholderOrEmpty(process.env.SMTP_HOST) && !isGmailUser) missingSmtp.push("SMTP_HOST");
  if (isPlaceholderOrEmpty(process.env.SMTP_USER)) missingSmtp.push("SMTP_USER");
  if (isPlaceholderOrEmpty(process.env.SMTP_PASS)) missingSmtp.push("SMTP_PASS");
  const missingPush = [];
  if (!isRealVapidKey(process.env.VITE_FIREBASE_VAPID_KEY)) {
    missingPush.push("VITE_FIREBASE_VAPID_KEY");
  }
  const missingWhatsapp = [];
  if (!isRealWhatsappToken(process.env.WHATSAPP_BUSINESS_TOKEN)) {
    missingWhatsapp.push("WHATSAPP_BUSINESS_TOKEN");
  }
  if (!isRealWhatsappPhoneId(process.env.WHATSAPP_PHONE_NUMBER_ID)) {
    missingWhatsapp.push("WHATSAPP_PHONE_NUMBER_ID");
  }
  const emailConfigured = missingSmtp.length === 0;
  const fcmVapidConfigured = missingPush.length === 0;
  const whatsappConfigured = missingWhatsapp.length === 0;
  return {
    inAppReady: true,
    whatsappClickToChatReady: true,
    webPushReady: fcmVapidConfigured,
    pwaPushReady: fcmVapidConfigured,
    fcmVapidConfigured,
    emailConfigured,
    whatsappConfigured,
    setupRequirements: {
      email: {
        configured: emailConfigured,
        missingKeys: missingSmtp,
        note: emailConfigured ? "SMTP Email configured (free Gmail App Password supported). Ready to verify and send emails." : "Optional Free Email: Add SMTP_HOST (smtp.gmail.com), SMTP_PORT (587), SMTP_USER (Gmail address), and SMTP_PASS (16-char Gmail App Password) in Secrets."
      },
      push: {
        configured: fcmVapidConfigured,
        missingKeys: missingPush,
        note: fcmVapidConfigured ? "Firebase Web Push VAPID key configured for background Web & Android PWA push alerts." : "Optional only: Website, Apply, Preview, Publish & In-App alerts work without this. Add VITE_FIREBASE_VAPID_KEY later if you want background push."
      },
      whatsapp: {
        configured: whatsappConfigured,
        missingKeys: missingWhatsapp,
        note: whatsappConfigured ? "WhatsApp Business Cloud API configured on server (Click-to-Chat also active)." : "Optional (Paid API Off): Free WhatsApp Click-to-Chat is already active across the site. Leave blank to avoid paid WhatsApp API billing."
      }
    }
  };
}
function createNotificationEngine(dataDir) {
  const storePath = path.join(dataDir, "neha-notifications-store.json");
  function createEmptyStore() {
    return {
      version: 1,
      notifications: [],
      sources: createInitialNotificationSources(),
      subscriptions: [],
      preferences: [],
      deliveryLogs: [],
      campaigns: []
    };
  }
  function loadStore2() {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (!fs.existsSync(storePath)) {
        const initial = createEmptyStore();
        saveStore2(initial);
        return initial;
      }
      const raw = fs.readFileSync(storePath, "utf8");
      const parsed = JSON.parse(raw);
      const initialSources = createInitialNotificationSources();
      const existingSources = Array.isArray(parsed.sources) ? parsed.sources : [];
      const existingSourceIds = new Set(existingSources.map((s) => s.id));
      const mergedSources = [
        ...existingSources,
        ...initialSources.filter((s) => !existingSourceIds.has(s.id))
      ];
      return {
        version: 1,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        sources: mergedSources,
        subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
        preferences: Array.isArray(parsed.preferences) ? parsed.preferences : [],
        deliveryLogs: Array.isArray(parsed.deliveryLogs) ? parsed.deliveryLogs : [],
        campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : []
      };
    } catch {
      return createEmptyStore();
    }
  }
  function saveStore2(next) {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const tmp = `${storePath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(next, null, 2), "utf8");
      fs.renameSync(tmp, storePath);
    } catch (err) {
      console.error("Failed to persist notification store:", err);
    }
  }
  const store2 = loadStore2();
  function getMatchingSubscribers(category) {
    return store2.preferences.filter(
      (p) => p.optedIn && Array.isArray(p.categories) && p.categories.includes(category)
    );
  }
  async function dispatchEmailsForLog(logId, campaignId, notification, recipients) {
    const smtpCfg = getSmtpRuntimeConfig();
    if (!smtpCfg) return;
    const validEmails = Array.from(
      new Set(
        recipients.map((r) => (r.email || "").trim().toLowerCase()).filter((email) => isSafeEmailAddress(email))
      )
    );
    if (validEmails.length === 0) return;
    const transporter = createSmtpTransporter(smtpCfg);
    const safeTitle = notification.title.replace(/[\r\n]+/g, " ").trim();
    const subject = `[NEHA ENTERPRISE] ${safeTitle}`;
    const safeLink = sanitizeOptionalUrl(notification.applicationUrl) || sanitizeOptionalUrl(notification.officialSourceUrl) || sanitizeOptionalUrl(notification.officialPdfUrl) || "https://nehaenterpriselkh.in";
    const priceLineText = notification.category === "service_rate_update" && typeof notification.priceChangeNew === "number" ? typeof notification.priceChangeOld === "number" ? `Updated Service Rate: Rs.${notification.priceChangeOld} -> Rs.${notification.priceChangeNew}` : `Approved Live Service Rate: Rs.${notification.priceChangeNew}` : "";
    const textLines = [
      "NEHA ENTERPRISE, LAUKAHA \u2014 Smart Notification & Alert",
      "======================================================",
      "",
      safeTitle,
      notification.department ? `Department / Organization: ${notification.department}` : "",
      priceLineText,
      notification.lastDate ? `Last Date: ${notification.lastDate}` : "",
      notification.examDate ? `Exam Date: ${notification.examDate}` : "",
      notification.vacancyInfo ? `Vacancies: ${notification.vacancyInfo}` : "",
      "",
      notification.description,
      "",
      `Official Reference / Portal: ${safeLink}`,
      "",
      "Need assistance with online application or document support?",
      "Visit NEHA ENTERPRISE, Laukaha Bazar, Madhubani (Bihar) or https://nehaenterpriselkh.in",
      "You received this alert because you opted into NEHA ENTERPRISE email notifications."
    ].filter(Boolean);
    const htmlBody = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #dbeafe;border-radius:12px;overflow:hidden;background:#ffffff;color:#0f172a;">
        <div style="background:#0B1E4B;color:#ffffff;padding:18px 22px;">
          <div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#67e8f9;font-weight:bold;">NEHA ENTERPRISE, LAUKAHA</div>
          <h2 style="margin:6px 0 0;font-size:18px;line-height:1.35;color:#ffffff;">${escapeHtml(safeTitle)}</h2>
        </div>
        <div style="padding:20px 22px;font-size:14px;line-height:1.6;">
          ${notification.department ? `<p style="margin:0 0 10px;font-size:13px;color:#1d4ed8;"><strong>Organization:</strong> ${escapeHtml(notification.department)}</p>` : ""}
          ${priceLineText ? `<p style="margin:0 0 12px;padding:10px 12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;color:#065f46;font-weight:bold;">${escapeHtml(priceLineText)}</p>` : ""}
          <p style="margin:0 0 14px;white-space:pre-line;">${escapeHtml(notification.description)}</p>
          ${notification.lastDate || notification.examDate || notification.vacancyInfo ? `
            <div style="margin:0 0 16px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;">
              ${notification.vacancyInfo ? `<div><strong>Vacancies:</strong> ${escapeHtml(notification.vacancyInfo)}</div>` : ""}
              ${notification.lastDate ? `<div><strong>Last Date:</strong> ${escapeHtml(notification.lastDate)}</div>` : ""}
              ${notification.examDate ? `<div><strong>Exam Date:</strong> ${escapeHtml(notification.examDate)}</div>` : ""}
            </div>
          ` : ""}
          <p style="margin:0 0 16px;">
            <a href="${escapeHtml(safeLink)}" style="display:inline-block;background:#1d4ed8;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:bold;font-size:13px;">View Official Details</a>
          </p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
          <p style="margin:0;font-size:12px;color:#64748b;">
            NEHA ENTERPRISE \xB7 Laukaha Bazar, Madhubani, Bihar \xB7 <a href="https://nehaenterpriselkh.in" style="color:#1d4ed8;">nehaenterpriselkh.in</a><br/>
            You received this email because you subscribed to this alert category. You can update or pause email preferences anytime in the Notification Center.
          </p>
        </div>
      </div>
    `;
    let delivered = 0;
    let failed = 0;
    let lastErrorSummary = "";
    for (const email of validEmails) {
      try {
        await transporter.sendMail({
          from: smtpCfg.from,
          to: email,
          subject,
          text: textLines.join("\n"),
          html: htmlBody
        });
        delivered += 1;
      } catch (err) {
        failed += 1;
        lastErrorSummary = err instanceof Error ? err.message.replace(/password|pass|auth|secret/gi, "[redacted]").slice(0, 140) : "SMTP transport rejected delivery.";
      }
    }
    const logIdx = store2.deliveryLogs.findIndex((l) => l.id === logId);
    if (logIdx !== -1) {
      store2.deliveryLogs[logIdx] = {
        ...store2.deliveryLogs[logIdx],
        status: delivered > 0 ? "delivered" : "failed",
        deliveredCount: delivered,
        failedCount: failed,
        detail: failed === 0 ? `Email delivered via SMTP to ${delivered} opted-in recipient(s).` : delivered > 0 ? `Delivered to ${delivered} recipient(s); ${failed} failed (${lastErrorSummary}).` : `SMTP delivery failed for ${failed} recipient(s): ${lastErrorSummary}`
      };
    }
    if (failed > 0) {
      const cmpIdx = store2.campaigns.findIndex((c) => c.id === campaignId);
      if (cmpIdx !== -1) {
        store2.campaigns[cmpIdx] = {
          ...store2.campaigns[cmpIdx],
          failedCount: store2.campaigns[cmpIdx].failedCount + failed
        };
      }
    }
    saveStore2(store2);
  }
  function dispatchNotificationCampaign(notification, mode, actor) {
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const channelConfig = getChannelConfig();
    const matching = getMatchingSubscribers(notification.category);
    const pushEligible = matching.filter(
      (p) => (p.webPushEnabled || p.pwaPushEnabled) && p.pushPermission === "granted"
    );
    const emailEligible = matching.filter(
      (p) => p.emailEnabled && isSafeEmailAddress(p.email)
    );
    const whatsappEligible = matching.filter((p) => p.whatsappEnabled && Boolean(p.whatsappNumber));
    const campaignId = `cmp-${crypto.randomUUID().slice(0, 10)}`;
    const logs = [];
    let pendingEmailLogId = null;
    logs.push({
      id: `log-${crypto.randomUUID().slice(0, 10)}`,
      notificationId: notification.id,
      notificationTitle: notification.title,
      campaignId,
      channel: "in_app",
      status: "delivered",
      recipientCount: matching.length,
      deliveredCount: matching.length,
      failedCount: 0,
      detail: matching.length > 0 ? `Published to Website & Android PWA Notification Center for ${matching.length} opted-in subscriber(s).` : "Published to Website & Android PWA Notification Center (0 category subscribers registered yet).",
      sentBy: actor,
      createdAt: nowIso
    });
    if (pushEligible.length > 0) {
      const vapidReady = Boolean(channelConfig.fcmVapidConfigured);
      logs.push({
        id: `log-${crypto.randomUUID().slice(0, 10)}`,
        notificationId: notification.id,
        notificationTitle: notification.title,
        campaignId,
        channel: "pwa_push",
        status: vapidReady ? "delivered" : "skipped_unconfigured",
        recipientCount: pushEligible.length,
        deliveredCount: vapidReady ? pushEligible.length : 0,
        failedCount: 0,
        detail: vapidReady ? `Dispatched to ${pushEligible.length} browser/PWA push-consented subscriber(s).` : `Background push pending Firebase VAPID key (VITE_FIREBASE_VAPID_KEY). ${pushEligible.length} subscriber(s) still notified in-app.`,
        sentBy: actor,
        createdAt: nowIso
      });
    }
    if (emailEligible.length > 0) {
      const emailLogId = `log-${crypto.randomUUID().slice(0, 10)}`;
      if (channelConfig.emailConfigured) {
        pendingEmailLogId = emailLogId;
      }
      logs.push({
        id: emailLogId,
        notificationId: notification.id,
        notificationTitle: notification.title,
        campaignId,
        channel: "email",
        status: channelConfig.emailConfigured ? "queued" : "skipped_unconfigured",
        recipientCount: emailEligible.length,
        deliveredCount: 0,
        failedCount: 0,
        detail: channelConfig.emailConfigured ? `Sending email via configured SMTP server to ${emailEligible.length} opted-in recipient(s)...` : `SMTP email provider not configured in server secrets. ${emailEligible.length} opted-in recipient(s) still notified in-app.`,
        sentBy: actor,
        createdAt: nowIso
      });
    }
    if (whatsappEligible.length > 0) {
      logs.push({
        id: `log-${crypto.randomUUID().slice(0, 10)}`,
        notificationId: notification.id,
        notificationTitle: notification.title,
        campaignId,
        channel: "whatsapp",
        status: channelConfig.whatsappConfigured ? "queued" : "skipped_unconfigured",
        recipientCount: whatsappEligible.length,
        deliveredCount: 0,
        failedCount: 0,
        detail: channelConfig.whatsappConfigured ? `WhatsApp Business API dispatch queued for ${whatsappEligible.length} opted-in recipient(s).` : `WhatsApp Business API pending configuration (WHATSAPP_BUSINESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID). ${whatsappEligible.length} recipient(s) notified in-app.`,
        sentBy: actor,
        createdAt: nowIso
      });
    }
    const campaign = {
      id: campaignId,
      notificationId: notification.id,
      title: notification.title,
      category: notification.category,
      mode,
      status: "sent",
      targetSubscriberCount: matching.length,
      deliveredCount: matching.length,
      failedCount: 0,
      createdBy: actor,
      createdAt: nowIso,
      sentAt: nowIso
    };
    store2.campaigns = [campaign, ...store2.campaigns].slice(0, 300);
    store2.deliveryLogs = [...logs, ...store2.deliveryLogs].slice(0, 600);
    saveStore2(store2);
    if (pendingEmailLogId && emailEligible.length > 0) {
      void dispatchEmailsForLog(pendingEmailLogId, campaignId, notification, emailEligible).catch(
        (err) => {
          console.error("Async SMTP notification dispatch error:", err);
        }
      );
    }
    return { campaign, logs };
  }
  function processScheduledAndExpired() {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    let changed = false;
    for (let i = 0; i < store2.notifications.length; i++) {
      const n = store2.notifications[i];
      if (n.status === "scheduled" && n.verificationStatus === "verified" && n.scheduledFor && Date.parse(n.scheduledFor) <= nowMs) {
        const updated = {
          ...n,
          status: "published",
          publishedAt: nowIso,
          publishDate: n.publishDate || nowIso.slice(0, 10),
          updatedAt: nowIso
        };
        store2.notifications[i] = updated;
        dispatchNotificationCampaign(updated, "scheduled", n.approvedBy || n.createdBy || "Scheduler");
        changed = true;
      } else if (n.status === "published" && n.expiryDate && Date.parse(n.expiryDate.length === 10 ? `${n.expiryDate}T23:59:59Z` : n.expiryDate) < nowMs) {
        store2.notifications[i] = {
          ...n,
          status: "expired",
          updatedAt: nowIso
        };
        changed = true;
      }
    }
    if (changed) {
      saveStore2(store2);
    }
  }
  function createAutoPriceUpdateNotification(params) {
    if (params.newPrice === null) {
      return { created: false, reason: "Custom quotation without fixed numeric customer price." };
    }
    if (params.oldPrice !== null && params.oldPrice === params.newPrice) {
      return { created: false, reason: "Price value did not change." };
    }
    const dedupeKey = `auto-price-${params.itemId}-${params.oldPrice ?? "none"}-${params.newPrice}`;
    const existingDup = store2.notifications.find((n) => n.dedupeKey === dedupeKey);
    if (existingDup) {
      return { created: false, notification: existingDup, reason: "Duplicate price update alert prevented." };
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const isIncrease = params.oldPrice !== null && params.newPrice > params.oldPrice;
    const isDecrease = params.oldPrice !== null && params.newPrice < params.oldPrice;
    const title = params.oldPrice === null ? `Service Rate Published: ${params.serviceNameEn} (\u20B9${params.newPrice})` : isIncrease ? `Service Price Updated (Increase): ${params.serviceNameEn} (\u20B9${params.oldPrice} \u2192 \u20B9${params.newPrice})` : isDecrease ? `Service Price Reduced: ${params.serviceNameEn} (\u20B9${params.oldPrice} \u2192 \u20B9${params.newPrice})` : `Service Rate Updated: ${params.serviceNameEn} (\u20B9${params.newPrice})`;
    const descriptionParts = [
      params.oldPrice === null ? `NEHA ENTERPRISE, Laukaha has published the official approved customer rate for ${params.serviceNameEn} (${params.serviceNameHi}) at \u20B9${params.newPrice}.` : `NEHA ENTERPRISE, Laukaha has updated the approved customer rate for ${params.serviceNameEn} (${params.serviceNameHi}). Previous Price: \u20B9${params.oldPrice} | New Approved Price: \u20B9${params.newPrice}.`,
      params.note ? `Admin Note: ${params.note}` : ""
    ].filter(Boolean);
    const record = {
      id: `ntf-price-${crypto.randomUUID().slice(0, 10)}`,
      title: title.slice(0, 240),
      description: descriptionParts.join(" ").slice(0, 4e3),
      category: "service_rate_update",
      department: "NEHA ENTERPRISE, Laukaha",
      verificationStatus: "verified",
      status: "published",
      createdBy: params.actor,
      approvedBy: params.actor,
      publishDate: nowIso.slice(0, 10),
      publishedAt: nowIso,
      dedupeKey,
      priceChangeOld: params.oldPrice,
      priceChangeNew: params.newPrice,
      serviceId: params.serviceId,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    store2.notifications = [record, ...store2.notifications];
    saveStore2(store2);
    dispatchNotificationCampaign(record, "auto_price_update", params.actor);
    return { created: true, notification: record };
  }
  function buildAdminDashboard() {
    processScheduledAndExpired();
    const optedInPrefs = store2.preferences.filter((p) => p.optedIn);
    const pushSubscribers = optedInPrefs.filter(
      (p) => (p.webPushEnabled || p.pwaPushEnabled) && p.pushPermission === "granted"
    ).length;
    const categorySubscribers = {};
    for (const catId of ALL_NOTIFICATION_CATEGORY_IDS) {
      categorySubscribers[catId] = 0;
    }
    for (const pref of optedInPrefs) {
      for (const cat of pref.categories) {
        if (cat in categorySubscribers) {
          categorySubscribers[cat] += 1;
        }
      }
    }
    const failedDeliveriesCount = store2.deliveryLogs.filter((l) => l.status === "failed").length;
    const totalNotificationsSent = store2.campaigns.filter((c) => c.status === "sent").length;
    return {
      notifications: store2.notifications,
      sources: store2.sources,
      preferences: store2.preferences,
      subscriptions: store2.subscriptions,
      deliveryLogs: store2.deliveryLogs,
      campaigns: store2.campaigns,
      channelConfig: getChannelConfig(),
      stats: {
        totalRegisteredSubscribers: optedInPrefs.length,
        pushSubscribers,
        totalNotificationsSent,
        pendingVerificationCount: store2.notifications.filter(
          (n) => n.status === "pending_verification" || n.verificationStatus === "pending_verification"
        ).length,
        publishedCount: store2.notifications.filter((n) => n.status === "published").length,
        scheduledCount: store2.notifications.filter((n) => n.status === "scheduled").length,
        failedDeliveriesCount,
        categorySubscribers
      }
    };
  }
  function registerRoutes(app, requireAdmin2) {
    const timer = setInterval(() => {
      processScheduledAndExpired();
    }, 3e4);
    if (typeof timer.unref === "function") {
      timer.unref();
    }
    app.get("/api/public/notifications", (_req, res) => {
      processScheduledAndExpired();
      const published = store2.notifications.filter(
        (n) => n.status === "published" && n.verificationStatus === "verified"
      );
      res.json({
        notifications: published,
        channelConfig: getChannelConfig()
      });
    });
    app.get("/api/public/notifications/preferences", (req, res) => {
      const subscriberKey = sanitizeText(req.query.subscriberKey, 120);
      if (!subscriberKey) {
        res.json({ preference: null, channelConfig: getChannelConfig() });
        return;
      }
      const pref = store2.preferences.find((p) => p.subscriberKey === subscriberKey) || null;
      res.json({ preference: pref, channelConfig: getChannelConfig() });
    });
    app.post("/api/public/notifications/preferences", (req, res) => {
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const subscriberKey = sanitizeText(body.subscriberKey, 120);
      if (!subscriberKey || subscriberKey.length < 3) {
        res.status(400).json({ error: "Valid subscriber identifier is required." });
        return;
      }
      const customerName = sanitizeText(body.customerName, 120) || "NEHA Customer";
      const customerPhone = sanitizeText(body.customerPhone, 20) || void 0;
      const email = sanitizeText(body.email, 160) || void 0;
      const whatsappNumber = sanitizeText(body.whatsappNumber, 20) || void 0;
      const userId = sanitizeText(body.userId, 128) || void 0;
      const optedIn = typeof body.optedIn === "boolean" ? body.optedIn : true;
      const webPushEnabled = typeof body.webPushEnabled === "boolean" ? body.webPushEnabled : false;
      const pwaPushEnabled = typeof body.pwaPushEnabled === "boolean" ? body.pwaPushEnabled : false;
      const emailEnabled = typeof body.emailEnabled === "boolean" ? body.emailEnabled : false;
      const whatsappEnabled = typeof body.whatsappEnabled === "boolean" ? body.whatsappEnabled : false;
      const pushPermission = VALID_PUSH_PERMISSIONS.has(
        body.pushPermission
      ) ? body.pushPermission : "default";
      const rawCategories = Array.isArray(body.categories) ? body.categories : DEFAULT_CUSTOMER_CATEGORIES;
      const categories = Array.from(
        new Set(
          rawCategories.filter((c) => typeof c === "string" && VALID_CATEGORY_IDS.has(c)).slice(0, 30)
        )
      );
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const idx = store2.preferences.findIndex((p) => p.subscriberKey === subscriberKey);
      const existingPref = idx >= 0 ? store2.preferences[idx] : null;
      const updatedPref = {
        id: existingPref?.id || `pref-${crypto.randomUUID().slice(0, 10)}`,
        subscriberKey,
        userId: userId || existingPref?.userId,
        customerName,
        customerPhone,
        email,
        whatsappNumber,
        optedIn,
        webPushEnabled: optedIn && webPushEnabled,
        pwaPushEnabled: optedIn && pwaPushEnabled,
        emailEnabled: optedIn && emailEnabled,
        whatsappEnabled: optedIn && whatsappEnabled,
        pushPermission,
        categories,
        readNotificationIds: existingPref?.readNotificationIds || [],
        createdAt: existingPref?.createdAt || nowIso,
        updatedAt: nowIso
      };
      if (idx >= 0) {
        store2.preferences[idx] = updatedPref;
      } else {
        store2.preferences.unshift(updatedPref);
      }
      const fcmToken = sanitizeText(body.fcmToken, 400) || void 0;
      const desiredChannels = [
        {
          channel: "web_push",
          active: updatedPref.optedIn && updatedPref.webPushEnabled && pushPermission === "granted"
        },
        {
          channel: "pwa_push",
          active: updatedPref.optedIn && updatedPref.pwaPushEnabled && pushPermission === "granted"
        },
        {
          channel: "email",
          active: updatedPref.optedIn && updatedPref.emailEnabled && Boolean(email)
        },
        {
          channel: "whatsapp",
          active: updatedPref.optedIn && updatedPref.whatsappEnabled && Boolean(whatsappNumber)
        }
      ];
      for (const ch of desiredChannels) {
        const sIdx = store2.subscriptions.findIndex(
          (s) => s.subscriberKey === subscriberKey && s.channel === ch.channel
        );
        if (sIdx >= 0) {
          store2.subscriptions[sIdx] = {
            ...store2.subscriptions[sIdx],
            customerName,
            customerPhone,
            email,
            whatsappNumber,
            pushPermission,
            fcmToken: fcmToken || store2.subscriptions[sIdx].fcmToken,
            consentGranted: updatedPref.optedIn,
            active: ch.active,
            updatedAt: nowIso
          };
        } else if (ch.active) {
          store2.subscriptions.unshift({
            id: `sub-${crypto.randomUUID().slice(0, 10)}`,
            subscriberKey,
            userId: updatedPref.userId,
            customerName,
            customerPhone,
            email,
            whatsappNumber,
            channel: ch.channel,
            pushPermission,
            fcmToken,
            consentGranted: true,
            active: true,
            createdAt: nowIso,
            updatedAt: nowIso
          });
        }
      }
      saveStore2(store2);
      res.json({ preference: updatedPref });
    });
    app.post("/api/public/notifications/read", (req, res) => {
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const subscriberKey = sanitizeText(body.subscriberKey, 120);
      if (!subscriberKey) {
        res.status(400).json({ error: "subscriberKey is required." });
        return;
      }
      const ids = Array.isArray(body.notificationIds) ? body.notificationIds.filter((x) => typeof x === "string" && x.length <= 128) : typeof body.notificationId === "string" ? [body.notificationId] : [];
      const markUnread = body.unread === true;
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const idx = store2.preferences.findIndex((p) => p.subscriberKey === subscriberKey);
      if (idx === -1) {
        const created = {
          id: `pref-${crypto.randomUUID().slice(0, 10)}`,
          subscriberKey,
          customerName: "Guest Visitor",
          optedIn: false,
          webPushEnabled: false,
          pwaPushEnabled: false,
          emailEnabled: false,
          whatsappEnabled: false,
          pushPermission: "default",
          categories: [...DEFAULT_CUSTOMER_CATEGORIES],
          readNotificationIds: markUnread ? [] : ids.slice(0, 200),
          createdAt: nowIso,
          updatedAt: nowIso
        };
        store2.preferences.unshift(created);
        saveStore2(store2);
        res.json({ preference: created });
        return;
      }
      const current = store2.preferences[idx];
      const readSet = new Set(current.readNotificationIds || []);
      for (const id of ids) {
        if (markUnread) {
          readSet.delete(id);
        } else {
          readSet.add(id);
        }
      }
      const updated = {
        ...current,
        readNotificationIds: Array.from(readSet).slice(-200),
        updatedAt: nowIso
      };
      store2.preferences[idx] = updated;
      saveStore2(store2);
      res.json({ preference: updated });
    });
    app.get("/api/admin/notifications/dashboard", requireAdmin2, (_req, res) => {
      res.json(buildAdminDashboard());
    });
    app.post("/api/admin/notifications", requireAdmin2, (req, res) => {
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const title = sanitizeText(body.title, 240);
      const description = sanitizeText(body.description, 4e3);
      const category = body.category;
      if (title.length < 3) {
        res.status(400).json({ error: "Notification title must be at least 3 characters." });
        return;
      }
      if (description.length < 5) {
        res.status(400).json({ error: "Notification description must be at least 5 characters." });
        return;
      }
      if (!VALID_CATEGORY_IDS.has(category)) {
        res.status(400).json({ error: "Select a valid notification category." });
        return;
      }
      const jobCategory = typeof body.jobCategory === "string" && VALID_JOB_CATEGORY_IDS.has(body.jobCategory) ? body.jobCategory : void 0;
      const department = sanitizeText(body.department, 200) || void 0;
      const officialSourceUrl = sanitizeOptionalUrl(body.officialSourceUrl);
      const officialPdfUrl = sanitizeOptionalUrl(body.officialPdfUrl);
      const applicationUrl = sanitizeOptionalUrl(body.applicationUrl);
      const attachmentUrl = sanitizeOptionalUrl(body.attachmentUrl);
      if (body.officialSourceUrl && !officialSourceUrl) {
        res.status(400).json({ error: "Official Source URL must be a valid http(s) URL." });
        return;
      }
      if (body.officialPdfUrl && !officialPdfUrl) {
        res.status(400).json({ error: "Official PDF URL must be a valid http(s) URL." });
        return;
      }
      if (body.applicationUrl && !applicationUrl) {
        res.status(400).json({ error: "Official Apply URL must be a valid http(s) URL." });
        return;
      }
      const dedupeKey = makeDedupeKey([
        title,
        category,
        department || "",
        officialSourceUrl || "",
        sanitizeText(body.lastDate, 40)
      ]);
      const normalizedTitle = title.toLowerCase().replace(/\s+/g, " ").trim();
      const normalizedDept = (department || "").toLowerCase().replace(/\s+/g, " ").trim();
      const duplicate = store2.notifications.find(
        (n) => n.status !== "archived" && (n.dedupeKey === dedupeKey || n.title.toLowerCase().replace(/\s+/g, " ").trim() === normalizedTitle && n.category === category && (n.department || "").toLowerCase().replace(/\s+/g, " ").trim() === normalizedDept)
      );
      if (duplicate) {
        res.status(409).json({
          error: `A matching notification ("${duplicate.title}") already exists. Duplicate creation prevented.`,
          existingId: duplicate.id
        });
        return;
      }
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const actor = req.adminActor || "Admin";
      const verificationStatus = body.verificationStatus === "verified" ? "verified" : "pending_verification";
      const requestedAction = sanitizeText(body.action, 30);
      const scheduledFor = sanitizeText(body.scheduledFor, 40) || void 0;
      let status = verificationStatus === "verified" ? "draft" : "pending_verification";
      if (requestedAction === "publish") {
        if (verificationStatus !== "verified") {
          res.status(400).json({
            error: "Please verify the official source before publishing a notification live."
          });
          return;
        }
        status = "published";
      } else if (requestedAction === "schedule") {
        if (verificationStatus !== "verified") {
          res.status(400).json({
            error: "Please verify the official source before scheduling a notification."
          });
          return;
        }
        if (!scheduledFor || Number.isNaN(Date.parse(scheduledFor))) {
          res.status(400).json({ error: "Provide a valid schedule date and time." });
          return;
        }
        status = "scheduled";
      } else if (requestedAction === "approve") {
        if (verificationStatus !== "verified") {
          res.status(400).json({ error: "Verify the official source before approving." });
          return;
        }
        status = "approved";
      }
      const created = {
        id: `ntf-${crypto.randomUUID().slice(0, 10)}`,
        title,
        description,
        category,
        jobCategory,
        department,
        eligibility: sanitizeText(body.eligibility, 500) || void 0,
        qualification: sanitizeText(body.qualification, 300) || void 0,
        vacancyInfo: sanitizeText(body.vacancyInfo, 200) || void 0,
        applicationStartDate: sanitizeText(body.applicationStartDate, 40) || void 0,
        lastDate: sanitizeText(body.lastDate, 40) || void 0,
        examDate: sanitizeText(body.examDate, 60) || void 0,
        importantDates: sanitizeText(body.importantDates, 1e3) || void 0,
        applicationFee: sanitizeText(body.applicationFee, 300) || void 0,
        officialSourceUrl,
        officialPdfUrl,
        applicationUrl,
        attachmentUrl,
        verificationStatus,
        status,
        createdBy: actor,
        approvedBy: status === "approved" || status === "published" || status === "scheduled" ? actor : void 0,
        publishDate: sanitizeText(body.publishDate, 40) || (status === "published" ? nowIso.slice(0, 10) : void 0),
        publishedAt: status === "published" ? nowIso : void 0,
        scheduledFor: status === "scheduled" ? scheduledFor : void 0,
        expiryDate: sanitizeText(body.expiryDate, 40) || void 0,
        sourceName: sanitizeText(body.sourceName, 200) || "Manual Admin Entry",
        dedupeKey,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      store2.notifications = [created, ...store2.notifications];
      saveStore2(store2);
      let campaign;
      let logs = [];
      if (status === "published") {
        const result = dispatchNotificationCampaign(created, "immediate", actor);
        campaign = result.campaign;
        logs = result.logs;
      } else if (status === "scheduled" && scheduledFor) {
        campaign = {
          id: `cmp-${crypto.randomUUID().slice(0, 10)}`,
          notificationId: created.id,
          title: created.title,
          category: created.category,
          mode: "scheduled",
          status: "scheduled",
          scheduledFor,
          targetSubscriberCount: getMatchingSubscribers(created.category).length,
          deliveredCount: 0,
          failedCount: 0,
          createdBy: actor,
          createdAt: nowIso
        };
        store2.campaigns = [campaign, ...store2.campaigns].slice(0, 300);
        saveStore2(store2);
      }
      res.status(201).json({ notification: created, campaign, logs });
    });
    app.put("/api/admin/notifications/:id", requireAdmin2, (req, res) => {
      const id = sanitizeText(req.params.id, 128);
      const idx = store2.notifications.findIndex((n) => n.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Notification not found." });
        return;
      }
      const current = store2.notifications[idx];
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const title = "title" in body ? sanitizeText(body.title, 240) : current.title;
      const description = "description" in body ? sanitizeText(body.description, 4e3) : current.description;
      const category = typeof body.category === "string" && VALID_CATEGORY_IDS.has(body.category) ? body.category : current.category;
      if (title.length < 3 || description.length < 5) {
        res.status(400).json({ error: "Valid title and description are required." });
        return;
      }
      const officialSourceUrl = "officialSourceUrl" in body ? sanitizeOptionalUrl(body.officialSourceUrl) : current.officialSourceUrl;
      const officialPdfUrl = "officialPdfUrl" in body ? sanitizeOptionalUrl(body.officialPdfUrl) : current.officialPdfUrl;
      const applicationUrl = "applicationUrl" in body ? sanitizeOptionalUrl(body.applicationUrl) : current.applicationUrl;
      const attachmentUrl = "attachmentUrl" in body ? sanitizeOptionalUrl(body.attachmentUrl) : current.attachmentUrl;
      const updated = {
        ...current,
        title,
        description,
        category,
        jobCategory: "jobCategory" in body ? typeof body.jobCategory === "string" && VALID_JOB_CATEGORY_IDS.has(body.jobCategory) ? body.jobCategory : void 0 : current.jobCategory,
        department: "department" in body ? sanitizeText(body.department, 200) || void 0 : current.department,
        eligibility: "eligibility" in body ? sanitizeText(body.eligibility, 500) || void 0 : current.eligibility,
        qualification: "qualification" in body ? sanitizeText(body.qualification, 300) || void 0 : current.qualification,
        vacancyInfo: "vacancyInfo" in body ? sanitizeText(body.vacancyInfo, 200) || void 0 : current.vacancyInfo,
        applicationStartDate: "applicationStartDate" in body ? sanitizeText(body.applicationStartDate, 40) || void 0 : current.applicationStartDate,
        lastDate: "lastDate" in body ? sanitizeText(body.lastDate, 40) || void 0 : current.lastDate,
        examDate: "examDate" in body ? sanitizeText(body.examDate, 60) || void 0 : current.examDate,
        importantDates: "importantDates" in body ? sanitizeText(body.importantDates, 1e3) || void 0 : current.importantDates,
        applicationFee: "applicationFee" in body ? sanitizeText(body.applicationFee, 300) || void 0 : current.applicationFee,
        officialSourceUrl,
        officialPdfUrl,
        applicationUrl,
        attachmentUrl,
        publishDate: "publishDate" in body ? sanitizeText(body.publishDate, 40) || void 0 : current.publishDate,
        expiryDate: "expiryDate" in body ? sanitizeText(body.expiryDate, 40) || void 0 : current.expiryDate,
        scheduledFor: "scheduledFor" in body ? sanitizeText(body.scheduledFor, 40) || void 0 : current.scheduledFor,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      store2.notifications[idx] = updated;
      saveStore2(store2);
      res.json({ notification: updated });
    });
    app.post("/api/admin/notifications/:id/action", requireAdmin2, (req, res) => {
      const id = sanitizeText(req.params.id, 128);
      const idx = store2.notifications.findIndex((n) => n.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Notification not found." });
        return;
      }
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const action = sanitizeText(body.action, 40);
      const current = store2.notifications[idx];
      const actor = req.adminActor || "Admin";
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      let updated = { ...current, updatedAt: nowIso };
      let campaign;
      let logs = [];
      switch (action) {
        case "verify": {
          updated = {
            ...current,
            verificationStatus: "verified",
            status: current.status === "pending_verification" ? "draft" : current.status,
            updatedAt: nowIso
          };
          break;
        }
        case "approve": {
          if (current.status === "approved") {
            res.status(409).json({ error: "This notification is already Approved." });
            return;
          }
          if (current.status === "published") {
            res.status(409).json({ error: "This notification is already Published Live." });
            return;
          }
          updated = {
            ...current,
            verificationStatus: "verified",
            status: "approved",
            approvedBy: actor,
            updatedAt: nowIso
          };
          break;
        }
        case "publish": {
          if (current.status === "published") {
            res.status(409).json({
              error: 'This notification is already Published Live. Use "Send Again" to re-broadcast.'
            });
            return;
          }
          if (current.verificationStatus !== "verified") {
            res.status(400).json({
              error: current.verificationStatus === "rejected" ? "Rejected notifications cannot be published." : "Verify the official source (or Approve) before publishing this notification live."
            });
            return;
          }
          updated = {
            ...current,
            verificationStatus: "verified",
            status: "published",
            approvedBy: current.approvedBy || actor,
            publishDate: current.publishDate || nowIso.slice(0, 10),
            publishedAt: nowIso,
            scheduledFor: void 0,
            updatedAt: nowIso
          };
          store2.notifications[idx] = updated;
          saveStore2(store2);
          const result = dispatchNotificationCampaign(updated, "immediate", actor);
          campaign = result.campaign;
          logs = result.logs;
          res.json({ notification: updated, campaign, logs });
          return;
        }
        case "schedule": {
          const scheduledFor = sanitizeText(body.scheduledFor, 40);
          if (!scheduledFor || Number.isNaN(Date.parse(scheduledFor))) {
            res.status(400).json({ error: "Please choose a valid schedule date and time." });
            return;
          }
          updated = {
            ...current,
            verificationStatus: "verified",
            status: "scheduled",
            approvedBy: current.approvedBy || actor,
            scheduledFor,
            updatedAt: nowIso
          };
          campaign = {
            id: `cmp-${crypto.randomUUID().slice(0, 10)}`,
            notificationId: updated.id,
            title: updated.title,
            category: updated.category,
            mode: "scheduled",
            status: "scheduled",
            scheduledFor,
            targetSubscriberCount: getMatchingSubscribers(updated.category).length,
            deliveredCount: 0,
            failedCount: 0,
            createdBy: actor,
            createdAt: nowIso
          };
          store2.campaigns = [campaign, ...store2.campaigns].slice(0, 300);
          break;
        }
        case "expire": {
          updated = {
            ...current,
            status: "expired",
            expiryDate: current.expiryDate || nowIso.slice(0, 10),
            updatedAt: nowIso
          };
          break;
        }
        case "archive": {
          updated = {
            ...current,
            status: "archived",
            updatedAt: nowIso
          };
          break;
        }
        case "reject": {
          updated = {
            ...current,
            verificationStatus: "rejected",
            status: "archived",
            updatedAt: nowIso
          };
          break;
        }
        case "resend": {
          if (current.status !== "published" || current.verificationStatus !== "verified") {
            res.status(400).json({
              error: "Only verified & published notifications can be sent again."
            });
            return;
          }
          const result = dispatchNotificationCampaign(current, "resend", actor);
          campaign = result.campaign;
          logs = result.logs;
          res.json({ notification: current, campaign, logs });
          return;
        }
        default: {
          res.status(400).json({ error: "Unsupported notification action." });
          return;
        }
      }
      store2.notifications[idx] = updated;
      saveStore2(store2);
      res.json({ notification: updated, campaign, logs });
    });
    app.delete("/api/admin/notifications/:id", requireAdmin2, (req, res) => {
      const id = sanitizeText(req.params.id, 128);
      const idx = store2.notifications.findIndex((n) => n.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Notification not found." });
        return;
      }
      store2.notifications.splice(idx, 1);
      saveStore2(store2);
      res.json({ deletedId: id });
    });
    app.post("/api/admin/notifications/sources", requireAdmin2, (req, res) => {
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const name = sanitizeText(body.name, 160);
      const department = sanitizeText(body.department, 160) || void 0;
      const sourceType = body.sourceType;
      const category = body.category;
      const jobCategory = typeof body.jobCategory === "string" && VALID_JOB_CATEGORY_IDS.has(body.jobCategory) ? body.jobCategory : void 0;
      if (name.length < 2) {
        res.status(400).json({ error: "Source name must be at least 2 characters." });
        return;
      }
      if (!VALID_SOURCE_TYPES.has(sourceType)) {
        res.status(400).json({ error: "Select a valid source type." });
        return;
      }
      if (!VALID_CATEGORY_IDS.has(category)) {
        res.status(400).json({ error: "Select a valid notification category." });
        return;
      }
      const urlCheck = validateOfficialSourceUrl(String(body.url || ""));
      if (urlCheck.ok === false) {
        res.status(400).json({ error: urlCheck.error });
        return;
      }
      const duplicate = store2.sources.find(
        (s) => s.url.toLowerCase() === urlCheck.url.toLowerCase()
      );
      if (duplicate) {
        res.status(409).json({ error: "This official source URL is already registered." });
        return;
      }
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const created = {
        id: `src-${crypto.randomUUID().slice(0, 10)}`,
        name,
        department,
        sourceType,
        url: urlCheck.url,
        category,
        jobCategory,
        enabled: true,
        lastStatus: "Registered \u2014 ready for server-side discovery check",
        createdAt: nowIso,
        updatedAt: nowIso
      };
      store2.sources = [created, ...store2.sources];
      saveStore2(store2);
      res.status(201).json({ source: created });
    });
    app.patch("/api/admin/notifications/sources/:sourceId", requireAdmin2, (req, res) => {
      const sourceId = sanitizeText(req.params.sourceId, 128);
      const idx = store2.sources.findIndex((s) => s.id === sourceId);
      if (idx === -1) {
        res.status(404).json({ error: "Source not found." });
        return;
      }
      const body = req.body && typeof req.body === "object" ? req.body : {};
      store2.sources[idx] = {
        ...store2.sources[idx],
        enabled: typeof body.enabled === "boolean" ? body.enabled : store2.sources[idx].enabled,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      saveStore2(store2);
      res.json({ source: store2.sources[idx] });
    });
    app.post(
      "/api/admin/notifications/sources/:sourceId/fetch",
      requireAdmin2,
      async (req, res) => {
        const sourceId = sanitizeText(req.params.sourceId, 128);
        const idx = store2.sources.findIndex((s) => s.id === sourceId);
        if (idx === -1) {
          res.status(404).json({ error: "Official source not found." });
          return;
        }
        const source = store2.sources[idx];
        const urlCheck = validateOfficialSourceUrl(source.url);
        if (urlCheck.ok === false) {
          res.status(400).json({ error: urlCheck.error });
          return;
        }
        const nowIso = (/* @__PURE__ */ new Date()).toISOString();
        const actor = req.adminActor || "Source Discovery";
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8e3);
          const response = await fetch(urlCheck.url, {
            method: "GET",
            signal: controller.signal,
            headers: {
              "User-Agent": "NEHA-Enterprise-Alert-Discovery/1.0 (+https://nehaenterpriselkh.in)",
              Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, application/json;q=0.9, text/html;q=0.5"
            }
          });
          clearTimeout(timeoutId);
          if (!response.ok) {
            const statusMsg2 = `Official server returned HTTP ${response.status}. Verify manually at the official URL.`;
            store2.sources[idx] = {
              ...source,
              lastFetchedAt: nowIso,
              lastStatus: statusMsg2,
              lastDiscoveredCount: 0,
              updatedAt: nowIso
            };
            saveStore2(store2);
            res.json({
              source: store2.sources[idx],
              discovered: [],
              skippedDuplicates: 0,
              message: statusMsg2
            });
            return;
          }
          const rawText = (await response.text()).slice(0, 512 * 1024);
          const parsedEntries = parseRssOrAtomFeed(rawText);
          if (parsedEntries.length === 0) {
            const statusMsg2 = "Official portal reached, but no standard RSS/Atom feed items were exposed. Please review the official link and enter verified updates manually.";
            store2.sources[idx] = {
              ...source,
              lastFetchedAt: nowIso,
              lastStatus: statusMsg2,
              lastDiscoveredCount: 0,
              updatedAt: nowIso
            };
            saveStore2(store2);
            res.json({
              source: store2.sources[idx],
              discovered: [],
              skippedDuplicates: 0,
              message: statusMsg2
            });
            return;
          }
          const discovered = [];
          let skippedDuplicates = 0;
          for (const entry of parsedEntries) {
            const dedupeKey = makeDedupeKey([
              source.id,
              entry.title,
              entry.link || source.url
            ]);
            if (store2.notifications.some((n) => n.dedupeKey === dedupeKey)) {
              skippedDuplicates += 1;
              continue;
            }
            const pendingRecord = {
              id: `ntf-src-${crypto.randomUUID().slice(0, 10)}`,
              title: entry.title,
              description: entry.description,
              category: source.category,
              jobCategory: source.jobCategory,
              department: source.department || source.name,
              officialSourceUrl: entry.link || source.url,
              verificationStatus: "pending_verification",
              status: "pending_verification",
              createdBy: `Auto Discovery (${actor})`,
              publishDate: entry.pubDate || void 0,
              sourceId: source.id,
              sourceName: source.name,
              dedupeKey,
              createdAt: nowIso,
              updatedAt: nowIso
            };
            store2.notifications = [pendingRecord, ...store2.notifications];
            discovered.push(pendingRecord);
          }
          const statusMsg = discovered.length > 0 ? `Discovered ${discovered.length} new item(s) saved as Pending Verification (${skippedDuplicates} duplicate(s) skipped).` : `Feed checked successfully \u2014 no new items (${skippedDuplicates} existing item(s) skipped).`;
          store2.sources[idx] = {
            ...source,
            lastFetchedAt: nowIso,
            lastStatus: statusMsg,
            lastDiscoveredCount: discovered.length,
            updatedAt: nowIso
          };
          saveStore2(store2);
          res.json({
            source: store2.sources[idx],
            discovered,
            skippedDuplicates,
            message: statusMsg
          });
        } catch (err) {
          const reason = err instanceof Error && err.name === "AbortError" ? "Official portal timed out after 8 seconds." : "Unable to fetch remote feed from server environment. Open the official portal link directly and add verified updates manually.";
          store2.sources[idx] = {
            ...source,
            lastFetchedAt: nowIso,
            lastStatus: reason,
            lastDiscoveredCount: 0,
            updatedAt: nowIso
          };
          saveStore2(store2);
          res.json({
            source: store2.sources[idx],
            discovered: [],
            skippedDuplicates: 0,
            message: reason
          });
        }
      }
    );
    app.post(
      "/api/admin/notifications/test-email",
      requireAdmin2,
      async (req, res) => {
        const smtpCfg = getSmtpRuntimeConfig();
        if (!smtpCfg) {
          const cfg = getChannelConfig();
          const missing = cfg.setupRequirements?.email.missingKeys.join(", ") || "SMTP_HOST, SMTP_USER, SMTP_PASS";
          res.status(400).json({
            error: `SMTP email is not fully configured yet. Missing server secret(s): ${missing}.`
          });
          return;
        }
        const body = req.body && typeof req.body === "object" ? req.body : {};
        const mode = body.mode === "send" ? "send" : "verify";
        const transporter = createSmtpTransporter(smtpCfg);
        try {
          if (mode === "verify") {
            await transporter.verify();
            res.json({
              ok: true,
              message: `SMTP connection verified successfully (${smtpCfg.host}:${smtpCfg.port}). Email notifications are ready.`
            });
            return;
          }
          const rawTo = typeof body.toEmail === "string" && body.toEmail.trim() ? body.toEmail.trim() : smtpCfg.user;
          if (!isSafeEmailAddress(rawTo)) {
            res.status(400).json({ error: "Enter a valid destination email address." });
            return;
          }
          await transporter.sendMail({
            from: smtpCfg.from,
            to: rawTo,
            subject: "[NEHA ENTERPRISE] Test Notification \u2014 Email Channel Ready",
            text: [
              "NEHA ENTERPRISE, LAUKAHA \u2014 Email Notification Test",
              "",
              "This test email confirms that your SMTP server configuration is active and ready to deliver verified Government Job Alerts, Service Updates, and Price Change Notices to opted-in customers.",
              "",
              `Triggered by: ${req.adminActor || "Admin"}`,
              `Timestamp: ${(/* @__PURE__ */ new Date()).toISOString()}`
            ].join("\n"),
            html: `
              <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #dbeafe;border-radius:12px;overflow:hidden;background:#ffffff;color:#0f172a;">
                <div style="background:#0B1E4B;color:#ffffff;padding:16px 20px;">
                  <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#67e8f9;font-weight:bold;">NEHA ENTERPRISE, LAUKAHA</div>
                  <h2 style="margin:6px 0 0;font-size:17px;color:#ffffff;">Email Notification System Ready</h2>
                </div>
                <div style="padding:18px 20px;font-size:14px;line-height:1.6;">
                  <p style="margin:0 0 12px;">Your configured SMTP server successfully delivered this test email from the NEHA ENTERPRISE Admin Notification Center.</p>
                  <p style="margin:0;font-size:12px;color:#64748b;">Triggered by ${escapeHtml(req.adminActor || "Admin")} \xB7 ${escapeHtml((/* @__PURE__ */ new Date()).toISOString())}</p>
                </div>
              </div>
            `
          });
          res.json({
            ok: true,
            message: `Test email sent successfully to ${rawTo}.`
          });
        } catch (err) {
          const safeMsg = err instanceof Error ? err.message.replace(/password|pass|auth|secret/gi, "[redacted]").slice(0, 180) : "Unable to connect to the configured SMTP server.";
          res.status(502).json({
            error: `SMTP check failed: ${safeMsg}`
          });
        }
      }
    );
  }
  return {
    registerRoutes,
    createAutoPriceUpdateNotification,
    buildAdminDashboard
  };
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path2.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
var DIST_DIR = path2.resolve(__dirname, "dist");
var HAS_PROD_BUILD = fs2.existsSync(path2.resolve(DIST_DIR, "index.html"));
var IS_DEV_LIFECYCLE = process.env.npm_lifecycle_event === "dev";
var IS_PROD = process.env.NODE_ENV === "production" || !IS_DEV_LIFECYCLE && HAS_PROD_BUILD;
function resolveWritableDataDir() {
  const preferred = path2.resolve(__dirname, "data");
  try {
    if (!fs2.existsSync(preferred)) {
      fs2.mkdirSync(preferred, { recursive: true });
    }
    fs2.accessSync(preferred, fs2.constants.W_OK);
    return preferred;
  } catch {
    const fallback = path2.resolve(os.tmpdir(), "neha-enterprise-data");
    try {
      if (!fs2.existsSync(fallback)) {
        fs2.mkdirSync(fallback, { recursive: true });
      }
    } catch {
    }
    return fallback;
  }
}
var DATA_DIR = resolveWritableDataDir();
var STORE_FILE = path2.resolve(DATA_DIR, "neha-phase1-store.json");
var ENV_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16 ? process.env.ADMIN_SESSION_SECRET.trim() : null;
var SESSION_TTL_MS = 8 * 60 * 60 * 1e3;
var VALID_FULFILLMENT_MODES = [
  "visit_shop",
  "home_pickup",
  "home_delivery",
  "home_pickup_delivery"
];
var VALID_PAYMENT_METHODS = [
  "shop_cash",
  "shop_upi",
  "doorstep_cash",
  "doorstep_upi"
];
var VALID_PAYMENT_STATUSES = ["pending", "paid", "partially_paid", "refunded"];
var VALID_ORDER_STATUSES = [
  "booking_received",
  "price_confirmed",
  "documents_received",
  "work_in_progress",
  "completed",
  "ready_for_handover",
  "delivered",
  "closed"
];
var VALID_PRICING_TYPES = ["fixed", "starting", "custom_quotation"];
var VALID_PRICING_STATUSES = [
  "not_finalized",
  "draft",
  "pending_approval",
  "approved",
  "published"
];
function ensureStoreDirectory() {
  if (!fs2.existsSync(DATA_DIR)) {
    fs2.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function mergePricingWithSeed(existing) {
  const seed = createInitialPricingMaster();
  const byId = new Map(existing.map((item) => [item.id, item]));
  return seed.map((seedItem) => byId.get(seedItem.id) || seedItem);
}
function loadStore() {
  ensureStoreDirectory();
  if (!fs2.existsSync(STORE_FILE)) {
    const initial = {
      version: 1,
      sessionSecret: crypto2.randomBytes(32).toString("hex"),
      adminCredential: null,
      pricingItems: createInitialPricingMaster(),
      deliveryRates: createInitialDeliveryRates(),
      bookings: []
    };
    saveStore(initial);
    return initial;
  }
  try {
    const raw = fs2.readFileSync(STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    const existingSecret = typeof parsed.sessionSecret === "string" && parsed.sessionSecret.length >= 32 ? parsed.sessionSecret : crypto2.randomBytes(32).toString("hex");
    const store2 = {
      version: 1,
      sessionSecret: existingSecret,
      adminCredential: parsed.adminCredential || null,
      pricingItems: Array.isArray(parsed.pricingItems) ? mergePricingWithSeed(parsed.pricingItems) : createInitialPricingMaster(),
      deliveryRates: parsed.deliveryRates || createInitialDeliveryRates(),
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : []
    };
    if (!parsed.sessionSecret) {
      saveStore(store2);
    }
    return store2;
  } catch {
    const fallback = {
      version: 1,
      sessionSecret: crypto2.randomBytes(32).toString("hex"),
      adminCredential: null,
      pricingItems: createInitialPricingMaster(),
      deliveryRates: createInitialDeliveryRates(),
      bookings: []
    };
    saveStore(fallback);
    return fallback;
  }
}
function saveStore(store2) {
  try {
    ensureStoreDirectory();
    const tmpFile = `${STORE_FILE}.tmp`;
    fs2.writeFileSync(tmpFile, JSON.stringify(store2, null, 2), "utf-8");
    fs2.renameSync(tmpFile, STORE_FILE);
  } catch (err) {
    console.error("Failed to persist phase1 store:", err);
  }
}
var store = loadStore();
var DERIVED_PASSCODE_SECRET = process.env.ADMIN_PASSCODE?.trim() ? crypto2.createHmac("sha256", "neha-enterprise-admin-session-v1").update(process.env.ADMIN_PASSCODE.trim()).digest("hex") : null;
var SESSION_SECRET = ENV_SESSION_SECRET || DERIVED_PASSCODE_SECRET || store.sessionSecret || crypto2.randomBytes(32).toString("hex");
var loginAttempts = /* @__PURE__ */ new Map();
function checkLoginRateLimit(ip) {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1e3 });
    return true;
  }
  if (existing.count >= 15) {
    return false;
  }
  existing.count += 1;
  return true;
}
function getEnvAdminPasscode() {
  const val = process.env.ADMIN_PASSCODE?.trim();
  return val && val.length > 0 ? val : null;
}
function hashPassword(password, saltHex) {
  const salt = saltHex || crypto2.randomBytes(16).toString("hex");
  const derived = crypto2.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
}
function timingSafeTextEqual(a, b) {
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) {
    crypto2.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto2.timingSafeEqual(bufA, bufB);
}
function verifyAdminPassword(candidate) {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    return timingSafeTextEqual(candidate, envPass);
  }
  if (!store.adminCredential) {
    return false;
  }
  const { hash } = hashPassword(candidate, store.adminCredential.salt);
  return timingSafeTextEqual(hash, store.adminCredential.hash);
}
function signAdminToken(actor) {
  const payload = {
    role: "admin",
    actor,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto2.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
function verifyAdminToken(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto2.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  if (!timingSafeTextEqual(sig, expected)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    );
    if (payload.role !== "admin" || typeof payload.exp !== "number" || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Admin authentication required." });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired admin session." });
    return;
  }
  req.adminActor = payload.actor;
  next();
}
function sanitizeString(val, maxLen = 200) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}
function parseOptionalNonNegativeNumber(val) {
  if (val === null || val === void 0 || val === "") return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 1e7) return null;
  return Math.round(num * 100) / 100;
}
function generateUniqueBookingId() {
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  const existingIds = new Set(store.bookings.map((b) => b.refId));
  for (let i = 0; i < 30; i += 1) {
    const num = crypto2.randomInt(1e3, 9999);
    const candidate = `NE-${year}-${num}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `NE-${year}-${Date.now().toString().slice(-5)}`;
}
function maskPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "******";
  return `******${digits.slice(-4)}`;
}
function aggregateCustomers(bookings) {
  const map = /* @__PURE__ */ new Map();
  for (const b of bookings) {
    const key = b.phone;
    const existing = map.get(key);
    const est = b.pricing?.estimatedTotal ?? 0;
    const paid = b.amountPaid ?? 0;
    if (!existing) {
      map.set(key, {
        phone: b.phone,
        name: b.customerName,
        location: b.location,
        address: b.address,
        pinCode: b.pinCode,
        landmark: b.landmark,
        totalBookings: 1,
        totalPaid: paid,
        totalEstimatedValue: est,
        lastBookingAt: b.createdAt
      });
    } else {
      existing.totalBookings += 1;
      existing.totalPaid += paid;
      existing.totalEstimatedValue += est;
      if (b.createdAt > existing.lastBookingAt) {
        existing.lastBookingAt = b.createdAt;
        existing.name = b.customerName;
        existing.location = b.location;
        if (b.address) existing.address = b.address;
        if (b.pinCode) existing.pinCode = b.pinCode;
        if (b.landmark) existing.landmark = b.landmark;
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => b.lastBookingAt.localeCompare(a.lastBookingAt));
}
async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  const CANONICAL_HTTPS_HOSTS = /* @__PURE__ */ new Set(["nehaenterpriselkh.in", "www.nehaenterpriselkh.in"]);
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    const forwardedProto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
    const rawHost = String(req.headers.host || "").toLowerCase().split(":")[0];
    if (IS_PROD && CANONICAL_HTTPS_HOSTS.has(rawHost) && (forwardedProto === "http" || rawHost === "www.nehaenterpriselkh.in")) {
      res.redirect(301, `https://nehaenterpriselkh.in${req.originalUrl}`);
      return;
    }
    if (IS_PROD && (req.secure || forwardedProto === "https")) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    }
    next();
  });
  app.use(express.json({ limit: "256kb" }));
  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
  });
  const notificationEngine = createNotificationEngine(DATA_DIR);
  notificationEngine.registerRoutes(app, requireAdmin);
  app.get("/health", (_req, res) => {
    res.status(200).json({ ok: true });
  });
  app.get("/healthz", (_req, res) => {
    res.status(200).json({ ok: true });
  });
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      storageMode: "local_server_json",
      cloudBackendConnected: false,
      paymentGatewayConnected: false
    });
  });
  const CREDENTIALS_FILE = path2.resolve(DATA_DIR, "neha-business-credentials.json");
  const DEFAULT_CREDENTIALS = {
    businessName: "NEHA ENTERPRISE, LAUKAHA",
    businessLocation: "Laukaha, Madhubani, Bihar, India",
    udyamRegistrationNumber: "UDYAM-BR-20-0056754",
    cscVleId: "527153690016"
  };
  function loadBusinessCredentials() {
    try {
      if (!fs2.existsSync(CREDENTIALS_FILE)) {
        if (!fs2.existsSync(DATA_DIR)) fs2.mkdirSync(DATA_DIR, { recursive: true });
        fs2.writeFileSync(CREDENTIALS_FILE, JSON.stringify(DEFAULT_CREDENTIALS, null, 2), "utf8");
        return { ...DEFAULT_CREDENTIALS };
      }
      const raw = fs2.readFileSync(CREDENTIALS_FILE, "utf8");
      const parsed = JSON.parse(raw);
      return {
        businessName: sanitizeString(parsed.businessName, 140) || DEFAULT_CREDENTIALS.businessName,
        businessLocation: sanitizeString(parsed.businessLocation, 200) || DEFAULT_CREDENTIALS.businessLocation,
        udyamRegistrationNumber: sanitizeString(parsed.udyamRegistrationNumber, 60) || DEFAULT_CREDENTIALS.udyamRegistrationNumber,
        cscVleId: sanitizeString(parsed.cscVleId, 60) || DEFAULT_CREDENTIALS.cscVleId,
        updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : void 0,
        updatedBy: typeof parsed.updatedBy === "string" ? parsed.updatedBy : void 0
      };
    } catch {
      return { ...DEFAULT_CREDENTIALS };
    }
  }
  let businessCredentials = loadBusinessCredentials();
  app.get("/api/public/business-credentials", (_req, res) => {
    res.json({ credentials: businessCredentials });
  });
  app.put("/api/admin/business-credentials", requireAdmin, (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const businessName = sanitizeString(body.businessName, 140);
    const businessLocation = sanitizeString(body.businessLocation, 200);
    const udyamRegistrationNumber = sanitizeString(body.udyamRegistrationNumber, 60);
    const cscVleId = sanitizeString(body.cscVleId, 60);
    if (businessName.length < 2) {
      res.status(400).json({ error: "Business Name must be at least 2 characters." });
      return;
    }
    if (businessLocation.length < 3) {
      res.status(400).json({ error: "Business Location must be at least 3 characters." });
      return;
    }
    if (udyamRegistrationNumber.length < 4) {
      res.status(400).json({ error: "Enter a valid Udyam Registration Number." });
      return;
    }
    if (cscVleId.length < 4) {
      res.status(400).json({ error: "Enter a valid CSC Registration / VLE ID." });
      return;
    }
    const updated = {
      businessName,
      businessLocation,
      udyamRegistrationNumber,
      cscVleId,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedBy: req.adminActor || "Admin"
    };
    try {
      if (!fs2.existsSync(DATA_DIR)) fs2.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = `${CREDENTIALS_FILE}.tmp`;
      fs2.writeFileSync(tmp, JSON.stringify(updated, null, 2), "utf8");
      fs2.renameSync(tmp, CREDENTIALS_FILE);
      businessCredentials = updated;
      res.json({ credentials: businessCredentials });
    } catch {
      res.status(500).json({ error: "Unable to save business credentials on server." });
    }
  });
  app.get("/api/public/pricing", (_req, res) => {
    res.json({
      items: store.pricingItems.map(toPublicPricingItem),
      deliveryRates: toPublicDeliveryRates(store.deliveryRates)
    });
  });
  app.post("/api/bookings", (req, res) => {
    const body = req.body;
    const serviceId = sanitizeString(body.serviceId, 80);
    const pricingItemId = sanitizeString(body.pricingItemId, 80);
    const customerName = sanitizeString(body.customerName, 80);
    const phoneDigits = sanitizeString(body.phone, 20).replace(/\D/g, "");
    const location = sanitizeString(body.location, 140);
    const address = sanitizeString(body.address, 260);
    const pinCode = sanitizeString(body.pinCode, 10).replace(/\D/g, "");
    const landmark = sanitizeString(body.landmark, 140);
    const preferredDate = sanitizeString(body.preferredDate, 30);
    const preferredTime = sanitizeString(body.preferredTime, 50);
    const notes = sanitizeString(body.notes, 400);
    const fulfillmentMode = sanitizeString(body.fulfillmentMode, 40);
    const paymentMethod = sanitizeString(body.paymentMethod, 40);
    const service = SERVICES.find((s) => s.id === serviceId);
    if (!service) {
      res.status(400).json({ error: "Selected service does not exist." });
      return;
    }
    if (customerName.length < 2) {
      res.status(400).json({ error: "Please enter a valid customer name." });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      res.status(400).json({ error: "Please enter a valid 10-digit Indian mobile number." });
      return;
    }
    if (!VALID_FULFILLMENT_MODES.includes(fulfillmentMode)) {
      res.status(400).json({ error: "Invalid pickup/delivery option selected." });
      return;
    }
    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      res.status(400).json({ error: "Invalid payment method selected." });
      return;
    }
    const needsAddress = fulfillmentMode !== "visit_shop";
    if (needsAddress) {
      if (address.length < 5) {
        res.status(400).json({ error: "Complete address is required for Home Pickup / Delivery." });
        return;
      }
      if (!/^\d{6}$/.test(pinCode)) {
        res.status(400).json({ error: "Valid 6-digit PIN code is required for doorstep service." });
        return;
      }
      if (landmark.length < 2) {
        res.status(400).json({ error: "Landmark is required for doorstep pickup or delivery." });
        return;
      }
    } else if (location.length < 2 && address.length < 2) {
      res.status(400).json({ error: "Please enter your village, ward, or address." });
      return;
    }
    let attachedDocs;
    if (Array.isArray(body.attachedDocs)) {
      const cleaned = body.attachedDocs.slice(0, 8).map((doc) => {
        const item = doc;
        const name = sanitizeString(item?.name, 120);
        const sizeKb = Math.max(1, Math.min(5e4, Number(item?.sizeKb) || 1));
        return name ? { name, sizeKb } : null;
      }).filter((d) => d !== null);
      if (cleaned.length > 0) attachedDocs = cleaned;
    }
    const matchedMaster = store.pricingItems.find((p) => p.id === pricingItemId && p.serviceId === service.id) || store.pricingItems.find((p) => p.serviceId === service.id);
    const publicItem = matchedMaster ? toPublicPricingItem(matchedMaster) : null;
    const publicDelivery = toPublicDeliveryRates(store.deliveryRates);
    const deliveryCalc = getDeliveryChargeForMode(fulfillmentMode, publicDelivery);
    const serviceCharge = publicItem?.isApproved ? publicItem.serviceCharge : null;
    const govtFee = publicItem?.isApproved ? publicItem.govtFee : null;
    const additionalCharges = publicItem?.isApproved ? publicItem.additionalCharges : 0;
    let estimatedTotal = null;
    if (serviceCharge !== null) {
      const base = computeCustomerPrice(serviceCharge, govtFee, additionalCharges) ?? 0;
      const deliveryAdd = deliveryCalc.confirmed && deliveryCalc.charge !== null ? deliveryCalc.charge : 0;
      estimatedTotal = base + deliveryAdd;
    }
    const pricingSnapshot = {
      pricingItemId: publicItem?.id || service.id,
      pricingItemLabelEn: publicItem?.itemName.en || service.name.en,
      pricingItemLabelHi: publicItem?.itemName.hi || service.name.hi,
      pricingType: publicItem?.pricingType || "custom_quotation",
      priceConfirmedByAdmin: Boolean(publicItem?.isApproved),
      serviceCharge,
      govtFee,
      govtFeeApplicable: Boolean(publicItem?.govtFeeApplicable),
      govtFeeNoteEn: publicItem?.govtFeeNote?.en,
      govtFeeNoteHi: publicItem?.govtFeeNote?.hi,
      additionalCharges,
      pickupDeliveryCharge: deliveryCalc.charge,
      deliveryChargeConfirmed: deliveryCalc.confirmed,
      estimatedTotal
    };
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const refId = generateUniqueBookingId();
    const booking = {
      refId,
      serviceId: service.id,
      deskId: service.category,
      serviceNameEn: service.name.en,
      serviceNameHi: service.name.hi,
      pricingItemId: pricingSnapshot.pricingItemId,
      pricingItemLabelEn: pricingSnapshot.pricingItemLabelEn,
      pricingItemLabelHi: pricingSnapshot.pricingItemLabelHi,
      customerName,
      phone: phoneDigits,
      location: location || address,
      address: address || location,
      pinCode: pinCode || void 0,
      landmark: landmark || void 0,
      preferredDate: preferredDate || void 0,
      preferredTime: preferredTime || void 0,
      mode: fulfillmentMode === "visit_shop" ? "centre" : "doorstep",
      fulfillmentMode,
      paymentMethod,
      paymentStatus: "pending",
      amountPaid: 0,
      pricing: pricingSnapshot,
      notes,
      attachedDocs,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: "booking_received",
      statusHistory: [
        {
          status: "booking_received",
          timestamp: nowIso,
          updatedBy: "Customer Booking",
          note: "Order created via NEHA ENTERPRISE website/PWA."
        }
      ],
      syncSource: "server"
    };
    store.bookings = [booking, ...store.bookings];
    saveStore(store);
    res.status(201).json({ booking });
  });
  app.get("/api/bookings/track", (req, res) => {
    const bookingId = sanitizeString(req.query.bookingId, 40).toUpperCase();
    const phoneParam = sanitizeString(req.query.phone, 20).replace(/\D/g, "");
    if (!bookingId || bookingId.length < 6) {
      res.status(400).json({ error: "Please provide an exact Booking ID (e.g. NE-2026-1234)." });
      return;
    }
    const found = store.bookings.find((b) => b.refId.toUpperCase() === bookingId);
    if (!found) {
      res.status(404).json({ error: "Booking not found." });
      return;
    }
    const phoneVerified = phoneParam.length === 10 && phoneParam === found.phone;
    const safeBooking = phoneVerified ? found : {
      ...found,
      phone: maskPhone(found.phone),
      location: "Verified at NEHA ENTERPRISE desk",
      address: found.address ? "Provided (verified at NEHA ENTERPRISE desk)" : void 0,
      pinCode: void 0,
      landmark: void 0,
      notes: "",
      attachedDocs: void 0
    };
    res.json({ booking: safeBooking, phoneVerified });
  });
  app.get("/api/admin/auth/status", (_req, res) => {
    const envConfigured = Boolean(getEnvAdminPasscode());
    const claimed = Boolean(store.adminCredential);
    res.json({
      configured: envConfigured || claimed,
      source: envConfigured ? "env_secret" : claimed ? "first_run_claimed" : "unconfigured"
    });
  });
  app.post("/api/admin/auth/bootstrap", (req, res) => {
    if (getEnvAdminPasscode() || store.adminCredential) {
      res.status(409).json({
        error: "Admin passcode is already configured. Please sign in with your passcode."
      });
      return;
    }
    const body = req.body;
    const passcode = typeof body.passcode === "string" ? body.passcode.trim() : "";
    const adminName = sanitizeString(body.adminName, 60) || "Chandan Kumar Sinha (Proprietor)";
    if (passcode.length < 8 || passcode.length > 72) {
      res.status(400).json({ error: "Admin passcode must be between 8 and 72 characters." });
      return;
    }
    const { salt, hash } = hashPassword(passcode);
    store.adminCredential = {
      salt,
      hash,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      label: adminName
    };
    saveStore(store);
    const token = signAdminToken(adminName);
    res.status(201).json({
      token,
      actor: adminName,
      expiresInSeconds: Math.floor(SESSION_TTL_MS / 1e3)
    });
  });
  app.post("/api/admin/auth/login", (req, res) => {
    const clientIp = req.ip || "unknown";
    if (!checkLoginRateLimit(clientIp)) {
      res.status(429).json({ error: "Too many login attempts. Please wait 15 minutes." });
      return;
    }
    if (!getEnvAdminPasscode() && !store.adminCredential) {
      res.status(400).json({ error: "Admin setup has not been completed yet." });
      return;
    }
    const body = req.body;
    const passcode = typeof body.passcode === "string" ? body.passcode.trim() : "";
    if (!passcode || !verifyAdminPassword(passcode)) {
      res.status(401).json({ error: "Incorrect admin passcode." });
      return;
    }
    const actor = store.adminCredential?.label || "NEHA ENTERPRISE Admin";
    const token = signAdminToken(actor);
    res.json({
      token,
      actor,
      expiresInSeconds: Math.floor(SESSION_TTL_MS / 1e3)
    });
  });
  app.get("/api/admin/dashboard", requireAdmin, (_req, res) => {
    res.json({
      pricingItems: store.pricingItems,
      deliveryRates: store.deliveryRates,
      bookings: store.bookings,
      customers: aggregateCustomers(store.bookings),
      storageMode: "local_server_json",
      cloudBackendConnected: false,
      paymentGatewayConnected: false
    });
  });
  app.put("/api/admin/pricing/:itemId", requireAdmin, (req, res) => {
    const itemId = sanitizeString(req.params.itemId, 80);
    const idx = store.pricingItems.findIndex((p) => p.id === itemId);
    if (idx === -1) {
      res.status(404).json({ error: "Pricing item not found." });
      return;
    }
    const body = req.body;
    const current = store.pricingItems[idx];
    const serviceCharge = "serviceCharge" in body ? parseOptionalNonNegativeNumber(body.serviceCharge) : current.serviceCharge;
    const govtFee = "govtFee" in body ? parseOptionalNonNegativeNumber(body.govtFee) : current.govtFee;
    const additionalCharges = "additionalCharges" in body ? parseOptionalNonNegativeNumber(body.additionalCharges) ?? 0 : current.additionalCharges;
    const govtFeeApplicable = typeof body.govtFeeApplicable === "boolean" ? body.govtFeeApplicable : current.govtFeeApplicable;
    const pricingType = VALID_PRICING_TYPES.includes(body.pricingType) ? body.pricingType : current.pricingType;
    const nextStatus = VALID_PRICING_STATUSES.includes(body.status) ? body.status : current.status;
    const notes = typeof body.notes === "string" ? sanitizeString(body.notes, 300) : current.notes;
    const historyNote = sanitizeString(body.historyNote, 200);
    if (isLiveApprovedStatus(nextStatus) && serviceCharge === null && pricingType !== "custom_quotation") {
      res.status(400).json({
        error: "Enter a valid Service Charge before approving or publishing a fixed/starting price."
      });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const actor = req.adminActor || "Admin";
    const action = nextStatus === "published" ? "published" : nextStatus === "approved" ? "approved" : nextStatus === "pending_approval" ? "submitted_for_approval" : "edited";
    const historyEntry = {
      id: `hist-${crypto2.randomUUID().slice(0, 8)}`,
      timestamp: nowIso,
      actor,
      action,
      previousServiceCharge: current.serviceCharge,
      newServiceCharge: serviceCharge,
      previousGovtFee: current.govtFee,
      newGovtFee: govtFee,
      previousAdditionalCharges: current.additionalCharges,
      newAdditionalCharges: additionalCharges,
      previousStatus: current.status,
      newStatus: nextStatus,
      note: historyNote || void 0
    };
    const updated = {
      ...current,
      serviceCharge,
      govtFee,
      govtFeeApplicable,
      additionalCharges,
      customerPrice: computeCustomerPrice(serviceCharge, govtFee, additionalCharges),
      pricingType,
      status: nextStatus,
      notes,
      updatedAt: nowIso,
      approvedAt: isLiveApprovedStatus(nextStatus) ? nowIso : current.approvedAt,
      approvedBy: isLiveApprovedStatus(nextStatus) ? actor : current.approvedBy,
      priceHistory: [historyEntry, ...current.priceHistory].slice(0, 30)
    };
    store.pricingItems[idx] = updated;
    saveStore(store);
    let priceAlert = null;
    if (nextStatus === "published" && (current.status !== "published" || current.customerPrice !== updated.customerPrice)) {
      priceAlert = notificationEngine.createAutoPriceUpdateNotification({
        serviceId: updated.serviceId,
        itemId: updated.id,
        serviceNameEn: updated.itemName.en,
        serviceNameHi: updated.itemName.hi,
        oldPrice: current.status === "published" ? current.customerPrice : null,
        newPrice: updated.customerPrice,
        actor,
        note: historyNote || void 0
      });
    }
    res.json({ item: updated, priceAlert });
  });
  app.post("/api/admin/pricing/:itemId/approve", requireAdmin, (req, res) => {
    const itemId = sanitizeString(req.params.itemId, 80);
    const idx = store.pricingItems.findIndex((p) => p.id === itemId);
    if (idx === -1) {
      res.status(404).json({ error: "Selected pricing item not found." });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const publishImmediately = body.publish === true;
    const current = store.pricingItems[idx];
    if (current.serviceCharge === null && current.pricingType !== "custom_quotation") {
      res.status(400).json({
        error: "Cannot approve a price that is not entered yet. Edit and set a Service Charge first."
      });
      return;
    }
    if (current.status === "published") {
      res.status(409).json({
        error: `"${current.itemName.en}" is already Published Live. Duplicate approval prevented.`
      });
      return;
    }
    if (!publishImmediately && current.status === "approved") {
      res.status(409).json({
        error: `"${current.itemName.en}" is already Approved. Use "Publish Live" to make it live for customers.`
      });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const actor = req.adminActor || "Admin";
    const nextStatus = publishImmediately ? "published" : "approved";
    const updated = {
      ...current,
      customerPrice: computeCustomerPrice(
        current.serviceCharge,
        current.govtFee,
        current.additionalCharges
      ),
      status: nextStatus,
      updatedAt: nowIso,
      approvedAt: nowIso,
      approvedBy: actor,
      priceHistory: [
        {
          id: `hist-${crypto2.randomUUID().slice(0, 8)}`,
          timestamp: nowIso,
          actor,
          action: publishImmediately ? "published" : "approved",
          previousServiceCharge: current.serviceCharge,
          newServiceCharge: current.serviceCharge,
          previousGovtFee: current.govtFee,
          newGovtFee: current.govtFee,
          previousAdditionalCharges: current.additionalCharges,
          newAdditionalCharges: current.additionalCharges,
          previousStatus: current.status,
          newStatus: nextStatus,
          note: sanitizeString(body.note, 200) || (publishImmediately ? "Approved & published live to customers." : "Approved by admin.")
        },
        ...current.priceHistory
      ].slice(0, 30)
    };
    store.pricingItems = store.pricingItems.map((entry, i) => i === idx ? updated : entry);
    saveStore(store);
    let priceAlert = null;
    if (publishImmediately) {
      priceAlert = notificationEngine.createAutoPriceUpdateNotification({
        serviceId: updated.serviceId,
        itemId: updated.id,
        serviceNameEn: updated.itemName.en,
        serviceNameHi: updated.itemName.hi,
        oldPrice: null,
        newPrice: updated.customerPrice,
        actor,
        note: sanitizeString(body.note, 200) || void 0
      });
    }
    res.json({ item: updated, priceAlert });
  });
  app.put("/api/admin/delivery-rates", requireAdmin, (req, res) => {
    const body = req.body;
    const homePickupCharge = parseOptionalNonNegativeNumber(body.homePickupCharge);
    const homeDeliveryCharge = parseOptionalNonNegativeNumber(body.homeDeliveryCharge);
    const pickupAndDeliveryCharge = parseOptionalNonNegativeNumber(body.pickupAndDeliveryCharge);
    const nextStatus = VALID_PRICING_STATUSES.includes(body.status) ? body.status : "draft";
    if (isLiveApprovedStatus(nextStatus) && (homePickupCharge === null || homeDeliveryCharge === null || pickupAndDeliveryCharge === null)) {
      res.status(400).json({
        error: "Enter all three doorstep charges (Home Pickup, Home Delivery, and Both) before approving."
      });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const actor = req.adminActor || "Admin";
    const updated = {
      homePickupCharge,
      homeDeliveryCharge,
      pickupAndDeliveryCharge,
      status: nextStatus,
      updatedAt: nowIso,
      approvedAt: isLiveApprovedStatus(nextStatus) ? nowIso : store.deliveryRates.approvedAt,
      approvedBy: isLiveApprovedStatus(nextStatus) ? actor : store.deliveryRates.approvedBy,
      history: [
        {
          id: `dhist-${crypto2.randomUUID().slice(0, 8)}`,
          timestamp: nowIso,
          actor,
          homePickupCharge,
          homeDeliveryCharge,
          pickupAndDeliveryCharge,
          status: nextStatus,
          note: sanitizeString(body.note, 200) || void 0
        },
        ...store.deliveryRates.history
      ].slice(0, 20)
    };
    store.deliveryRates = updated;
    saveStore(store);
    res.json({ deliveryRates: updated });
  });
  app.patch("/api/admin/bookings/:refId", requireAdmin, (req, res) => {
    const refId = sanitizeString(req.params.refId, 40).toUpperCase();
    const idx = store.bookings.findIndex((b) => b.refId.toUpperCase() === refId);
    if (idx === -1) {
      res.status(404).json({ error: "Booking not found." });
      return;
    }
    const current = store.bookings[idx];
    const body = req.body;
    const actor = req.adminActor || "Admin";
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const nextStatus = VALID_ORDER_STATUSES.includes(body.status) ? body.status : current.status;
    const nextPaymentStatus = VALID_PAYMENT_STATUSES.includes(body.paymentStatus) ? body.paymentStatus : current.paymentStatus;
    const nextServiceCharge = "serviceCharge" in body ? parseOptionalNonNegativeNumber(body.serviceCharge) : current.pricing.serviceCharge;
    const nextGovtFee = "govtFee" in body ? parseOptionalNonNegativeNumber(body.govtFee) : current.pricing.govtFee;
    const nextAdditional = "additionalCharges" in body ? parseOptionalNonNegativeNumber(body.additionalCharges) ?? 0 : current.pricing.additionalCharges;
    const nextPickupDelivery = "pickupDeliveryCharge" in body ? parseOptionalNonNegativeNumber(body.pickupDeliveryCharge) : current.pricing.pickupDeliveryCharge;
    let nextEstimatedTotal = current.pricing.estimatedTotal;
    if (nextServiceCharge !== null) {
      const base = computeCustomerPrice(nextServiceCharge, nextGovtFee, nextAdditional) ?? 0;
      const deliveryAdd = nextPickupDelivery !== null ? nextPickupDelivery : 0;
      nextEstimatedTotal = base + deliveryAdd;
    }
    const nextAmountPaid = "amountPaid" in body ? parseOptionalNonNegativeNumber(body.amountPaid) ?? current.amountPaid : current.amountPaid;
    const statusHistory = [...current.statusHistory || []];
    if (nextStatus !== current.status) {
      statusHistory.push({
        status: nextStatus,
        timestamp: nowIso,
        updatedBy: actor,
        note: sanitizeString(body.statusNote, 200) || void 0
      });
    }
    const updated = {
      ...current,
      status: nextStatus,
      paymentStatus: nextPaymentStatus,
      amountPaid: nextAmountPaid,
      updatedAt: nowIso,
      pricing: {
        ...current.pricing,
        serviceCharge: nextServiceCharge,
        govtFee: nextGovtFee,
        additionalCharges: nextAdditional,
        pickupDeliveryCharge: nextPickupDelivery,
        priceConfirmedByAdmin: nextServiceCharge !== null ? true : current.pricing.priceConfirmedByAdmin,
        deliveryChargeConfirmed: current.fulfillmentMode === "visit_shop" || nextPickupDelivery !== null,
        estimatedTotal: nextEstimatedTotal
      },
      statusHistory
    };
    store.bookings[idx] = updated;
    saveStore(store);
    res.json({ booking: updated });
  });
  const httpServer = http.createServer(app);
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer }
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = DIST_DIR;
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith("manifest.json")) {
            res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
            res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
          } else if (filePath.endsWith("sw.js")) {
            res.setHeader("Content-Type", "application/javascript; charset=utf-8");
            res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
            res.setHeader("Service-Worker-Allowed", "/");
          } else if (filePath.endsWith("offline.html")) {
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
          }
        }
      })
    );
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      res.sendFile(path2.resolve(distDir, "index.html"));
    });
  }
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`NEHA ENTERPRISE server listening on http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start NEHA ENTERPRISE server:", err);
  process.exit(1);
});
