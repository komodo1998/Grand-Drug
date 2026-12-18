/* ==========================================================================
   Drug Eye Index — Modern Egyptian Drug Reference Desktop Client
   Zero-Dependency ES2022 · Bilingual EN (LTR) / AR (RTL) · Light / Dark
   ========================================================================== */

(() => {
  'use strict';

  const PAGE_SIZE = 80;
  const ALPHABET = ['all', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), '#'];

  // --- Bilingual Pharmaceutical Dictionary ---
  const I18N = {
    en: {
      railSearch: 'Search',
      railAz: 'Drugs A–Z',
      railGenerics: 'Generics',
      railInteractions: 'Interactions',
      railCalculators: 'Calculators',
      railFavorites: 'Favorites',
      railUpdates: 'Updates',
      mDrugs: 'A–Z',
      mMore: 'More',
      moreOptions: 'More & Tools',
      profileName: 'Pharmacy Desk',
      toggleDensity: 'Toggle Density',
      locateDb: 'Locate DB File',
      navPharma: 'Pharmacology Classes',
      navCompanies: 'Manufacturers',
      navInsights: 'Market Analytics',
      navFavorites: 'Favorites',
      navHistory: 'Recent Lookups',
      navSaved: 'Saved Searches',
      navCompare: 'Compare Drugs',
      updateDb: 'Update Database',
      checkUpdates: 'Check updates',
      dbLabel: 'Database',
      dbSynced: 'Database: {p}% synced',
      dbUnavailable: 'Database unavailable',
      hubTitle: 'Drug Index',
      hubSubtitle: 'Fast lookup by brand, generic, or class',
      hubSearchPh: 'Search brand, generic, Arabic name, or *wildcard…',
      secFrequent: 'Frequent Lookups',
      secClasses: 'Therapeutic Classes',
      secTools: 'Quick Tools',
      toolAltTitle: 'Drug Alternatives',
      toolAltSub: 'Same generic · Compare EGP',
      toolCalcTitle: 'Dose Calculator',
      toolCalcSub: 'Dose, CrCl, BSA, MELD & cost',
      toolDdiTitle: 'DDI Checker',
      toolDdiSub: 'Check multi-drug pairs',
      searchPlaceholder: 'Search brand name, Arabic name, active ingredient, or code…',
      modeSmart: 'Smart (All)',
      modeTrade: 'Brand Name',
      modeTradeForm: 'Brand + Form',
      modeActive: 'Active Ingredient',
      modeActiveForm: 'Ingredient + Form',
      modeArabic: 'Arabic Name',
      modePharma: 'Pharmacology',
      modeCompany: 'Manufacturer',
      modeCode: 'Code / ID',
      modeWildcard: 'Wildcard (*)',
      actionSave: 'Save',
      actionExport: 'Export CSV',
      minPlaceholder: 'Min',
      maxPlaceholder: 'Max',
      allMarkets: 'All Markets',
      allForms: 'All Forms',
      statusAll: 'All',
      statusUp: 'Up',
      statusDown: 'Down',
      statusShortage: 'N/A',
      statusExpired: 'Exp',
      filterMonograph: 'Monograph',
      resetFilters: 'Reset filters',
      sortRelevance: 'Sort: Relevance',
      sortUpdated: 'Updated (Newest)',
      sortNameAsc: 'Name A → Z',
      sortNameDesc: 'Name Z → A',
      sortPriceAsc: 'Price: Low → High',
      sortPriceDesc: 'Price: High → Low',
      sortDeltaDesc: 'Biggest % Increase',
      sortYearDesc: 'Release Year',
      sortCompanyAsc: 'Manufacturer A → Z',
      thMedication: 'Medication',
      thActive: 'Active Ingredient',
      thForm: 'Form & Pack',
      thCompany: 'Manufacturer',
      thPrice: 'Price (EGP)',
      thOrigin: 'Origin Country',
      thMarket: 'Market Types',
      thProducts: 'Products',
      thAvgPrice: 'Avg Price (EGP)',
      prev: 'Prev',
      next: 'Next',
      genericsTitle: 'Generics & Active Ingredients',
      genericsSearchPh: 'Search generic name or brand…',
      loadMoreGenerics: 'Load more generics',
      pharmaTitle: 'Pharmacology Classes',
      pharmaSearchPh: 'Filter classes (e.g. antibiotic, analgesic, cardiac)…',
      pharmaAllCats: 'All Categories',
      pharmaCatsHeading: 'Therapeutic Category Icons',
      pharmaCompactCats: 'Compact',
      pharmaExpandCats: 'Show all {n}',
      pharmaClearCat: 'Clear category',
      pharmaUncategorized: 'Uncategorized',
      pharmaEmptyTitle: 'No matching pharmacology classes',
      pharmaEmptyDesc: 'Try another keyword or reset the selected category filter.',
      pharmaResetFilter: 'Show all classes',
      loadMoreClasses: 'Load more classes',
      companiesTitle: 'Manufacturers & Companies',
      companySearchPh: 'Filter manufacturer or country…',
      loadMoreCompanies: 'Load more manufacturers',
      savedTitle: 'Saved Searches',
      savedSubtitle: 'One-click clinical filter presets saved locally in your profile.',
      saveCurrentFilters: 'Save current filters',
      insightsTitle: 'Market Analytics',
      reload: 'Reload',
      inspEmptyTitle: 'Select a medication',
      inspEmptyDesc: 'Click any row or use ↑ ↓ keys to inspect full clinical monograph, dosage, safety alerts, similars, and alternatives.',
      compareTitle: 'Side-by-Side Comparison',
      compareSub: 'Compare up to 4 medications across active ingredients, unit pricing, price changes, and manufacturer.',
      clearAll: 'Clear all',
      palettePh: 'Instant search by brand, generic, Arabic name, or action…',
      saveSearchTitle: 'Save Current Search',
      presetName: 'Preset name',
      cancel: 'Cancel',
      savePreset: 'Save preset',
      shortcutsTitle: 'Keyboard Shortcuts',
      scFocusSearch: 'Focus search',
      scPalette: 'Instant search palette',
      scNavRows: 'Navigate results',
      scExpand: 'Expand full monograph',
      scFav: 'Toggle favorite',
      scSimilars: 'View similars',
      scAlts: 'View alternatives',
      scCopy: 'Copy drug summary',
      scPrint: 'Print monograph',
      scTheme: 'Toggle dark mode',
      scLang: 'Switch EN / العربية',
      scClose: 'Close dialog / menu',
      updateModalTitle: 'Database Update',
      updateModalSub: 'Downloads the latest official release directly from the DrugEye feed.',
      sourceUrl: 'Source URL',
      localDb: 'Local Database',
      remoteStatus: 'Remote Status',
      releaseNotes: 'Release Notes / Server Notice',
      checkServer: 'Check Server',
      downloadUpdate: 'Download & Update',
      reDownloadUpdate: 'Re-download Update',
      dbErrorTitle: 'Database Not Loaded',
      locateFile: 'Locate File',
      tabOverview: 'Overview',
      tabSimilars: 'Similars',
      tabAlternatives: 'Alternatives',
      tabCompany: 'Manufacturer',
      secIngredients: 'Active Ingredients',
      secClass: 'Drug Classification',
      secSpecs: 'Product Specifications',
      secMonograph: 'Clinical Monograph & Safety',
      secFormulations: 'Available Strengths & Formulations',
      specManufacturer: 'Manufacturer',
      specDosageForm: 'Dosage Form',
      specOrigin: 'Origin / Manufacturing',
      specAgent: 'Agent / Distributor',
      specStrengthCode: 'Strength / Code',
      specPack: 'Pack Presentation',
      specMarket: 'Market Type',
      specUpdated: 'Last Updated',
      noPrevPrice: 'No previous price',
      perStrip: 'EGP / strip',
      perUnit: 'EGP / unit',
      singlePack: 'Single pack',
      oldPriceLabel: 'Old',
      unchanged: 'Unchanged',
      sameFormOnly: 'Same form only',
      sortedCheapest: 'Sorted cheapest → priciest',
      sameClassDiffIng: 'Same therapeutic class, different active ingredient',
      otherByCompany: 'Other products by',
      shortageAlert: 'Currently marked unavailable / shortage (N/A) in the database.',
      expiredAlert: 'Registration is marked expired in the database.',
      discontinuedAlert: 'Product is marked discontinued.',
      noMonographMsg: 'No extended clinical monograph is recorded for this product in the local database. Review structured specifications, active ingredients, and manufacturer information above.',
      copy: 'Copy',
      copied: 'Copied to clipboard',
      back: 'Back',
      expand: 'Full View',
      tocTitle: 'On this page',
      safetyJump: 'Safety:',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      viewAll: 'View all',
      panelUpdatedTitle: 'Recently Updated Prices',
      panelIncreasesTitle: 'Notable Price Increases',
      panelMarketsTitle: 'Market Distribution',
      kpiTotal: 'Total Medications',
      kpiArabicCov: '{n} with Arabic names',
      kpiIngredients: 'Active Ingredients',
      kpiClassesSub: '{n} pharmacology classes',
      kpiMonographs: 'Clinical Monographs',
      kpiCoverage: '{n}% database coverage',
      kpiPricing: 'Price Increases',
      kpiShortagesSub: '{n} currently shortage (N/A)',
      ms_overview: 'Overview & Pharmacology',
      ms_mechanism: 'Mechanism of Action',
      ms_pharmacology: 'Pharmacology & Properties',
      ms_indications: 'Indications & Usage',
      ms_dosage: 'Dosage & Administration',
      ms_contraindications: 'Contraindications',
      ms_warnings: 'Warnings & Precautions',
      ms_adverse: 'Adverse Reactions & Side Effects',
      ms_interactions: 'Drug Interactions',
      ms_pregnancy: 'Pregnancy & Lactation',
      ms_overdose: 'Overdose & Management',
      ms_storage: 'Storage Conditions & Presentation',
      ms_composition: 'Composition & Ingredients',
      ms_notes: 'Clinical Notes',
      noFavTitle: 'No favorites yet',
      noFavDesc: 'Click the star on any medication or press F to pin it here for instant access.',
      noHistTitle: 'No recent lookups',
      noHistDesc: 'Medications you inspect appear here automatically.',
      noMatchTitle: 'No matching medications',
      noMatchDesc: 'Try fewer keywords, switch to Wildcard (*), or pick a suggestion below.',
      showing: 'Showing',
      of: 'of',
      results: 'results',
      clearHistory: 'Clear history',
      clearFilter: 'Clear filter',
      exploreIndex: 'Browse Drugs A–Z',
      favAdded: 'Added to favorites',
      favRemoved: 'Removed from favorites',
      cmpAdded: 'Pinned to compare',
      cmpRemoved: 'Removed from comparison',
      cmpMax: 'You can compare up to 4 drugs at once',
      cmpHint: 'Pin 2–4 drugs with the scale icon to compare them.',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      langSwitchBtn: 'العربية (RTL)',
      // DDI / Calculators / Alternatives / Updates
      ddiTitle: 'Drug–Drug Interactions',
      ddiSub: 'Cross-check 2 to 8 Egyptian market medications for duplicate actives, clinical rules, and monograph mentions.',
      ddiSearchPh: 'Add medication (e.g. Warfarin, Diclofenac, Omeprazole)…',
      ddiDisclaimer: 'Clinical reference aid only — always verify full monograph and patient factors before prescribing or dispensing.',
      ddiNoFindings: 'No flagged interactions detected among the selected medications in local rules or monograph cross-references.',
      ddiNeedTwo: 'Select at least 2 medications to run an interaction check.',
      calcTitle: 'Clinical Dose & Cost Calculators',
      calcSub: 'Shared patient profile: pediatric/BSA dose, CrCl/eGFR, BSA, BMI/IBW, Child-Pugh, MELD 3.0, IV drip, age, converter & EGP cost.',
      altTitle: 'Drug Alternatives Finder',
      altSub: 'Pick any Egyptian brand or generic to compare cheaper exact similars and therapeutic alternatives in EGP.',
      altSearchPh: 'Search a drug (e.g. Augmentin 1g, Panadol, Concor 5)…',
      updatesTitle: 'Database & Price Updates',
      updatesSub: 'Manage your local Egyptian drug reference sync and review the latest price changes.',
      classAntibiotics: 'Antibiotics',
      classAnalgesics: 'Analgesics & NSAIDs',
      classAntihypertensives: 'Antihypertensives',
      classAntidiabetics: 'Antidiabetics',
      classPpisGi: 'PPIs & GI',
      classAntihistamines: 'Antihistamines',
    },
    ar: {
      railSearch: 'بحث',
      railAz: 'الأدوية A–Z',
      railGenerics: 'المواد الفعالة',
      railInteractions: 'التداخلات',
      railCalculators: 'الحاسبات',
      railFavorites: 'المفضلة',
      railUpdates: 'التحديثات',
      mDrugs: 'A–Z',
      mMore: 'المزيد',
      moreOptions: 'المزيد والأدوات',
      profileName: 'مكتب الصيدلية',
      toggleDensity: 'كثافة الجدول',
      locateDb: 'تحديد ملف القاعدة',
      navPharma: 'التصنيف الدوائي',
      navCompanies: 'الشركات المصنعة',
      navInsights: 'تحليلات السوق',
      navFavorites: 'المفضلة',
      navHistory: 'عمليات البحث الأخيرة',
      navSaved: 'عمليات البحث المحفوظة',
      navCompare: 'مقارنة الأدوية',
      updateDb: 'تحديث قاعدة البيانات',
      checkUpdates: 'فحص التحديثات',
      dbLabel: 'قاعدة البيانات',
      dbSynced: 'قاعدة البيانات: متزامنة {p}%',
      dbUnavailable: 'قاعدة البيانات غير متاحة',
      hubTitle: 'دليل الأدوية',
      hubSubtitle: 'بحث سريع بالاسم التجاري أو العلمي أو الفئة',
      hubSearchPh: 'ابحث بالاسم التجاري أو العربي أو المادة الفعالة…',
      secFrequent: 'الأكثر بحثاً',
      secClasses: 'الفئات العلاجية',
      secTools: 'أدوات سريعة',
      toolAltTitle: 'بدائل الأدوية',
      toolAltSub: 'نفس المادة · مقارنة السعر ج.م',
      toolCalcTitle: 'حاسبة الجرعات',
      toolCalcSub: 'الجرعات، الكلى، الكبد والتكلفة',
      toolDdiTitle: 'فاحص التداخلات',
      toolDdiSub: 'فحص تداخلات عدة أدوية',
      searchPlaceholder: 'ابحث بالاسم التجاري أو العربي أو المادة الفعالة أو الكود…',
      modeSmart: 'بحث ذكي (الكل)',
      modeTrade: 'الاسم التجاري',
      modeTradeForm: 'الاسم + الشكل',
      modeActive: 'المادة الفعالة',
      modeActiveForm: 'المادة + الشكل',
      modeArabic: 'الاسم العربي',
      modePharma: 'التصنيف الدوائي',
      modeCompany: 'الشركة المصنعة',
      modeCode: 'الكود / المعرّف',
      modeWildcard: 'بحث شامل (*)',
      actionSave: 'حفظ',
      actionExport: 'تصدير CSV',
      minPlaceholder: 'أدنى',
      maxPlaceholder: 'أعلى',
      allMarkets: 'كل الأسواق',
      allForms: 'كل الأشكال',
      statusAll: 'الكل',
      statusUp: 'ارتفع',
      statusDown: 'انخفض',
      statusShortage: 'نواقص',
      statusExpired: 'منتهي',
      filterMonograph: 'بنشرة طبية',
      resetFilters: 'إعادة ضبط الفلاتر',
      sortRelevance: 'الترتيب: الأكثر صلة',
      sortUpdated: 'الأحدث تحديثاً',
      sortNameAsc: 'الاسم أ ← ي',
      sortNameDesc: 'الاسم ي ← أ',
      sortPriceAsc: 'السعر: الأقل ← الأعلى',
      sortPriceDesc: 'السعر: الأعلى ← الأقل',
      sortDeltaDesc: 'أكبر نسبة زيادة',
      sortYearDesc: 'سنة التسجيل',
      sortCompanyAsc: 'الشركة أ ← ي',
      thMedication: 'الدواء',
      thActive: 'المادة الفعالة',
      thForm: 'الشكل والعبوة',
      thCompany: 'الشركة المصنعة',
      thPrice: 'السعر (ج.م)',
      thOrigin: 'بلد المنشأ',
      thMarket: 'السوق',
      thProducts: 'المنتجات',
      thAvgPrice: 'متوسط السعر',
      prev: 'السابق',
      next: 'التالي',
      genericsTitle: 'المواد الفعالة والأسماء العلمية',
      genericsSearchPh: 'ابحث باسم المادة الفعالة أو الدواء…',
      loadMoreGenerics: 'عرض المزيد من المواد',
      pharmaTitle: 'التصنيفات الدوائية',
      pharmaSearchPh: 'صفِّ التصنيفات (مثل: مضاد حيوي، مسكن، قلب)…',
      pharmaAllCats: 'جميع التصنيفات',
      pharmaCatsHeading: 'أيقونات المجموعات العلاجية',
      pharmaCompactCats: 'عرض مختصر',
      pharmaExpandCats: 'عرض الكل ({n})',
      pharmaClearCat: 'إزالة التصنيف',
      pharmaUncategorized: 'غير مصنف',
      pharmaEmptyTitle: 'لا توجد تصنيفات دوائية مطابقة',
      pharmaEmptyDesc: 'جرّب كلمة بحث أخرى أو امسح تصفية المجموعة العلاجية.',
      pharmaResetFilter: 'عرض جميع التصنيفات',
      loadMoreClasses: 'عرض المزيد من التصنيفات',
      companiesTitle: 'الشركات والمصانع الدوائية',
      companySearchPh: 'ابحث عن شركة أو بلد منشأ…',
      loadMoreCompanies: 'عرض المزيد من الشركات',
      savedTitle: 'عمليات البحث المحفوظة',
      savedSubtitle: 'فلاتر جاهزة بضغطة واحدة محفوظة محلياً في ملفك.',
      saveCurrentFilters: 'حفظ الفلاتر الحالية',
      insightsTitle: 'تحليلات السوق الدوائي',
      reload: 'إعادة تحميل',
      inspEmptyTitle: 'اختر دواءً للعرض',
      inspEmptyDesc: 'اضغط على أي صف أو استخدم الأسهم ↑ ↓ لعرض النشرة الطبية والمثائل والبدائل.',
      compareTitle: 'مقارنة جنباً إلى جنب',
      compareSub: 'قارن حتى 4 أدوية من حيث المادة الفعالة وسعر الوحدة وتغيرات السعر.',
      clearAll: 'مسح الكل',
      palettePh: 'بحث فوري بالاسم التجاري أو العلمي أو العربي…',
      saveSearchTitle: 'حفظ البحث الحالي',
      presetName: 'اسم البحث المحفوظ',
      cancel: 'إلغاء',
      savePreset: 'حفظ',
      shortcutsTitle: 'اختصارات لوحة المفاتيح',
      scFocusSearch: 'التركيز على البحث',
      scPalette: 'لوحة البحث الفوري',
      scNavRows: 'التنقل بين النتائج',
      scExpand: 'عرض النشرة بملء الصفحة',
      scFav: 'إضافة / إزالة من المفضلة',
      scSimilars: 'عرض المثائل',
      scAlts: 'عرض البدائل',
      scCopy: 'نسخ ملخص الدواء',
      scPrint: 'طباعة النشرة',
      scTheme: 'تبديل الوضع الليلي',
      scLang: 'تبديل اللغة EN / العربية',
      scClose: 'إغلاق النافذة',
      updateModalTitle: 'تحديث قاعدة البيانات',
      updateModalSub: 'تحميل أحدث إصدار رسمي مباشرة من مصدر DrugEye.',
      sourceUrl: 'رابط المصدر',
      localDb: 'قاعدة البيانات المحلية',
      remoteStatus: 'حالة الخادم',
      releaseNotes: 'ملاحظات الإصدار',
      checkServer: 'فحص الخادم',
      downloadUpdate: 'تنزيل وتحديث',
      reDownloadUpdate: 'إعادة تنزيل التحديث',
      dbErrorTitle: 'لم يتم تحميل قاعدة البيانات',
      locateFile: 'تحديد الملف',
      tabOverview: 'نظرة عامة',
      tabSimilars: 'المثائل',
      tabAlternatives: 'البدائل',
      tabCompany: 'الشركة',
      secIngredients: 'المواد الفعالة',
      secClass: 'التصنيف الدوائي',
      secSpecs: 'مواصفات المستحضر',
      secMonograph: 'النشرة الطبية ومعلومات الأمان',
      secFormulations: 'الأشكال والتركيزات المتوفرة (المثائل)',
      specManufacturer: 'الشركة المصنعة',
      specDosageForm: 'الشكل الصيدلي',
      specOrigin: 'بلد المنشأ / التصنيع',
      specAgent: 'الوكيل / الموزع',
      specStrengthCode: 'التركيز / الكود',
      specPack: 'حجم العبوة',
      specMarket: 'تصنيف السوق',
      specUpdated: 'آخر تحديث',
      noPrevPrice: 'لا يوجد سعر سابق',
      perStrip: 'ج.م / شريط',
      perUnit: 'ج.م / وحدة',
      singlePack: 'عبوة مفردة',
      oldPriceLabel: 'سابقاً',
      unchanged: 'دون تغيير',
      sameFormOnly: 'نفس الشكل الصيدلي فقط',
      sortedCheapest: 'مرتبة من الأرخص إلى الأغلى',
      sameClassDiffIng: 'نفس المجموعة العلاجية بمادة فعالة مختلفة',
      otherByCompany: 'منتجات أخرى لشركة',
      shortageAlert: 'مُسجّل حالياً كغير متوفر / نواقص (N/A) في قاعدة البيانات.',
      expiredAlert: 'حالة التسجيل مسجلة كمنتهية في قاعدة البيانات.',
      discontinuedAlert: 'هذا المستحضر مسجل كموقوف.',
      noMonographMsg: 'لا توجد نشرة طبية مفصلة مسجلة لهذا المستحضر في قاعدة البيانات المحلية.',
      copy: 'نسخ',
      copied: 'تم النسخ إلى الحافظة',
      back: 'رجوع',
      expand: 'عرض كامل',
      tocTitle: 'أقسام الدواء',
      safetyJump: 'الأمان:',
      expandAll: 'فتح الكل',
      collapseAll: 'طي الكل',
      viewAll: 'عرض الكل',
      panelUpdatedTitle: 'أحدث تغيرات الأسعار',
      panelIncreasesTitle: 'أبرز زيادات الأسعار',
      panelMarketsTitle: 'توزيع الأسواق الدوائية',
      kpiTotal: 'إجمالي الأدوية',
      kpiArabicCov: '{n} باسم عربي',
      kpiIngredients: 'المواد الفعالة',
      kpiClassesSub: '{n} تصنيف دوائي',
      kpiMonographs: 'النشرات الطبية',
      kpiCoverage: 'تغطية {n}% من القاعدة',
      kpiPricing: 'ارتفاعات الأسعار',
      kpiShortagesSub: '{n} نواقص حالياً (N/A)',
      ms_overview: 'نظرة عامة وعلم الأدوية',
      ms_mechanism: 'آلية العمل',
      ms_pharmacology: 'الخصائص وعلم الأدوية',
      ms_indications: 'دواعي الاستعمال',
      ms_dosage: 'الجرعة وطريقة الاستخدام',
      ms_contraindications: 'موانع الاستعمال',
      ms_warnings: 'التحذيرات والاحتياطات',
      ms_adverse: 'الآثار الجانبية',
      ms_interactions: 'التداخلات الدوائية',
      ms_pregnancy: 'الحمل والرضاعة',
      ms_overdose: 'الجرعة الزائدة والتسمم',
      ms_storage: 'التخزين وشروط الحفظ',
      ms_composition: 'التركيب والمكونات',
      ms_notes: 'ملاحظات إكلينيكية',
      noFavTitle: 'لا توجد مفضلة بعد',
      noFavDesc: 'اضغط على النجمة لتثبيت أي دواء هنا للوصول السريع.',
      noHistTitle: 'لا توجد عمليات عرض سابقة',
      noHistDesc: 'تظهر الأدوية التي تقوم بمعاينتها هنا تلقائياً.',
      noMatchTitle: 'لا توجد أدوية مطابقة',
      noMatchDesc: 'جرّب كلمات أقل أو فعّل البحث الشامل (*).',
      showing: 'عرض',
      of: 'من',
      results: 'نتيجة',
      clearHistory: 'مسح السجل',
      clearFilter: 'مسح الفلتر',
      exploreIndex: 'تصفح الأدوية A–Z',
      favAdded: 'تمت الإضافة إلى المفضلة',
      favRemoved: 'تمت الإزالة من المفضلة',
      cmpAdded: 'تمت الإضافة للمقارنة',
      cmpRemoved: 'تمت الإزالة من المقارنة',
      cmpMax: 'يمكن مقارنة 4 أدوية كحد أقصى',
      cmpHint: 'اختر من 2 إلى 4 أدوية باستخدام أيقونة الميزان للمقارنة.',
      darkMode: 'الوضع الليلي',
      lightMode: 'الوضع الفاتح',
      langSwitchBtn: 'English (LTR)',
      ddiTitle: 'فاحص التداخلات الدوائية',
      ddiSub: 'افحص من 2 إلى 8 أدوية لاكتشاف تكرار المادة الفعالة والتداخلات الإكلينيكية ومراجع النشرات المحلية.',
      ddiSearchPh: 'أضف دواءً (مثل: Warfarin, Diclofenac, Omeprazole)…',
      ddiDisclaimer: 'أداة مرجعية مساعدة فقط — راجع النشرة الكاملة وحالة المريض قبل الصرف أو الوصف.',
      ddiNoFindings: 'لم يتم رصد تداخلات مسجلة بين الأدوية المختارة في القواعد أو النشرات المحلية.',
      ddiNeedTwo: 'اختر دواءين على الأقل لبدء فحص التداخلات.',
      calcTitle: 'حاسبات الجرعات والتكلفة',
      calcSub: 'ملف مريض مشترك: الجرعة بالوزن/BSA، وظائف الكلى، الكتلة والوزن المثالي، Child-Pugh، MELD 3.0، المحاليل، العمر، محول الوحدات والتكلفة.',
      altTitle: 'باحث بدائل الأدوية',
      altSub: 'ابحث عن أي دواء تجاري أو علمي لمقارنة المثائل الأرخص والبدائل العلاجية بالجنيه المصري.',
      altSearchPh: 'ابحث عن دواء (مثل: Augmentin 1g, Panadol, Concor 5)…',
      updatesTitle: 'تحديثات قاعدة البيانات والأسعار',
      updatesSub: 'تابع حالة مزامنة القاعدة المحلية واستعرض أحدث تغيرات الأسعار في السوق المصري.',
      classAntibiotics: 'المضادات الحيوية',
      classAnalgesics: 'المسكنات ومضادات الالتهاب',
      classAntihypertensives: 'أدوية الضغط',
      classAntidiabetics: 'أدوية السكر',
      classPpisGi: 'المعدة والقولون و PPIs',
      classAntihistamines: 'مضادات الحساسية',
    },
  };

  // Clinical Monograph Semantic Classifier
  const SECTION_RULES = [
    { key: 'contraindications', icon: 'i-shield-alert', tone: 'danger', open: true,
      re: /^(contra[\s-]*indications?|contraindicated)(\b|\s+(of|for|in)\b)/i },
    { key: 'warnings', icon: 'i-alert', tone: 'warning', open: true,
      re: /^(warnings?|precautions?|special precautions?|warnings?\s*(and|&)\s*precautions?|cautions?|safety precautions?)(\b|\s+(of|for|while|in|during)\b)/i },
    { key: 'interactions', icon: 'i-zap', tone: 'warning', open: true,
      re: /^(drug[\s-]*interactions?|interactions?|drug[\s-]*drug\s+interactions?|food\s+interactions?)(\b|\s+(of|with|for)\b)/i },
    { key: 'pregnancy', icon: 'i-heart-pulse', tone: 'teal', open: true,
      re: /^(pregnancy|lactation|pregnancy\s*(and|&|\/)\s*lactation|nursing mothers?|breast[\s-]*feeding|use in pregnancy)(\b|\s|$)/i },
    { key: 'indications', icon: 'i-stethoscope', tone: 'primary', open: true,
      re: /^(indications?|indications?\s*(and|&)\s*usage|therapeutic indications?|uses?|directions?\s+for\s+use|recommended\s+use)(\b|\s+(of|for|in)\b)/i },
    { key: 'dosage', icon: 'i-clipboard', tone: 'primary', open: true,
      re: /^(dosage|dose|dosage\s*(and|&)\s*administration|administration|instructions?\s+for\s+use|how\s+to\s+use|recommended\s+dosage|posology|method of administration|recommended combination therapy)(\b|\s+(of|for|in)\b)/i },
    { key: 'adverse', icon: 'i-activity', tone: 'warning', open: false,
      re: /^(side[\s-]*effects?|adverse[\s-]*effects?|adverse[\s-]*reactions?|undesirable[\s-]*effects?)(\b|\s+(of|for)\b)/i },
    { key: 'overdose', icon: 'i-alert', tone: 'danger', open: false,
      re: /^(overdosage|overdose|toxicity|symptoms and treatment of overdose)(\b|\s|$)/i },
    { key: 'storage', icon: 'i-thermometer', tone: 'neutral', open: false,
      re: /^(storage|storage conditions?|stability|shelf life|presentation|packing|packaging|how supplied)(\b|\s|$)/i },
    { key: 'composition', icon: 'i-flask', tone: 'teal', open: true,
      re: /^(composition|ingredients?|active ingredients?|formula|contents?)(\b|\s|$)/i },
    { key: 'mechanism', icon: 'i-activity', tone: 'teal', open: true,
      re: /^(mechanism of action|mode of action|pharmacokinetics|pharmacodynamics)(\b|\s|$)/i },
    { key: 'pharmacology', icon: 'i-flask', tone: 'primary', open: true,
      re: /^(pharmacology|clinical pharmacology|properties|action)(\b|\s|$)/i },
    { key: 'overview', icon: 'i-info', tone: 'neutral', open: true,
      re: /^(about|description|introduction)(\b|\s|$)/i },
    { key: 'notes', icon: 'i-file', tone: 'neutral', open: false,
      re: /^(note|notes|important notes?|patient information|advice to patients?)(\b|\s|$)/i },
  ];

  // Fallback definitions before backend responds (immediately replaced by real live hub_metrics)
  const FALLBACK_FREQUENT = [
    { key: 'amoxicillin_500', title: 'Amoxicillin 500mg', active_ingredient: 'Amoxicillin', dosage_form: 'Capsule', form_kind: 'capsule', matched_id: null, count: 0, min_price: 0, max_price: 0, is_shortage: false, search_query: 'amoxicillin 500' },
    { key: 'paracetamol_1000', title: 'Paracetamol 1000mg', active_ingredient: 'Paracetamol', dosage_form: 'Tablet', form_kind: 'tablet', matched_id: null, count: 0, min_price: 0, max_price: 0, is_shortage: false, search_query: 'paracetamol 1000' },
    { key: 'omeprazole_20', title: 'Omeprazole 20mg', active_ingredient: 'Omeprazole', dosage_form: 'Capsule', form_kind: 'capsule', matched_id: null, count: 0, min_price: 0, max_price: 0, is_shortage: false, search_query: 'omeprazole 20' },
    { key: 'metformin_850', title: 'Metformin 850mg', active_ingredient: 'Metformin', dosage_form: 'Tablet', form_kind: 'tablet', matched_id: null, count: 0, min_price: 0, max_price: 0, is_shortage: false, search_query: 'metformin 850' },
    { key: 'atorvastatin_20', title: 'Atorvastatin 20mg', active_ingredient: 'Atorvastatin', dosage_form: 'Tablet', form_kind: 'tablet', matched_id: null, count: 0, min_price: 0, max_price: 0, is_shortage: false, search_query: 'atorvastatin 20' },
    { key: 'cefotaxime_1g', title: 'Cefotaxime 1g', active_ingredient: 'Cefotaxime', dosage_form: 'Injection Vial', form_kind: 'vial', matched_id: null, count: 0, min_price: 0, max_price: 0, is_shortage: false, search_query: 'cefotaxime 1' },
  ];

  const CLASS_META = {
    antibiotics: { icon: 'i-shield-cross', i18n: 'classAntibiotics' },
    analgesics: { icon: 'i-cross-wave', i18n: 'classAnalgesics' },
    antihypertensives: { icon: 'i-heart-pulse', i18n: 'classAntihypertensives' },
    antidiabetics: { icon: 'i-droplet', i18n: 'classAntidiabetics' },
    ppis_gi: { icon: 'i-gi', i18n: 'classPpisGi' },
    antihistamines: { icon: 'i-wind', i18n: 'classAntihistamines' },
  };

  const FALLBACK_CLASSES = [
    { key: 'antibiotics', title: 'Antibiotics', query_terms: ['antibiotic', 'antibacterial', 'penicillin', 'cephalosporin'], count: 0, min_price: 0, max_price: 0 },
    { key: 'analgesics', title: 'Analgesics & NSAIDs', query_terms: ['analgesic', 'nsaid', 'antipyretic'], count: 0, min_price: 0, max_price: 0 },
    { key: 'antihypertensives', title: 'Antihypertensives', query_terms: ['antihypertensive', 'ace inhibitor', 'beta blocker'], count: 0, min_price: 0, max_price: 0 },
    { key: 'antidiabetics', title: 'Antidiabetics', query_terms: ['antidiabetic', 'hypoglycemic', 'insulin'], count: 0, min_price: 0, max_price: 0 },
    { key: 'ppis_gi', title: 'PPIs & GI', query_terms: ['proton pump', 'antacid', 'antiulcer'], count: 0, min_price: 0, max_price: 0 },
    { key: 'antihistamines', title: 'Antihistamines', query_terms: ['antihistamine', 'antiallergic'], count: 0, min_price: 0, max_price: 0 },
  ];

  // --- Application State ---
  const state = {
    view: 'dashboard',
    prevView: 'dashboard',
    stats: null,
    hub: null,
    user: {
      favorites: [],
      history: [],
      saved_searches: [],
      prefs: { theme: 'light', density: 'comfortable', sidebar_collapsed: false, lang: 'en' },
    },
    query: '',
    mode: 'smart',
    sort: 'relevance',
    letter: 'all',
    priceMin: null,
    priceMax: null,
    market: '',
    formCategory: '',
    companyFilter: '',
    pharmaFilter: '',
    pharmaAny: null,
    pharmaAnyLabel: '',
    priceStatus: 'all',
    hasMonograph: false,
    offset: 0,
    total: 0,
    elapsedMs: 0,
    items: [],
    selectedId: null,
    selectedIndex: -1,
    detail: null,
    inspTab: 'overview',
    similarsSameForm: false,
    compareIds: [],
    acItems: [],
    acIndex: -1,
    hubAcItems: [],
    hubAcIndex: -1,
    // Generics
    genericsList: [],
    genericsTotal: 0,
    genericsQuery: '',
    genericsLetter: 'all',
    // Pharma / Companies
    pharmaList: [],
    pharmaTotal: 0,
    pharmaQuery: '',
    pharmaAll: null,
    pharmaAllTotal: 0,
    pharmaCat: '',
    pharmaShown: 60,
    pharmaCatsExpanded: window.innerWidth > 768,
    companyList: [],
    companyTotal: 0,
    companyQuery: '',
    // Interactions (DDI)
    ddiDrugs: [], // [{ id, trade_name, active_ingredient, price }]
    ddiFindings: [],
    ddiSearchItems: [],
    // Calculators
    calcTab: 'peds', // peds | renal | cost
    calcState: {
      weight: 18,
      mgPerKg: 25,
      perDay: true,
      freq: 2,
      suspMg: 250,
      suspMl: 5,
      age: 54,
      renalWt: 72,
      scr: 1.1,
      sex: 'male',
      packPrice: 87,
      unitsInPack: 30,
      stripsInPack: 3,
      unitsPerDay: 2,
    },
    // Alternatives Finder
    altDrug: null,
    altTab: 'similars',
    altAcItems: [],
    // Palette
    paletteItems: [],
    paletteIndex: 0,
    updateUrl: 'http://www.pharorg.com/titan3/us/tools/drugeye-desktop.rar',
    updating: false,
  };

  let searchTimer = null;
  let acTimer = null;
  let hubAcTimer = null;
  let genericsTimer = null;
  let pharmaTimer = null;
  let companyTimer = null;
  let ddiAcTimer = null;
  let altAcTimer = null;
  let updatePollTimer = null;
  let reqSeq = 0;
  let detailSeq = 0;

  // --- Helpers ---
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const lang = () => (state.user.prefs?.lang === 'ar' ? 'ar' : 'en');
  const t = (key, vars = null) => {
    let str = I18N[lang()]?.[key] ?? I18N.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, v);
    }
    return str;
  };
  const fmtMoney = (n) => (n > 0 ? Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
  const fmtPriceInt = (n) => (n > 0 ? (n >= 100 ? Math.round(n).toLocaleString('en-US') : Number(n).toFixed(n % 1 === 0 ? 0 : 1)) : '—');
  const fmtCompact = (n) => {
    const v = Number(n);
    if (!v || v <= 0) return '';
    return Number.isInteger(v) ? String(v) : v.toFixed(v >= 10 ? 1 : 2).replace(/\.?0+$/, '');
  };
  const fmtInt = (n) => Number(n ?? 0).toLocaleString('en-US');
  const icon = (id, cls = '') => `<svg class="ico${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#${id}"/></svg>`;

  function fmtRangeEgp(minP, maxP) {
    if (!minP && !maxP) return '';
    if (maxP <= minP) return `${fmtPriceInt(minP)} EGP`;
    return `${fmtPriceInt(minP)}–${fmtPriceInt(maxP)} EGP`;
  }

  function formGlyphId(formKind) {
    const f = String(formKind || '').toLowerCase();
    if (f.includes('vial') || f.includes('inj') || f.includes('amp')) return 'i-vial';
    if (f.includes('syrup') || f.includes('susp') || f.includes('liquid')) return 'i-syrup';
    if (f.includes('cap')) return 'i-capsule-fill';
    if (f.includes('split')) return 'i-tablet-split';
    return 'i-tablet';
  }

  function renderStarTrio(filled = 3, isFav = false, asButtonId = null) {
    const stars = [1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" class="${i <= filled ? 'on' : ''}" aria-hidden="true"><use href="#i-star-fill"/></svg>`).join('');
    if (asButtonId !== null) {
      return `<button class="star-trio${isFav ? ' is-fav' : ''}" type="button" data-fav-drug="${asButtonId}" aria-label="${isFav ? 'Remove favorite' : 'Favorite'}" title="${isFav ? 'Favorited' : 'Pin to favorites'}">${stars}</button>`;
    }
    return `<span class="star-trio" aria-hidden="true">${stars}</span>`;
  }

  function loadWebFontsNonBlocking() {
    if (navigator.onLine === false) return;
    requestAnimationFrame(() => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap';
      link.media = 'all';
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });
  }

  async function api(cmd, payload = {}) {
    const res = await fetch(`/api/${cmd}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  function toast(msg, kind = 'info') {
    const isErr = kind === true || kind === 'err';
    const isSuccess = kind === 'success';
    const el = document.createElement('div');
    el.className = `toast${isErr ? ' err' : isSuccess ? ' success' : ''}`;
    el.innerHTML = `${icon(isErr ? 'i-alert' : 'i-check', 'xs')}<span>${esc(msg)}</span>`;
    $('toastStack').appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  function copyText(text, label = null) {
    navigator.clipboard.writeText(text)
      .then(() => toast(label || t('copied'), 'success'))
      .catch(() => toast(lang() === 'ar' ? 'تعذر النسخ' : 'Copy failed', true));
  }

  // --- Pill-Bottle & Magnifier Flat Vector Illustration for Sticky Summary Panel ---
  function pillBottleMagnifierSvg() {
    return `
      <svg viewBox="0 0 64 64" width="54" height="54" fill="none" aria-hidden="true">
        <!-- Pill bottle cap -->
        <rect x="18" y="8" width="22" height="7" rx="2.5" fill="#F16058"/>
        <path d="M23 9.5v4M29 9.5v4M35 9.5v4" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>
        <!-- Bottle neck & body -->
        <path d="M20 15h18v3l4 4.5V49a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V22.5L20 18v-3Z" fill="#FFFFFF" stroke="#3B82F6" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Clean label band -->
        <rect x="18" y="27" width="22" height="16" rx="1.5" fill="#EEF4FF"/>
        <path d="M22.5 32h13M22.5 37h8" stroke="#3B82F6" stroke-width="2" stroke-linecap="round"/>
        <!-- Subtle capsule icon on bottle -->
        <rect x="26" y="19" width="6" height="2.4" rx="1.2" fill="#93C5FD"/>
        <!-- Magnifier lens overlapping bottom-right -->
        <circle cx="44" cy="43" r="10.5" fill="#FFFFFF" stroke="#2563EB" stroke-width="2.4"/>
        <circle cx="44" cy="43" r="6.8" fill="#EAF2FF"/>
        <path d="M40.8 41.8a3.8 3.8 0 0 1 3.4-2.4" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Magnifier handle -->
        <path d="M51.7 50.7 57.2 56.2" stroke="#7C5DF0" stroke-width="3.6" stroke-linecap="round"/>
      </svg>`;
  }

  // --- Preferences & i18n ---
  function applyI18nStatic() {
    const curLang = lang();
    document.documentElement.lang = curLang;
    document.documentElement.dir = curLang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
    $('langLabel').textContent = t('langSwitchBtn');
    $('topLangLabel').textContent = curLang === 'ar' ? 'EN' : 'AR';
    $('sheetLangText').textContent = t('langSwitchBtn');
    const isDark = document.documentElement.dataset.theme === 'dark';
    $('sheetThemeText').textContent = isDark ? t('lightMode') : t('darkMode');
    populateFilterDropdowns();
    renderAlphaBar('drugsAlphaBar', state.letter, (ch) => { state.letter = ch; state.offset = 0; updateDrugsAlphaUI(); runSearch(); });
    renderAlphaBar('genericsAlphaBar', state.genericsLetter, (ch) => { state.genericsLetter = ch; updateGenericsAlphaUI(); loadGenerics(false); });
  }

  function applyPrefs() {
    const p = state.user.prefs || {};
    const theme = p.theme === 'dark' ? 'dark' : 'light';
    const density = p.density === 'compact' ? 'compact' : 'comfortable';
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.density = density;
    $('iconTheme').innerHTML = `<use href="#${theme === 'dark' ? 'i-sun' : 'i-moon'}"/>`;
    applyI18nStatic();
  }

  async function savePrefs() {
    try { await api('update_prefs', state.user.prefs); } catch (_) { /* ignore */ }
  }

  function toggleTheme() {
    state.user.prefs.theme = state.user.prefs.theme === 'dark' ? 'light' : 'dark';
    applyPrefs();
    savePrefs();
  }

  function toggleDensity() {
    state.user.prefs.density = state.user.prefs.density === 'compact' ? 'comfortable' : 'compact';
    applyPrefs();
    savePrefs();
    toast(`${lang() === 'ar' ? 'كثافة الجدول' : 'Density'}: ${state.user.prefs.density}`);
  }

  function toggleLang() {
    state.user.prefs.lang = lang() === 'ar' ? 'en' : 'ar';
    applyPrefs();
    savePrefs();
    updateBadges();
    updateContextBar();
    rerenderCurrentView();
  }

  function rerenderCurrentView() {
    if (state.view === 'dashboard') renderDashboard();
    else if (state.view === 'search' || state.view === 'favorites' || state.view === 'history') {
      renderTable();
      if (state.detail) renderInspector();
    } else if (state.view === 'drug' && state.detail) renderFullDrugPage();
    else if (state.view === 'generics') renderGenericsGrid();
    else if (state.view === 'interactions') renderInteractionsView();
    else if (state.view === 'calculators') renderCalculatorsView();
    else if (state.view === 'alternatives') renderAlternativesView();
    else if (state.view === 'updates') renderUpdatesView();
    else if (state.view === 'pharma') { renderPharmaCategoryBar(); renderPharmaGrid(); }
    else if (state.view === 'companies') renderCompaniesTable();
    else if (state.view === 'saved') renderSavedSearches();
    else if (state.view === 'insights') renderInsights();
  }

  function updateBadges() {
    const favCount = state.user.favorites.length;
    const favBadge = $('badgeFavs');
    favBadge.textContent = favCount > 99 ? '99+' : String(favCount);
    favBadge.classList.toggle('hidden', favCount === 0);
    $('badgeHistory').textContent = String(state.user.history.length);
    $('badgeSaved').textContent = String(state.user.saved_searches.length);
    $('badgeCompare').textContent = String(state.compareIds.length);
    if (state.stats) {
      const latest = state.stats.latest_update ? state.stats.latest_update.slice(0, 10) : '';
      $('popDbMeta').textContent = `${fmtInt(state.stats.total_drugs)} drugs${latest ? ' · ' + latest : ''}`;
    } else {
      $('popDbMeta').textContent = t('dbUnavailable');
    }
  }

  function populateFilterDropdowns() {
    const mk = $('filterMarket');
    const fm = $('filterForm');
    if (!state.stats) {
      mk.innerHTML = `<option value="">${esc(t('allMarkets'))}</option>`;
      fm.innerHTML = `<option value="">${esc(t('allForms'))}</option>`;
      return;
    }
    mk.innerHTML = `<option value="">${esc(t('allMarkets'))}</option>` +
      state.stats.market_facets.map((f) => `<option value="${esc(f.label)}">${esc(f.label)} (${fmtInt(f.count)})</option>`).join('');
    mk.value = state.market;
    fm.innerHTML = `<option value="">${esc(t('allForms'))}</option>` +
      state.stats.form_facets.map((f) => `<option value="${esc(f.label)}">${esc(f.label)} (${fmtInt(f.count)})</option>`).join('');
    fm.value = state.formCategory;
  }

  function renderAlphaBar(containerId, activeLetter, onPick) {
    const el = $(containerId);
    if (!el) return;
    el.innerHTML = ALPHABET.map((ch) => {
      const label = ch === 'all' ? (lang() === 'ar' ? 'الكل' : 'All') : ch;
      return `<button class="alpha-btn${activeLetter === ch ? ' active' : ''}" type="button" data-letter="${ch}">${label}</button>`;
    }).join('');
    el.querySelectorAll('[data-letter]').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.letter)));
  }

  function updateContextBar() {
    const bar = $('contextBar');
    const pills = [];
    if (state.view === 'favorites') {
      pills.push(`<span class="context-pill">${icon('i-star-fill', 'xs')} ${esc(t('navFavorites'))} (${fmtInt(state.user.favorites.length)})</span>`);
    } else if (state.view === 'history') {
      pills.push(`<span class="context-pill">${icon('i-clock', 'xs')} ${esc(t('navHistory'))} (${fmtInt(state.user.history.length)})</span>`);
    }
    if (state.companyFilter) {
      pills.push(`<span class="context-pill">${esc(t('specManufacturer'))}: ${esc(state.companyFilter)} <button type="button" data-clear-ctx="company" aria-label="Remove">${icon('i-x', 'xs')}</button></span>`);
    }
    if (state.pharmaFilter) {
      const pc = classifyPharma(state.pharmaFilter);
      pills.push(`<span class="context-pill ptone-${pc.tone}">${icon(pc.icon, 'xs pharma-mini-ico')} ${esc(t('secClass'))}: ${esc(formatPharmaName(state.pharmaFilter))} <button type="button" data-clear-ctx="pharma" aria-label="Remove">${icon('i-x', 'xs')}</button></span>`);
    }
    if (state.pharmaAny && state.pharmaAny.length) {
      const pc = classifyPharma(state.pharmaAnyLabel || state.pharmaAny[0] || '');
      pills.push(`<span class="context-pill ptone-${pc.tone}">${icon(pc.icon, 'xs pharma-mini-ico')} ${esc(state.pharmaAnyLabel || 'Class')} <button type="button" data-clear-ctx="pharmaAny" aria-label="Remove">${icon('i-x', 'xs')}</button></span>`);
    }
    const isTable = state.view === 'search' || state.view === 'favorites' || state.view === 'history';
    if (!pills.length || !isTable) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');
    const rightAction = state.view === 'history' && state.user.history.length
      ? `<button class="btn-link" type="button" id="btnClearHistory">${esc(t('clearHistory'))}</button>`
      : ((state.companyFilter || state.pharmaFilter || state.pharmaAny) ? `<button class="btn-link" type="button" id="btnClearCtx">${esc(t('clearFilter'))}</button>` : '');
    bar.innerHTML = `<div class="context-bar-left">${pills.join('')}</div><div>${rightAction}</div>`;

    bar.querySelectorAll('[data-clear-ctx]').forEach((btn) => btn.addEventListener('click', () => {
      const k = btn.dataset.clearCtx;
      if (k === 'company') state.companyFilter = '';
      if (k === 'pharma') state.pharmaFilter = '';
      if (k === 'pharmaAny') { state.pharmaAny = null; state.pharmaAnyLabel = ''; }
      state.offset = 0;
      runSearch();
    }));
    $('btnClearHistory')?.addEventListener('click', async () => {
      const res = await api('clear_history');
      state.user.history = res.history || [];
      updateBadges();
      runSearch();
      toast(lang() === 'ar' ? 'تم مسح السجل' : 'History cleared');
    });
    $('btnClearCtx')?.addEventListener('click', () => {
      state.companyFilter = '';
      state.pharmaFilter = '';
      state.pharmaAny = null;
      state.pharmaAnyLabel = '';
      state.offset = 0;
      runSearch();
    });
  }

  function hasActiveFilters() {
    return Boolean(
      state.query.trim() || state.priceMin !== null || state.priceMax !== null ||
      state.market || state.formCategory || state.companyFilter || state.pharmaFilter ||
      (state.pharmaAny && state.pharmaAny.length) || state.letter !== 'all' ||
      state.priceStatus !== 'all' || state.hasMonograph || state.mode !== 'smart'
    );
  }

  function buildSearchPayload() {
    const payload = {
      q: state.query,
      mode: state.mode,
      sort: state.sort,
      price_min: state.priceMin,
      price_max: state.priceMax,
      market: state.market || null,
      form_category: state.formCategory || null,
      company: state.companyFilter || null,
      pharmacology: state.pharmaFilter || null,
      pharma_any: state.pharmaAny || null,
      letter: state.letter !== 'all' ? state.letter : null,
      price_status: state.priceStatus,
      has_monograph: state.hasMonograph,
      offset: state.offset,
      limit: PAGE_SIZE,
    };
    if (state.view === 'favorites') payload.ids_only = state.user.favorites;
    else if (state.view === 'history') payload.ids_only = state.user.history.map((h) => h.id);
    return payload;
  }

  // --- View Switching ---
  function setView(view) {
    if (view !== 'drug' && state.view !== view) state.prevView = state.view;
    state.view = view;
    $('profilePopover')?.classList.add('hidden');

    document.querySelectorAll('.rail-item').forEach((el) => {
      const active = el.dataset.view === view || (view === 'drug' && el.dataset.view === 'search') || (view === 'history' && el.dataset.view === 'search');
      el.classList.toggle('active', active);
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    document.querySelectorAll('.mnav-item[data-mview]').forEach((el) => {
      const active = el.dataset.mview === view || (view === 'drug' && el.dataset.mview === 'search');
      el.classList.toggle('active', active);
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });

    const isTable = view === 'search' || view === 'favorites' || view === 'history';
    const showTopbar = isTable;

    $('topbar').classList.toggle('hidden', !showTopbar);
    $('filterBar').classList.toggle('hidden', !isTable);
    $('viewDashboard').classList.toggle('hidden', view !== 'dashboard');
    $('viewTable').classList.toggle('hidden', !isTable);
    $('viewGenerics').classList.toggle('hidden', view !== 'generics');
    $('viewInteractions').classList.toggle('hidden', view !== 'interactions');
    $('viewCalculators').classList.toggle('hidden', view !== 'calculators');
    $('viewAlternatives').classList.toggle('hidden', view !== 'alternatives');
    $('viewUpdates').classList.toggle('hidden', view !== 'updates');
    $('viewPharma').classList.toggle('hidden', view !== 'pharma');
    $('viewCompanies').classList.toggle('hidden', view !== 'companies');
    $('viewSaved').classList.toggle('hidden', view !== 'saved');
    $('viewInsights').classList.toggle('hidden', view !== 'insights');
    $('viewDrugFull').classList.toggle('hidden', view !== 'drug');
    $('workspaceBody').classList.toggle('no-inspector', !isTable);

    updateContextBar();
    if (view === 'dashboard') {
      renderDashboard();
    } else if (isTable) {
      state.offset = 0;
      renderAlphaBar('drugsAlphaBar', state.letter, (ch) => {
        state.letter = ch;
        state.offset = 0;
        updateDrugsAlphaUI();
        runSearch();
      });
      runSearch();
    } else if (view === 'generics') {
      renderAlphaBar('genericsAlphaBar', state.genericsLetter, (ch) => {
        state.genericsLetter = ch;
        updateGenericsAlphaUI();
        loadGenerics(false);
      });
      loadGenerics(false);
    } else if (view === 'interactions') {
      renderInteractionsView();
    } else if (view === 'calculators') {
      renderCalculatorsView();
    } else if (view === 'alternatives') {
      renderAlternativesView();
    } else if (view === 'updates') {
      renderUpdatesView();
    } else if (view === 'pharma') {
      loadPharma(false);
    } else if (view === 'companies') {
      loadCompanies(false);
    } else if (view === 'saved') {
      renderSavedSearches();
    } else if (view === 'insights') {
      renderInsights();
    } else if (view === 'drug') {
      renderFullDrugPage();
    }
  }

  function updateDrugsAlphaUI() {
    document.querySelectorAll('#drugsAlphaBar .alpha-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.letter === state.letter);
    });
  }

  function updateGenericsAlphaUI() {
    document.querySelectorAll('#genericsAlphaBar .alpha-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.letter === state.genericsLetter);
    });
  }

  // ==========================================================================
  // View 0: Drug Index Hub (Exact Clean Light-Mode Reference Layout)
  // ==========================================================================

  function renderDashboard() {
    const root = $('dashboardContent');
    if (!root) return;
    const st = state.stats;
    const synced = st ? (state.hub?.synced_pct ?? 100) : 0;
    const latestDate = st?.latest_update ? st.latest_update.slice(0, 10) : '';
    const freqItems = state.hub?.frequent_lookups || FALLBACK_FREQUENT;
    const classItems = state.hub?.therapeutic_classes || FALLBACK_CLASSES;
    const favSet = new Set(state.user.favorites);

    const freqCardsHtml = freqItems.map((it) => {
        const isFav = it.matched_id !== null && favSet.has(it.matched_id);
      const shortForm = (it.dosage_form || '').split(/[\/,(]/)[0].trim().slice(0, 16) || 'Tablet';
      const subText = `${it.active_ingredient} · ${shortForm}`;
      const tooltip = [
        it.title,
        it.count ? `${fmtInt(it.count)} products` : '',
        fmtRangeEgp(it.min_price, it.max_price),
      ].filter(Boolean).join(' — ');
      return `
        <div class="idx-card tone-coral" role="button" tabindex="0" data-freq-idx="${esc(it.key)}" title="${esc(tooltip)}">
          <div class="idx-tile coral">
            <svg aria-hidden="true"><use href="#${formGlyphId(it.form_kind)}"/></svg>
            <span class="idx-tile-check${it.is_shortage ? ' warn' : ''}" title="${it.is_shortage ? 'Shortage' : 'In Index'}">
              <svg aria-hidden="true"><use href="#${it.is_shortage ? 'i-alert' : 'i-check'}"/></svg>
            </span>
          </div>
          <div class="idx-body">
            <div class="idx-title latin-field">${esc(it.title)}</div>
            <div class="idx-sub">${esc(subText)}</div>
          </div>
          <div class="idx-right">
            ${renderStarTrio(isFav ? 3 : 2, isFav, it.matched_id)}
          </div>
        </div>`;
    }).join('');

    const classCardsHtml = classItems.map((cls) => {
      const meta = CLASS_META[cls.key] || { icon: 'i-pill', i18n: null };
      const label = meta.i18n ? t(meta.i18n) : cls.title;
      const rangeStr = fmtRangeEgp(cls.min_price, cls.max_price);
      const subText = cls.count > 0
        ? `${fmtInt(cls.count)} ${lang() === 'ar' ? 'صنف' : 'items'}${rangeStr ? ' · ' + rangeStr : ''}`
        : (lang() === 'ar' ? 'تصفح الفئة العلاجية' : 'Browse class items');
      return `
        <button class="idx-card tone-blue" type="button" data-class-key="${esc(cls.key)}">
          <div class="idx-tile blue">
            <svg aria-hidden="true"><use href="#${meta.icon}"/></svg>
          </div>
          <div class="idx-body">
            <div class="idx-title">${esc(label)}</div>
            <div class="idx-sub">${esc(subText)}</div>
          </div>
          <div class="idx-right">
            ${renderStarTrio(3)}
          </div>
        </button>`;
    }).join('');

    const tools = [
      { key: 'alternatives', icon: 'i-swap', title: t('toolAltTitle'), sub: t('toolAltSub') },
      { key: 'calculators', icon: 'i-calc', title: t('toolCalcTitle'), sub: t('toolCalcSub') },
      { key: 'interactions', icon: 'i-interactions', title: t('toolDdiTitle'), sub: t('toolDdiSub') },
    ];
    const toolCardsHtml = tools.map((tl) => `
      <button class="idx-card tone-violet" type="button" data-tool-view="${tl.key}">
        <div class="idx-tile violet">
          <svg aria-hidden="true"><use href="#${tl.icon}"/></svg>
        </div>
        <div class="idx-body">
          <div class="idx-title">${esc(tl.title)}</div>
          <div class="idx-sub">${esc(tl.sub)}</div>
        </div>
        <div class="idx-right">
          ${renderStarTrio(3)}
        </div>
      </button>`).join('');

    root.innerHTML = `
      <!-- Left Sticky Summary Panel -->
      <aside class="hub-summary" aria-label="${esc(t('hubTitle'))}">
        <div class="hub-illustration">
          ${pillBottleMagnifierSvg()}
        </div>
        <div class="hub-title-block">
          <h1 class="hub-title">${esc(t('hubTitle'))}</h1>
          <p class="hub-subtitle">${esc(t('hubSubtitle'))}</p>
        </div>
        <div class="hub-sync-block">
          <div class="hub-sync-row">
            <span class="hub-sync-label">
              <span class="status-dot${st ? '' : ' err'}" aria-hidden="true"></span>
              <span>${st ? esc(t('dbSynced', { p: synced })) : esc(t('dbUnavailable'))}</span>
            </span>
          </div>
          <div class="hub-progress-track" role="progressbar" aria-valuenow="${synced}" aria-valuemin="0" aria-valuemax="100">
            <div class="hub-progress-fill${st ? '' : ' err'}" style="width:${synced}%"></div>
          </div>
          <div class="hub-sync-meta">${st ? `${fmtInt(st.total_drugs)} ${lang() === 'ar' ? 'دواء' : 'drugs'}${latestDate ? ' · ' + latestDate : ''}` : '—'}</div>
        </div>
        <button class="hub-outline-btn" type="button" id="hubBtnCheckUpdates">
          ${icon('i-refresh', 'xs')}
          <span>${esc(t('checkUpdates'))}</span>
        </button>
      </aside>

      <!-- Right Categorized 3-Column Card Grids -->
      <div class="hub-main">
        <div class="hub-search-row">
          <div class="hub-search-wrap">
            <div class="hub-search-box" role="search">
              ${icon('i-search')}
              <label for="hubSearchInput" class="sr-only">${esc(t('hubSearchPh'))}</label>
              <input id="hubSearchInput" type="text" dir="auto" autocomplete="off" spellcheck="false" placeholder="${esc(t('hubSearchPh'))}" value="${esc(state.query)}" />
              <kbd>Ctrl K</kbd>
            </div>
            <div class="autocomplete-menu hidden" id="hubAutocomplete" role="listbox"></div>
          </div>
          <button class="lang-pill-btn" type="button" id="hubBtnLang" title="English / العربية">
            ${icon('i-globe', 'xs')}
            <span>${lang() === 'ar' ? 'EN' : 'عربي'}</span>
          </button>
        </div>

        <section class="hub-section" aria-label="${esc(t('secFrequent'))}">
          <div class="hub-section-head">
            <div class="hub-section-title-wrap">
              <span class="cat-dot coral" aria-hidden="true"></span>
              <h2 class="hub-section-title">${esc(t('secFrequent'))}</h2>
            </div>
            <span class="hub-section-meta">6</span>
          </div>
          <div class="hub-card-grid">${freqCardsHtml}</div>
        </section>

        <section class="hub-section" aria-label="${esc(t('secClasses'))}">
          <div class="hub-section-head">
            <div class="hub-section-title-wrap">
              <span class="cat-dot blue" aria-hidden="true"></span>
              <h2 class="hub-section-title">${esc(t('secClasses'))}</h2>
            </div>
            <span class="hub-section-meta">6</span>
          </div>
          <div class="hub-card-grid">${classCardsHtml}</div>
        </section>

        <section class="hub-section" aria-label="${esc(t('secTools'))}">
          <div class="hub-section-head">
            <div class="hub-section-title-wrap">
              <span class="cat-dot violet" aria-hidden="true"></span>
              <h2 class="hub-section-title">${esc(t('secTools'))}</h2>
            </div>
            <span class="hub-section-meta">3</span>
          </div>
          <div class="hub-card-grid">${toolCardsHtml}</div>
        </section>
      </div>
    `;

    // Wire Hub Controls
    $('hubBtnCheckUpdates')?.addEventListener('click', openUpdateModal);
    $('hubBtnLang')?.addEventListener('click', toggleLang);

    root.querySelectorAll('[data-freq-idx]').forEach((card) => {
      const openItem = () => {
        const key = card.dataset.freqIdx;
        const item = freqItems.find((x) => x.key === key);
        if (!item) return;
        resetFiltersSilent();
        state.query = item.search_query || item.active_ingredient;
        $('searchInput').value = state.query;
        if (item.matched_id !== null) state.selectedId = item.matched_id;
        setView('search');
        if (item.matched_id !== null) selectDrug(item.matched_id, -1, true);
      };
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-fav-drug]')) return;
        openItem();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openItem(); }
      });
    });

    root.querySelectorAll('[data-fav-drug]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.favDrug);
        if (id >= 0 && !Number.isNaN(id)) toggleFavorite(id);
      });
    });

    root.querySelectorAll('[data-class-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = classItems.find((c) => c.key === btn.dataset.classKey);
        if (!cls) return;
        resetFiltersSilent();
        const meta = CLASS_META[cls.key];
        state.pharmaAny = cls.query_terms;
        state.pharmaAnyLabel = meta?.i18n ? t(meta.i18n) : cls.title;
        state.sort = 'name_asc';
        $('sortSelect').value = 'name_asc';
        setView('search');
      });
    });

    root.querySelectorAll('[data-tool-view]').forEach((btn) => {
      btn.addEventListener('click', () => setView(btn.dataset.toolView));
    });

    // Hub Search Input + Instant Autocomplete
    const hubIn = $('hubSearchInput');
    if (hubIn) {
      hubIn.addEventListener('input', () => {
        state.query = hubIn.value;
        $('searchInput').value = hubIn.value;
        scheduleHubAutocomplete();
      });
      hubIn.addEventListener('blur', () => setTimeout(closeHubAutocomplete, 140));
      hubIn.addEventListener('keydown', (e) => {
        if (state.hubAcItems.length) {
          if (e.key === 'ArrowDown') { e.preventDefault(); state.hubAcIndex = (state.hubAcIndex + 1) % state.hubAcItems.length; renderHubAutocomplete(); return; }
          if (e.key === 'ArrowUp') { e.preventDefault(); state.hubAcIndex = (state.hubAcIndex - 1 + state.hubAcItems.length) % state.hubAcItems.length; renderHubAutocomplete(); return; }
          if (e.key === 'Enter' && state.hubAcIndex >= 0) { e.preventDefault(); applyAutocompleteItem(state.hubAcItems[state.hubAcIndex], true); return; }
        }
        if (e.key === 'Escape') closeHubAutocomplete();
        if (e.key === 'Enter') { closeHubAutocomplete(); setView('search'); }
      });
    }
  }

  function closeHubAutocomplete() {
    $('hubAutocomplete')?.classList.add('hidden');
    state.hubAcItems = [];
    state.hubAcIndex = -1;
  }

  function scheduleHubAutocomplete() {
    clearTimeout(hubAcTimer);
    const q = state.query.trim();
    if (q.length < 2 || !state.stats) { closeHubAutocomplete(); return; }
    hubAcTimer = setTimeout(async () => {
      try {
        const res = await api('autocomplete', { q, limit: 8 });
        state.hubAcItems = res.items || [];
        state.hubAcIndex = -1;
        renderHubAutocomplete();
      } catch (_) { closeHubAutocomplete(); }
    }, 90);
  }

  function renderHubAutocomplete() {
    const menu = $('hubAutocomplete');
    const hubIn = $('hubSearchInput');
    if (!menu || !hubIn || !state.hubAcItems.length || document.activeElement !== hubIn) {
      menu?.classList.add('hidden');
      return;
    }
    menu.classList.remove('hidden');
    menu.innerHTML = state.hubAcItems.map((it, i) => {
      const isPharma = it.kind === 'pharma';
      const pc = isPharma ? classifyPharma(it.text) : null;
      return `
      <div class="ac-item${isPharma ? ' ac-item-with-ico' : ''}${i === state.hubAcIndex ? ' active' : ''}" data-hac="${i}" role="option">
        ${isPharma ? `<span class="pharma-ac-tile ptone-${pc.tone}" title="${esc(pharmaCatLabel(pc))}">${icon(pc.icon)}</span>` : ''}
        <div class="ac-main">
          <span class="ac-title" dir="auto">${esc(it.text)}</span>
          <span class="ac-sub">${esc(it.subtitle)}</span>
        </div>
        <span class="ac-kind kind-${esc(it.kind)}">${esc(it.kind)}</span>
      </div>`;
    }).join('');
    menu.querySelectorAll('[data-hac]').forEach((el) => el.addEventListener('mousedown', (e) => {
      e.preventDefault();
      applyAutocompleteItem(state.hubAcItems[Number(el.dataset.hac)], true);
    }));
  }

  // ==========================================================================
  // View 2: Generics Directory
  // ==========================================================================

  async function loadGenerics(append = false) {
    if (!state.stats) return;
    if (!append && !state.genericsList.length) {
      $('genericsGrid').innerHTML = Array.from({ length: 9 }, () => `<div class="skel-card"></div>`).join('');
    }
    try {
      const offset = append ? state.genericsList.length : 0;
      const letter = state.genericsLetter !== 'all' ? state.genericsLetter : null;
      const res = await api('list_generics', { q: state.genericsQuery, letter, offset, limit: 60 });
      state.genericsTotal = res.total || 0;
      state.genericsList = append ? state.genericsList.concat(res.items || []) : (res.items || []);
      renderGenericsGrid();
    } catch (err) { toast(err.message, true); }
  }

  function renderGenericsGrid() {
    $('genericsSubtitle').textContent = lang() === 'ar'
      ? `${fmtInt(state.genericsTotal)} مادة فعالة مفهرسة بأسعار السوق المصري.`
      : `${fmtInt(state.genericsTotal)} active ingredients indexed with EGP price ranges.`;
    $('genericsGrid').innerHTML = state.genericsList.map((g) => {
      const rangeStr = fmtRangeEgp(g.min_price, g.max_price);
      const subParts = [
        `${fmtInt(g.count)} ${lang() === 'ar' ? 'علامة' : 'brands'}`,
        g.top_form || '',
        rangeStr,
      ].filter(Boolean).join(' · ');
      return `
        <button class="idx-card tone-blue" type="button" data-open-generic="${esc(g.search_key)}" data-generic-display="${esc(g.name)}" title="${esc((g.sample_brands || []).join(', '))}">
          <div class="idx-tile blue">
            <svg aria-hidden="true"><use href="#${formGlyphId(g.top_form)}"/></svg>
          </div>
          <div class="idx-body">
            <div class="idx-title latin-field">${esc(g.name)}</div>
            <div class="idx-sub">${esc(subParts)}</div>
          </div>
          <div class="idx-right">
            <span class="avail-pill${g.shortage_count >= g.count && g.count > 0 ? ' warn' : ''}">${fmtInt(g.count)}</span>
          </div>
        </button>`;
    }).join('');
    $('genericsGrid').querySelectorAll('[data-open-generic]').forEach((b) => b.addEventListener('click', () => {
      resetFiltersSilent();
      state.mode = 'active';
      $('searchMode').value = 'active';
      state.query = b.dataset.genericDisplay.split('+')[0].trim();
      $('searchInput').value = state.query;
      state.sort = 'price_asc';
      $('sortSelect').value = 'price_asc';
      setView('search');
    }));
    $('btnGenericsMore').classList.toggle('hidden', state.genericsList.length >= state.genericsTotal);
  }

  // ==========================================================================
  // View 3: Drug–Drug Interactions Checker (DDI)
  // ==========================================================================

  function renderInteractionsView() {
    const root = $('interactionsContent');
    if (!root) return;
    const presets = [
      { label: 'Warfarin + Diclofenac', q: ['warfarin', 'diclofenac'] },
      { label: 'Omeprazole + Clopidogrel', q: ['omeprazole', 'clopidogrel'] },
      { label: 'Sildenafil + Isosorbide', q: ['sildenafil', 'isosorbide'] },
      { label: 'Clarithromycin + Atorvastatin', q: ['clarithromycin', 'atorvastatin'] },
    ];

    const selectedHtml = state.ddiDrugs.length
      ? state.ddiDrugs.map((d) => `
          <div class="ddi-drug-pill">
            <div class="ddi-drug-info">
              <strong class="latin-field">${esc(d.trade_name)}</strong>
              <span class="latin-field">${esc(d.active_ingredient || '—')} · ${fmtMoney(d.price)} EGP</span>
            </div>
            <button class="icon-btn xs" type="button" data-ddi-rm="${d.id}" aria-label="Remove">${icon('i-x', 'xs')}</button>
          </div>`).join('')
      : `<div class="mono-empty-card">${esc(t('ddiNeedTwo'))}</div>`;

    let resultsHtml = '';
    if (state.ddiDrugs.length < 2) {
      resultsHtml = `<div class="mono-empty-card">${icon('i-interactions', 'sm')} ${esc(t('ddiNeedTwo'))}</div>`;
    } else if (!state.ddiFindings.length) {
      resultsHtml = `
        <div class="ddi-finding" style="border-inline-start-color:var(--success-fill);">
          <div class="ddi-finding-head">
            <span class="ddi-pair-title" style="display:inline-flex;align-items:center;gap:6px;color:var(--success);">${icon('i-shield-check', 'sm')} ${lang() === 'ar' ? 'لا توجد تداخلات مرصودة' : 'No Flagged Interactions'}</span>
            <span class="badge badge-success">${lang() === 'ar' ? 'آمن مبدئياً' : 'Clear'}</span>
          </div>
          <p class="ddi-summary muted">${esc(t('ddiNoFindings'))}</p>
        </div>`;
    } else {
      resultsHtml = state.ddiFindings.map((f) => {
        const sevCls = f.severity === 'high' ? 'sev-high' : (f.severity === 'moderate' ? 'sev-moderate' : '');
        const badgeCls = f.severity === 'high' ? 'badge-danger' : (f.severity === 'moderate' ? 'badge-warn' : 'badge-primary');
        const sevLabel = f.severity === 'high'
          ? (lang() === 'ar' ? 'خطورة عالية' : 'Major / High')
          : (f.severity === 'moderate' ? (lang() === 'ar' ? 'متوسط' : 'Moderate') : (lang() === 'ar' ? 'مرجع نشرة' : 'Monograph'));
        return `
          <article class="ddi-finding ${sevCls}">
            <div class="ddi-finding-head">
              <span class="ddi-pair-title latin-field">${esc(f.drug_a_name)} × ${esc(f.drug_b_name)}</span>
              <span class="badge ${badgeCls}">${esc(sevLabel)}</span>
            </div>
            <p class="ddi-summary">${esc(f.summary)}</p>
            ${f.excerpt ? `<p class="ddi-excerpt" dir="auto">${esc(f.excerpt)}</p>` : ''}
          </article>`;
      }).join('');
    }

    root.innerHTML = `
      <div class="dir-header">
        <div>
          <h1>${esc(t('ddiTitle'))}</h1>
          <p class="muted">${esc(t('ddiSub'))}</p>
        </div>
        ${state.ddiDrugs.length ? `<button class="btn btn-secondary btn-sm" type="button" id="ddiBtnClear">${esc(t('clearAll'))}</button>` : ''}
      </div>

      <div class="ddi-grid">
        <div class="panel-card">
          <div class="panel-head">
            <div class="panel-title-wrap"><span class="cat-dot violet"></span><h2 class="panel-title">${lang() === 'ar' ? 'الأدوية المختارة' : 'Selected Medications'} (${state.ddiDrugs.length}/8)</h2></div>
          </div>
          <div class="panel-body">
            <div class="hub-search-wrap">
              <div class="search-box" style="background:var(--bg-canvas);height:40px;">
                ${icon('i-search')}
                <input id="ddiSearchInput" type="text" dir="auto" autocomplete="off" placeholder="${esc(t('ddiSearchPh'))}" />
              </div>
              <div class="autocomplete-menu hidden" id="ddiAcMenu"></div>
            </div>
            <div class="ddi-selected-list">${selectedHtml}</div>
            <div>
              <div class="meta-k" style="margin-bottom:6px;">${lang() === 'ar' ? 'أمثلة سريعة' : 'Quick Clinical Examples'}</div>
              <div class="preset-chips">
                ${presets.map((p, i) => `<button class="preset-chip" type="button" data-ddi-preset="${i}">${esc(p.label)}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;min-width:0;">
          ${resultsHtml}
          <div class="clinical-disclaimer">${icon('i-info', 'xs')}<span>${esc(t('ddiDisclaimer'))}</span></div>
        </div>
      </div>
    `;

    $('ddiBtnClear')?.addEventListener('click', () => { state.ddiDrugs = []; state.ddiFindings = []; renderInteractionsView(); });
    root.querySelectorAll('[data-ddi-rm]').forEach((b) => b.addEventListener('click', () => {
      const id = Number(b.dataset.ddiRm);
      state.ddiDrugs = state.ddiDrugs.filter((d) => d.id !== id);
      runDdiCheck();
    }));
    root.querySelectorAll('[data-ddi-preset]').forEach((b) => b.addEventListener('click', async () => {
      const p = presets[Number(b.dataset.ddiPreset)];
      const picked = [];
      for (const term of p.q) {
        try {
          const res = await api('search', { q: term, mode: 'active', limit: 3 });
          if (res.items?.length) picked.push(res.items[0]);
        } catch (_) { /* ignore */ }
      }
      state.ddiDrugs = picked;
      runDdiCheck();
    }));

    const ddiIn = $('ddiSearchInput');
    if (ddiIn) {
      ddiIn.addEventListener('input', () => {
        clearTimeout(ddiAcTimer);
        const q = ddiIn.value.trim();
        const menu = $('ddiAcMenu');
        if (q.length < 2 || !state.stats) { menu?.classList.add('hidden'); return; }
        ddiAcTimer = setTimeout(async () => {
          try {
            const res = await api('search', { q, mode: 'smart', limit: 8 });
            state.ddiSearchItems = res.items || [];
            if (!state.ddiSearchItems.length) { menu.classList.add('hidden'); return; }
            menu.classList.remove('hidden');
            menu.innerHTML = state.ddiSearchItems.map((it, i) => `
              <div class="ac-item" data-ddi-pick="${i}">
                <div class="ac-main">
                  <span class="ac-title latin-field">${esc(it.trade_name)}</span>
                  <span class="ac-sub latin-field">${esc(it.active_ingredient || '—')} · ${fmtMoney(it.price)} EGP</span>
                </div>
                <span class="ac-kind kind-drug">+</span>
              </div>`).join('');
            menu.querySelectorAll('[data-ddi-pick]').forEach((el) => el.addEventListener('mousedown', (e) => {
              e.preventDefault();
              const item = state.ddiSearchItems[Number(el.dataset.ddiPick)];
              if (!item) return;
              if (state.ddiDrugs.length >= 8) { toast(lang() === 'ar' ? 'الحد الأقصى 8 أدوية' : 'Max 8 drugs', true); return; }
              if (!state.ddiDrugs.some((x) => x.id === item.id)) {
                state.ddiDrugs.push(item);
                runDdiCheck();
              }
            }));
          } catch (_) { menu?.classList.add('hidden'); }
        }, 100);
      });
      ddiIn.addEventListener('blur', () => setTimeout(() => $('ddiAcMenu')?.classList.add('hidden'), 150));
    }
  }

  async function runDdiCheck() {
    if (state.ddiDrugs.length < 2) {
      state.ddiFindings = [];
      renderInteractionsView();
      return;
    }
    try {
      const res = await api('check_interactions', { ids: state.ddiDrugs.map((d) => d.id) });
      state.ddiFindings = res.findings || [];
    } catch (err) {
      state.ddiFindings = [];
      toast(err.message, true);
    }
    renderInteractionsView();
  }

  // ==========================================================================
  // View 4: Clinical Dose & Cost Calculators (delegated to ui/calculators.js)
  // ==========================================================================

  function openDrugInCalculator(detailOrSummary, targetTab = 'cost') {
    if (!window.GrandDrugCalculators) return;
    window.GrandDrugCalculators.linkDrug(detailOrSummary, targetTab);
    setView('calculators');
    const name = detailOrSummary?.drug?.trade_name || detailOrSummary?.trade_name || '';
    if (name) {
      toast(lang() === 'ar' ? `تم إرسال ${name} إلى الحاسبات` : `Sent ${name} to Calculators`, 'success');
    }
  }

  function renderCalculatorsView() {
    const root = $('calculatorsContent');
    if (!root || !window.GrandDrugCalculators) return;
    window.GrandDrugCalculators.render({
      root,
      esc,
      icon,
      lang,
      toast,
      copyText,
      api,
      fmtMoney,
      hasDb: () => Boolean(state.stats),
      openDrug: (id) => openDrugFull(id),
    });
  }

  // ==========================================================================
  // View 5: Drug Alternatives Finder
  // ==========================================================================

  function renderAlternativesView() {
    const root = $('alternativesContent');
    if (!root) return;
    const d = state.altDrug;
    const listHtml = d ? (() => {
      const arr = state.altTab === 'similars' ? d.similars : d.alternatives;
      if (!arr.length) return `<div class="mono-empty-card">${lang() === 'ar' ? 'لا توجد بدائل مسجلة.' : 'No matching records found.'}</div>`;
      return `<div class="hub-card-grid">${arr.map((it) => {
        const diff = (d.drug.price > 0 && it.price > 0) ? (it.price - d.drug.price) : null;
        const diffBadge = diff === null ? '' : (diff < -0.5
          ? `<span class="delta-pill delta-down">${fmtPriceInt(diff)}</span>`
          : (diff > 0.5 ? `<span class="delta-pill delta-up">+${fmtPriceInt(diff)}</span>` : `<span class="delta-pill delta-eq">=</span>`));
        return `
          <button class="idx-card tone-violet" type="button" data-alt-open="${it.id}">
            <div class="idx-tile ${state.altTab === 'similars' ? 'blue' : 'violet'}">
              <svg aria-hidden="true"><use href="#${formGlyphId(it.form_category)}"/></svg>
            </div>
            <div class="idx-body">
              <div class="idx-title latin-field">${esc(it.trade_name)}</div>
              <div class="idx-sub">${esc(it.company || it.form_category || '—')} · ${fmtMoney(it.price)} EGP</div>
            </div>
            <div class="idx-right">${diffBadge}</div>
          </button>`;
      }).join('')}</div>`;
    })() : `<div class="mono-empty-card">${lang() === 'ar' ? 'ابحث عن أي دواء أعلاه لعرض المثائل والبدائل مرتبة من الأرخص إلى الأغلى.' : 'Search any Egyptian medication above to compare exact similars and therapeutic alternatives sorted cheapest first.'}</div>`;

    root.innerHTML = `
      <div class="dir-header">
        <div>
          <h1>${esc(t('altTitle'))}</h1>
          <p class="muted">${esc(t('altSub'))}</p>
        </div>
      </div>
      <div class="hub-search-wrap" style="max-width:620px;">
        <div class="hub-search-box">
          ${icon('i-search')}
          <input id="altSearchInput" type="text" dir="auto" autocomplete="off" placeholder="${esc(t('altSearchPh'))}" />
        </div>
        <div class="autocomplete-menu hidden" id="altAcMenu"></div>
      </div>
      ${d ? `
        <div class="panel-card">
          <div class="panel-body" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
            <div>
              <div class="meta-k">${lang() === 'ar' ? 'الدواء المرجعي' : 'Reference Product'}</div>
              <div style="font-size:18px;font-weight:700;" class="latin-field">${esc(d.drug.trade_name)}</div>
              <div class="muted" style="font-size:12.6px;">${esc(d.drug.active_ingredient || '—')} · ${esc(d.drug.dosage_form || d.drug.form_category)} · ${esc(d.drug.company)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="text-align:end;"><div class="price-hero-val" style="font-size:22px;">${fmtMoney(d.drug.price)} <span class="price-hero-unit">EGP</span></div></div>
              <button class="btn btn-secondary btn-sm" type="button" id="altBtnOpenMono">${lang() === 'ar' ? 'النشرة' : 'Full Monograph'}</button>
            </div>
          </div>
        </div>
        <div class="seg-tabs">
          <button class="seg-tab${state.altTab === 'similars' ? ' active' : ''}" type="button" data-alt-tab="similars">${esc(t('tabSimilars'))} (${d.similars.length})</button>
          <button class="seg-tab${state.altTab === 'alternatives' ? ' active' : ''}" type="button" data-alt-tab="alternatives">${esc(t('tabAlternatives'))} (${d.alternatives.length})</button>
        </div>` : ''}
      ${listHtml}
    `;

    $('altBtnOpenMono')?.addEventListener('click', () => openDrugFull(d.drug.id));
    root.querySelectorAll('[data-alt-tab]').forEach((b) => b.addEventListener('click', () => {
      state.altTab = b.dataset.altTab;
      renderAlternativesView();
    }));
    root.querySelectorAll('[data-alt-open]').forEach((b) => b.addEventListener('click', () => openDrugFull(Number(b.dataset.altOpen))));

    const altIn = $('altSearchInput');
    if (altIn) {
      altIn.addEventListener('input', () => {
        clearTimeout(altAcTimer);
        const q = altIn.value.trim();
        const menu = $('altAcMenu');
        if (q.length < 2 || !state.stats) { menu?.classList.add('hidden'); return; }
        altAcTimer = setTimeout(async () => {
          try {
            const res = await api('search', { q, mode: 'smart', limit: 8 });
            state.altAcItems = res.items || [];
            if (!state.altAcItems.length) { menu.classList.add('hidden'); return; }
            menu.classList.remove('hidden');
            menu.innerHTML = state.altAcItems.map((it, i) => `
              <div class="ac-item" data-alt-pick="${i}">
                <div class="ac-main">
                  <span class="ac-title latin-field">${esc(it.trade_name)}</span>
                  <span class="ac-sub latin-field">${esc(it.active_ingredient || '—')} · ${fmtMoney(it.price)} EGP</span>
                </div>
                <span class="ac-kind kind-drug">${fmtInt(it.similar_count)} sim</span>
              </div>`).join('');
            menu.querySelectorAll('[data-alt-pick]').forEach((el) => el.addEventListener('mousedown', async (e) => {
              e.preventDefault();
              const item = state.altAcItems[Number(el.dataset.altPick)];
              menu.classList.add('hidden');
              if (!item) return;
              try {
                const det = await api('get_detail', { id: item.id });
                state.altDrug = det.detail;
                state.altTab = 'similars';
                renderAlternativesView();
              } catch (err) { toast(err.message, true); }
            }));
          } catch (_) { menu?.classList.add('hidden'); }
        }, 100);
      });
      altIn.addEventListener('blur', () => setTimeout(() => $('altAcMenu')?.classList.add('hidden'), 150));
    }
  }

  // ==========================================================================
  // View 6: Updates & Price Changes Hub
  // ==========================================================================

  function renderUpdatesView() {
    const root = $('updatesContent');
    if (!root) return;
    const st = state.stats;
    const synced = st ? 100 : 0;
    const fname = st?.db_path ? st.db_path.split(/[\\/]/).pop() : '—';
    const updatedHtml = st ? st.recently_updated.slice(0, 8).map((d) => `
      <button class="mini-drug-row" type="button" data-upd-drug="${d.id}">
        <div class="mini-drug-main">
          <div class="mini-drug-name latin-field">${esc(d.trade_name)}</div>
          <div class="mini-drug-sub">${esc(d.company || d.market)}</div>
        </div>
        <div class="mini-drug-right">
          <span class="mini-drug-price">${fmtMoney(d.price)} EGP</span>
          <span class="mini-drug-meta">${esc((d.updated_at || '').slice(0, 10))}</span>
        </div>
      </button>`).join('') : `<div class="mono-empty-card">${esc(t('dbUnavailable'))}</div>`;

    const increasesHtml = st ? st.top_increases.slice(0, 8).map((d) => `
      <button class="mini-drug-row" type="button" data-upd-drug="${d.id}">
        <div class="mini-drug-main">
          <div class="mini-drug-name latin-field">${esc(d.trade_name)}</div>
          <div class="mini-drug-sub">${esc(d.active_ingredient || d.company || '—')}</div>
        </div>
        <div class="mini-drug-right">
          <span class="mini-drug-price">${fmtMoney(d.price)} EGP</span>
          ${deltaBadgeHtml(d)}
        </div>
      </button>`).join('') : '';

    root.innerHTML = `
      <div class="dir-header">
        <div>
          <h1>${esc(t('updatesTitle'))}</h1>
          <p class="muted">${esc(t('updatesSub'))}</p>
        </div>
      </div>

      <div class="updates-split">
        <aside class="hub-summary" style="position:static;">
          <div class="hub-illustration">${pillBottleMagnifierSvg()}</div>
          <div class="hub-title-block">
            <h2 class="hub-title" style="font-size:20px;">${esc(fname)}</h2>
            <p class="hub-subtitle">${st ? `${fmtInt(st.total_drugs)} drugs · ${st.db_size_mb} MB · ${esc(st.latest_update?.slice(0, 10) || '—')}` : esc(t('dbUnavailable'))}</p>
          </div>
          <div class="hub-sync-block">
            <div class="hub-sync-row"><span class="hub-sync-label"><span class="status-dot${st ? '' : ' err'}"></span><span>${st ? esc(t('dbSynced', { p: synced })) : esc(t('dbUnavailable'))}</span></span></div>
            <div class="hub-progress-track"><div class="hub-progress-fill${st ? '' : ' err'}" style="width:${synced}%"></div></div>
          </div>
          <button class="btn btn-primary" style="width:100%;" type="button" id="updViewBtnSync">${icon('i-download', 'xs')}<span>${esc(t('checkUpdates'))}</span></button>
          <div style="display:flex;gap:8px;width:100%;">
            <button class="hub-outline-btn" style="flex:1;height:34px;font-size:12.2px;" type="button" id="updViewBtnLocate">${icon('i-folder', 'xs')}<span>${esc(t('locateFile'))}</span></button>
            <button class="hub-outline-btn" style="flex:1;height:34px;font-size:12.2px;" type="button" id="updViewBtnReload">${icon('i-refresh', 'xs')}<span>${esc(t('reload'))}</span></button>
          </div>
        </aside>

        <div style="display:flex;flex-direction:column;gap:20px;min-width:0;">
          <section class="hub-section">
            <div class="hub-section-head">
              <div class="hub-section-title-wrap"><span class="cat-dot blue"></span><h2 class="hub-section-title">${esc(t('panelUpdatedTitle'))}</h2></div>
              <button class="btn-link" type="button" id="updBtnAllRecent">${esc(t('viewAll'))}</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">${updatedHtml}</div>
          </section>

          <section class="hub-section">
            <div class="hub-section-head">
              <div class="hub-section-title-wrap"><span class="cat-dot coral"></span><h2 class="hub-section-title">${esc(t('panelIncreasesTitle'))}</h2></div>
              <button class="btn-link" type="button" id="updBtnAllInc">${esc(t('viewAll'))}</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">${increasesHtml}</div>
          </section>
        </div>
      </div>
    `;

    $('updViewBtnSync')?.addEventListener('click', openUpdateModal);
    $('updViewBtnLocate')?.addEventListener('click', pickDatabase);
    $('updViewBtnReload')?.addEventListener('click', async () => {
      try {
        const res = await api('reload_database');
        if (res.stats) {
          state.stats = res.stats;
          await loadHubMetrics();
          updateBadges();
          renderUpdatesView();
          toast(lang() === 'ar' ? 'تمت إعادة تحميل القاعدة' : 'Database reloaded', 'success');
        }
      } catch (err) { toast(err.message, true); }
    });
    $('updBtnAllRecent')?.addEventListener('click', () => { resetFiltersSilent(); state.sort = 'updated_desc'; $('sortSelect').value = 'updated_desc'; setView('search'); });
    $('updBtnAllInc')?.addEventListener('click', () => { resetFiltersSilent(); state.priceStatus = 'increased'; state.sort = 'delta_pct_desc'; $('sortSelect').value = 'delta_pct_desc'; syncStatusChips(); setView('search'); });
    root.querySelectorAll('[data-upd-drug]').forEach((b) => b.addEventListener('click', () => openDrugFull(Number(b.dataset.updDrug))));
  }

  // ==========================================================================
  // Search & Results Table (Drugs A–Z / Favorites / History)
  // ==========================================================================

  function renderTableSkeleton() {
    $('emptyState').classList.add('hidden');
    $('drugTableBody').innerHTML = Array.from({ length: 10 }, () => `
      <tr class="skel-row">
        <td class="col-name"><span class="skel skel-line" style="width:72%;margin-bottom:5px;"></span><span class="skel skel-line sm" style="width:45%;"></span></td>
        <td class="col-active"><span class="skel skel-line" style="width:82%;"></span></td>
        <td class="col-form"><span class="skel skel-line" style="width:65%;margin-bottom:5px;"></span><span class="skel skel-line sm" style="width:45%;"></span></td>
        <td class="col-company"><span class="skel skel-line" style="width:68%;"></span></td>
        <td class="col-price num"><span class="skel skel-line" style="width:62px;margin-inline-start:auto;"></span></td>
        <td class="col-actions"></td>
      </tr>`).join('');
  }

  async function runSearch() {
    if (!state.stats) return;
    updateContextBar();
    $('btnResetFilters').classList.toggle('hidden', !hasActiveFilters());
    $('btnClearSearch').classList.toggle('hidden', !state.query.length);

    if ((state.view === 'favorites' && !state.user.favorites.length) ||
        (state.view === 'history' && !state.user.history.length)) {
      state.items = []; state.total = 0; state.elapsedMs = 0;
      renderTable([]);
      return;
    }

    const mySeq = ++reqSeq;
    $('loadingBar').classList.remove('hidden');
    if (!state.items.length) renderTableSkeleton();

    try {
      const res = await api('search', buildSearchPayload());
      if (mySeq !== reqSeq) return;
      state.items = res.items || [];
      state.total = res.total || 0;
      state.elapsedMs = res.elapsed_ms || 0;
      renderTable(res.suggestions || []);
    } catch (err) {
      if (mySeq === reqSeq) toast(err.message, true);
    } finally {
      if (mySeq === reqSeq) $('loadingBar').classList.add('hidden');
    }
  }

  function scheduleSearch() {
    clearTimeout(searchTimer);
    state.offset = 0;
    searchTimer = setTimeout(runSearch, 90);
  }

  function deltaBadgeHtml(item) {
    if (item.price_delta_pct === null || item.price_delta_pct === undefined) return '';
    const pct = item.price_delta_pct;
    if (pct > 0.05) return `<span class="delta-pill delta-up">+${pct.toFixed(pct >= 10 ? 0 : 1)}%</span>`;
    if (pct < -0.05) return `<span class="delta-pill delta-down">${pct.toFixed(pct <= -10 ? 0 : 1)}%</span>`;
    return `<span class="delta-pill delta-eq">=</span>`;
  }

  function renderTable(suggestions = []) {
    const tbody = $('drugTableBody');
    const empty = $('emptyState');
    const favSet = new Set(state.user.favorites);
    const cmpSet = new Set(state.compareIds);

    $('perfChip').textContent = `${fmtInt(state.total)} · ${state.elapsedMs.toFixed(1)} ms`;

    if (!state.items.length) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      if (state.view === 'favorites') {
        empty.innerHTML = `<div class="empty-icon-ring">${icon('i-star', 'lg')}</div><h3>${esc(t('noFavTitle'))}</h3><p>${esc(t('noFavDesc'))}</p><button class="btn btn-primary btn-sm" type="button" id="emptyGoSearch">${esc(t('exploreIndex'))}</button>`;
        $('emptyGoSearch')?.addEventListener('click', () => setView('search'));
      } else if (state.view === 'history') {
        empty.innerHTML = `<div class="empty-icon-ring">${icon('i-clock', 'lg')}</div><h3>${esc(t('noHistTitle'))}</h3><p>${esc(t('noHistDesc'))}</p><button class="btn btn-primary btn-sm" type="button" id="emptyGoSearch">${esc(t('exploreIndex'))}</button>`;
        $('emptyGoSearch')?.addEventListener('click', () => setView('search'));
      } else {
        const sugBtns = suggestions.map((s) => `<button class="click-chip" type="button" data-sug="${esc(s)}">${esc(s)}</button>`).join('');
        empty.innerHTML = `<div class="empty-icon-ring">${icon('i-search', 'lg')}</div><h3>${esc(t('noMatchTitle'))}</h3><p>${esc(t('noMatchDesc'))}</p><div class="empty-suggestions">${sugBtns}</div>`;
        empty.querySelectorAll('[data-sug]').forEach((b) => b.addEventListener('click', () => {
          $('searchInput').value = b.dataset.sug;
          state.query = b.dataset.sug;
          state.offset = 0;
          runSearch();
        }));
      }
    } else {
      empty.classList.add('hidden');
      tbody.innerHTML = state.items.map((item, idx) => {
        const isSel = item.id === state.selectedId;
        const isFav = favSet.has(item.id);
        const isCmp = cmpSet.has(item.id);
        const packParts = [];
        if (item.pack_qty > 1) packParts.push(`${item.pack_qty}`);
        else if (item.pack_qty === 1 && item.strips <= 1) packParts.push('1');
        if (item.strips > 1) packParts.push(`${item.strips} str`);
        const unitHint = item.unit_price ? `${fmtCompact(item.unit_price)}/u` : (item.strip_price ? `${fmtCompact(item.strip_price)}/s` : '');
        const packSub = [packParts.join(' · '), unitHint].filter(Boolean).join(' · ');
        return `
          <tr class="drug-row${isSel ? ' selected' : ''}" data-id="${item.id}" data-idx="${idx}" tabindex="0">
            <td class="col-name">
              <div class="cell-title">
                <span class="name-txt latin-field" title="${esc(item.trade_name)}">${esc(item.trade_name)}</span>
                ${item.is_shortage ? `<span class="badge badge-warn">N/A</span>` : ''}
                ${item.is_expired ? `<span class="badge badge-danger">Exp</span>` : ''}
              </div>
              ${item.arabic_name ? `<div class="cell-ar" dir="auto">${esc(item.arabic_name)}</div>` : ''}
            </td>
            <td class="col-active"><div class="cell-ing latin-field" title="${esc(item.active_ingredient)}">${esc(item.active_ingredient || '—')}</div></td>
            <td class="col-form">
              <div class="cell-form-main latin-field" title="${esc(item.dosage_form || item.form_category)}">${esc(item.dosage_form || item.form_category)}</div>
              <div class="cell-form-sub mono">${esc(packSub || item.pack_unit || '—')}</div>
            </td>
            <td class="col-company">
              <div class="cell-company-name latin-field" title="${esc(item.company)}">${esc(item.company || '—')}</div>
              <span class="badge badge-neutral">${esc(item.market)}</span>
            </td>
            <td class="col-price num">
              <div class="price-main">${fmtMoney(item.price)}</div>
              <div class="price-sub">
                ${item.old_price ? `<span class="old-price">${fmtMoney(item.old_price)}</span>` : ''}
                ${deltaBadgeHtml(item)}
              </div>
            </td>
            <td class="col-actions">
              <div class="row-actions${isFav || isCmp ? ' has-state' : ''}">
                <button class="icon-btn xs${isFav ? ' active' : ''}" type="button" data-action="fav" data-id="${item.id}" aria-label="${isFav ? 'Remove favorite' : 'Add favorite'}" title="Favorite (F)">${icon(isFav ? 'i-star-fill' : 'i-star', 'xs')}</button>
                <button class="icon-btn xs${isCmp ? ' is-cmp' : ''}" type="button" data-action="cmp" data-id="${item.id}" aria-label="${isCmp ? 'Remove from compare' : 'Add to compare'}" title="Compare">${icon('i-scale', 'xs')}</button>
              </div>
            </td>
          </tr>`;
      }).join('');

      tbody.querySelectorAll('.drug-row').forEach((row) => {
        row.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-action]');
          if (btn) {
            e.stopPropagation();
            const id = Number(btn.dataset.id);
            if (btn.dataset.action === 'fav') toggleFavorite(id);
            if (btn.dataset.action === 'cmp') toggleCompare(id);
            return;
          }
          selectDrug(Number(row.dataset.id), Number(row.dataset.idx));
        });
      });

      state.selectedIndex = state.items.findIndex((i) => i.id === state.selectedId);
      if (state.selectedId === null && state.items.length && window.innerWidth > 980) {
        selectDrug(state.items[0].id, 0, true);
      }
    }

    const start = state.total ? state.offset + 1 : 0;
    const end = Math.min(state.offset + state.items.length, state.total);
    const curPage = Math.floor(state.offset / PAGE_SIZE) + 1;
    const maxPage = Math.max(1, Math.ceil(state.total / PAGE_SIZE));
    $('pageSummary').textContent = state.total
      ? `${t('showing')} ${fmtInt(start)}–${fmtInt(end)} ${t('of')} ${fmtInt(state.total)}`
      : `${t('showing')} 0 ${t('results')}`;
    $('pageIndicator').textContent = `${curPage} / ${maxPage}`;
    $('btnPrevPage').disabled = state.offset <= 0;
    $('btnNextPage').disabled = state.offset + PAGE_SIZE >= state.total;
  }

  // ==========================================================================
  // Monograph Parser, Docked Inspector & Full Monograph Page
  // ==========================================================================

  function classifyHeading(line) {
    const cleaned = line.replace(/^\*+\s*/, '').replace(/[:\-–\s]+$/, '').trim();
    if (!cleaned || cleaned.length > 64) return null;
    for (const rule of SECTION_RULES) {
      if (rule.re.test(cleaned)) return { rule, rawHeading: cleaned };
    }
    const isAllCapsHeading = cleaned.length >= 4 && cleaned.length <= 48 &&
      /^[A-Z][A-Z0-9\s\/&,\-()]{3,}$/.test(cleaned) &&
      (line.trim().endsWith(':') || line.trim().startsWith('*'));
    if (isAllCapsHeading) {
      return { rule: { key: 'notes', icon: 'i-info', tone: 'neutral', open: true }, rawHeading: cleaned };
    }
    return null;
  }

  function parseMonographSections(text) {
    if (!text || !text.trim()) return [];
    const lines = text.replace(/\^\^/g, '\n\n').replace(/\^/g, '\n').split('\n');
    const sections = [];
    let current = null;
    const pushCurrent = () => { if (current && current.lines.length) sections.push(current); current = null; };
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const hit = classifyHeading(line);
      if (hit) {
        pushCurrent();
        current = { id: `msec-${sections.length}-${hit.rule.key}`, key: hit.rule.key, title: t(`ms_${hit.rule.key}`), icon: hit.rule.icon, tone: hit.rule.tone, open: hit.rule.open, lines: [] };
      } else {
        if (!current) current = { id: 'msec-0-overview', key: 'overview', title: t('ms_overview'), icon: 'i-info', tone: 'neutral', open: true, lines: [] };
        current.lines.push(line);
      }
    }
    pushCurrent();
    return sections;
  }

  function renderMonographCards(text, scopePrefix = 'insp') {
    const sections = parseMonographSections(text);
    if (!sections.length) return `<div class="mono-empty-card">${esc(t('noMonographMsg'))}</div>`;
    const safetySecs = sections.filter((s) => ['contraindications', 'warnings', 'interactions', 'pregnancy'].includes(s.key));
    const safetyStrip = safetySecs.length ? `
      <div class="safety-anchor-strip">
        <span class="muted" style="font-size:11.4px;font-weight:600;align-self:center;">${esc(t('safetyJump'))}</span>
        ${safetySecs.map((s) => `<button class="safety-pill sev-${esc(s.tone)}" type="button" data-jump-sec="${scopePrefix}-${esc(s.id)}">${icon(s.icon, 'xs')}<span>${esc(s.title)}</span></button>`).join('')}
      </div>` : '';

    const cards = sections.map((sec) => {
      const contentHtml = sec.lines.map((ln) => {
        const isBullet = /^(\*|\-|\•|\d+\.)\s*/.test(ln);
        return isBullet
          ? `<p class="mono-bullet" dir="auto">${esc(ln.replace(/^(\*|\-|\•)\s*/, ''))}</p>`
          : `<p class="mono-para" dir="auto">${esc(ln)}</p>`;
      }).join('');
      const copyPayload = `${sec.title}\n${sec.lines.join('\n')}`;
      return `
        <article class="mono-card" id="${scopePrefix}-${esc(sec.id)}" data-tone="${esc(sec.tone)}" data-open="${sec.open ? 'true' : 'false'}">
          <div class="mono-card-head" role="button" tabindex="0" aria-expanded="${sec.open ? 'true' : 'false'}">
            <div class="mono-card-head-left">
              <span class="mono-card-ico">${icon(sec.icon, 'xs')}</span>
              <span class="mono-card-title">${esc(sec.title)}</span>
            </div>
            <div class="mono-card-head-right">
              <button class="copy-mini-btn" type="button" data-copy-sec="${esc(copyPayload)}" aria-label="${esc(t('copy'))}">${icon('i-copy', 'xs')}</button>
              <svg class="ico xs mono-card-chev" aria-hidden="true"><use href="#i-chevron-d"/></svg>
            </div>
          </div>
          <div class="mono-card-body">${contentHtml}</div>
        </article>`;
    }).join('');
    return `${safetyStrip}<div class="mono-sections">${cards}</div>`;
  }

  function bindMonographInteractions(root) {
    root.querySelectorAll('.mono-card-head').forEach((head) => {
      const toggle = () => {
        const card = head.closest('.mono-card');
        const nextOpen = card.getAttribute('data-open') !== 'true';
        card.setAttribute('data-open', String(nextOpen));
        head.setAttribute('aria-expanded', String(nextOpen));
      };
      head.addEventListener('click', (e) => { if (!e.target.closest('[data-copy-sec]')) toggle(); });
      head.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    root.querySelectorAll('[data-copy-sec]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); copyText(b.dataset.copySec); }));
    root.querySelectorAll('[data-jump-sec]').forEach((b) => b.addEventListener('click', () => {
      const target = document.getElementById(b.dataset.jumpSec);
      if (target) {
        target.setAttribute('data-open', 'true');
        target.querySelector('.mono-card-head')?.setAttribute('aria-expanded', 'true');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }));
    root.querySelectorAll('[data-expand-mono]').forEach((btn) => btn.addEventListener('click', () => {
      const open = btn.dataset.expandMono === 'all';
      root.querySelectorAll('.mono-card').forEach((c) => {
        c.setAttribute('data-open', String(open));
        c.querySelector('.mono-card-head')?.setAttribute('aria-expanded', String(open));
      });
    }));
  }

  function renderStatusAlerts(d) {
    const it = d.drug;
    const alerts = [];
    if (it.is_shortage) alerts.push(`<div class="clinical-alert-strip">${icon('i-alert', 'xs')}<span>${esc(t('shortageAlert'))}</span></div>`);
    if (it.is_expired) alerts.push(`<div class="clinical-alert-strip danger">${icon('i-shield-alert', 'xs')}<span>${esc(t('expiredAlert'))}</span></div>`);
    if (d.is_discontinued) alerts.push(`<div class="clinical-alert-strip danger">${icon('i-shield-alert', 'xs')}<span>${esc(t('discontinuedAlert'))}</span></div>`);
    return alerts.join('');
  }

  function renderPriceHero(d) {
    const it = d.drug;
    const breakdown = [];
    if (it.strip_price) breakdown.push(`<div class="breakdown-item">${fmtMoney(it.strip_price)} ${esc(t('perStrip'))}</div>`);
    if (it.unit_price) breakdown.push(`<div class="breakdown-item">${fmtMoney(it.unit_price)} ${esc(t('perUnit'))}</div>`);
    const packDesc = [it.pack_qty ? `${it.pack_qty} ${it.pack_unit || 'u'}` : '', it.strips > 1 ? `${it.strips} str` : '', it.release_year ? `${it.release_year}` : ''].filter(Boolean).join(' · ');
    const diffText = (it.price_delta !== null && it.price_delta !== undefined)
      ? (Math.abs(it.price_delta) < 0.05 ? t('unchanged') : `${it.price_delta > 0 ? '+' : ''}${fmtMoney(it.price_delta)} (${it.price_delta_pct > 0 ? '+' : ''}${it.price_delta_pct.toFixed(1)}%)`)
      : '';
    return `
      <div class="price-hero">
        <div class="price-hero-main">
          <div class="price-hero-val" dir="ltr">${fmtMoney(it.price)} <span class="price-hero-unit">${lang() === 'ar' ? 'ج.م' : 'EGP'}</span></div>
          <div class="price-hero-old">
            ${it.old_price ? `<span>${esc(t('oldPriceLabel'))} <span class="old-price">${fmtMoney(it.old_price)}</span></span>` : `<span>${esc(t('noPrevPrice'))}</span>`}
            ${diffText ? `<span class="delta-pill ${it.price_delta > 0 ? 'delta-up' : (it.price_delta < 0 ? 'delta-down' : 'delta-eq')}">${esc(diffText)}</span>` : ''}
          </div>
        </div>
        <div class="price-hero-breakdown">${breakdown.join('')}<div class="breakdown-meta">${esc(packDesc || t('singlePack'))}</div></div>
      </div>`;
  }

  function renderSpecsGrid(d) {
    const it = d.drug;
    const originTxt = [d.origin_country, d.mfg_country].filter((v, i, a) => v && a.indexOf(v) === i).join(' / ') || '—';
    const strengthTxt = d.strength_value > 0 ? `${d.strength_value} ${d.strength_unit}` : (d.strength_unit || '—');
    const packTxt = [it.pack_qty ? `${it.pack_qty} ${it.pack_unit || ''}`.trim() : '', it.strips > 1 ? `${it.strips} strips` : ''].filter(Boolean).join(' · ') || '—';
    return `
      <div class="meta-grid">
        <div class="meta-cell"><div class="meta-k">${esc(t('specManufacturer'))}</div>${it.company ? `<button class="meta-v link" type="button" data-filter-company="${esc(it.company)}">${esc(it.company)}</button>` : `<div class="meta-v">—</div>`}</div>
        <div class="meta-cell"><div class="meta-k">${esc(t('specDosageForm'))}</div><div class="meta-v">${esc(it.dosage_form || it.form_category || '—')}</div></div>
        <div class="meta-cell"><div class="meta-k">${esc(t('specStrengthCode'))}</div><div class="meta-v mono" style="display:flex;align-items:center;justify-content:space-between;gap:6px;"><span>${esc(strengthTxt)}${d.code ? ` · #${esc(d.code)}` : ''}</span>${d.code ? `<button class="copy-mini-btn" type="button" data-copy-raw="${esc(d.code)}">${icon('i-copy', 'xs')}</button>` : ''}</div></div>
        <div class="meta-cell"><div class="meta-k">${esc(t('specPack'))}</div><div class="meta-v">${esc(packTxt)}</div></div>
        <div class="meta-cell"><div class="meta-k">${esc(t('specOrigin'))}</div><div class="meta-v">${esc(originTxt)}</div></div>
        <div class="meta-cell"><div class="meta-k">${esc(t('specAgent'))}</div><div class="meta-v">${esc(d.agent || '—')}</div></div>
        <div class="meta-cell"><div class="meta-k">${esc(t('specMarket'))}</div><div class="meta-v">${esc(d.market_raw || it.market || '—')}</div></div>
        <div class="meta-cell"><div class="meta-k">${esc(t('specUpdated'))}</div><div class="meta-v mono">${esc(it.updated_at || '—')}${it.release_year ? ` · ${it.release_year}` : ''}</div></div>
      </div>`;
  }

  function renderRelatedCards(list, refPrice) {
    if (!list.length) return `<div class="mono-empty-card">${lang() === 'ar' ? 'لا توجد منتجات مطابقة.' : 'No matching products found.'}</div>`;
    return `<div class="related-list">${list.map((r) => {
      let diffHtml = '';
      if (refPrice && refPrice > 0 && r.price > 0) {
        const diff = r.price - refPrice;
        diffHtml = Math.abs(diff) > 0.05
          ? `<span class="delta-pill ${diff < 0 ? 'delta-down' : 'delta-up'}">${diff < 0 ? '' : '+'}${fmtMoney(diff)}</span>`
          : `<span class="delta-pill delta-eq">=</span>`;
      }
      return `
        <button class="related-card" type="button" data-open-id="${r.id}">
          <div class="rel-main"><div class="rel-name">${esc(r.trade_name)}</div><div class="rel-meta">${esc([r.company, r.dosage_form || r.form_category, r.pack_qty ? `${r.pack_qty} u` : ''].filter(Boolean).join(' · '))}</div></div>
          <div class="rel-price"><span class="rel-price-val">${fmtMoney(r.price)}</span>${diffHtml}</div>
        </button>`;
    }).join('')}</div>`;
  }

  function bindDrugChipActions(root, inFullPage = false) {
    root.querySelectorAll('[data-copy-raw]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); copyText(b.dataset.copyRaw); }));
    root.querySelectorAll('[data-search-ing]').forEach((b) => b.addEventListener('click', () => {
      resetFiltersSilent();
      state.mode = 'active'; $('searchMode').value = 'active';
      state.query = b.dataset.searchIng; $('searchInput').value = state.query;
      setView('search');
    }));
    root.querySelectorAll('[data-search-pharma]').forEach((b) => b.addEventListener('click', () => {
      resetFiltersSilent();
      state.pharmaFilter = b.dataset.searchPharma;
      setView('search');
    }));
    root.querySelectorAll('[data-filter-company]').forEach((b) => b.addEventListener('click', () => {
      resetFiltersSilent();
      state.companyFilter = b.dataset.filterCompany;
      setView('search');
    }));
    root.querySelectorAll('[data-open-id]').forEach((b) => b.addEventListener('click', () => {
      const id = Number(b.dataset.openId);
      if (inFullPage) openDrugFull(id);
      else selectDrug(id);
    }));
  }

  function renderInspectorSkeleton() {
    $('inspectorEmpty').classList.add('hidden');
    $('inspectorContent').classList.remove('hidden');
    $('inspectorContent').innerHTML = `<div class="insp-header" style="gap:12px;"><span class="skel skel-line lg" style="width:74%;"></span><span class="skel skel-line sm" style="width:45%;"></span><div class="skel-card" style="height:68px;"></div></div><div class="insp-scroll"><div class="skel-card" style="height:120px;"></div><div class="skel-card" style="height:140px;"></div></div>`;
  }

  async function selectDrug(id, idx = -1, silent = false) {
    state.selectedId = id; state.selectedIndex = idx;
    document.querySelectorAll('.drug-row').forEach((r) => {
      const active = Number(r.dataset.id) === id;
      r.classList.toggle('selected', active);
      if (active && !silent) r.scrollIntoView({ block: 'nearest' });
    });
    if (window.innerWidth <= 980) $('inspector').classList.remove('mobile-hidden');
    const mySeq = ++detailSeq;
    if (!state.detail || state.detail.drug.id !== id) renderInspectorSkeleton();
    try {
      const res = await api('get_detail', { id });
      if (mySeq !== detailSeq) return;
      state.detail = res.detail;
      if (res.history) { state.user.history = res.history; updateBadges(); }
      renderInspector();
    } catch (err) {
      if (mySeq === detailSeq) toast(err.message, true);
    }
  }

  async function openDrugFull(id) {
    if (state.view !== 'drug') state.prevView = state.view;
    state.selectedId = id;
    setView('drug');
    $('drugFullContent').innerHTML = `<div class="skel-card" style="height:130px;"></div><div class="skel-card" style="height:260px;"></div>`;
    const mySeq = ++detailSeq;
    try {
      const res = await api('get_detail', { id });
      if (mySeq !== detailSeq) return;
      state.detail = res.detail;
      if (res.history) { state.user.history = res.history; updateBadges(); }
      renderFullDrugPage();
    } catch (err) { toast(err.message, true); }
  }

  function renderInspector() {
    const d = state.detail;
    if (!d) { $('inspectorEmpty').classList.remove('hidden'); $('inspectorContent').classList.add('hidden'); return; }
    $('inspectorEmpty').classList.add('hidden'); $('inspectorContent').classList.remove('hidden');
    const it = d.drug;
    const isFav = state.user.favorites.includes(it.id);
    const isCmp = state.compareIds.includes(it.id);

    let tabBody = '';
    if (state.inspTab === 'overview') {
      const ingChips = d.ingredients.length ? d.ingredients.map((ing) => `<button class="click-chip" type="button" data-search-ing="${esc(ing)}">${icon('i-flask', 'xs')}<span>${esc(ing)}</span></button>`).join('') : `<span class="muted">—</span>`;
      const pharmaChips = d.pharma_parts.length ? d.pharma_parts.map((p) => { const pc = classifyPharma(p); return `<button class="click-chip pharma-chip ptone-${pc.tone}" type="button" data-search-pharma="${esc(p)}" title="${esc(pharmaCatLabel(pc))}">${icon(pc.icon, 'xs pharma-mini-ico')}<span>${esc(formatPharmaName(p))}</span></button>`; }).join('') : `<span class="muted">—</span>`;
      tabBody = `
        <div class="insp-section"><div class="insp-section-head"><span class="insp-section-title">${icon('i-flask', 'xs')} ${esc(t('secIngredients'))}</span>${it.active_ingredient ? `<button class="copy-mini-btn" type="button" data-copy-raw="${esc(it.active_ingredient)}">${icon('i-copy', 'xs')} ${esc(t('copy'))}</button>` : ''}</div><div class="chip-wrap">${ingChips}</div></div>
        <div class="insp-section"><span class="insp-section-title">${icon('i-layers', 'xs')} ${esc(t('secClass'))}</span><div class="chip-wrap">${pharmaChips}</div></div>
        <div class="insp-section"><span class="insp-section-title">${icon('i-package', 'xs')} ${esc(t('secSpecs'))}</span>${renderSpecsGrid(d)}</div>
        <div class="insp-section"><div class="insp-section-head"><span class="insp-section-title">${icon('i-file', 'xs')} ${esc(t('secMonograph'))}</span>${d.description ? `<div style="display:flex;gap:4px;"><button class="copy-mini-btn" type="button" data-expand-mono="all">${esc(t('expandAll'))}</button><button class="copy-mini-btn" type="button" data-expand-mono="none">${esc(t('collapseAll'))}</button></div>` : ''}</div>${renderMonographCards(d.description, 'insp')}</div>`;
    } else if (state.inspTab === 'similars') {
      const list = state.similarsSameForm ? d.similars.filter((s) => s.form_category === it.form_category) : d.similars;
      tabBody = `<div class="related-toolbar"><span>${esc(t('sortedCheapest'))} (${list.length})</span><label style="display:flex;align-items:center;gap:5px;cursor:pointer;color:var(--text-primary);font-weight:500;"><input type="checkbox" id="chkSameForm" ${state.similarsSameForm ? 'checked' : ''}/> ${esc(t('sameFormOnly'))}</label></div>${renderRelatedCards(list, it.price)}`;
    } else if (state.inspTab === 'alternatives') {
      tabBody = `<div class="related-toolbar"><span>${esc(t('sameClassDiffIng'))} (${d.alternatives.length})</span></div>${renderRelatedCards(d.alternatives, it.price)}`;
    } else if (state.inspTab === 'company') {
      tabBody = `<div class="related-toolbar"><span>${esc(t('otherByCompany'))} ${esc(it.company || '—')} (${d.same_company_total})</span>${it.company ? `<button class="btn-link" type="button" data-filter-company="${esc(it.company)}">${esc(t('viewAll'))}</button>` : ''}</div>${renderRelatedCards(d.same_company, null)}`;
    }

    $('inspectorContent').innerHTML = `
      <div class="insp-header">
        <div class="insp-title-row">
          <div class="insp-titles"><h2 class="insp-title latin-field">${esc(it.trade_name)}</h2>${it.arabic_name ? `<div class="insp-arabic" dir="auto">${esc(it.arabic_name)}</div>` : ''}</div>
          <div class="insp-actions">
            <button class="icon-btn bordered" type="button" id="inspBtnExpand" title="${esc(t('expand'))} (E)">${icon('i-maximize', 'sm')}</button>
            <button class="icon-btn bordered" type="button" id="inspBtnCalc" title="${esc(t('toolCalcTitle'))}">${icon('i-calc', 'sm')}</button>
            <button class="icon-btn bordered${isFav ? ' active' : ''}" type="button" id="inspBtnFav" title="Favorite (F)">${icon(isFav ? 'i-star-fill' : 'i-star', 'sm')}</button>
            <button class="icon-btn bordered${isCmp ? ' is-cmp' : ''}" type="button" id="inspBtnCmp" title="Compare">${icon('i-scale', 'sm')}</button>
            <button class="icon-btn bordered" type="button" id="inspBtnCopy" title="Copy (C)">${icon('i-copy', 'sm')}</button>
            <button class="icon-btn bordered" type="button" id="inspBtnPrint" title="Print (P)">${icon('i-printer', 'sm')}</button>
            ${window.innerWidth <= 980 ? `<button class="icon-btn bordered" type="button" id="inspBtnClose">${icon('i-x', 'sm')}</button>` : ''}
          </div>
        </div>
        <div class="insp-badges"><span class="badge badge-primary">${esc(it.market)}</span><span class="badge badge-teal">${esc(it.form_category)}</span>${d.code ? `<span class="badge badge-neutral mono">#${esc(d.code)}</span>` : ''}</div>
        ${renderStatusAlerts(d)}${renderPriceHero(d)}
      </div>
      <div class="insp-tabs" role="tablist">
        <button class="insp-tab${state.inspTab === 'overview' ? ' active' : ''}" data-tab="overview" type="button">${esc(t('tabOverview'))}</button>
        <button class="insp-tab${state.inspTab === 'similars' ? ' active' : ''}" data-tab="similars" type="button">${esc(t('tabSimilars'))} <span class="tab-count">${d.similars.length}</span></button>
        <button class="insp-tab${state.inspTab === 'alternatives' ? ' active' : ''}" data-tab="alternatives" type="button">${esc(t('tabAlternatives'))} <span class="tab-count">${d.alternatives.length}</span></button>
        <button class="insp-tab${state.inspTab === 'company' ? ' active' : ''}" data-tab="company" type="button">${esc(t('tabCompany'))} <span class="tab-count">${d.same_company_total}</span></button>
      </div>
      <div class="insp-scroll" id="inspScroll">${tabBody}</div>`;

    $('inspBtnExpand').addEventListener('click', () => setView('drug'));
    $('inspBtnCalc').addEventListener('click', () => openDrugInCalculator(d, 'dose'));
    $('inspBtnFav').addEventListener('click', () => toggleFavorite(it.id));
    $('inspBtnCmp').addEventListener('click', () => toggleCompare(it.id));
    $('inspBtnCopy').addEventListener('click', () => copyDrugSummary(d));
    $('inspBtnPrint').addEventListener('click', () => window.print());
    $('inspBtnClose')?.addEventListener('click', () => $('inspector').classList.add('mobile-hidden'));
    $('inspectorContent').querySelectorAll('[data-tab]').forEach((tab) => tab.addEventListener('click', () => { state.inspTab = tab.dataset.tab; renderInspector(); }));
    $('chkSameForm')?.addEventListener('change', (e) => { state.similarsSameForm = e.target.checked; renderInspector(); });
    bindDrugChipActions($('inspectorContent'), false);
    bindMonographInteractions($('inspectorContent'));
  }

  function renderFullDrugPage() {
    const d = state.detail;
    const container = $('drugFullContent');
    if (!d) { container.innerHTML = ''; return; }
    const it = d.drug;
    const isFav = state.user.favorites.includes(it.id);
    const isCmp = state.compareIds.includes(it.id);
    const monoSections = parseMonographSections(d.description);
    const ingChips = d.ingredients.length ? d.ingredients.map((ing) => `<button class="click-chip" type="button" data-search-ing="${esc(ing)}">${icon('i-flask', 'xs')}<span>${esc(ing)}</span></button>`).join('') : `<span class="muted">—</span>`;
    const pharmaChips = d.pharma_parts.length ? d.pharma_parts.map((p) => { const pc = classifyPharma(p); return `<button class="click-chip pharma-chip ptone-${pc.tone}" type="button" data-search-pharma="${esc(p)}" title="${esc(pharmaCatLabel(pc))}">${icon(pc.icon, 'xs pharma-mini-ico')}<span>${esc(formatPharmaName(p))}</span></button>`; }).join('') : `<span class="muted">—</span>`;
    const tocLinks = [
      { id: 'full-overview', label: t('tabOverview'), icon: 'i-info' },
      { id: 'full-specs', label: t('secSpecs'), icon: 'i-package' },
      ...monoSections.map((s) => ({ id: `full-${s.id}`, label: s.title, icon: s.icon, sev: s.tone })),
      { id: 'full-similars', label: `${t('tabSimilars')} (${d.similars.length})`, icon: 'i-pill' },
      { id: 'full-alternatives', label: `${t('tabAlternatives')} (${d.alternatives.length})`, icon: 'i-layers' },
      { id: 'full-manufacturer', label: `${t('specManufacturer')} (${d.same_company_total})`, icon: 'i-building' },
    ];
    container.innerHTML = `
      <div class="mp-topbar">
        <button class="btn btn-secondary btn-sm" type="button" id="mpBtnBack">${icon('i-chevron-l', 'xs flip-rtl')}<span>${esc(t('back'))}</span></button>
        <div class="header-actions-group">
          <button class="btn btn-secondary btn-sm" type="button" id="mpBtnDdi">${icon('i-interactions', 'xs')}<span>${esc(t('railInteractions'))}</span></button>
          <button class="btn btn-secondary btn-sm" type="button" id="mpBtnCalc">${icon('i-calc', 'xs')}<span>${esc(t('railCalculators'))}</span></button>
          <button class="btn btn-secondary btn-sm" type="button" id="mpBtnFav">${icon(isFav ? 'i-star-fill' : 'i-star', 'xs')}<span>${esc(t('navFavorites'))}</span></button>
          <button class="btn btn-secondary btn-sm" type="button" id="mpBtnCmp">${icon('i-scale', 'xs')}<span>${isCmp ? 'Pinned' : esc(t('navCompare'))}</span></button>
          <button class="btn btn-secondary btn-sm" type="button" id="mpBtnCopy">${icon('i-copy', 'xs')}<span>${esc(t('copy'))}</span></button>
          <button class="btn btn-primary btn-sm" type="button" id="mpBtnPrint">${icon('i-printer', 'xs')}<span>${lang() === 'ar' ? 'طباعة' : 'Print'}</span></button>
        </div>
      </div>
      <section class="mp-hero">
        <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
          <div class="insp-badges"><span class="badge badge-primary">${esc(it.market)}</span><span class="badge badge-teal">${esc(it.form_category)}</span>${d.code ? `<span class="badge badge-neutral mono">#${esc(d.code)}</span>` : ''}${it.release_year ? `<span class="badge badge-neutral mono">${it.release_year}</span>` : ''}</div>
          <div><h1 class="mp-title">${esc(it.trade_name)}</h1>${it.arabic_name ? `<div class="mp-arabic" dir="auto">${esc(it.arabic_name)}</div>` : ''}</div>
          <div class="chip-wrap">${ingChips}</div>${renderStatusAlerts(d)}
        </div>
        ${renderPriceHero(d)}
      </section>
      <div class="mp-layout">
        <aside class="mp-toc"><div class="mp-toc-title">${esc(t('tocTitle'))}</div>${tocLinks.map((lk, i) => `<button class="mp-toc-link${i === 0 ? ' active' : ''}${lk.sev === 'danger' ? ' sev-danger' : (lk.sev === 'warning' ? ' sev-warning' : '')}" type="button" data-toc-go="${esc(lk.id)}">${icon(lk.icon, 'xs')}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(lk.label)}</span></button>`).join('')}</aside>
        <div class="mp-main">
          <section class="mp-card" id="full-overview"><h2 class="mp-card-title">${icon('i-layers', 'sm')} ${esc(t('secClass'))}</h2><div class="chip-wrap">${pharmaChips}</div></section>
          <section class="mp-card" id="full-specs"><h2 class="mp-card-title">${icon('i-package', 'sm')} ${esc(t('secSpecs'))}</h2>${renderSpecsGrid(d)}</section>
          <section class="mp-card" id="full-monograph"><div class="insp-section-head"><h2 class="mp-card-title">${icon('i-file', 'sm')} ${esc(t('secMonograph'))}</h2>${d.description ? `<div style="display:flex;gap:6px;"><button class="btn btn-secondary btn-sm" type="button" data-expand-mono="all">${esc(t('expandAll'))}</button><button class="btn btn-secondary btn-sm" type="button" data-expand-mono="none">${esc(t('collapseAll'))}</button></div>` : ''}</div>${renderMonographCards(d.description, 'full')}</section>
          <section class="mp-card" id="full-similars"><h2 class="mp-card-title">${icon('i-pill', 'sm')} ${esc(t('secFormulations'))} (${d.similars.length})</h2>${renderRelatedCards(d.similars.slice(0, 18), it.price)}</section>
          <section class="mp-card" id="full-alternatives"><h2 class="mp-card-title">${icon('i-layers', 'sm')} ${esc(t('tabAlternatives'))} (${d.alternatives.length})</h2>${renderRelatedCards(d.alternatives.slice(0, 14), it.price)}</section>
          <section class="mp-card" id="full-manufacturer"><div class="insp-section-head"><h2 class="mp-card-title">${icon('i-building', 'sm')} ${esc(it.company || t('specManufacturer'))} (${d.same_company_total})</h2>${it.company ? `<button class="btn-link" type="button" data-filter-company="${esc(it.company)}">${esc(t('viewAll'))}</button>` : ''}</div>${renderRelatedCards(d.same_company.slice(0, 10), null)}</section>
        </div>
      </div>`;
    $('mpBtnBack').addEventListener('click', () => setView(state.prevView === 'drug' ? 'search' : state.prevView));
    $('mpBtnDdi').addEventListener('click', () => {
      if (!state.ddiDrugs.some((x) => x.id === it.id)) state.ddiDrugs.push(it);
      setView('interactions');
      runDdiCheck();
    });
    $('mpBtnCalc').addEventListener('click', () => openDrugInCalculator(d, 'dose'));
    $('mpBtnFav').addEventListener('click', () => toggleFavorite(it.id));
    $('mpBtnCmp').addEventListener('click', () => toggleCompare(it.id));
    $('mpBtnCopy').addEventListener('click', () => copyDrugSummary(d));
    $('mpBtnPrint').addEventListener('click', () => window.print());
    container.querySelectorAll('[data-toc-go]').forEach((btn) => btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.tocGo);
      if (target) {
        if (target.classList.contains('mono-card')) { target.setAttribute('data-open', 'true'); target.querySelector('.mono-card-head')?.setAttribute('aria-expanded', 'true'); }
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        container.querySelectorAll('.mp-toc-link').forEach((x) => x.classList.toggle('active', x === btn));
      }
    }));
    bindDrugChipActions(container, true);
    bindMonographInteractions(container);
  }

  function copyDrugSummary(d) {
    const it = d.drug;
    copyText([
      it.trade_name,
      it.arabic_name || null,
      `Active: ${it.active_ingredient || 'N/A'}`,
      `Form: ${it.dosage_form || it.form_category} | Pack: ${it.pack_qty || '—'} (${it.strips} strip${it.strips === 1 ? '' : 's'})`,
      `Price: ${fmtMoney(it.price)} EGP${it.old_price ? ` (was ${fmtMoney(it.old_price)} EGP)` : ''}`,
      `Manufacturer: ${it.company || '—'} (${it.market})`,
      it.pharmacology ? `Class: ${it.pharmacology}` : null,
      d.code ? `Code: #${d.code}` : null,
    ].filter(Boolean).join('\n'));
  }

  // --- Favorites & Compare ---
  async function toggleFavorite(id) {
    try {
      const res = await api('toggle_favorite', { id });
      state.user.favorites = res.favorites || [];
      updateBadges();
      if (state.view === 'dashboard') renderDashboard();
      if (state.view === 'search' || state.view === 'favorites' || state.view === 'history') {
        renderTable();
        if (state.detail?.drug.id === id) renderInspector();
        if (state.view === 'favorites') runSearch();
      }
      if (state.view === 'drug' && state.detail?.drug.id === id) renderFullDrugPage();
      toast(res.added ? t('favAdded') : t('favRemoved'), res.added ? 'success' : 'info');
    } catch (err) { toast(err.message, true); }
  }

  function toggleCompare(id) {
    const pos = state.compareIds.indexOf(id);
    if (pos >= 0) { state.compareIds.splice(pos, 1); toast(t('cmpRemoved')); }
    else if (state.compareIds.length >= 4) { toast(t('cmpMax'), true); return; }
    else { state.compareIds.push(id); toast(`${t('cmpAdded')} (${state.compareIds.length}/4)`, 'success'); }
    updateBadges();
    if (state.view === 'search' || state.view === 'favorites' || state.view === 'history') renderTable();
    if (state.detail) { if (state.view === 'drug') renderFullDrugPage(); else renderInspector(); }
  }

  async function openCompareModal() {
    if (!state.compareIds.length) { toast(t('cmpHint')); return; }
    $('compareModal').classList.remove('hidden');
    $('compareBody').innerHTML = `<div class="skel-card" style="height:220px;"></div>`;
    try {
      const res = await api('get_compare', { ids: state.compareIds });
      const items = res.items || [];
      const minPrice = Math.min(...items.map((x) => (x.drug.price > 0 ? x.drug.price : Infinity)));
      const headCols = items.map((x) => `<td><div class="compare-col-head"><div><div style="font-weight:700;">${esc(x.drug.trade_name)}</div><div class="ar muted" style="font-size:11.8px;" dir="auto">${esc(x.drug.arabic_name)}</div></div><button class="icon-btn xs" type="button" data-rm-cmp="${x.drug.id}">${icon('i-x', 'xs')}</button></div></td>`).join('');
      const row = (label, fn) => `<tr><th>${esc(label)}</th>${items.map(fn).join('')}</tr>`;
      $('compareBody').innerHTML = `<div class="table-card-scroll"><table class="compare-table"><thead><tr><th>${esc(t('thMedication'))}</th>${headCols}</tr></thead><tbody>
        ${row(t('thPrice'), (x) => `<td class="mono${x.drug.price > 0 && x.drug.price === minPrice ? ' best-price' : ''}">${fmtMoney(x.drug.price)} EGP</td>`)}
        ${row(t('oldPriceLabel'), (x) => `<td class="mono">${x.drug.old_price ? fmtMoney(x.drug.old_price) + ' EGP' : '—'} ${deltaBadgeHtml(x.drug)}</td>`)}
        ${row(t('specPack'), (x) => `<td class="mono">${[x.drug.strip_price ? `${fmtMoney(x.drug.strip_price)}/str` : '', x.drug.unit_price ? `${fmtMoney(x.drug.unit_price)}/u` : ''].filter(Boolean).join(' · ') || '—'}</td>`)}
        ${row(t('secIngredients'), (x) => `<td>${esc(x.drug.active_ingredient || '—')}</td>`)}
        ${row(t('specDosageForm'), (x) => `<td>${esc(x.drug.dosage_form || x.drug.form_category)} · ${x.drug.pack_qty || '—'} (${x.drug.strips} str)</td>`)}
        ${row(t('specManufacturer'), (x) => `<td>${esc(x.drug.company || '—')}</td>`)}
        ${row(t('secClass'), (x) => `<td>${esc(x.drug.pharmacology || '—')}</td>`)}
        ${row(t('specUpdated'), (x) => `<td class="mono">${esc(x.drug.updated_at || '—')}</td>`)}
      </tbody></table></div>`;
      $('compareBody').querySelectorAll('[data-rm-cmp]').forEach((b) => b.addEventListener('click', () => {
        toggleCompare(Number(b.dataset.rmCmp));
        if (state.compareIds.length) openCompareModal(); else $('compareModal').classList.add('hidden');
      }));
    } catch (err) { $('compareBody').innerHTML = `<p class="muted">${esc(err.message)}</p>`; }
  }

  // --- Pharmacology Category Icon Taxonomy (42 clinical categories + general fallback) ---
  // Matches 99.47% of named records in DEB.Dll; 100% get a crisp Lucide-style SVG icon.
  const PHARMA_CATEGORIES = [
    { id: 'diagnostic', icon: 'pc-diagnostic', tone: 'slate', en: 'Diagnostics & Antidotes', ar: 'التشخيص والترياق',
      re: /RADIOGRAPH|CONTRAST\s*AGENT|DIAGNOST|\bIMAGING\b|\bNUCLEAR\b|ANTIDOT|ANTI-?DOT|POISON|OVERDOS|\bTOXIC|CHELAT|TRACER|RADIOPHARM|SCINTIGR|\bMRI\b|X-?RAY|REAGENT|FLUORESCEIN|ANTITOXIN/i },
    { id: 'vaccine', icon: 'pc-vaccine', tone: 'teal', en: 'Vaccines & Serums', ar: 'اللقاحات والأمصال',
      re: /VACCIN|TOXOID|IMMUNOGLOB|ANTI-?SERUM|ANTISERUM|ANTI-?VENOM|ANTIVENOM|ANTI-?RH\b|RHO\s*\(?D\)?|GAMMA\s*GLOB|TETANUS|RABIES|POLIO|\bMMR\b|\bBCG\b|DTAP|MEASLES|MUMPS|RUBELLA|VARICELLA|ROTAVIR|PNEUMOCOC|MENINGOCOC|\bHPV\b|SHINGL/i },
    { id: 'oncology', icon: 'pc-oncology', tone: 'violet', en: 'Oncology', ar: 'الأورام',
      re: /ANTINEOPLAST|ANTI-?\s*NEOPLAST|ANTICANC|ANTI-?\s*CANC|\bCANCER|TUMOR|TUMOUR|ONCOL|CHEMOTHER|LEUKEM|LEUKAEM|LYMPHOM|MYELOM|CARCINOM|SARCOM|MELANOM|AROMATASE|TYROSINE\s*KINASE|PROTEASOM|ANTIMETABOL|ALKYLAT|TAXANE|PLATIN|ANTHRACYCLIN|G-?CSF|COLONY.?STIMULAT|CYTOTOX|\bPARP\b|\bCDK\d|BCR-?ABL|EGFR|VEGF|PD-?1|PD-?L1|BRAF|\bBTK\b|BCL-?2|HEDGEHOG|MTOR|KINASE\s*INHIB|HISTONE/i },
    { id: 'ophthalmic', icon: 'pc-ophthalmic', tone: 'sky', en: 'Ophthalmic / Eye', ar: 'العيون',
      re: /OPHTHAL|GLAUCOM|GLUCOM|\bEYE\b|EYE\s|OCULAR|OCCULAR|MYDRIAT|CYCLOPLEG|CORNE|CONJUNCTIV|ARTIFICIAL\s*TEAR|\bTEARS?\b|CONTACT\s*LENS|RETIN|MACUL|CATARACT|BLEPHAR|\bMIOTIC|\bOPTIC\b|INTRA.?OCULAR|VITRE|UVEIT/i },
    { id: 'dental', icon: 'pc-dental', tone: 'sky', en: 'Oral & Dental Care', ar: 'الفم والأسنان',
      re: /DENTAL|ORAL\s*CARE|MOUTH\s*WASH|MOUTH\s*SPRAY|MOUTHWASH|GINGIV|PERIODONT|STOMATIT|TOOTH|TEETH|CARIES|GARGLE|APHTHO|PLAQUE|ORTHODONT|BUCCAL|ORAL\s*GEL|ORAL\s*SPRAY|ORAL\s*RINSE|HALITOS|DENTURE/i },
    { id: 'anesthesia', icon: 'pc-anesthesia', tone: 'slate', en: 'Anesthetics', ar: 'التخدير',
      re: /ANESTH|ANAESTH|NEUROMUSCULAR\s*BLOCK|EPIDURAL|SPINAL\s*BLOCK|INTUBAT/i },
    { id: 'antiparasitic', icon: 'pc-antiparasitic', tone: 'slate', en: 'Antiparasitic', ar: 'مضادات الطفيليات',
      re: /ANTIPROTOZ|ANTI-?\s*PROTOZ|ANTHELMIN|ANTI-?\s*HELMIN|ANTIHELMIN|ANTIMALAR|ANTI-?\s*MALAR|SCABIC|PEDICUL|\bLICE\b|PARASIT|HELMINTH|AMOE?B|GIARD|TRICHOMON|LEISHMAN|SCHISTOS|BILHARZ|MITES\b|REPELL|NEMATOD|CESTOD|TREMATOD|FILAR|TRYPANOS|TOXOPLASM|CRYPTOSPORID|\bWORMS?\b/i },
    { id: 'antifungal', icon: 'pc-antifungal', tone: 'violet', en: 'Antifungals', ar: 'مضادات الفطريات',
      re: /ANTIFUNG|ANTI-?\s*FUNG|\bFUNGAL|FUNGICID|MYCOS|MYCOT|CANDID|IMIDAZOL|TRIAZOL|\bAZOLES?\b|TINEA|DERMATOPHYT|ASPERGILL|CRYPTOCOC|ECHINOCAND|POLYENE|NYSTATIN|TERBINAF|AMPHOTERIC|ONYCHOMY|THRUSH|PITYRIAS|DANDRUFF/i },
    { id: 'antiviral', icon: 'pc-antiviral', tone: 'indigo', en: 'Antivirals', ar: 'مضادات الفيروسات',
      re: /ANTIVIR|ANTI-?\s*VIR|\bHIV\b|\bAIDS\b|HERPES|HEPATITIS\s*[BC]|\bHCV\b|\bHBV\b|COVID|CORONA|\bSARS\b|\bRSV\b|\bCMV\b|CYTOMEGAL|NUCLEOSIDE|INTERFERON|PROTEASE\s*INHIB|INTEGRASE|RETROVIR|ANTIRETRO|NEURAMINID|REMDESIV|ACYCLOV|OSSELTAM|OSELTAM/i },
    { id: 'antibiotic', icon: 'pc-antibiotic', tone: 'teal', en: 'Antibiotics', ar: 'المضادات الحيوية',
      re: /ANTIBIOT|ANTIBOIT|ANTI-?\s*BIOT|ANTIBACT|ANTI-?\s*BACT|BACTERIC|BACTERIOST|PENICILL|CEPHALOSP|MACROLID|QUINOLON|FLUOROQUIN|CARBAPENEM|AMINOGLYC|GLYCOPEPT|TETRACYCL|SULFONAM|SULPHONAM|MONOBACT|OXAZOLIDIN|LINCOSAM|POLYMYX|RIFAMP|TUBERCUL|MYCOBACT|LEPROS|ANTI-?\s*INFECT|BETA-?\s*LACTAM|B-?\s*LACTAM|CHLORAMPHEN|NITROFUR|METRONID|COLISTIN|FOSFOMYC|VANCOMYC|LINEZOLID|MUPIROC|FUSIDIC|BACITRAC|NEOMYC|GENTAMIC|TOBRAMYC|CLINDAMYC|TRIMETHOP|COTRIMOX|CO-?TRIMOX|ANTIMICROB|IMPETIGO/i },
    { id: 'antiseptic', icon: 'pc-antiseptic', tone: 'teal', en: 'Antiseptics', ar: 'المطهرات',
      re: /ANTISEPT|ANTI-?\s*SEPT|DISINFECT|STERILIZ|GERMICID|SANITIZ|CHLORHEXID|POVIDON|PEROXID|WOUND\s*CLEAN|SURGICAL\s*SCRUB|ASEPT|CATHETER\s*LOCK|TRICLOSAN/i },
    { id: 'ent', icon: 'pc-ent', tone: 'sky', en: 'ENT / Nasal & Ear', ar: 'الأنف والأذن والحنجرة',
      re: /\bENT\b|NASAL|SINUS|RHINIT|EAR\s*WAX|EARWAX|\bEARS?\b|\bOTIC\b|\bOTIT|VERTIGO|TINNIT|SORE\s*THROAT|THROAT|PHARYNG|LARYNG|TONSIL|LOZENG|DECONGEST|DECONGESST|EPISTAX|CERUMEN|\bNOSE\b|RHINORR|MENIERE|SEAWATER/i },
    { id: 'hair', icon: 'pc-hair', tone: 'violet', en: 'Hair Care', ar: 'العناية بالشعر',
      re: /\bHAIR\b|SHAMPOO|ALOPEC|SCALP|\bBALD|FOLLIC|KERATIN|LASH|BROW|CONDITIONER|TRICH|STYLING|HIRSUT|PROCAPIL/i },
    { id: 'sun', icon: 'pc-sun', tone: 'amber', en: 'Sun Care / SPF', ar: 'الوقاية من الشمس',
      re: /SUN\s*BLOCK|SUNBLOCK|SUB\s*BLOCK|SUN\s*SCREEN|SUNSCREEN|\bSPF\b|\bUV\b|PHOTO.?PROTECT|TANNING|AFTER.?SUN|SUN\s*CARE/i },
    { id: 'steroid', icon: 'pc-steroid', tone: 'amber', en: 'Corticosteroids', ar: 'الكورتيكوستيرويدات',
      re: /GLUCOCORT|CORTICOST|STEROID|PREDNIS|DEXAMETH|BETAMETH|HYDROCORT|METHYLPRED|TRIAMCIN|MOMETAS|FLUTICAS|BUDESON|CLOBETAS|BECLOMETH|MINERALOCORT|ADENOCORT|ADRENOCORT/i },
    { id: 'immune', icon: 'pc-immune', tone: 'teal', en: 'Immunology', ar: 'المناعة',
      re: /IMMUNOSUPP|IMMUNOMOD|IMMUNOSTIM|IMMUNITY|IMMUNTY|\bIMMUNE\b|TNF-?\s*(?:INHIB|BLOCK)|INTERLEUKIN|IL-?17|\bJAK\b|JANUS|CALCINEURIN|CYCLOSPOR|TACROLIM|AZATHIOPR|MYCOPHENOL|SIROLIM|AUTOIMMUN|\bLUPUS\b|SCLERODERM|VASCULIT|TRANSPLANT|GRAFT|REJECTION|ALLOGRAFT|COMPLEMENT|\bIGG\b|ANTI-?\s*IGE|MONOCLONAL|T\s*CELL/i },
    { id: 'blood', icon: 'pc-blood', tone: 'rose', en: 'Blood & Coagulation', ar: 'الدم والتجلط',
      re: /ANTICOAG|ANTI-?\s*COAG|ANTIPLAT|ANTI-?\s*PLAT|PLATELET|P2Y12|THROMBOL|FIBRINOL|PLASMINOGEN|ANTITHROMB|ANTI-?\s*THROMB|HEMOSTAT|HAEMOSTAT|ANTI-?\s*HE?MORR?HAG|BLEED|COAGUL|FACTOR\s*(?:V|I|X|II|VII|VIII|IX|XI)|ANEMIA|ANAEMIA|ANTIANEM|HEMATIN|HAEMATIN|HEMATOP|HAEMATOP|ERYTHROP|THROMBOCYT|HYPOALBUMIN|ALBUMIN|\bBLOOD\b|HEMOPHIL|HAEMOPHIL|SICKLE|THALASS|HEMOGLOB|HAEMOGLOB|HEAMOGLOB|TRANSFUS|HEPARIN|WARFARIN|DOAC|NOAC|APIXAB|RIVAROX|DABIGATR|CLOPIDOG|PLASMA/i },
    { id: 'lipid', icon: 'pc-lipid', tone: 'amber', en: 'Lipids & Statins', ar: 'الدهون والكوليسترول',
      re: /LIPID|STATIN|CHOLEST|TRIGLYC|DYSLIPID|HYPOLIPID|ANTIHYPERLIP|ANTI-?\s*HYPERLIP|ATHEROSC|FIBRAT|EZETIMIB|PCSK9|\bLDL\b|\bHDL\b|OMEGA.?3|FISH\s*OIL|\bNIACIN/i },
    { id: 'cardiac', icon: 'pc-cardiac', tone: 'rose', en: 'Cardiovascular', ar: 'القلب والأوعية',
      re: /HYPERTENS|ANTI-?\s*HYPERTENS|CARDIA|CARDIO|\bHEART\b|CORONAR|ISCHEM|ISCHAEM|ANGIN|ARRHYTH|BETA.?BLOCK|\bACE\b|ANGIOTENS|\bARB\b|CALCIUM\s*CHANNEL|\bCCB\b|VASODIL|VASOPROT|VASOCONST|VASOACT|VASCULAR|HYPOTENS|ORTHOST|CIRCULAT|PHLEBOT|VARICOS|VENOUS|\bVEIN|ARTERI|CAPILLAR|NITRAT|PROSTACYCL|NEPRILYS|ALDOSTERON|PERIPHERAL\s*VASC|PULMONARY\s*HYP|DIGIT|INOTROP|BLOOD\s*PRESSURE|STROKE|RENIN|ENDOTHELIA?N|ADRENERGIC/i },
    { id: 'diabetes', icon: 'pc-diabetes', tone: 'blue', en: 'Diabetes', ar: 'السكري',
      re: /DIABET|ANTI-?\s*DIAB|INSULIN|GLYCEM|GLYCAEM|HYPOGLYC|HYPERGLYC|SGLT|GLP-?1|\bGIP\b|DPP-?4|BIGUANID|METFORMIN|SULFONYLUR|SULPHONYLUR|THIAZOLID|MEGLITIN|GLITAZON|ALPHA.?GLUCOSID|INCRETIN|AMYLI/i },
    { id: 'endocrine', icon: 'pc-endocrine', tone: 'indigo', en: 'Endocrine & Thyroid', ar: 'الغدد والهرمونات',
      re: /THYROID|HYPOTHAL|PITUITAR|ADRENAL|ENDOCRIN|HORMON|GROWTH\s*HORM|SOMATOTROP|PARATHYRO|CALCIMIMET|CALCITONIN|CUSHING|ADDISON|VASOPRESS|DESMOPRESS|ACROMEGAL|PROLACTIN|HYPERCALC|HYPOCALC|CALCITRIOL/i },
    { id: 'pediatric', icon: 'pc-pediatric', tone: 'sky', en: 'Baby & Infant Care', ar: 'الأطفال والرضع',
      re: /\bMILK\b|INFANT|\bBABY\b|BABIES|PEDIATR|PAEDIATR|NEONAT|FORMULA|CEREAL|DIAPER|NAPPY|CRADLE\s*CAP|ANTI\s*COLIC|COLIC\s*DROP/i },
    { id: 'iv', icon: 'pc-iv', tone: 'blue', en: 'IV & Sterile Fluids', ar: 'المحاليل الوريدية',
      re: /STERILE\s*SOLUT|RINGER|SALINE|ELECTROLYT|\bORS\b|REHYDRAT|PARENTERAL|PARENTRAL|INFUSION|DEXTROS|INTRAVEN|PURIFIED\s*WATER|^WATER$|WATER\s*FOR\s*INJ|IRRIGATION|DIALYS|HEMODIAL|HAEMODIAL|PERITONEAL|MANNITOL|OSMOTIC|CRYSTALLOID|FLUID\s*REPLACE|BICARBONAT/i },
    { id: 'hemorrhoids', icon: 'pc-hemorrhoids', tone: 'amber', en: 'Hemorrhoids', ar: 'البواسير',
      re: /HEMORRH?OID|HAEMORRH?OID|\bPILES\b|ANAL\s*FISS|PROCTOL|RECTAL|ANORECT|PERIANAL/i },
    { id: 'obgyn', icon: 'pc-obgyn', tone: 'rose', en: 'Women’s Health', ar: 'النساء والتوليد',
      re: /VAGIN|INTIMATE|FEMININ|CONTRACEP|\bIUD\b|PREGNAN|OBSTET|GYN[AE]C|FERTIL|INFERTIL|OVULAT|UTER|LABOUR|\bLABOR\b|OXYTOC|TOCOLYT|MENSTRU|DYSMENORR|MENOPAUS|ENDOMETR|PROGEST|ESTROGEN|OESTROGEN|ESTRADI|LACTAG|LACTOG|LACTAT|BREAST|POSTPART|AMENORR|PCOS|\bHCG\b|GONADOTR|GNRH|CERVIC|NIPPLE|STRETCH\s*MARK|MATERN|PRE-?NATAL|POST-?NATAL/i },
    { id: 'sexual', icon: 'pc-sexual', tone: 'rose', en: 'Sexual Health', ar: 'الصحة الجنسية',
      re: /SEXUAL|ERECTIL|IMPOTENC|EJACULAT|APHRODIS|LIBIDO|ANDROGEN|TESTOST|PDE-?5|SILDENAF|TADALAF|VARDENAF|DESIRE|ORGASM|SEMIN|SPERM|POTENC|PRIAPIS|PROSTAGLANDIN\s*E1/i },
    { id: 'urology', icon: 'pc-urology', tone: 'blue', en: 'Urology & Renal', ar: 'المسالك والكلى',
      re: /\bURIN|BLADDER|INCONTIN|INCOTIN|PROSTAT|UROPROT|\bBPH\b|\bUTI\b|KIDNEY|RENAL|NEPHRO|DIURET|THIAZID|LOOP\s*DIUR|STONES|CALCULI|OXAL|ALKALINIZ|POTASSIUM\s*BIND|PHOSPHAT\s*BIND|PHOSPHATE\s*BIND|HYPERPHOSPHAT|ENURES|MICTURIT|URETER|URETHR|CYSTIT|5.?ALPHA.?REDUCT|ALPHA.?1\s*BLOCK|DETRUSOR|OVERACTIVE|UROLITH/i },
    { id: 'cold', icon: 'pc-cold', tone: 'sky', en: 'Cold & Flu', ar: 'البرد والإنفلونزا',
      re: /COLD\s*PROD|COLD\s*DRUG|COLD\s*&|COLD\s*AND|\bFLU\b|CONGESTION|COMMON\s*COLD|CHILL|SNEEZ/i },
    { id: 'respiratory', icon: 'pc-respiratory', tone: 'sky', en: 'Respiratory & Asthma', ar: 'الجهاز التنفسي',
      re: /BRONCH|ASTHM|COPD|COUGH|MUCOLYT|ANTITUSS|ANTI-?\s*TUSS|EXPECTOR|RESPIRAT|PULMON|\bLUNG|TRACHE|DYSPN|APNEA|SURFACT|\bRDS\b|EMPHYS|CYSTIC\s*FIBR|ANTI-?\s*FIBROT|WHEEZ|PNEUMON|PDE-?4|LEUKOTRIEN|XANTHIN|THEOPHYLL|BETA\s*2\s*-?\s*AGONIST|PHLEGM|SPUTUM|CHEST/i },
    { id: 'gi', icon: 'pc-gi', tone: 'amber', en: 'Gastrointestinal', ar: 'الجهاز الهضمي',
      re: /PEPTIC|ULCER|PROTON\s*PUMP|\bPPI\b|ANTACID|\bH2\b|GASTR|STOMACH|REFLUX|GERD|HEARTBURN|LAXAT|CONSTIP|COSTIP|DIARRH|DIARRO|EMETIC|ANTI-?\s*EMET|NAUSEA|VOMIT|SPASMOD|ANTI-?\s*SPAS|FLATUL|SIMETHIC|DIGEST|ENZYME(?!.*ANTI-?INFLAM)|COLIT|CROHN|BOWEL|\bIBS\b|COLON|PROBIOT|PERIBIOT|PREBIOT|MOTILIT|PROKIN|\bGIT\b|\bGI\b|INTESTIN|ESOPHAG|OESOPHAG|PANCREA|5-?HT3|5HT4|PYLOR|ACIDITY|BLOAT|STOOL|ENEMA|PURGAT/i },
    { id: 'allergy', icon: 'pc-allergy', tone: 'sky', en: 'Allergy / Antihistamine', ar: 'الحساسية',
      re: /HISTAMIN|ANTI-?\s*HIST|ALLERG|ANAPHYL|URTICAR|HIVES|PRURIT|\bITCH|ATOPIC|MAST\s*CELL|\bH1\b|POLLEN|HAY\s*FEVER|DIAMINE\s*OXID/i },
    { id: 'liver', icon: 'pc-liver', tone: 'emerald', en: 'Liver & Hepatology', ar: 'الكبد',
      re: /\bLIVER\b|HEPAT|\bBILE\b|BILIAR|GALL\s*BLAD|CHOLAG|CHOLERET|CIRRHOS|SILYMAR|URSODEOX|CHOLESTAT|JAUNDIC|\bFXR\b|FARNESOID/i },
    { id: 'massage', icon: 'pc-massage', tone: 'amber', en: 'Massage & Topicals', ar: 'كريمات المساج',
      re: /MASSAGE|MESSAGE\s*SPRAY|COUNTER.?IRRIT|RUBEFAC|MENTHOL|CAMPHOR|WARMING\s*CREAM|COOLING\s*GEL/i },
    { id: 'rheum', icon: 'pc-rheum', tone: 'amber', en: 'Bones, Joints & Muscle', ar: 'العظام والمفاصل',
      re: /RHEUM|ARTHRIT|ARTICULAR|OSTEO|JOINT|CHONDRO|CARTILAG|GOUT|\bURIC\b|MUSCLE\s*RELAX|SKELET|\bBONE|FIBROMYALG|SPONDYL|MYOSIT|TENDON|LIGAMENT|COLLAGEN|GLUCOSAM|PAGET|MYASTHEN|SPASTIC|CRAMP|BACK\s*PAIN|SMOOTH\s*MUSCLE/i },
    { id: 'psych', icon: 'pc-psych', tone: 'violet', en: 'Psychiatry & Sleep', ar: 'الطب النفسي والنوم',
      re: /PSYCH|DEPRESS|ANTIDEPR|ANTI-?\s*DEPR|SSRI|SNRI|\bTCA\b|TRICYCL|MAOI|ANXIET|ANXIOLYT|BENZODIAZ|BIPOLAR|SCHIZO|MANIA|PANIC|OBSESS|\bOCD\b|PTSD|PHOBI|STRESS|\bMOOD|SMOKING|NICOTIN|ADDICT|WITHDRAW|SLEEP|INSOMN|HYPNOT|SEDAT|MELATON|TRANQUIL|NEUROLEPT/i },
    { id: 'neuro', icon: 'pc-neuro', tone: 'indigo', en: 'Neurology & CNS', ar: 'الأعصاب والجهاز العصبي',
      re: /EPILEP|SEIZUR|CONVULS|GABA|PARKINSON|DOPAMIN|ALZHEIM|DEMENT|MEMORY|NOOTROP|CEREBRAL|NEURO|\bNERV|BRAIN|COGNIT|ADHD|ATTENTION-?DEFICIT|WAKEFUL|NARCOLEP|SCLEROS|MIGRAIN|HEADACH|CHOLINESTER|ACETYLCHOL|CITICOL|TREMOR|SPINAL|\bCNS\b|SYMPATHOMIM|PARASYMPATH|ANTIMUSC|MUSCARIN|CHOLINERG|ANTICHOLIN|RESTLESS\s*LEG|ATAXIA|DYSKINES|NEURALG|SCIAT/i },
    { id: 'pain', icon: 'pc-pain', tone: 'amber', en: 'Pain, NSAIDs & Fever', ar: 'المسكنات ومضادات الالتهاب',
      re: /NSAID|ANALGES|ANTIPYRET|ANTI-?\s*PYRET|FEVER|\bPAIN\b|INFLAMM|PROPIONIC|ACETIC\s*ACID|OXICAM|COX-?2|SALICYL|PARACETAM|ACETAMINOPH|PYRAZOL|FENAM|OPIOID|NARCOT|TRAMADOL|MORPHIN|FENTANYL|CODEIN|\bACHE|O?EDEMATOUS|ALPHA\s*AMYLASE|TRYPSIN|CHYMOTRYPSIN|SERRAPEPT/i },
    { id: 'weight', icon: 'pc-weight', tone: 'teal', en: 'Weight & Sweeteners', ar: 'التخسيس والمحليات',
      re: /WEIGHT|OBES|SLIM|APPETIT|DIET\s*SUGAR|FAT\s*BURN|SATIETY|ORLISTAT|SWEETEN|SUGAR\s*SUB|STEVIA|ASPARTAM|SUCRALOS|LOW\s*CALOR|METABOL|CELLULIT|BARIATR|THERMOG/i },
    { id: 'mineral', icon: 'pc-mineral', tone: 'slate', en: 'Minerals', ar: 'المعادن',
      re: /\bIRON\b|FERR|CALCIUM|ZINC|MAGNES|POTASS|SODIUM|SELEN|COPPER|MANGAN|CHROM|IODIN|FLUOR|PHOSPHOR|MINERAL|TRACE\s*ELEM|MULTIMINERAL|BORON|SILIC|VANAD/i },
    { id: 'vitamin', icon: 'pc-vitamin', tone: 'emerald', en: 'Vitamins', ar: 'الفيتامينات',
      re: /VITAMIN|\bVIT\b|VITD\d|MULTIVIT|MULTI.?VIT|FOLIC|FOLAT|BIOTIN|NIACIN|NICOTINIC\s*ACID|RIBOFLAV|THIAMIN|PYRIDOX|COBALAM|ASCORB|TOCOPHER|RETINOL|CHOLECALCIF|ERGOCALCIF|PHYTONAD|PANTOTHEN|INOSITOL|CHOLINE|B-?COMPLEX|\bB12\b|\bD3\b/i },
    { id: 'supplement', icon: 'pc-supplement', tone: 'emerald', en: 'Supplements & Herbal', ar: 'المكملات والأعشاب',
      re: /SUPPLEM|SUPLEM|DIETRY|DIETERY|NUTRACEUT|ANTIOXID|ANTI-?\s*OXID|AMINO\s*ACID|PROTEIN|EVENING\s*PRIMROS|GINSENG|GINKGO|HERBAL|BOTAN|NATURAL|TONIC|ENERGY|SPORT|FITNESS|CREATIN|CARNIT|COENZYM|COQ10|PROPOLIS|ROYAL\s*JELLY|SPIRULIN|TURMER|CURCUM|ECHINAC|GARLIC|FIBER|FIBRE|NUTRIT|\bFOOD\b|DRINK|WELLNESS|VITAL|REJUVEN|APPETIZ/i },
    { id: 'derma', icon: 'pc-derma', tone: 'rose', en: 'Skin & Dermatology', ar: 'الجلدية والعناية بالبشرة',
      re: /SKIN|DERM|ACNE|PSORIAS|ANTIPSORIAT|ECZEM|WHITEN|LIGHTEN|BRIGHTEN|MOISTUR|HYDRAT|EMOLL|EMOLINT|SOOTH|SOUTHING|HEAL|SCAR|FIRMING|WRINKL|ANTI-?\s*AG|CREAM|LOTION|OINTMENT|\bGEL\b|SERUM|SOAP|CLEAN|WASH|SCRUB|PEEL|EXFOL|MASK|TONER|BALM|BUTTER|\bWAX\b|COSMET|BEAUTY|\bFACE\b|FACIAL|\bBODY\b|\bHAND\b|\bFOOT\b|HEEL|CRACK|NAIL|\bLIPS?\b|DEPIGM|HYPERPIGM|VITILIG|KERATOL|CALLUS|\bWART\b|\bCORN\b|ROSA?C|SEBORR|PERSPIR|DEODOR|PERFUME|BATH|SHOWER|TOPICAL|PANTHENOL|B-?PANTH|STRETCH|WOUND|BURN|KELOID|RASH|CHAF|HYGIEN|LUBRIC|ROSEWATER|CHAMOMILE/i },
  ];
  const PHARMA_GENERAL = { id: 'general', icon: 'pc-general', tone: 'slate', en: 'Other / Uncategorized', ar: 'تصنيفات أخرى' };
  const PHARMA_CAT_BY_ID = new Map(PHARMA_CATEGORIES.map((c) => [c.id, c]));
  PHARMA_CAT_BY_ID.set('general', PHARMA_GENERAL);
  const pharmaClassCache = new Map();

  function classifyPharma(className) {
    const key = String(className || '').trim();
    if (!key || key === '.' || key === '0') return PHARMA_GENERAL;
    const hit = pharmaClassCache.get(key);
    if (hit) return hit;
    let cat = PHARMA_GENERAL;
    for (let i = 0; i < PHARMA_CATEGORIES.length; i++) {
      if (PHARMA_CATEGORIES[i].re.test(key)) { cat = PHARMA_CATEGORIES[i]; break; }
    }
    pharmaClassCache.set(key, cat);
    return cat;
  }
  function pharmaCatLabel(cat) { return lang() === 'ar' ? cat.ar : cat.en; }
  function formatPharmaName(raw) {
    const s = String(raw || '').trim();
    return (!s || s === '.' || s === '0') ? t('pharmaUncategorized') : s;
  }

  // --- Secondary Views (Pharma / Companies / Saved / Analytics) ---
  function getFilteredPharma() {
    const src = state.pharmaAll || state.pharmaList;
    const q = state.pharmaQuery.trim().toLowerCase();
    return src.filter((p) => {
      if (state.pharmaCat && classifyPharma(p.class_name).id !== state.pharmaCat) return false;
      if (q) {
        const cat = classifyPharma(p.class_name);
        if (!`${p.class_name} ${p.root_group} ${cat.en} ${cat.ar}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }

  function renderPharmaCategoryBar() {
    const bar = $('pharmaCategoryBar');
    if (!bar) return;
    const all = state.pharmaAll || state.pharmaList;
    const counts = new Map();
    for (const p of all) {
      const id = classifyPharma(p.class_name).id;
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    const ordered = [...PHARMA_CATEGORIES, PHARMA_GENERAL]
      .filter((c) => (counts.get(c.id) || 0) > 0)
      .sort((a, b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0));

    bar.classList.toggle('collapsed', !state.pharmaCatsExpanded);
    bar.classList.toggle('expanded', state.pharmaCatsExpanded);
    const toggleLbl = state.pharmaCatsExpanded
      ? t('pharmaCompactCats')
      : t('pharmaExpandCats', { n: ordered.length });

    bar.innerHTML = `
      <div class="pharma-cat-panel-head">
        <span class="pharma-cat-heading">${icon('i-layers', 'xs')} ${esc(t('pharmaCatsHeading'))} <span class="mono">(${ordered.length})</span></span>
        <button class="btn-link" type="button" id="btnPharmaToggleCats">${esc(toggleLbl)}</button>
      </div>
      <div class="pharma-cat-strip" role="group" aria-label="${esc(t('pharmaCatsHeading'))}">
        <button class="pharma-cat-chip ptone-blue${!state.pharmaCat ? ' active' : ''}" type="button" data-pcat="" aria-pressed="${!state.pharmaCat}">
          <span class="pharma-cat-chip-ico">${icon('i-layers')}</span>
          <span>${esc(t('pharmaAllCats'))}</span>
          <span class="pharma-cat-count">${fmtInt(all.length)}</span>
        </button>
        ${ordered.map((c) => {
          const active = state.pharmaCat === c.id;
          return `
            <button class="pharma-cat-chip ptone-${c.tone}${active ? ' active' : ''}" type="button" data-pcat="${c.id}" aria-pressed="${active}">
              <span class="pharma-cat-chip-ico">${icon(c.icon)}</span>
              <span>${esc(pharmaCatLabel(c))}</span>
              <span class="pharma-cat-count">${fmtInt(counts.get(c.id) || 0)}</span>
            </button>`;
        }).join('')}
      </div>`;

    $('btnPharmaToggleCats')?.addEventListener('click', () => {
      state.pharmaCatsExpanded = !state.pharmaCatsExpanded;
      renderPharmaCategoryBar();
    });
    bar.querySelectorAll('[data-pcat]').forEach((btn) => btn.addEventListener('click', () => {
      const next = btn.dataset.pcat || '';
      state.pharmaCat = (state.pharmaCat === next && next !== '') ? '' : next;
      state.pharmaShown = 60;
      renderPharmaCategoryBar();
      renderPharmaGrid();
    }));
  }

  function renderPharmaGrid() {
    const filtered = getFilteredPharma();
    state.pharmaTotal = filtered.length;
    state.pharmaList = filtered.slice(0, state.pharmaShown);

    const activeCat = state.pharmaCat ? PHARMA_CAT_BY_ID.get(state.pharmaCat) : null;
    $('pharmaSubtitle').textContent = lang() === 'ar'
      ? `${fmtInt(state.pharmaTotal)} تصنيف دوائي مفهرس من قاعدة البيانات.`
      : `${fmtInt(state.pharmaTotal)} pharmacological classes indexed locally.`;

    const activeRow = $('pharmaActiveRow');
    if (activeRow) {
      if (activeCat) {
        activeRow.classList.remove('hidden');
        activeRow.innerHTML = `
          <div class="pharma-active-info ptone-${activeCat.tone}">
            <span class="pharma-cat-chip-ico">${icon(activeCat.icon)}</span>
            <strong>${esc(pharmaCatLabel(activeCat))}</strong>
            <span class="muted">· ${fmtInt(filtered.length)}</span>
          </div>
          <button class="btn-link" type="button" id="btnPharmaClearCat">${esc(t('pharmaClearCat'))}</button>`;
        $('btnPharmaClearCat')?.addEventListener('click', () => {
          state.pharmaCat = '';
          state.pharmaShown = 60;
          renderPharmaCategoryBar();
          renderPharmaGrid();
        });
      } else {
        activeRow.classList.add('hidden');
        activeRow.innerHTML = '';
      }
    }

    if (!state.pharmaList.length) {
      $('pharmaGrid').innerHTML = `
        <div class="dir-card pharma-empty-card">
          <div class="pharma-icon-tile ptone-slate">${icon('pc-general')}</div>
          <div class="dir-card-title">${esc(t('pharmaEmptyTitle'))}</div>
          <div class="dir-card-samples">${esc(t('pharmaEmptyDesc'))}</div>
          <button class="btn btn-secondary btn-sm" type="button" id="btnPharmaResetFilter">${esc(t('pharmaResetFilter'))}</button>
        </div>`;
      $('btnPharmaResetFilter')?.addEventListener('click', () => {
        state.pharmaCat = '';
        state.pharmaQuery = '';
        $('pharmaSearch').value = '';
        state.pharmaShown = 60;
        renderPharmaCategoryBar();
        renderPharmaGrid();
      });
      $('btnPharmaMore').classList.add('hidden');
      return;
    }

    $('pharmaGrid').innerHTML = state.pharmaList.map((p) => {
      const cat = classifyPharma(p.class_name);
      const catLbl = pharmaCatLabel(cat);
      const displayName = formatPharmaName(p.class_name);
      const displayNameHtml = esc(displayName).replace(/\./g, '.<wbr>');
      const displayRoot = formatPharmaName(p.root_group);
      return `
      <button class="dir-card dir-card-pharma ptone-${cat.tone}" type="button" data-open-pharma="${esc(p.class_name)}">
        <div class="dir-card-top">
          <div class="dir-card-head">
            <span class="pharma-icon-tile" title="${esc(catLbl)}">${icon(cat.icon)}</span>
            <div class="dir-card-title-col">
              <div class="dir-card-title">${displayNameHtml}</div>
              <span class="pharma-root-label">${esc(catLbl)}</span>
            </div>
          </div>
          <span class="badge badge-primary mono">${fmtInt(p.count)}</span>
        </div>
        <div class="dir-card-samples">${esc(p.sample_drugs.join(' · '))}</div>
        <div class="dir-card-foot">
          <span class="pharma-foot-tag">${icon(cat.icon, 'xs')}<span>${esc(displayRoot)}</span></span>
          <span class="mono">avg ${fmtMoney(p.avg_price)} EGP</span>
        </div>
      </button>`;
    }).join('');
    $('pharmaGrid').querySelectorAll('[data-open-pharma]').forEach((b) => b.addEventListener('click', () => {
      resetFiltersSilent(); state.pharmaFilter = b.dataset.openPharma; setView('search');
    }));
    $('btnPharmaMore').classList.toggle('hidden', state.pharmaList.length >= state.pharmaTotal);
  }
  async function loadPharma(append = false) {
    if (append) {
      state.pharmaShown += 60;
      renderPharmaGrid();
      return;
    }
    const expectedTotal = state.stats ? state.stats.unique_pharma_classes : 0;
    if (state.pharmaAll && (!expectedTotal || state.pharmaAllTotal === expectedTotal)) {
      state.pharmaShown = 60;
      renderPharmaCategoryBar();
      renderPharmaGrid();
      return;
    }
    $('pharmaGrid').innerHTML = Array.from({ length: 8 }, () => `<div class="skel-card" style="height:120px;"></div>`).join('');
    try {
      const res = await api('list_pharma', { q: '', offset: 0, limit: 5000 });
      state.pharmaAll = res.items || [];
      state.pharmaAllTotal = res.total || state.pharmaAll.length;
      state.pharmaShown = 60;
      renderPharmaCategoryBar();
      renderPharmaGrid();
    } catch (err) { toast(err.message, true); }
  }

  function renderCompaniesTable() {
    $('companySubtitle').textContent = `${fmtInt(state.companyTotal)} pharmaceutical manufacturers & distributors indexed.`;
    $('companyTableBody').innerHTML = state.companyList.map((c) => `
      <tr data-open-co="${esc(c.name)}">
        <td style="font-weight:600;color:var(--text-primary);">${esc(c.name)}</td>
        <td class="muted">${esc(c.country || '—')}</td>
        <td>${c.markets.slice(0, 3).map((m) => `<span class="badge badge-neutral" style="margin-inline-end:4px;">${esc(m)}</span>`).join('')}</td>
        <td class="num mono">${fmtInt(c.count)}</td>
        <td class="num mono">${fmtMoney(c.avg_price)}</td>
        <td class="num">${icon('i-chevron-r', 'xs flip-rtl')}</td>
      </tr>`).join('');
    $('companyTableBody').querySelectorAll('[data-open-co]').forEach((r) => r.addEventListener('click', () => {
      resetFiltersSilent(); state.companyFilter = r.dataset.openCo; setView('search');
    }));
    $('btnCompanyMore').classList.toggle('hidden', state.companyList.length >= state.companyTotal);
  }
  async function loadCompanies(append = false) {
    try {
      const res = await api('list_companies', { q: state.companyQuery, offset: append ? state.companyList.length : 0, limit: 80 });
      state.companyTotal = res.total; state.companyList = append ? state.companyList.concat(res.items) : res.items; renderCompaniesTable();
    } catch (err) { toast(err.message, true); }
  }

  function renderSavedSearches() {
    const grid = $('savedGrid'); const list = state.user.saved_searches || [];
    if (!list.length) {
      grid.innerHTML = `<div class="dir-card"><div class="dir-card-title">No saved searches yet</div><p class="muted" style="margin:0;">Apply filters in Drugs A–Z and click Save to build reusable presets.</p></div>`;
      return;
    }
    grid.innerHTML = list.map((s) => `
      <div class="dir-card">
        <div class="dir-card-top"><div class="dir-card-title">${esc(s.name)}</div><button class="icon-btn xs" type="button" data-del-saved="${esc(s.id)}">${icon('i-trash', 'xs')}</button></div>
        <div class="dir-card-samples">${esc([s.query ? `"${s.query}"` : 'All drugs', s.market || '', s.form_category || ''].filter(Boolean).join(' · '))}</div>
        <div class="dir-card-foot"><button class="btn btn-primary btn-sm" type="button" data-run-saved="${esc(s.id)}">Open search</button></div>
      </div>`).join('');
    grid.querySelectorAll('[data-del-saved]').forEach((b) => b.addEventListener('click', async () => {
      const res = await api('delete_saved_search', { id: b.dataset.delSaved });
      state.user.saved_searches = res.saved_searches || []; updateBadges(); renderSavedSearches();
    }));
    grid.querySelectorAll('[data-run-saved]').forEach((b) => b.addEventListener('click', () => {
      const s = list.find((x) => x.id === b.dataset.runSaved); if (!s) return;
      resetFiltersSilent();
      state.query = s.query || ''; state.mode = s.mode || 'smart'; state.market = s.market || ''; state.formCategory = s.form_category || '';
      state.priceMin = s.price_min ?? null; state.priceMax = s.price_max ?? null;
      $('searchInput').value = state.query; $('searchMode').value = state.mode; $('filterMarket').value = state.market; $('filterForm').value = state.formCategory;
      $('priceMin').value = state.priceMin ?? ''; $('priceMax').value = state.priceMax ?? '';
      setView('search');
    }));
  }

  function renderInsights() {
    const st = state.stats; if (!st) return;
    $('insightsSubtitle').textContent = `Parsed ${fmtInt(st.total_slots)} slots (${st.db_size_mb} MB) in ${st.load_ms} ms · Latest update: ${st.latest_update || '—'}`;
    $('kpiGrid').innerHTML = [
      [t('kpiTotal'), fmtInt(st.total_drugs), t('kpiArabicCov', { n: fmtInt(st.with_arabic) })],
      [t('kpiIngredients'), fmtInt(st.unique_ingredients), t('kpiClassesSub', { n: fmtInt(st.unique_pharma_classes) })],
      [t('navCompanies'), fmtInt(st.unique_companies), 'Manufacturers & agents'],
      [t('kpiMonographs'), fmtInt(st.with_monograph), t('kpiCoverage', { n: Math.round((st.with_monograph / Math.max(1, st.total_drugs)) * 100) })],
      ['Median / Avg Price', fmtMoney(st.median_price), `Avg ${fmtMoney(st.avg_price)} EGP`],
      [t('kpiPricing'), fmtInt(st.price_increased_count), t('kpiShortagesSub', { n: fmtInt(st.shortage_count) })],
    ].map(([l, v, s]) => `<div class="kpi-card"><span class="kpi-label">${esc(l)}</span><span class="kpi-value">${esc(v)}</span><span class="kpi-sub">${esc(s)}</span></div>`).join('');

    const marketMax = Math.max(1, ...st.market_facets.slice(0, 8).map((x) => x.count));
    const formMax = Math.max(1, ...st.form_facets.slice(0, 8).map((x) => x.count));
    const histMax = Math.max(1, ...st.price_histogram.map((x) => x.count));
    const yrMax = Math.max(1, ...st.year_counts.map((x) => x.count));
    const makeVerticalSvg = (bins, maxVal, colorVar) => {
      const w = 440, h = 170, padB = 26, padT = 18, innerH = h - padB - padT, step = w / Math.max(1, bins.length), bw = Math.max(12, step - 12);
      return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="170">${bins.map((b, i) => {
        const bh = Math.max(3, (b.count / maxVal) * innerH), x = i * step + (step - bw) / 2, y = padT + innerH - bh;
        return `<g><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="var(${colorVar})" opacity="0.9"/><text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-family="var(--font-mono)">${b.count >= 1000 ? (b.count / 1000).toFixed(1) + 'k' : b.count}</text><text x="${(x + bw / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5">${esc(b.label)}</text></g>`;
      }).join('')}</svg>`;
    };
    $('chartsGrid').innerHTML = `
      <div class="chart-card"><h3 class="chart-title">${esc(t('panelMarketsTitle'))}</h3><div class="hbar-list">${st.market_facets.slice(0, 8).map((m) => `<div class="hbar-row" data-mk="${esc(m.label)}"><span class="hbar-label">${esc(m.label)}</span><div class="hbar-track"><div class="hbar-fill" style="width:${(m.count / marketMax * 100).toFixed(1)}%"></div></div><span class="hbar-val">${fmtInt(m.count)}</span></div>`).join('')}</div></div>
      <div class="chart-card"><h3 class="chart-title">Dosage Form Distribution</h3><div class="hbar-list">${st.form_facets.slice(0, 8).map((f) => `<div class="hbar-row" data-fm="${esc(f.label)}"><span class="hbar-label">${esc(f.label)}</span><div class="hbar-track"><div class="hbar-fill teal" style="width:${(f.count / formMax * 100).toFixed(1)}%"></div></div><span class="hbar-val">${fmtInt(f.count)}</span></div>`).join('')}</div></div>
      <div class="chart-card"><h3 class="chart-title">Price Distribution (EGP)</h3>${makeVerticalSvg(st.price_histogram, histMax, '--blue')}</div>
      <div class="chart-card"><h3 class="chart-title">Registrations by Year</h3>${makeVerticalSvg(st.year_counts.map((y) => ({ label: y.label.slice(2), count: y.count })), yrMax, '--violet')}</div>`;
    $('chartsGrid').querySelectorAll('[data-mk]').forEach((el) => el.addEventListener('click', () => { resetFiltersSilent(); state.market = el.dataset.mk; $('filterMarket').value = state.market; setView('search'); }));
    $('chartsGrid').querySelectorAll('[data-fm]').forEach((el) => el.addEventListener('click', () => { resetFiltersSilent(); state.formCategory = el.dataset.fm; $('filterForm').value = state.formCategory; setView('search'); }));
    const miniRows = (arr, mode) => arr.slice(0, 8).map((d) => `<tr data-jump-id="${d.id}"><td style="font-weight:600;">${esc(d.trade_name)}</td><td class="num mono">${fmtMoney(d.price)}</td><td class="num">${mode === 'inc' ? deltaBadgeHtml(d) : `<span class="mono muted">${esc((d.updated_at || '').slice(0, 10))}</span>`}</td></tr>`).join('');
    $('insightsTables').innerHTML = `
      <div class="table-card"><div class="table-card-scroll"><table class="simple-table"><thead><tr><th>${esc(t('panelIncreasesTitle'))}</th><th class="num">${esc(t('thPrice'))}</th><th class="num">%</th></tr></thead><tbody>${miniRows(st.top_increases, 'inc')}</tbody></table></div></div>
      <div class="table-card"><div class="table-card-scroll"><table class="simple-table"><thead><tr><th>${esc(t('panelUpdatedTitle'))}</th><th class="num">${esc(t('thPrice'))}</th><th class="num">Date</th></tr></thead><tbody>${miniRows(st.recently_updated, 'upd')}</tbody></table></div></div>`;
    $('insightsTables').querySelectorAll('[data-jump-id]').forEach((r) => r.addEventListener('click', () => openDrugFull(Number(r.dataset.jumpId))));
  }

  // --- Autocomplete & Ctrl+K Palette ---
  function closeAutocomplete() { $('autocompleteMenu').classList.add('hidden'); state.acItems = []; state.acIndex = -1; }
  function scheduleAutocomplete() {
    clearTimeout(acTimer);
    const q = state.query.trim();
    if (q.length < 2 || !state.stats) { closeAutocomplete(); return; }
    acTimer = setTimeout(async () => {
      try {
        const res = await api('autocomplete', { q, limit: 8 });
        state.acItems = res.items || []; state.acIndex = -1; renderAutocomplete();
      } catch (_) { closeAutocomplete(); }
    }, 90);
  }
  function renderAutocomplete() {
    const menu = $('autocompleteMenu');
    if (!state.acItems.length || document.activeElement !== $('searchInput')) { menu.classList.add('hidden'); return; }
    menu.classList.remove('hidden');
    menu.innerHTML = state.acItems.map((it, i) => {
      const isPharma = it.kind === 'pharma';
      const pc = isPharma ? classifyPharma(it.text) : null;
      return `<div class="ac-item${isPharma ? ' ac-item-with-ico' : ''}${i === state.acIndex ? ' active' : ''}" data-ac="${i}">${isPharma ? `<span class="pharma-ac-tile ptone-${pc.tone}" title="${esc(pharmaCatLabel(pc))}">${icon(pc.icon)}</span>` : ''}<div class="ac-main"><span class="ac-title" dir="auto">${esc(it.text)}</span><span class="ac-sub">${esc(it.subtitle)}</span></div><span class="ac-kind kind-${esc(it.kind)}">${esc(it.kind)}</span></div>`;
    }).join('');
    menu.querySelectorAll('[data-ac]').forEach((el) => el.addEventListener('mousedown', (e) => { e.preventDefault(); applyAutocompleteItem(state.acItems[Number(el.dataset.ac)], false); }));
  }
  function applyAutocompleteItem(it, fromHub = false) {
    if (!it) return;
    closeAutocomplete(); closeHubAutocomplete();
    if (it.kind === 'drug' && it.id !== null) {
      if (fromHub) openDrugFull(it.id);
      else { state.query = it.text; $('searchInput').value = it.text; setView('search'); selectDrug(it.id); }
    } else if (it.kind === 'company') {
      resetFiltersSilent(); state.companyFilter = it.text; setView('search');
    } else if (it.kind === 'pharma') {
      resetFiltersSilent(); state.pharmaFilter = it.text; setView('search');
    }
  }

  function openPalette() {
    $('paletteModal').classList.remove('hidden');
    $('paletteInput').value = ''; $('paletteInput').focus(); updatePalette('');
  }
  async function updatePalette(q) {
    const actions = [
      { label: t('hubTitle'), sub: t('hubSubtitle'), icon: 'i-search', run: () => setView('dashboard') },
      { label: t('railAz'), sub: 'Alphabetical index + filters', icon: 'i-book-az', run: () => setView('search') },
      { label: t('railGenerics'), sub: t('genericsTitle'), icon: 'i-generics', run: () => setView('generics') },
      { label: t('railInteractions'), sub: t('toolDdiSub'), icon: 'i-interactions', run: () => setView('interactions') },
      { label: t('railCalculators'), sub: t('toolCalcSub'), icon: 'i-calc', run: () => setView('calculators') },
      { label: t('toolAltTitle'), sub: t('toolAltSub'), icon: 'i-swap', run: () => setView('alternatives') },
      { label: t('railFavorites'), sub: `${state.user.favorites.length}`, icon: 'i-star', run: () => setView('favorites') },
      { label: t('railUpdates'), sub: 'Sync & price updates', icon: 'i-updates', run: () => setView('updates') },
      { label: t('navPharma'), sub: 'All therapeutic classes', icon: 'i-layers', run: () => setView('pharma') },
      { label: t('navCompanies'), sub: 'Manufacturers directory', icon: 'i-building', run: () => setView('companies') },
      { label: t('navInsights'), sub: 'Charts & histograms', icon: 'i-chart', run: () => setView('insights') },
      { label: t('navCompare'), sub: `${state.compareIds.length}/4`, icon: 'i-scale', run: () => openCompareModal() },
      { label: t('langSwitchBtn'), sub: 'EN / العربية RTL', icon: 'i-globe', run: () => toggleLang() },
      { label: document.documentElement.dataset.theme === 'dark' ? t('lightMode') : t('darkMode'), sub: 'D', icon: 'i-moon', run: () => toggleTheme() },
      { label: t('actionExport'), sub: 'UTF-8 CSV', icon: 'i-download', run: () => doExportCsv() },
    ];
    const ql = q.trim().toLowerCase();
    let items = actions.filter((a) => !ql || a.label.toLowerCase().includes(ql) || a.sub.toLowerCase().includes(ql));
    if (ql.length >= 2 && state.stats) {
      try {
        const res = await api('autocomplete', { q, limit: 6 });
        const drugItems = (res.items || []).filter((x) => x.kind === 'drug' && x.id !== null).map((d) => ({
          label: d.text, sub: d.subtitle, icon: 'i-pill', run: () => openDrugFull(d.id),
        }));
        items = [...drugItems, ...items];
      } catch (_) { /* ignore */ }
    }
    state.paletteItems = items.slice(0, 12); state.paletteIndex = 0; renderPalette();
  }
  function renderPalette() {
    $('paletteList').innerHTML = state.paletteItems.map((it, i) => `
      <button class="palette-item${i === state.paletteIndex ? ' active' : ''}" type="button" data-pal="${i}">
        <span class="palette-item-left">${icon(it.icon, 'sm')}<span><div style="font-weight:600;font-size:13px;">${esc(it.label)}</div><div class="palette-item-sub">${esc(it.sub)}</div></span></span>
      </button>`).join('');
    $('paletteList').querySelectorAll('[data-pal]').forEach((b) => b.addEventListener('click', () => {
      $('paletteModal').classList.add('hidden'); state.paletteItems[Number(b.dataset.pal)]?.run();
    }));
  }

  // --- Save Search / Export / Updater ---
  function openSaveSearchModal() {
    const parts = [state.query ? `"${state.query}"` : 'All drugs', `Mode: ${state.mode}`, state.market ? `Market: ${state.market}` : '', state.formCategory ? `Form: ${state.formCategory}` : ''].filter(Boolean);
    $('saveSearchPreview').textContent = parts.join(' · ');
    $('saveSearchName').value = state.query || state.market || state.formCategory || '';
    $('saveSearchModal').classList.remove('hidden'); $('saveSearchName').focus();
  }
  async function doExportCsv() {
    try { const res = await api('export_csv', buildSearchPayload()); if (res.saved) toast(`CSV saved: ${res.path}`, 'success'); }
    catch (err) { toast(err.message, true); }
  }
  const fmtBytesMb = (b) => (b ? `${(b / (1024 * 1024)).toFixed(2)} MB` : '0.0 MB');
  function refreshUpdateLocalCard() {
    if (state.stats) {
      $('updLocalCount').textContent = `${fmtInt(state.stats.total_drugs)} drugs`;
      const fname = (state.stats.db_path || '').split(/[\\/]/).pop() || '';
      $('updLocalMeta').textContent = `${fname} · ${state.stats.db_size_mb} MB · ${state.stats.latest_update ? state.stats.latest_update.slice(0, 10) : '—'}`;
    } else { $('updLocalCount').textContent = t('dbUnavailable'); $('updLocalMeta').textContent = ''; }
    $('updateUrlText').textContent = state.updateUrl;
  }
  function openUpdateModal() {
    $('updateModal').classList.remove('hidden'); $('updSummaryBox').classList.add('hidden'); $('updErrorBox').classList.add('hidden');
    refreshUpdateLocalCard();
    if (!state.updating) { $('updProgressBox').classList.add('hidden'); checkServerUpdate(); }
  }
  async function checkServerUpdate() {
    $('updRemoteState').textContent = lang() === 'ar' ? 'جاري الفحص…' : 'Checking server…';
    $('updRemoteMeta').textContent = 'pharorg.com'; $('updErrorBox').classList.add('hidden'); $('btnCheckUpdate').disabled = true;
    try {
      const info = await api('check_update');
      if (info.available) { $('updRemoteState').innerHTML = `<span class="badge badge-primary">Update available</span>`; $('btnStartUpdateLabel').textContent = t('downloadUpdate'); }
      else { $('updRemoteState').innerHTML = `<span class="badge badge-success">Up to date</span>`; $('btnStartUpdateLabel').textContent = t('reDownloadUpdate'); }
      const parts = []; if (info.content_length) parts.push(fmtBytesMb(info.content_length)); if (info.last_modified) parts.push(info.last_modified.replace(' GMT', ' UTC'));
      $('updRemoteMeta').textContent = parts.join(' · ') || 'Ready';
      if (info.news) { $('updNewsText').textContent = info.news; $('updNewsBox').classList.remove('hidden'); } else { $('updNewsBox').classList.add('hidden'); }
    } catch (err) { $('updRemoteState').innerHTML = `<span class="badge badge-danger">Offline / Error</span>`; $('updRemoteMeta').textContent = err.message; }
    finally { $('btnCheckUpdate').disabled = false; }
  }
  async function startServerUpdate() {
    if (state.updating) return;
    $('updErrorBox').classList.add('hidden'); $('updSummaryBox').classList.add('hidden'); $('updProgressBox').classList.remove('hidden');
    $('updProgFill').style.width = '0%'; $('updProgPct').textContent = '0%'; $('updProgLabel').textContent = 'Starting download…'; $('updProgSub').textContent = 'pharorg.com';
    $('btnStartUpdate').disabled = true; $('btnCheckUpdate').disabled = true; $('btnCancelUpdate').classList.remove('hidden'); state.updating = true;
    try { await api('start_update'); pollUpdateProgress(); }
    catch (err) { finishUpdateUi(); $('updErrorBox').textContent = err.message; $('updErrorBox').classList.remove('hidden'); }
  }
  function finishUpdateUi() {
    clearInterval(updatePollTimer); updatePollTimer = null; state.updating = false;
    $('btnStartUpdate').disabled = false; $('btnCheckUpdate').disabled = false; $('btnCancelUpdate').classList.add('hidden');
  }
  function pollUpdateProgress() {
    clearInterval(updatePollTimer);
    updatePollTimer = setInterval(async () => {
      try {
        const st = await api('update_status');
        $('updProgLabel').textContent = st.message || st.phase;
        $('updProgPct').textContent = `${Math.round(st.percent || 0)}%`;
        $('updProgFill').style.width = `${Math.min(100, st.percent || 0).toFixed(1)}%`;
        const speedMb = st.speed_bps ? ` · ${(st.speed_bps / (1024 * 1024)).toFixed(2)} MB/s` : '';
        $('updProgSub').textContent = `${fmtBytesMb(st.downloaded_bytes)} / ${fmtBytesMb(st.total_bytes)}${speedMb}`;
        if (st.phase === 'done') {
          finishUpdateUi();
          if (st.stats) {
            state.stats = st.stats; $('dbErrorModal').classList.add('hidden');
            await loadHubMetrics(); updateBadges(); populateFilterDropdowns(); refreshUpdateLocalCard(); rerenderCurrentView();
          }
          if (st.summary) {
            $('updSummaryBox').innerHTML = `<strong>Update applied live — no restart needed.</strong><br/>${fmtInt(st.summary.total_drugs)} total · ${fmtInt(st.summary.new_drugs)} new · ${fmtInt(st.summary.prices_changed)} price changes`;
            $('updSummaryBox').classList.remove('hidden');
          }
          toast('Database updated', 'success');
        } else if (st.phase === 'error') { finishUpdateUi(); $('updErrorBox').textContent = st.error || st.message; $('updErrorBox').classList.remove('hidden'); }
        else if (st.phase === 'cancelled') { finishUpdateUi(); toast('Update cancelled'); }
      } catch (err) { finishUpdateUi(); $('updErrorBox').textContent = err.message; $('updErrorBox').classList.remove('hidden'); }
    }, 150);
  }
  async function pickDatabase() {
    try {
      const res = await api('pick_database');
      if (res.ok && res.stats) {
        state.stats = res.stats; $('dbErrorModal').classList.add('hidden');
        await loadHubMetrics(); updateBadges(); populateFilterDropdowns(); rerenderCurrentView();
        toast(`${fmtInt(res.stats.total_drugs)} drugs loaded`, 'success');
      }
    } catch (err) { toast(err.message, true); }
  }
  async function loadHubMetrics() {
    if (!state.stats) return;
    try { state.hub = await api('hub_metrics'); } catch (_) { state.hub = null; }
  }

  // --- Filter Helpers ---
  function syncStatusChips() {
    document.querySelectorAll('.chip-group .filter-chip').forEach((c) => c.classList.toggle('active', c.dataset.status === state.priceStatus));
  }
  function resetFiltersSilent() {
    state.query = ''; state.mode = 'smart'; state.sort = 'relevance'; state.letter = 'all';
    state.priceMin = null; state.priceMax = null; state.market = ''; state.formCategory = '';
    state.companyFilter = ''; state.pharmaFilter = ''; state.pharmaAny = null; state.pharmaAnyLabel = '';
    state.priceStatus = 'all'; state.hasMonograph = false; state.offset = 0;
    $('searchInput').value = ''; $('searchMode').value = 'smart'; $('sortSelect').value = 'relevance';
    $('priceMin').value = ''; $('priceMax').value = ''; $('filterMarket').value = ''; $('filterForm').value = '';
    $('btnToggleMonograph').setAttribute('aria-pressed', 'false');
    syncStatusChips(); updateDrugsAlphaUI();
  }

  // --- Event Binding ---
  function bindEvents() {
    document.querySelectorAll('.rail-item').forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.view)));
    document.querySelectorAll('.mnav-item[data-mview]').forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.mview)));
    $('brandHome').addEventListener('click', () => setView('dashboard'));
    $('btnRailRecent').addEventListener('click', () => setView('history'));
    $('btnOpenPalette').addEventListener('click', openPalette);
    $('btnTopPalette').addEventListener('click', openPalette);
    $('btnTheme').addEventListener('click', toggleTheme);

    // Profile Popover
    $('btnProfileMenu').addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('profilePopover');
      const hidden = pop.classList.toggle('hidden');
      $('btnProfileMenu').setAttribute('aria-expanded', String(!hidden));
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.rail-profile-wrap')) {
        $('profilePopover')?.classList.add('hidden');
        $('btnProfileMenu')?.setAttribute('aria-expanded', 'false');
      }
    });
    document.querySelectorAll('[data-pop-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.popView)));
    $('btnOpenCompare').addEventListener('click', () => { $('profilePopover').classList.add('hidden'); openCompareModal(); });
    $('btnLang').addEventListener('click', () => { $('profilePopover').classList.add('hidden'); toggleLang(); });
    $('btnTopLang').addEventListener('click', toggleLang);
    $('btnDensity').addEventListener('click', () => { $('profilePopover').classList.add('hidden'); toggleDensity(); });
    $('btnPickDb').addEventListener('click', () => { $('profilePopover').classList.add('hidden'); pickDatabase(); });
    $('btnShortcuts').addEventListener('click', () => { $('profilePopover').classList.add('hidden'); $('shortcutsModal').classList.remove('hidden'); });

    // Mobile Sheet
    $('btnMobileMore').addEventListener('click', () => $('mobileMoreSheet').classList.remove('hidden'));
    document.querySelectorAll('[data-sheet-view]').forEach((b) => b.addEventListener('click', () => { $('mobileMoreSheet').classList.add('hidden'); setView(b.dataset.sheetView); }));
    $('sheetLang').addEventListener('click', () => { $('mobileMoreSheet').classList.add('hidden'); toggleLang(); });
    $('sheetTheme').addEventListener('click', () => { $('mobileMoreSheet').classList.add('hidden'); toggleTheme(); });

    // Compare / Updater / Error Modals
    $('btnClearCompare').addEventListener('click', () => {
      state.compareIds = []; updateBadges(); rerenderCurrentView(); $('compareModal').classList.add('hidden');
    });
    $('btnInsightsUpdate')?.addEventListener('click', openUpdateModal);
    $('btnErrorLocate').addEventListener('click', pickDatabase);
    $('btnErrorUpdate').addEventListener('click', openUpdateModal);
    $('btnCheckUpdate').addEventListener('click', checkServerUpdate);
    $('btnStartUpdate').addEventListener('click', startServerUpdate);
    $('btnCancelUpdate').addEventListener('click', async () => { try { await api('cancel_update'); } catch (_) { /* ignore */ } });
    $('btnReloadDb')?.addEventListener('click', async () => {
      try {
        const res = await api('reload_database');
        if (res.stats) { state.stats = res.stats; await loadHubMetrics(); updateBadges(); populateFilterDropdowns(); renderInsights(); toast('Database reloaded', 'success'); }
      } catch (err) { toast(err.message, true); }
    });

    // Global Search Input
    const searchInput = $('searchInput');
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      if (state.view !== 'search' && state.view !== 'favorites' && state.view !== 'history') setView('search');
      else scheduleSearch();
      scheduleAutocomplete();
    });
    searchInput.addEventListener('blur', () => setTimeout(closeAutocomplete, 140));
    searchInput.addEventListener('keydown', (e) => {
      if (state.acItems.length) {
        if (e.key === 'ArrowDown') { e.preventDefault(); state.acIndex = (state.acIndex + 1) % state.acItems.length; renderAutocomplete(); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); state.acIndex = (state.acIndex - 1 + state.acItems.length) % state.acItems.length; renderAutocomplete(); return; }
        if (e.key === 'Enter' && state.acIndex >= 0) { e.preventDefault(); applyAutocompleteItem(state.acItems[state.acIndex], false); return; }
      }
      if (e.key === 'Escape') closeAutocomplete();
      if (e.key === 'Enter') { closeAutocomplete(); state.offset = 0; runSearch(); }
    });
    $('btnClearSearch').addEventListener('click', () => { state.query = ''; searchInput.value = ''; closeAutocomplete(); searchInput.focus(); state.offset = 0; runSearch(); });

    // Filters
    $('searchMode').addEventListener('change', (e) => { state.mode = e.target.value; scheduleSearch(); });
    $('sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; state.offset = 0; runSearch(); });
    $('filterMarket').addEventListener('change', (e) => { state.market = e.target.value; state.offset = 0; runSearch(); });
    $('filterForm').addEventListener('change', (e) => { state.formCategory = e.target.value; state.offset = 0; runSearch(); });
    $('priceMin').addEventListener('input', (e) => { const v = e.target.value.trim(); state.priceMin = v === '' ? null : Math.max(0, Number(v)); scheduleSearch(); });
    $('priceMax').addEventListener('input', (e) => { const v = e.target.value.trim(); state.priceMax = v === '' ? null : Math.max(0, Number(v)); scheduleSearch(); });
    document.querySelectorAll('.chip-group .filter-chip').forEach((btn) => btn.addEventListener('click', () => { state.priceStatus = btn.dataset.status; syncStatusChips(); state.offset = 0; runSearch(); }));
    $('btnToggleMonograph').addEventListener('click', (e) => { state.hasMonograph = !state.hasMonograph; e.currentTarget.setAttribute('aria-pressed', String(state.hasMonograph)); state.offset = 0; runSearch(); });
    $('btnResetFilters').addEventListener('click', () => { resetFiltersSilent(); runSearch(); });
    document.querySelectorAll('.drug-table thead th.sortable').forEach((th) => th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (k === 'name_asc') state.sort = state.sort === 'name_asc' ? 'name_desc' : 'name_asc';
      else if (k === 'price_asc') state.sort = state.sort === 'price_asc' ? 'price_desc' : 'price_asc';
      else state.sort = k;
      $('sortSelect').value = state.sort; state.offset = 0; runSearch();
    }));
    $('btnPrevPage').addEventListener('click', () => { state.offset = Math.max(0, state.offset - PAGE_SIZE); runSearch(); $('tableScroll').scrollTop = 0; });
    $('btnNextPage').addEventListener('click', () => { if (state.offset + PAGE_SIZE < state.total) { state.offset += PAGE_SIZE; runSearch(); $('tableScroll').scrollTop = 0; } });

    $('btnExportCsv').addEventListener('click', doExportCsv);
    $('btnSaveSearch').addEventListener('click', openSaveSearchModal);
    $('btnNewSavedSearch').addEventListener('click', openSaveSearchModal);
    $('saveSearchForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('save_search', { name: $('saveSearchName').value, query: state.query, mode: state.mode, market: state.market || null, form_category: state.formCategory || null, price_min: state.priceMin, price_max: state.priceMax });
        state.user.saved_searches = res.saved_searches || []; updateBadges(); $('saveSearchModal').classList.add('hidden');
        if (state.view === 'saved') renderSavedSearches(); toast('Search preset saved', 'success');
      } catch (err) { toast(err.message, true); }
    });

    $('genericsSearch').addEventListener('input', (e) => { state.genericsQuery = e.target.value; clearTimeout(genericsTimer); genericsTimer = setTimeout(() => loadGenerics(false), 120); });
    $('btnGenericsMore').addEventListener('click', () => loadGenerics(true));
    $('pharmaSearch').addEventListener('input', (e) => { state.pharmaQuery = e.target.value; clearTimeout(pharmaTimer); pharmaTimer = setTimeout(() => { state.pharmaShown = 60; if (state.pharmaAll) renderPharmaGrid(); else loadPharma(false); }, 100); });
    $('btnPharmaMore').addEventListener('click', () => loadPharma(true));
    $('companySearch').addEventListener('input', (e) => { state.companyQuery = e.target.value; clearTimeout(companyTimer); companyTimer = setTimeout(() => loadCompanies(false), 120); });
    $('btnCompanyMore').addEventListener('click', () => loadCompanies(true));

    // Command Palette
    const palIn = $('paletteInput');
    palIn.addEventListener('input', () => updatePalette(palIn.value));
    palIn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); state.paletteIndex = (state.paletteIndex + 1) % Math.max(1, state.paletteItems.length); renderPalette(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); state.paletteIndex = (state.paletteIndex - 1 + state.paletteItems.length) % Math.max(1, state.paletteItems.length); renderPalette(); }
      else if (e.key === 'Enter' && state.paletteItems[state.paletteIndex]) { e.preventDefault(); $('paletteModal').classList.add('hidden'); state.paletteItems[state.paletteIndex].run(); }
    });

    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => $(b.dataset.close).classList.add('hidden')));
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      if (bd.id !== 'dbErrorModal') bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); });
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); const tgt = state.view === 'dashboard' && $('hubSearchInput') ? $('hubSearchInput') : $('searchInput'); tgt.focus(); tgt.select(); return; }
      if (e.key === 'Escape') {
        const anyModal = [...document.querySelectorAll('.modal-backdrop:not(#dbErrorModal)')].some((m) => !m.classList.contains('hidden'));
        if (anyModal) document.querySelectorAll('.modal-backdrop:not(#dbErrorModal)').forEach((m) => m.classList.add('hidden'));
        else if (state.view === 'drug') setView(state.prevView === 'drug' ? 'search' : state.prevView);
        $('profilePopover')?.classList.add('hidden');
        closeAutocomplete(); closeHubAutocomplete();
        return;
      }
      if (inInput) return;
      const k = e.key.toLowerCase();
      if (e.key === '/') { e.preventDefault(); const tgt = state.view === 'dashboard' && $('hubSearchInput') ? $('hubSearchInput') : $('searchInput'); tgt.focus(); }
      else if (e.key === '?') $('shortcutsModal').classList.remove('hidden');
      else if (k === 'd') toggleTheme();
      else if (k === 'l') toggleLang();
      else if (k === 'e' && state.detail) { if (state.view === 'drug') setView(state.prevView === 'drug' ? 'search' : state.prevView); else setView('drug'); }
      else if (k === 'f' && state.selectedId !== null) toggleFavorite(state.selectedId);
      else if (k === 's' && state.detail) { state.inspTab = 'similars'; if (state.view === 'drug') document.getElementById('full-similars')?.scrollIntoView({ behavior: 'smooth' }); else renderInspector(); }
      else if (k === 'a' && state.detail) { state.inspTab = 'alternatives'; if (state.view === 'drug') document.getElementById('full-alternatives')?.scrollIntoView({ behavior: 'smooth' }); else renderInspector(); }
      else if (k === 'c' && state.detail) copyDrugSummary(state.detail);
      else if (k === 'p' && state.detail) window.print();
      else if (e.key === 'ArrowDown' && state.items.length && (state.view === 'search' || state.view === 'favorites' || state.view === 'history')) {
        e.preventDefault(); selectDrug(state.items[Math.min(state.items.length - 1, state.selectedIndex + 1)].id, Math.min(state.items.length - 1, state.selectedIndex + 1));
      } else if (e.key === 'ArrowUp' && state.items.length && (state.view === 'search' || state.view === 'favorites' || state.view === 'history')) {
        e.preventDefault(); selectDrug(state.items[Math.max(0, state.selectedIndex - 1)].id, Math.max(0, state.selectedIndex - 1));
      }
    });
  }

  // --- Bootstrap ---
  async function init() {
    loadWebFontsNonBlocking();
    bindEvents();
    if (window.innerWidth <= 980) $('inspector').classList.add('mobile-hidden');
    renderDashboard();
    try {
      const res = await api('init');
      if (res.update_url) state.updateUrl = res.update_url;
      if (res.user) state.user = { ...state.user, ...res.user, prefs: { ...state.user.prefs, ...(res.user.prefs || {}) } };
      applyPrefs();
      if (res.stats) {
        state.stats = res.stats;
        populateFilterDropdowns();
        await loadHubMetrics();
        updateBadges();
        renderDashboard();
      } else {
        updateBadges();
        $('dbErrorText').textContent = res.error || 'Could not load database.';
        $('dbErrorModal').classList.remove('hidden');
      }
    } catch (err) {
      toast(`Startup error: ${err.message}`, true);
    }
  }

  init();
})();
