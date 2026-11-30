import { useEffect, useState } from "react";

// ======================================
// ENGLISH TO MARATHI TRANSLATION DICTIONARY
// ======================================

const words = {
  "Home": "मुख्यपृष्ठ",
  "Categories": "विभाग",
  "Services": "सेवा",
  "Offers": "ऑफर्स",
  "Book Service": "सेवा बुक करा",
  "My Requests": "माझ्या विनंत्या",
  "Contact": "संपर्क",
  "Login / Register": "लॉगिन / नोंदणी",
  "Quick Links": "महत्त्वाच्या लिंक",
  "Our Services": "आमच्या सेवा",
  "Contact Us": "आमच्याशी संपर्क साधा",
  "All rights reserved.": "सर्व हक्क राखीव.",

  "Menu": "मेनू",
  "Close": "बंद करा",
  "Open menu": "मेनू उघडा",
  "Close menu": "मेनू बंद करा",
  "Footer Description": "घरे, कार्यालये आणि व्यावसायिक जागांसाठी उत्कृष्ट इलेक्ट्रिकल आणि प्रकाशयोजना सेवा.",
  "Location": "नेवासा, अहिल्यानगर",

  "Premium electrical and lighting solutions": "उत्तम दर्जाच्या इलेक्ट्रिकल आणि प्रकाशयोजना सेवा",
  "for homes, offices and commercial spaces.": "घरे, कार्यालये आणि व्यावसायिक जागांसाठी.",

  "Electrical Installation": "इलेक्ट्रिकल फिटिंग",
  "Lighting Solutions": "प्रकाशयोजना सेवा",
  "Switchboard Repair": "स्विचबोर्ड दुरुस्ती",
  "Wiring & Piping": "वायरिंग आणि पाईपिंग",

  "Book a": "बुक करा",
  "Service": "सेवा",
  "Service Request": "सेवा विनंती",
  "Fill in the details below": "खालील माहिती भरा",
  "Electrical Work Type": "इलेक्ट्रिकल कामाचा प्रकार",
  "Select Work Type": "कामाचा प्रकार निवडा",
  "Full Address": "संपूर्ण पत्ता",
  "Address": "पत्ता",
  "Enter your complete address": "तुमचा संपूर्ण पत्ता लिहा",
  "Additional Details": "अधिक माहिती",
  "Describe the electrical work you need": "तुम्हाला आवश्यक असलेल्या इलेक्ट्रिकल कामाची माहिती द्या",
  "Describe the electrical work you need...": "तुम्हाला कोणते इलेक्ट्रिकल काम हवे आहे ते लिहा...",

  "Please fill all required fields.": "कृपया सर्व आवश्यक माहिती भरा.",
  "Your service request was submitted successfully!": "तुमची सेवा विनंती यशस्वीरित्या पाठवली आहे!",
  "Unable to submit request.": "विनंती पाठवता आली नाही.",

  "Expert Electricians": "अनुभवी इलेक्ट्रिशियन",
  "Professional and skilled team": "व्यावसायिक आणि कुशल टीम",
  "Reliable Service": "विश्वासार्ह सेवा",
  "Safe and quality workmanship": "सुरक्षित आणि दर्जेदार काम",
  "Quick Response": "जलद प्रतिसाद",
  "Fast customer support": "जलद ग्राहक सहाय्य",

  "Welcome back": "पुन्हा स्वागत आहे",
  "WELCOME BACK": "पुन्हा स्वागत आहे",
  "Choose your account type to continue.": "पुढे जाण्यासाठी खाते प्रकार निवडा.",
  "Email Address": "ईमेल पत्ता",
  "Password": "पासवर्ड",
  "Admin Username": "अ‍ॅडमिन वापरकर्ता नाव",
  "Enter your registered email": "तुमचा नोंदणीकृत ईमेल टाका",
  "Enter your password": "तुमचा पासवर्ड टाका",
  "Login": "लॉगिन",
  "Register": "नोंदणी करा",
  "Create an account": "खाते तयार करा",
  "New customer?": "नवीन ग्राहक?",
  "Forgot Password?": "पासवर्ड विसरलात?",
  "Forgot Password": "पासवर्ड विसरलात?",
  "Forgot password?": "पासवर्ड विसरलात?",

  "My Bills": "माझी बिले",
  "My Service Requests": "माझ्या सेवा विनंत्या",
  "No bills available": "सध्या कोणतेही बिल उपलब्ध नाही",
  "View Bill": "बिल पहा",
  "Print Bill": "बिल छापा",
  "Request ID": "विनंती क्रमांक",
  "Date": "दिनांक",
  "Status": "स्थिती",
  "Logout": "बाहेर पडा",
  "Bill No.": "बिल क्रमांक",
  "Customer": "ग्राहक",
  "Total Amount": "एकूण रक्कम",
  "Action": "कृती",

  "No service requests yet": "अद्याप कोणतीही सेवा विनंती नाही",
  "Book an electrical service to see its progress here.": "सेवेची प्रगती पाहण्यासाठी इलेक्ट्रिकल सेवा बुक करा.",
  "Loading bill...": "बिल उघडत आहे...",
  "Requests & Bills": "विनंत्या आणि बिले",
  "Your electrical service bookings and bills": "तुमच्या इलेक्ट्रिकल सेवा बुकिंग आणि बिले",
  "CUSTOMER ACCOUNT": "ग्राहक खाते",
  "MANAGE AK ELECTRICAL SERVICES": "AK Electrical Services व्यवस्थापन",

  "Admin": "प्रशासक",
  "Dashboard": "डॅशबोर्ड",
  "Manage customers, service requests and contact messages.": "ग्राहक, सेवा विनंत्या आणि संपर्क संदेश व्यवस्थापित करा.",
  "Refresh": "रीफ्रेश करा",
  "Settings": "सेटिंग्ज",
  "Registered Users": "नोंदणीकृत ग्राहक",
  "Service Requests": "सेवा विनंत्या",
  "Contact Messages": "संपर्क संदेश",
  "Activity Log": "कामकाज नोंद",
  "No activities recorded yet.": "अद्याप कोणतीही नोंद उपलब्ध नाही.",
  "No service requests yet.": "अद्याप सेवा विनंत्या नाहीत.",

  "Name": "नाव",
  "Phone": "मोबाईल क्रमांक",
  "Email": "ईमेल",
  "Registered": "नोंदणी दिनांक",
  "Pending": "प्रलंबित",
  "In Progress": "काम सुरू आहे",
  "Completed": "पूर्ण झाले",
  "Rejected": "नाकारले",
  "New": "नवीन",
  "Delete": "हटवा",
  "Cancel": "रद्द करा",
  "Save": "जतन करा",
  "Submit": "सबमिट करा",
  "Send": "पाठवा",
  "Message": "संदेश",
  "Subject": "विषय",
  "Your Name": "तुमचे नाव",
  "Enter your name": "तुमचे नाव लिहा",
  "Enter your email": "तुमचा ईमेल लिहा",
  "Enter your phone number": "तुमचा मोबाईल क्रमांक लिहा",
  "Send Message": "संदेश पाठवा",
  "Thank you": "धन्यवाद",

  "English": "English",
  "मराठी": "मराठी",

  "Light Installation": "लाईट बसवणे",
  "Fan Installation": "पंखा बसवणे",
  "House Wiring": "घरातील वायरिंग",
  "Electrical Repair": "इलेक्ट्रिकल दुरुस्ती",
  "Other": "इतर",

  "BETTER LIGHTS · BRIGHTER SPACES": "उत्तम प्रकाशयोजना · उजळ जागा",
  "Illuminate": "प्रकाशमय करा",
  "Your World": "तुमचे जग",
  "Premium electrical & lighting solutions for modern homes and workspaces.": "आधुनिक घरे आणि कामाच्या जागांसाठी उत्कृष्ट इलेक्ट्रिकल व प्रकाशयोजना सेवा.",
  "Good Lights": "चांगला प्रकाश",
  "Brighter Lives": "उजळ जीवन",
  "HOMES": "घरे",
  "OFFICES": "कार्यालये",
  "SHOWROOMS": "शोरूम",
  "HOTELS": "हॉटेल्स",
  "EVERYWHERE": "सर्वत्र",

  "Energy": "ऊर्जा बचत",
  "Efficient": "कार्यक्षम",
  "Premium": "उत्तम दर्जा",
  "Quality": "गुणवत्ता",
  "Safe &": "सुरक्षित आणि",
  "Reliable": "विश्वासार्ह",
  "Eco": "पर्यावरणपूरक",
  "Friendly": "अनुकूल",

  "LED Lights": "एलईडी दिवे",
  "Bright & Efficient": "तेजस्वी आणि ऊर्जा बचत करणारे",
  "Track Lights": "ट्रॅक लाईट्स",
  "Modern Illumination": "आधुनिक प्रकाशयोजना",
  "Pendant Lights": "लटकते दिवे",
  "Style Your Space": "तुमची जागा आकर्षक बनवा",
  "Wall Lights": "भिंतीवरील दिवे",
  "Beautiful Walls": "सुंदर भिंती",
  "Ceiling Fans": "छताचे पंखे",
  "Comfort All Year": "वर्षभर आराम",
  "Switches & Sockets": "स्विच आणि सॉकेट",
  "Safety with Style": "शैलीसोबत सुरक्षितता",
  "Outdoor Lights": "बाहेरील दिवे",
  "Light Beyond Walls": "बाहेरील प्रकाशयोजना",
  "View All →": "सर्व पहा →",
  "No services found. Try another search.": "सेवा सापडल्या नाहीत. दुसरा शब्द शोधा.",

  "GET IN TOUCH": "आमच्याशी संपर्क साधा",
  "We are here to help you with all your electrical needs. Get in touch with our team for service, support or any queries.": "तुमच्या सर्व इलेक्ट्रिकल गरजांसाठी आम्ही मदतीसाठी तयार आहोत. सेवा, मदत किंवा चौकशीसाठी आमच्याशी संपर्क साधा.",

  "Phone Number": "मोबाईल क्रमांक",
  "Our Location": "आमचे ठिकाण",
  "Working Hours": "कामकाजाची वेळ",
  "Monday – Saturday": "सोमवार ते शनिवार",
  "Full Name": "पूर्ण नाव",
  "Enter your full name": "तुमचे पूर्ण नाव लिहा",
  "Enter phone number": "मोबाईल क्रमांक लिहा",
  "Enter subject": "विषय लिहा",
  "House No, Street, Village, District, State, PIN Code": "घर क्रमांक, रस्ता, गाव, जिल्हा, राज्य, पिन कोड",

  "Select Electrical Work Type": "इलेक्ट्रिकल कामाचा प्रकार निवडा",
  "Industrial Wiring": "औद्योगिक वायरिंग",
  "CCTV Installation": "सीसीटीव्ही बसवणे",
  "Inverter Installation": "इन्व्हर्टर बसवणे",
  "Solar Installation": "सोलर बसवणे",
  "Electrical Maintenance": "इलेक्ट्रिकल देखभाल",
  "Your Message": "तुमचा संदेश",
  "Write your message here...": "तुमचा संदेश येथे लिहा...",
  "Sending...": "पाठवत आहे...",
  "➤  Send Message": "➤ संदेश पाठवा",

  "Your message has been sent successfully!": "तुमचा संदेश यशस्वीरित्या पाठवला आहे!",
  "Unable to send your message.": "तुमचा संदेश पाठवता आला नाही.",
  "Something went wrong.": "काहीतरी चूक झाली.",

  "Sign in to your": "तुमच्या खात्यात प्रवेश करा",
  "account": "खाते",
  "User": "ग्राहक",
  "Enter admin username": "प्रशासक वापरकर्ता नाव लिहा",
  "Signing in...": "प्रवेश करत आहे...",
  "Login as User": "ग्राहक म्हणून लॉगिन करा",
  "Login as Admin": "प्रशासक म्हणून लॉगिन करा",
  "Admin access only.": "फक्त प्रशासकांसाठी प्रवेश.",
  "First-time setup": "पहिल्यांदाच सेटअप",
  "← Back to website": "← वेबसाइटवर परत जा",
  "Unable to login. Please try again.": "लॉगिन करता आले नाही. कृपया पुन्हा प्रयत्न करा.",

  "⚡ Submit Request →": "⚡ विनंती पाठवा →",
  "CREATE ACCOUNT": "खाते तयार करा",
  "User Registration": "ग्राहक नोंदणी",
  "Register to book services and track request status.": "सेवा बुक करण्यासाठी आणि विनंतीची स्थिती पाहण्यासाठी नोंदणी करा.",
  "10-digit mobile number": "१० अंकी मोबाईल क्रमांक",
  "Already registered?": "आधीच नोंदणी केली आहे?",
  "Creating...": "खाते तयार होत आहे...",

  "Material / Work": "साहित्य / काम",
  "Subtotal": "उपएकूण",
  "Discount": "सूट",
  "Grand Total": "एकूण देय रक्कम",
  "Reviewed": "तपासले",
  "Resolved": "निकाली काढले",
  "In Review": "तपासणी सुरू आहे",

  "Admin ने तुमच्या registered mobile number वर बिल तयार केल्यावर ते येथे दिसेल.": "प्रशासकाने तुमच्या नोंदणीकृत मोबाईल क्रमांकावर बिल तयार केल्यावर ते येथे दिसेल."
};


