import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, query, where, getDocs, addDoc, serverTimestamp, onSnapshot } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Firebase web configuration supplied by the project owner.
const firebaseConfig = {
  apiKey: "AIzaSyAu6n-6J4eJJhntMUByZnmvgG1rEYlvJRQ",
  authDomain: "at-tahsin-foundation.firebaseapp.com",
  projectId: "at-tahsin-foundation",
  storageBucket: "at-tahsin-foundation.firebasestorage.app",
  messagingSenderId: "122012467041",
  appId: "1:122012467041:web:736c1bf6d32e0f53db0f20",
  measurementId: "G-VL624Q2XZS"
};
const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
const $=id=>document.getElementById(id);
let currentRole=null, unsubStats=null;
const money=n=>new Intl.NumberFormat("bn-BD",{maximumFractionDigits:2}).format(n||0)+" টাকা";
function message(t,ok=false){$("authMessage").textContent=t;$("authMessage").style.color=ok?"#145c42":"#8d3434";}
$("showLogin").onclick=()=>{ $("loginForm").classList.remove("hidden");$("registerForm").classList.add("hidden");$("showLogin").classList.add("active");$("showRegister").classList.remove("active");message(""); };
$("showRegister").onclick=()=>{ $("registerForm").classList.remove("hidden");$("loginForm").classList.add("hidden");$("showRegister").classList.add("active");$("showLogin").classList.remove("active");message(""); };
$("loginForm").onsubmit=async e=>{e.preventDefault();try{await signInWithEmailAndPassword(auth,$("loginEmail").value.trim(),$("loginPassword").value);message("");}catch(err){message("লগইন হয়নি: "+err.message);}};
$("registerForm").onsubmit=async e=>{e.preventDefault();try{const cred=await createUserWithEmailAndPassword(auth,$("regEmail").value.trim(),$("regPassword").value);await setDoc(doc(db,"members",cred.user.uid),{uid:cred.user.uid,name:$("regName").value.trim(),phone:$("regPhone").value.trim(),email:$("regEmail").value.trim(),status:"pending",role:"member",createdAt:serverTimestamp()});message("আবেদন জমা হয়েছে। Admin অনুমোদন না দেওয়া পর্যন্ত অ্যাপের পূর্ণ সুবিধা চালু হবে না।",true);}catch(err){message("নিবন্ধন হয়নি: "+err.message);}};
$("logout").onclick=()=>signOut(auth);
async function getRole(uid){const a=await getDoc(doc(db,"admins",uid));if(a.exists()&&a.data().status==="active"&&a.data().role==="super_admin")return "super_admin";const m=await getDoc(doc(db,"members",uid));if(!m.exists()||m.data().status!=="approved")return "pending";return m.data().role||"member";}
function showApp(){ $("authView").classList.add("hidden");$("appView").classList.remove("hidden");$("logout").classList.remove("hidden");}
function showAuth(){ $("authView").classList.remove("hidden");$("appView").classList.add("hidden");$("logout").classList.add("hidden");}
async function loadStats(){if(unsubStats)unsubStats();unsubStats=onSnapshot(doc(db,"publicStats","fund"),snap=>{const d=snap.exists()?snap.data():{};$("income").textContent=money(d.totalIncome);$("expense").textContent=money(d.totalExpense);$("balance").textContent=money((d.totalIncome||0)-(d.totalExpense||0));},err=>console.error(err));}
async function loadPending(){const q=query(collection(db,"members"),where("status","==","pending"));const s=await getDocs(q);$("pendingList").innerHTML="";if(s.empty){$("pendingList").textContent="নতুন আবেদন নেই।";return;}s.forEach(d=>{const m=d.data(),row=document.createElement("div");row.className="member";const info=document.createElement("span");info.textContent=(m.name||"নাম নেই")+" — "+(m.phone||"");const approve=document.createElement("button");approve.textContent="অনুমোদন";approve.onclick=()=>approveMember(d.id);row.append(info,approve);$("pendingList").append(row);});}
async function approveMember(uid){if(currentRole!=="super_admin")return;try{await setDoc(doc(db,"members",uid),{status:"approved",memberId:"ATF-PENDING-ASSIGN"}, {merge:true});await loadPending();}catch(e){alert("অনুমোদন হয়নি: "+e.message);}}
$("transactionForm").onsubmit=async e=>{e.preventDefault();if(!["super_admin","chief_treasurer","responsible"].includes(currentRole)){alert("এই কাজের অনুমতি নেই।");return;}try{await addDoc(collection(db,"transactions"),{type:$("txType").value,category:$("txCategory").value,amount:Number($("txAmount").value),note:$("txNote").value.trim(),createdBy:auth.currentUser.uid,createdAt:serverTimestamp()});e.target.reset();alert("লেনদেন সংরক্ষিত হয়েছে।");}catch(err){alert("সংরক্ষণ হয়নি: "+err.message);}};
onAuthStateChanged(auth,async user=>{if(!user){showAuth();return;}try{currentRole=await getRole(user.uid);if(currentRole==="pending"){showAuth();message("তোমার আবেদন এখনো অনুমোদিত হয়নি।",false);return;}showApp();$("hello").textContent="স্বাগতম, "+(user.email||"সদস্য");$("roleBadge").textContent=currentRole;$("memberStatus").textContent="সদস্য ব্যবস্থাপনা";$("adminPanel").classList.toggle("hidden",currentRole!=="super_admin");$("financePanel").classList.toggle("hidden",!["super_admin","chief_treasurer","responsible"].includes(currentRole));if(currentRole==="super_admin")await loadPending();await loadStats();}catch(e){showAuth();message("তথ্য লোড হয়নি। নিরাপত্তা নিয়ম ও সংযোগ যাচাই করতে হবে: "+e.message);}});
