// Owner settings. All values marked provisional need approval.
window.CONFIG={whatsapp:"2349073528916",passMark:70,maxAttempts:0/*0 = unlimited*/,badges:[[90,3],[80,2],[70,1]],sessionGapMinutes:30,readingShareRequired:1};// Load the course-style layout after the main app.
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'assets/js/course.css'}));
addEventListener('DOMContentLoaded',()=>document.body.append(Object.assign(document.createElement('script'),{src:'assets/js/course.js'})));
// Student login. Paste your Firebase web app config here to switch it on, e.g.
// CONFIG.firebase = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
CONFIG.firebase = null;
addEventListener('DOMContentLoaded',()=>document.body.append(Object.assign(document.createElement('script'),{src:'assets/js/auth.js'})));
