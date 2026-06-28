# PHONE FRIENDLY FLAT UI PATCH

هذا الملف مخصص للرفع من الهاتف عندما لا تستطيع رفع folders إلى GitHub.

ارفع هذه الملفات في جذر الريبو مباشرة:

- index.html
- admin_panel.html
- guard_dashboard.html
- verify.html
- employee_register.html
- style.css
- main.js
- hospital_logo.png
- netlify.toml

مهم جدًا:
لا تحذف مجلد netlify الموجود في الريبو، لأنه يحتوي وظائف الأدمن والتحقق.

هذا التعديل يجعل Netlify ينشر من جذر الريبو بدل public:
publish = "."

بعد الرفع:
Netlify → Deploys → Trigger deploy → Deploy project without cache
