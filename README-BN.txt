আত-তাহসিন ফাউন্ডেশন — Firebase সংযুক্ত প্রাথমিক Web/PWA starter

এই ফোল্ডারে Firebase Authentication ও Firestore ব্যবহার করা একটি প্রাথমিক ওয়েব অ্যাপের সোর্স আছে।
এটি এখনো পূর্ণাঙ্গ/উৎপাদন-প্রস্তুত Android APK নয়। বাস্তব ব্যবহারের আগে পরীক্ষা, নিরাপত্তা যাচাই,
সদস্য আইডি জেনারেশন, রিপোর্ট, ঋণ/কিস্তির পূর্ণ workflow এবং Android packaging সম্পন্ন করতে হবে।

চালানোর জন্য:
1) Firebase Console > Authentication > Sign-in method এ Email/Password Enabled রাখুন।
2) Firestore-এ admins/{আপনার Authentication UID} ডকুমেন্টে email, role=super_admin, status=active রাখুন।
3) firestore.rules ফাইলের নিয়মগুলো review করে Firebase Console > Firestore Database > Rules-এ বসিয়ে Publish করুন।
4) Firebase Hosting বা অন্য HTTPS static hosting-এ index.html, app.js, style.css, manifest.json deploy করুন।
5) App-এর signup flow কেবল pending member তৈরি করে; Admin approval flow প্রাথমিক। production-এ unique ATF member ID server-side trusted function দিয়ে বরাদ্দ করতে হবে।
6) publicStats/fund ডকুমেন্টটি trusted server/Admin process থেকে হিসাব করে লিখতে হবে। client-side aggregate calculation নয়।

গুরুত্বপূর্ণ নিরাপত্তা:
- Firebase web apiKey সাধারণত public client config; এটি password নয়। তবে config-টি প্রকাশিত হয়েছে বলে API restrictions/authorized domains সেট করা ভালো।
- NID নম্বর/ছবি এই starter-এ রাখা হয়নি। NID খুব সংবেদনশীল; আলাদা Storage rules, strict access control, retention policy এবং সম্মতি ছাড়া সংগ্রহ করবেন না।
- Firestore Rules-এ client থেকে admins collection লেখা নিষিদ্ধ। Admin record Firebase Console থেকে UID-ভিত্তিকভাবে provision করুন।
- Rules deploy করার আগে Firebase Emulator বা test project-এ পরীক্ষা করুন। ভুল Rules ডেটা উন্মুক্ত বা অ্যাপ বন্ধ করে দিতে পারে।
- Firebase Authentication-এর user account তৈরি হলেই Admin হয় না; admins/{UID} record-এ role/status যাচাই হয়।
- এই starter-এ Admin approval সরল; পূর্ণ audit log, role assignment UI, receipt, QR ID card, backup policy, and financial reconciliation এখনো যোগ করা বাকি।
