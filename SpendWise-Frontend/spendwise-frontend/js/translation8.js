/*
 * translation8.js — Arabic/English language switcher with RTL/LTR support
 */
(function () {
  const STORAGE_KEY = 'spendwise_lang';
  const OBSERVER_CONFIG = { childList: true, subtree: true, characterData: true };
  const originalTextMap = new WeakMap();
  const originalAttrMap = new WeakMap();
  let observer = null;

  // قاموس الترجمة (إنجليزي -> عربي)
  const DICT = {
    // شريط التنقل والمصادقة
    'Dashboard': 'لوحة التحكم',
    'Expenses': 'المصروفات',
    'Budgets': 'الميزانيات',
    'Reports': 'التقارير',
    'Admin': 'الإدارة',
    'Administration': 'الإدارة',
    'Manage default categories and user accounts.': 'إدارة التصنيفات الافتراضية وحسابات المستخدمين.',
    'Log out': 'تسجيل الخروج',
    'Log in': 'تسجيل الدخول',
    'Create account': 'إنشاء حساب',
    'Create an account': 'إنشاء حساب جديد',
    'Know where your money goes.': 'اعرف أين تذهب أموالك.',
    'Full name': 'الاسم الكامل',
    'Name': 'الاسم',
    'NAME': 'الاسم',
    'Email': 'البريد الإلكتروني',
    'Password': 'كلمة المرور',
    'Confirm password': 'تأكيد كلمة المرور',
    'New here?': 'جديد هنا؟',
    'Already have an account?': 'لديك حساب بالفعل؟',
    'At least 8 characters, with a capital letter, a small letter and a number.':
      '8 أحرف على الأقل، تتضمن حرفاً كبيراً وحرفاً صغيراً ورقماً.',

    // لوحة التحكم (Dashboard)
    '+ Add expense': '+ إضافة مصروف',
    'Add expense': 'إضافة مصروف',
    'Add now': 'أضف الآن',
    'Spent this month': 'المصروف هذا الشهر',
    'Total budget': 'إجمالي الميزانية',
    'Remaining': 'المتبقي',
    'Not set': 'غير محددة',
    'Budget status': 'حالة الميزانية',
    'Edit budgets': 'تعديل الميزانيات',
    'Recent expenses': 'أحدث المصروفات',
    'See all': 'عرض الكل',
    "You haven't recorded any expenses today. Did you buy anything?":
      'لم تسجّل أي مصروفات اليوم. هل اشتريت شيئاً؟',
    "🔔 You haven't recorded any expenses today. Did you buy anything?":
      '🔔 لم تسجّل أي مصروفات اليوم. هل اشتريت شيئاً؟',
    'No budgets for this month yet.': 'لا توجد ميزانيات محددة لهذا الشهر بعد.',
    'Set your budgets': 'تحديد الميزانيات',
    'No expenses this month. Tap "Add expense" to record one.':
      'لا توجد مصروفات هذا الشهر. اضغط "إضافة مصروف" لتسجيل أول مصروف.',

    // صفحة الإدارة (Admin)
    'Users': 'المستخدمون',
    'Role': 'الصلاحية',
    'Status': 'الحالة',
    'ADMIN': 'مشرف',
    'USER': 'مستخدم',
    'You': 'أنت',
    'Active': 'نشط',
    'Inactive': 'غير نشط',
    'Suspended': 'موقوف',
    'Deactivate': 'تعطيل',
    'Activate': 'تفعيل',
    'Add default category': 'إضافة تصنيف افتراضي',
    'Default categories': 'التصنيفات الافتراضية',
    'Category name': 'اسم التصنيف',
    'e.g. Education': 'مثال: التعليم',
    'Add category': 'إضافة تصنيف',
    'Add': 'إضافة',
    'Rename': 'إعادة تسمية',

    // المصروفات والميزانيات والتقارير
    'Category': 'التصنيف',
    'Categories': 'التصنيفات',
    'All categories': 'جميع التصنيفات',
    'Title': 'العنوان',
    'Description': 'الوصف',
    'Amount': 'المبلغ',
    'Date': 'التاريخ',
    'Month': 'الشهر',
    'Notes': 'ملاحظات',
    'Optional': 'اختياري',
    'Actions': 'الإجراءات',
    'Save': 'حفظ',
    'Save budgets': 'حفظ الميزانيات',
    'Cancel': 'إلغاء',
    'Edit': 'تعديل',
    'Delete': 'حذف',
    'Filter': 'تصفية',
    'Search': 'بحث',
    'Monthly limit': 'الحد الشهري',
    'Spent': 'المصروف',
    'Limit': 'الحد',
    'Export': 'تصدير',
    'Summary': 'الملخص',
    'Monthly Report': 'التقرير الشهري',
    'Monthly report': 'التقرير الشهري',
    'Spending by category': 'الإنفاق حسب التصنيف',
    'No data available.': 'لا توجد بيانات متاحة.',
    'Demo mode: using mock data (back end not connected)':
      'الوضع التجريبي: يتم استخدام بيانات وهمية (الباك إند غير متصل)',

// صفحة التقارير (Reports)
    'Budget': 'الميزانية',
    'BUDGET': 'الميزانية',
    'Details': 'التفاصيل',
    'Used': 'المستخدم',
    'USED': 'المستخدم',
    'Share of total': 'النسبة من الإجمالي',
    'SHARE OF TOTAL': 'النسبة من الإجمالي',
    'Total': 'الإجمالي',
    'Total spent': 'إجمالي المصروفات',
    'Spending breakdown': 'توزيع الإنفاق',
    'Category breakdown': 'التوزيع حسب التصنيف',

    // صفحة المصروفات (Expenses)
    'Add, edit and delete your expenses.': 'أضف مصروفاتك وعدّلها واحذفها.',
    'Clear': 'مسح',
    'No expenses match your filter.': 'لا توجد مصروفات تطابق التصفية.',

    // التصنيفات الافتراضية الشائعة
    'Food': 'الطعام',
    'Transport': 'المواصلات',
    'Transportation': 'المواصلات',
    'Shopping': 'التسوق',
    'Bills': 'الفواتير',
    'Utilities': 'الخدمات والفواتير',
    'Health': 'الصحة',
    'Healthcare': 'الصحة',
    'Entertainment': 'الترفيه',
    'Education': 'التعليم',
    'Housing': 'السكن',
    'Groceries': 'البقالة',
    'Other': 'أخرى',

    // رسائل التحقق والأخطاء والتنبيهات
    'Email is required.': 'البريد الإلكتروني مطلوب.',
    'Enter a valid email address.': 'أدخل بريداً إلكترونياً صحيحاً.',
    'Password is required.': 'كلمة المرور مطلوبة.',
    'Invalid email or password.': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    'Cannot reach the server. Check that the back end is running.':
      'تعذّر الوصول إلى الخادم. تأكد من تشغيل الباك إند.',
    'Please check the highlighted fields.': 'يرجى التحقق من الحقول المحددة.',
    'You do not have permission to do this.': 'ليس لديك صلاحية لتنفيذ هذا الإجراء.',
    'Server error. Please try again.': 'حدث خطأ في الخادم. حاول مرة أخرى.',
    'Enter your name (at least 2 letters).': 'أدخل اسمك الكامل (حرفان على الأقل).',
    'Name is too long.': 'الاسم طويل جداً.',
    'Password must be at least 8 characters.': 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.',
    'Passwords do not match.': 'كلمتا المرور غير متطابقتين.',
    'Please confirm your password.': 'يرجى تأكيد كلمة المرور.',
    'You have been logged out.': 'تم تسجيل خروجك بنجاح.',
    'You logged out.': 'تم تسجيل خروجك بنجاح.',
    'Your session expired. Please log in again.': 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.',
    'Account created! Please log in.': 'تم إنشاء الحساب بنجاح! يمكنك تسجيل الدخول الآن.',
    'Account created. You can log in now.': 'تم إنشاء الحساب بنجاح. يمكنك تسجيل الدخول الآن.',
    'Email already exists.': 'هذا البريد الإلكتروني مسجّل مسبقاً.',
    'An account with this email already exists.': 'يوجد حساب مسجّل بهذا البريد الإلكتروني مسبقاً.',
    'Logging in...': 'جارٍ تسجيل الدخول...',
    'Creating account...': 'جارٍ إنشاء الحساب...',
  
  // نافذة إضافة وتعديل المصروف
    'Edit expense': 'تعديل مصروف',
    'Amount (SAR)': 'المبلغ (ر.س)',
    '(SAR)': '(ر.س)',
    'Note (optional)': 'ملاحظة (اختياري)',
    'Note': 'ملاحظة',
    '(optional)': '(اختياري)',
    'optional': 'اختياري',
    'e.g. Lunch': 'مثال: غداء',
  
  // صفحة الميزانيات (Budgets)
    'Monthly budgets': 'الميزانيات الشهرية',
    'Set a spending limit for each category.': 'حدّد سقف الإنفاق الشهري لكل تصنيف.',
    'Budget (SAR)': 'الميزانية (ر.س)',
    'BUDGET (SAR)': 'الميزانية (ر.س)',
    'e.g. 500': 'مثال: 500',
    'No budget': 'بلا ميزانية',
    'On track': 'ضمن الميزانية',
    'OK': 'جيد',
    'Warning': 'تحذير',
    'Near limit': 'قرب الحد',
    'Over budget': 'تجاوز الميزانية',
    'Exceeded': 'تم التجاوز',
    'Saved': 'تم الحفظ',
    'Saved.': 'تم الحفظ.',
    'Budget saved.': 'تم حفظ الميزانية.',
  
    'You get a warning at 80% of a budget and a stronger one above 100%.':
    'ستتلقى تنبيهاً عند بلوغ 80% من الميزانية، وتنبيهاً أقوى عند تجاوز 100%.',
  
    // حالات ورسائل صفحة الإدارة المتبقية
    'Deactivated': 'معطّل',
    'Account deactivated.': 'تم تعطيل الحساب.',
    'Account activated.': 'تم تفعيل الحساب.',
    'default': 'افتراضي',
    'Default': 'افتراضي',
    'Category added.': 'تمت إضافة التصنيف.',
    'Category renamed.': 'تمت إعادة تسمية التصنيف.',
    'Category updated.': 'تم تحديث التصنيف.',

    // رسائل الجلسة وتعطيل الحساب في صفحة الدخول
    'Your session ended. Please log in again.': 'انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.',
    'This account has been deactivated. Contact the administrator.':
      'تم تعطيل هذا الحساب. تواصل مع المشرف.',
    'This account has been deactivated. Contact the administrator':
      'تم تعطيل هذا الحساب. تواصل مع المشرف.',
    'Authentication required: invalid or missing email/password':
      'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    'You do not have access to that page.': 'ليس لديك صلاحية للوصول إلى هذه الصفحة.',

    // رسائل التحقق من كلمة المرور
    'Password must not contain spaces.': 'يجب ألا تحتوي كلمة المرور على مسافات.',
    'Password must contain English letters, numbers, and symbols only.':
      'يجب أن تحتوي كلمة المرور على أحرف إنجليزية وأرقام ورموز فقط.',
    'Password must be 64 characters or fewer.': 'يجب ألا تتجاوز كلمة المرور 64 حرفاً.',
    'Password must be between 8 and 64 characters.': 'يجب أن تتراوح كلمة المرور بين 8 و64 حرفاً.',
    'Add at least one capital letter.': 'أضف حرفاً إنجليزياً كبيراً واحداً على الأقل.',
    'Add at least one capital letter': 'أضف حرفاً إنجليزياً كبيراً واحداً على الأقل.',
    'Add at least one small letter.': 'أضف حرفاً إنجليزياً صغيراً واحداً على الأقل.',
    'Add at least one small letter': 'أضف حرفاً إنجليزياً صغيراً واحداً على الأقل.',
    'Add at least one number.': 'أضف رقماً واحداً على الأقل.',
    'Add at least one number': 'أضف رقماً واحداً على الأقل.',
    'This password is too common. Choose a stronger one.':
      'كلمة المرور شائعة جداً. اختر كلمة أقوى.',
    'Password should not contain your email.': 'يجب ألا تحتوي كلمة المرور على بريدك الإلكتروني.',
  };

  const MONTHS = {
    January: 'يناير', February: 'فبراير', March: 'مارس', April: 'أبريل',
    May: 'مايو', June: 'يونيو', July: 'يوليو', August: 'أغسطس',
    September: 'سبتمبر', October: 'أكتوبر', November: 'نوفمبر', December: 'ديسمبر'
  };

  function normalizeQuotes(str) {
    return str.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  }

  function translateText(raw) {
    if (!raw || !raw.trim()) return raw;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = normalizeQuotes(raw.trim());

    if (DICT[core]) return lead + DICT[core] + trail;

    const helloMatch = core.match(/^Hello,\s*(.+)$/);
    if (helloMatch) return lead + 'مرحباً، ' + helloMatch[1] + trail;

    const monthMatch = core.match(
      /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/
    );
    if (monthMatch) return lead + MONTHS[monthMatch[1]] + ' ' + monthMatch[2] + trail;

    const sarMatch = core.match(/^([\d,.-]+)\s*SAR$/);
    if (sarMatch) return lead + sarMatch[1] + ' ر.س' + trail;

    const usedMatch = core.match(/^(\d+(?:\.\d+)?)%\s*used$/i);
    if (usedMatch) return lead + `مستخدم ${usedMatch[1]}%` + trail;

    const expSummaryMatch = core.match(/^(\d+)\s*expense\(s\)\s*[·•-]\s*Total\s*([\d,.-]+)\s*SAR$/i);
    if (expSummaryMatch) {
      return lead + `عدد المصروفات: ${expSummaryMatch[1]} · الإجمالي: ${expSummaryMatch[2]} ر.س` + trail;
    }

    const titleMatch = core.match(/^(.+?)\s*·\s*SpendWise$/);
    if (titleMatch && DICT[titleMatch[1].trim()]) {
      return lead + DICT[titleMatch[1].trim()] + ' · SpendWise' + trail;
    }

    return raw;
  }

  function pauseObserver(fn) {
    if (observer) observer.disconnect();
    try {
      fn();
    } finally {
      if (observer && document.body) {
        observer.observe(document.body, OBSERVER_CONFIG);
      }
    }
  }

  function processTree(root, lang) {
    if (!root) return;
    pauseObserver(() => {
      if (root === document.body) {
        if (!originalAttrMap.has(document)) {
          originalAttrMap.set(document, { title: document.title });
        }
        const origTitle = originalAttrMap.get(document).title;
        document.title = lang === 'ar' ? translateText(origTitle) : origTitle;
      }

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
          if (parent.closest('[data-no-translation8]')) return NodeFilter.FILTER_REJECT;
          return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });

      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);

      for (const node of nodes) {
        if (!originalTextMap.has(node)) originalTextMap.set(node, node.nodeValue);
        const orig = originalTextMap.get(node);
        const next = lang === 'ar' ? translateText(orig) : orig;
        if (node.nodeValue !== next) node.nodeValue = next;
      }

      const inputs = root.querySelectorAll
        ? root.querySelectorAll('input[placeholder], textarea[placeholder]')
        : [];
      inputs.forEach((el) => {
        if (el.closest('[data-no-translation8]')) return;
        let saved = originalAttrMap.get(el);
        if (!saved) {
          saved = { placeholder: el.getAttribute('placeholder') };
          originalAttrMap.set(el, saved);
        }
        const nextPh = lang === 'ar' ? translateText(saved.placeholder) : saved.placeholder;
        if (el.getAttribute('placeholder') !== nextPh) {
          el.setAttribute('placeholder', nextPh);
        }
      });
    });
  }

  const Translation8 = {
    getLang() {
      return localStorage.getItem(STORAGE_KEY) || 'en';
    },

    t(text) {
      return Translation8.getLang() === 'ar' ? translateText(text) : text;
    },

    setLang(lang) {
      const target = lang === 'ar' ? 'ar' : 'en';
      localStorage.setItem(STORAGE_KEY, target);
      document.documentElement.lang = target;
      document.documentElement.dir = target === 'ar' ? 'rtl' : 'ltr';
      Translation8.updateToggleLabels();
      if (document.body) processTree(document.body, target);
    },

    toggle() {
      Translation8.setLang(Translation8.getLang() === 'ar' ? 'en' : 'ar');
    },

    updateToggleLabels() {
      const label = Translation8.getLang() === 'ar' ? 'English' : 'العربية';
      pauseObserver(() => {
        document.querySelectorAll('#lang-toggle').forEach((btn) => {
          btn.setAttribute('data-no-translation8', '');
          if (btn.textContent !== label) btn.textContent = label;
        });
      });
    },

    bindToggle(btn) {
      if (!btn) return;
      btn.setAttribute('data-no-translation8', '');
      Translation8.updateToggleLabels();
    },

    ensureFloatingToggle() {
      if (document.getElementById('lang-toggle') || document.getElementById('app-nav')) return;
      const btn = document.createElement('button');
      btn.id = 'lang-toggle';
      btn.type = 'button';
      btn.className = 'btn btn-ghost btn-sm lang-floating-btn';
      btn.setAttribute('data-no-translation8', '');
      document.body.appendChild(btn);
      Translation8.updateToggleLabels();
    },

    init() {
      const lang = Translation8.getLang();
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

      // ربط واحد موحّد لزر التبديل في جميع الصفحات
      document.addEventListener('click', (e) => {
        if (e.target.closest('#lang-toggle')) {
          Translation8.toggle();
        }
      });

      document.addEventListener('DOMContentLoaded', () => {
        Translation8.ensureFloatingToggle();
        Translation8.updateToggleLabels();

        observer = new MutationObserver((mutations) => {
          Translation8.updateToggleLabels();
          if (Translation8.getLang() !== 'ar') return;

          for (const m of mutations) {
            if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
              if (!m.target.parentElement?.closest('[data-no-translation8]')) {
                originalTextMap.set(m.target, m.target.nodeValue);
                processTree(m.target.parentElement, 'ar');
              }
            }
            m.addedNodes.forEach((node) => {
              if (node.nodeType === Node.ELEMENT_NODE) processTree(node, 'ar');
              else if (node.nodeType === Node.TEXT_NODE && node.parentElement) {
                processTree(node.parentElement, 'ar');
              }
            });
          }
        });

        processTree(document.body, Translation8.getLang());
      });
    }
  };

  window.Translation8 = Translation8;
  Translation8.init();
})();