// ======================================
// TRANSLATION ENGINE
// ======================================

const originalText = new WeakMap();
const originalAttrs = new WeakMap();

let translating = false;

function translatePage(lang) {
  if (typeof document === "undefined") return;

  translating = true;

  try {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );

    let node;

    while ((node = walker.nextNode())) {
      const parent = node.parentElement;

      if (
        !parent ||
        ["SCRIPT", "STYLE", "NOSCRIPT"].includes(parent.tagName)
      ) {
        continue;
      }

      if (!originalText.has(node)) {
        originalText.set(node, node.nodeValue);
      }

      const original = originalText.get(node);
      const trimmed = original.trim();

      if (!trimmed) continue;

      const translated =
        lang === "mr"
          ? (words[trimmed] || trimmed)
          : original;

      if (node.nodeValue !== translated) {
        node.nodeValue = translated;
      }
    }

    const attrs = ["placeholder", "title", "aria-label"];

    document.querySelectorAll(
      "input, textarea, button, a, [title], [aria-label]"
    ).forEach((el) => {
      attrs.forEach((attr) => {
        if (!el.hasAttribute(attr)) return;

        let saved = originalAttrs.get(el);

        if (!saved) {
          saved = {};
          originalAttrs.set(el, saved);
        }

        if (!(attr in saved)) {
          saved[attr] = el.getAttribute(attr);
        }

        const original = saved[attr];

        el.setAttribute(
          attr,
          lang === "mr"
            ? (words[original] || original)
            : original
        );
      });
    });

    document.documentElement.lang =
      lang === "mr" ? "mr" : "en";

  } finally {
    translating = false;
  }
}


// ======================================
// CUSTOM LANGUAGE HOOK
// ======================================

export function useLanguage() {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem("ak-language") === "mr"
      ? "mr"
      : "en";
  });

  useEffect(() => {
    const sync = () => {
      const next =
        localStorage.getItem("ak-language") || "en";

      setLang(next);
      translatePage(next);
    };

    sync();

    const observer = new MutationObserver(() => {
      if (!translating) {
        translatePage(
          localStorage.getItem("ak-language") || "en"
        );
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    window.addEventListener("ak-language-change", sync);

    return () => {
      observer.disconnect();

      window.removeEventListener(
        "ak-language-change",
        sync
      );
    };
  }, []);

  const toggleLanguage = () => {
    const next = lang === "en" ? "mr" : "en";

    localStorage.setItem("ak-language", next);

    setLang(next);
    translatePage(next);

    window.dispatchEvent(
      new Event("ak-language-change")
    );
  };

  const t = (value) => {
    return lang === "mr"
      ? (words[value] || value)
      : value;
  };

  return {
    lang,
    t,
    toggleLanguage
  };
}