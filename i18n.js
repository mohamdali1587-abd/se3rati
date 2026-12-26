/* اعرف جسمك — التبديل بين العربي والإنجليزي */
window.I18N = (function () {
  'use strict';
  var LKEY = 'se3rati.lang.v1';
  var lang = 'ar';
  try { var s = localStorage.getItem(LKEY); if (s === 'en' || s === 'ar') lang = s; } catch (e) { }

  var D = {
    ar: {
      'brand.name': 'اعرف جسمك', 'brand.sub': 'متابع السعرات والماكروز',
      'unit.kcal': 'سعرة', 'unit.g': 'جم',
      'macro.p': 'بروتين', 'macro.c': 'كارب', 'macro.f': 'دهون',
      'goal.cut': 'خفض −15%', 'goal.keep': 'محافظة', 'goal.bulk': 'زيادة +10%',
      'calc.pk': 'بروتين (غ/كجم)', 'calc.fk': 'دهون (غ/كجم)',
      'acad.open': 'اقرا القسم', 'acad.take': 'الخلاصة', 'acad.quiz': 'اختبر نفسك',
      'acad.book': 'فصل الكتاب', 'acad.back': 'رجوع',
      'acad.disc': 'المحتوى ده تثقيفي ومبني على مبادئ معروفة في التغذية، ومش تشخيص ولا علاج. لو عندك مرض مزمن أو بتاخد أدوية أو حامل أو بترضع، راجع دكاترك الأول.',
      'hero.pill': 'منصة تعليمية وتطبيق عملي للتغذية',
      'hero.h1a': 'اعرف رقمك.', 'hero.h1b': 'وابني نظامك عليه.',
      'hero.sub': 'دليل تغذية كامل، حاسبة على بياناتك، وقاعدة أكل مصري بأكتر من ١٢٠ صنف. تتعلم المبدأ الأول، وبعدها تاخد قرارك بالرقم مش بالتخمين.',
      'hero.cta1': 'احسب احتياجك', 'hero.cta2': 'افتح الدليل',
      'meta.pages': '١٠ فصول · ٣٧ صفحة', 'meta.foods': '١٢٠+ صنف', 'meta.lang': 'عربي وإنجليزي',
      'hcalc.title': 'لوحة سعراتك', 'hcalc.lb': 'احتياجك اليومي التقديري',
      'hcalc.b1': 'حرق أساسي', 'hcalc.b2': 'هدف اليوم', 'hcalc.more': 'افتح الحاسبة بالتفصيل',
      'home.panel': 'سجل النهاردة', 'home.left': 'فاضل من هدفك',
      'home.go': 'افتح سجل اليوم', 'home.note': 'الرقم ده تقديري، وبيتظبط على بياناتك لما تحسب احتياجك.',
      'acad.title': 'المعرفة قبل النظام الغذائي',
      'acad.sub': 'افهم المبدأ الأول، وبعدها استخدم الأدوات. كل موضوع هنا فصل كامل من كتاب «التغذية من الأول».',
      'acad.read': 'اقرا الفصل',
      'acad.energy.t': 'ميزان الطاقة',
      'acad.energy.d': 'السعرات الداخلة والخارجة، وإزاي النشاط والتكيّف بيغيّروا الرقم اللي بتشوفه على الميزان.',
      'acad.bmr.t': 'BMR وTDEE',
      'acad.bmr.d': 'الفرق بين حرقك في الراحة واحتياجك اليومي، ومنه يطلع هدفك بالسعرات.',
      'acad.macros.t': 'المغذيات الكبرى',
      'acad.macros.d': 'البروتين والكارب والدهون: كل واحد بيعمل إيه، وكم تحتاجه، وإزاي تتوزّع.',
      'acad.systems.t': 'أنظمة التغذية',
      'acad.systems.d': 'Low Carb، الكيتو، Carb Cycling، والكارنيفور: مين يناسبه إيه وإزاي ينفّذه.',
      'acad.vitamins.t': 'الفيتامينات والمعادن',
      'acad.vitamins.d': 'العناصر الدقيقة اللي بتفرق، والترطيب والإلكتروليتات.',
      'acad.lesson.calories': 'السعرات: رقمك الحقيقي',
      'acad.lesson.macros': 'الماكروز',
      'acad.lesson.lowcarb': 'Low Carb',
      'acad.lesson.keto': 'الكيتو',
      'acad.lesson.carbcycling': 'Carb Cycling',
      'acad.lesson.carnivore': 'الكارنيفور',
      'acad.lesson.vitamins': 'الفيتامينات والمياه',
      'tools.title': 'أدواتك',
      'tool.calc.t': 'حاسبة احتياجك', 'tool.calc.d': 'بياناتك كاملة: النشاط والهدف، وحرقك وماكروزك.',
      'tool.food.t': 'قاعدة الأكل', 'tool.food.d': '١٢٠+ صنف بقيم لكل ١٠٠ جرام، وتسجيل يومك.',
      'tool.today.t': 'سجل اليوم', 'tool.today.d': 'اللي أكلته النهاردة وإجمالي السعرات.',
      'food.title': 'دليل الأطعمة',
      'food.sub': 'قاعدة أكل بقيم لكل ١٠٠ جرام، مصري وعالمي. تختار الصنف، تحدد الكمية، والتطبيق يحسب السعرات والماكروز.',
      'food.all': 'افتح قاعدة الأكل كاملة', 'food.per100': 'لكل ١٠٠ جم',
      'foot.note': 'الأرقام تقديرية بمعادلة Mifflin-St Jeor، ومش بديل عن دكتور أو أخصائي تغذية. لو عندك مرض مزمن أو بتاخد أدوية أو حامل أو بترضع، راجع دكاترك الأول.',
      'foot.about': 'عن التطبيق', 'foot.pdf': 'نسخة PDF من الكتاب',
      'today.title': 'النهاردة', 'today.of': 'من', 'today.eaten': 'اللي اتاكل', 'today.add': 'ضيف أكل',
      'today.left': 'فاضل', 'today.over': 'عدّيت الهدف بـ',
      'today.empty': 'لسه مسجلتش حاجة النهاردة.<br>دوس «ضيف أكل» واختار اللي أكلته.',
      'today.hint': '<div>الأرقام دي على هدف <b>2,000 سعرة</b> لحد ما تحسب هدفك. افتح تبويب <b>«حسابي»</b> ودخّل وزنك وطولك وسنك، والهدف والماكروز هيتظبطوا عليك.</div>',
      'count.one': 'صنف واحد', 'count.two': 'صنفين',
      'add.title': 'ضيف أكل', 'add.search': 'دوّر: فول، فراخ، رز، بيض…',
      'add.recents': 'اللي بتاكله كتير', 'add.all': 'كل الأكل',
      'add.empty': 'مفيش أكل بالاسم ده.<br>جرّب كلمة تانية أو اختار قسم من فوق.',
      'calc.title': 'احتياجك اليومي', 'calc.sex': 'النوع', 'calc.male': 'راجل', 'calc.female': 'ست',
      'calc.age': 'السن (سنة)', 'calc.weight': 'الوزن (كجم)', 'calc.height': 'الطول (سم)',
      'calc.act': 'مستوى الحركة في اليوم', 'calc.goal': 'الهدف',
      'calc.bmr': 'الحرق الأساسي', 'calc.tdee': 'احتياجك اليومي', 'calc.goalday': 'هدفك اليومي',
      'calc.save': 'استخدم الأرقام دي',
      'calc.note': 'الأرقام تقديرية بمعادلة Mifflin-St Jeor، ومش بديل عن دكتور أو أخصائي تغذية. لو عندك مرض أو بتاخد دوا، ارجع لطبيبك.',
      'act.1': 'قاعد معظم اليوم', 'act.2': 'حركة خفيفة · تمرين يومين في الأسبوع',
      'act.3': 'متوسط · تمرين 4 أيام في الأسبوع', 'act.4': 'عالي · تمرين 6 أيام في الأسبوع',
      'act.5': 'عالي جداً · شغل بدني وتمرين يومي',
      'guide.back': 'الدليل',
      'tab.home': 'الرئيسية', 'tab.today': 'اليوم', 'tab.add': 'ضيف', 'tab.calc': 'حسابي', 'tab.guide': 'الدليل',
      'tab.progress': 'التقدم', 'common.back': 'رجوع',
      'pwa.inst': 'ثبّت اعرف جسمك على شاشتك وافتحه زي أي تطبيق', 'pwa.btn': 'تثبيت', 'pwa.off': 'أنت أوفلاين دلوقتي. اللي بتسجله بيتحفظ على جهازك، وهيتزامن أول ما النت يرجع.', 'pwa.ios': 'على آيفون: من سفاري اضغط زر المشاركة ← «إضافة إلى الشاشة الرئيسية».',
      'tab.pricing': 'الأسعار', 'unit.egp': 'جنيه',
      'price.title': 'اختار خطتك', 'price.sub': 'سعر واحد، ومفيش تجديد تلقائي. الدفع بيتأكد معانا على الواتساب، والتفعيل بيتم بعد التأكيد.',
      'price.founders.tag': 'عرض المؤسسين · أول ١٠ مشتركين بس', 'price.founders.name': 'المؤسسين',
      'price.basic.name': 'السعر العادي', 'price.founders.after': 'بعد ما الأماكن العشرة تخلص، السعر العادي ٧٩٩ جنيه', 'price.pro.name': 'المنصة + تقييم فردي', 'price.pro.tag': 'أماكن محدودة شهريًا',
      'price.term': 'وصول لمدة سنة', 'price.pay.h': 'الدفع', 'price.pay.n': 'إنستاباي أو فودافون كاش على', 'price.pay.f': 'بعد التحويل ابعتلنا على الواتساب، وبنأكد الدفع وبنفعّل الكود.', 'price.pro.note': 'تقييم فردي + متابعة من الكوتش',
      'price.f1': 'الأكاديمية كاملة: ٦ أقسام و٢٣ سؤال', 'price.f2': 'الحاسبة: سعراتك وماكروزك بمعادلة Mifflin–St Jeor',
      'price.f3': 'دليل الأطعمة: ١٢٢ صنف بسعراتهم', 'price.f4': 'سجل الوجبات اليومي ومجموع اليوم',
      'price.f5': 'متابعة التقدم: وزن ومحيط وسط ورسمين بيانيين', 'price.f6': 'كتاب ٣٧ صفحة + نسخة PDF للتحميل',
      'price.f7': 'عربي وإنجليزي',
      'price.p1': 'كل اللي في السعر العادي', 'price.p2': 'تقييم فردي لبياناتك وأهدافك',
      'price.p3': 'خطة مكتوبة على أرقامك', 'price.p4': 'مراجعة واحدة بعد أسبوعين',
      'price.cta': 'اطلب على واتساب',
      'lock.title': 'المحتوى ده للمشتركين', 'lock.sub': 'اشترك وافتح الأكاديمية وسجل الوجبات ومتابعة التقدم. الحاسبة ودليل الأطعمة مفتوحين لأي حد من غير كود.', 'lock.cta': 'شوف الخطط والأسعار', 'lock.code': 'عندي كود، فعّله', 'lock.close': 'رجوع',
      'ord.title': 'اطلب من هنا', 'ord.sub': 'املأ البيانات وحمّل صورة الإيصال، وهنراجع الطلب ونتواصل معاك على الواتساب.', 'ord.name': 'الاسم', 'ord.phone': 'رقم الموبايل / واتساب', 'ord.plan': 'الخطة', 'ord.plan1': 'عرض المؤسسين — ٣٩٩ جنيه', 'ord.plan2': 'السعر العادي — ٧٩٩ جنيه', 'ord.tx': 'رقم العملية أو مرجع التحويل (اختياري)', 'ord.receipt': 'صورة الإيصال (JPG أو PNG أو WEBP أو PDF، لحد ٥ ميجا)', 'ord.notes': 'ملاحظات (اختياري)', 'ord.send': 'أرسل الطلب', 'ord.ok': 'وصلنا طلبك، هنراجعه ونتواصل معاك على الواتساب.', 'ord.e.name': 'اكتب اسمك.', 'ord.e.phone': 'اكتب رقم موبايل صحيح.', 'ord.e.file': 'لازم تحمّل صورة الإيصال.', 'ord.e.size': 'حجم الملف أكبر من ٥ ميجا.', 'ord.e.type': 'الملف لازم يكون صورة أو PDF.', 'ord.e.net': 'حصلت مشكلة في الإرسال. جرّب تاني أو ابعتلنا على الواتساب.', 'ord.sending': 'بيتبعت…',
      'price.svc': 'خدمة عملاء معاك خطوة بخطوة على الواتساب، وبياناتك في حسابك محدش بيشوفها غيرك.', 'price.disc': 'الأسعار نهائية وبتتدفع مرة واحدة. مفيش بوابة دفع في التطبيق: بتبعتلنا على الواتساب وبنأكد الدفع معاك قبل ما الكود يتفعّل.',
      'price.wa': 'أهلاً، عايز أشترك في خطة', 'price.wa2': 'بسعر', 'price.wa3': 'جنيه. اسمي:',
      'acc.signed': 'مسجل دخول', 'acc.out': 'خروج', 'auth.e.confirm': 'اتعمل الحساب. افتح الإيميل وأكّده وبعدها ادخل.', 'auth.e.generic': 'حصلت مشكلة، جرّب تاني.', 'auth.e.offline': 'مفيش اتصال بالسيرفر دلوقتي.',
      'prog.title': 'متابعة التقدم', 'prog.sub': 'سجّل وزنك ومحيط وسطك مرة في الأسبوع، وشوف الاتجاه على المدى الطويل. الرقم اللي بيتحرك ببطء وثبات هو اللي بيفرق.',
      'prog.weight': 'الوزن (كجم)', 'prog.waist': 'محيط الوسط (سم)', 'prog.date': 'التاريخ',
      'prog.note': 'ملاحظة (اختياري)', 'prog.notePh': 'طاقة أحسن، نوم قليل، التزام ضعيف…',
      'prog.save': 'سجّل القراءة', 'prog.saved': 'اتسجلت', 'prog.del': 'امسح',
      'prog.empty': 'لسه مفيش قراءات. أول قراءة بتتحسب من النهاردة.', 'prog.need': 'اكتب الوزن أو محيط الوسط الأول.',
      'prog.from': 'من', 'prog.to': 'ل', 'prog.total': 'الإجمالي',
      'auth.title': 'حسابك في اعرف جسمك', 'auth.sub': 'سجّل دخولك عشان يومك وأرقامك وتقدمك يفضلوا محفوظين ليك، وتكمل من أي جهاز.',
      'auth.signin': 'دخول', 'auth.signup': 'حساب جديد', 'auth.name': 'اسمك', 'auth.pass': 'كلمة السر (٦ حروف على الأقل)',
      'auth.skip': 'كمّل من غير حساب', 'auth.note': 'بياناتك محفوظة على الجهاز ده في النسخة الحالية، والحساب على السيرفر هيتفعّل قريب.',
      'auth.e.email': 'اكتب إيميل صحيح.', 'auth.e.pass': 'كلمة السر لازم ٦ حروف على الأقل.', 'auth.e.exists': 'الإيميل ده متسجل قبل كده. جرّب تدخل.',
      'auth.e.invalid': 'الإيميل أو كلمة السر مش صح.', 'auth.hi': 'أهلاً',
      'auth.forgot': 'نسيت كلمة السر؟', 'auth.reset.sent': 'لو فيه حساب بالإيميل ده، رابط إعادة التعيين في الطريق. بص في الإنبوكس والسبام.',
      'np.title': 'كلمة سر جديدة', 'np.sub': 'اكتب كلمة السر الجديدة لحسابك، وبعدها ادخل بيها عادي.',
      'np.pass': 'كلمة السر (٨ حروف على الأقل)', 'np.pass2': 'اكتبها تاني', 'np.btn': 'حفظ',
      'np.ok': 'تمام، كلمة السر اتغيرت. تقدر تدخل بيها.', 'np.e.short': 'كلمة السر لازم ٨ حروف أو أرقام على الأقل.',
      'np.e.match': 'الكلمتين مش زي بعض.', 'np.e.generic': 'حصلت مشكلة، جرّب تاني.', 'np.e.offline': 'مفيش اتصال بالسيرفر دلوقتي.',
      'intro.title': 'اعرف جسمك',
      'intro.sub': 'دليل التغذية من الأول + حاسبة السعرات + قاعدة أكل مصري. حاجة واحدة في مكان واحد.',
      'intro.i1': '<b>الدليل</b> — عشرة فصول وملحق: السعرات، الماكروز، Low Carb، الكيتو، Carb Cycling، الكارنيفور، الفيتامينات والمياه، الغلطات، الوجبة الحرة، ومن الأرقام لخطة.',
      'intro.i2': '<b>الحاسبة</b> — وزنك وطولك وسنك ومستوى حركتك، وتطلعلك حرقك واحتياجك اليومي وماكروزك.',
      'intro.i3': '<b>قاعدة الأكل</b> — أكتر من <span class="num">120</span> صنف مصري وعالمي بسعراتهم. تسجّل يومك وتشوف الإجمالي.',
      'intro.note': 'الأرقام كلها تقديرية بمعادلات معروفة، ومش بديل عن دكتور أو أخصائي تغذية. لو عندك مرض مزمن أو بتاخد أدوية أو حامل أو بترضع، راجع دكاترك الأول.',
      'intro.go': 'ابدأ', 'intro.guide': 'افتح الدليل',
      'gate.title': 'كود الدخول',
      'gate.sub': 'اكتب الكود اللي وصلك مع المنتج. الكود بيشتغل على موبايل واحد.',
      'gate.btn': 'دخول', 'gate.help': 'لو الكود مش شغال، أو نسيت كودك، كلّمنا على الواتساب.',
      'sheet.g': 'بالجرام', 'sheet.s': 'بالحصة', 'sheet.save': 'ضيف لليوم', 'sheet.del': 'امسح من اليوم',
      'toast.qty': 'اكتب كمية أكبر من صفر', 'toast.edited': 'اتعدّل', 'toast.added': 'اتضاف لليوم',
      'toast.deleted': 'اتمسح', 'toast.goal': 'هدفك اليومي اتظبط', 'toast.needAll': 'كمّل السن والوزن والطول الأول',
      'confirm.del': 'تمسح «', 'confirm.del2': '» من يوم النهاردة؟',
      'cat.الكل': 'الكل', 'cat.مصري': 'مصري', 'cat.بروتين': 'بروتين', 'cat.نشويات': 'نشويات',
      'cat.خضار وفاكهة': 'خضار وفاكهة', 'cat.ألبان': 'ألبان', 'cat.مكسرات وزيوت': 'مكسرات وزيوت',
      'cat.مشروبات': 'مشروبات', 'cat.عالمي': 'عالمي',
      'guide.download': 'نزّل نسخة PDF',
      'guide.pdfnote': 'النسخة دي فيها كل الفصول العشرة والملحق، وبتتحدث لوحدها لو حصل تعديل.',
      'guide.about': 'عن التطبيق',
      'guide.progress': 'قريت', 'guide.of': 'من', 'guide.notstarted': 'لسه ما بدأتش',
      'guide.soon': 'قريب', 'guide.prev': 'الفصل اللي فات', 'guide.next': 'الفصل اللي جاي',
      'guide.done': 'علّم إنه اتقرا', 'guide.doneon': 'اتقرا ✓', 'guide.appendix': 'ملحق',
      'guide.enbody': '',
      'meal.b': 'الفطار', 'meal.l': 'الغدا', 'meal.d': 'العشا', 'meal.s': 'سناكس', 'meal.unspecified': 'غير محدد',
      'meal.add': 'ضيف', 'meal.edit': 'تعديل الوجبة', 'meal.nothing': 'لسه مفيش حاجة', 'meal.copyYest': 'زي امبارح', 'meal.copied': 'اتنقلت من امبارح',
      'home.today': 'النهاردة', 'home.yesterday': 'امبارح',
      'home.left': 'فاضل من هدفك', 'home.over': 'زيادة عن هدفك', 'home.eaten': 'اتاكل', 'home.goal': 'هدف اليوم',
      'home.noGoalTitle': 'لسه محددتش هدفك', 'home.noGoalSub': 'احسبه في ٣٠ ثانية', 'home.openCalc': 'افتح الحاسبة',
      'home.addFood': 'ضيف أكل', 'home.weight': 'وزنك وتقدمك', 'home.numbers': 'بياناتي وأرقامي',
      'home.guide': 'الدليل', 'home.chapters': '١٠ فصول',
      'rep.title': 'تقرير الأسبوع', 'rep.thisWeek': 'هذا الأسبوع', 'rep.lastWeek': 'الأسبوع اللي فات', 'rep.weekOf': 'أسبوع',
      'rep.calories': 'السعرات', 'rep.macros': 'الماكروز', 'rep.total': 'إجمالي السعرات', 'rep.avg': 'المتوسط اليومي',
      'rep.goal': 'الهدف', 'rep.logged': 'أيام مسجلة', 'rep.byMeal': 'توزيع السعرات على الوجبات', 'rep.share': 'النسبة',
      'rep.kcal': 'سعرات', 'rep.proteinAvg': 'متوسط البروتين في اليوم',
      'set.title': 'حسابي', 'set.sub': 'إعداداتك', 'set.active': 'اشتراك مفعّل', 'set.noCode': 'مفيش كود',
      'set.myData': 'بياناتي وأرقامي', 'set.targets': 'أهدافي وماكروزي', 'set.weightProg': 'وزني وتقدمي',
      'set.code': 'الكود والاشتراك', 'set.activate': 'فعّل الكود', 'set.lang': 'اللغة', 'set.reminders': 'تذكير الوجبات',
      'set.soon': 'قريب', 'set.soonToast': 'مش في النسخة دي لسه', 'set.about': 'عن التطبيق', 'set.logout': 'تسجيل الخروج',
      'set.back': 'رجوع لحسابي', 'guest': 'زائر', 'unit.kg': 'كجم', 'unit.cm': 'سم', 'common.delete': 'حذف',
      'err.saveFailed': 'متحفظش على السيرفر', 'err.refused': 'السيرفر رفض الحفظ',
      'err.offline': 'مفيش اتصال بالسيرفر', 'err.pending': 'فيه تعديلات لسه مترفعتش على السيرفر. سجلّك محفوظ على جهازك — دوس عشان نحاول تاني.',
      'err.stale': 'اتحفظ، بس فيه صفوف قديمة مترمتش — هتتشال مع الحفظ اللي بعده'
    },
    en: {
      'brand.name': 'Know Your Body', 'brand.sub': 'CALORIE & MACRO TRACKER',
      'unit.kcal': 'kcal', 'unit.g': 'g',
      'macro.p': 'Protein', 'macro.c': 'Carbs', 'macro.f': 'Fats',
      'goal.cut': 'Cut −15%', 'goal.keep': 'Maintain', 'goal.bulk': 'Bulk +10%',
      'calc.pk': 'Protein (g/kg)', 'calc.fk': 'Fat (g/kg)',
      'acad.open': 'Read the section', 'acad.take': 'Takeaway', 'acad.quiz': 'Check yourself',
      'acad.book': 'Book chapter', 'acad.back': 'Back',
      'acad.disc': 'This content is educational and based on established nutrition principles. It is not a diagnosis or a treatment. If you have a chronic condition, take medication, are pregnant or breastfeeding, ask your doctor first.',
      'hero.pill': 'A learning platform and a working nutrition tool',
      'hero.h1a': 'Know your number.', 'hero.h1b': 'Build your plan on it.',
      'hero.sub': 'A full nutrition book, a calculator built on your own data, and an Egyptian food database with 120+ items. Learn the principle first, then decide with numbers instead of guesses.',
      'hero.cta1': 'Calculate yours', 'hero.cta2': 'Open the book',
      'meta.pages': '10 chapters · 37 pages', 'meta.foods': '120+ foods', 'meta.lang': 'Arabic & English',
      'hcalc.title': 'Your calorie panel', 'hcalc.lb': 'Estimated daily requirement',
      'hcalc.b1': 'BMR', 'hcalc.b2': 'Daily target', 'hcalc.more': 'Open the full calculator',
      'home.panel': "Today's log", 'home.left': 'Left of your target',
      'home.go': "Open today's log", 'home.note': 'This figure is an estimate and follows your own data once you calculate your needs.',
      'acad.title': 'Knowledge before the diet',
      'acad.sub': 'Understand the principle first, then use the tools. Every topic here is a full chapter of the book.',
      'acad.read': 'Read the chapter',
      'acad.energy.t': 'Energy balance',
      'acad.energy.d': 'Energy in and out, and how activity and adaptation move the number you see on the scale.',
      'acad.bmr.t': 'BMR & TDEE',
      'acad.bmr.d': 'The difference between your resting burn and your daily requirement, and how your target comes out of it.',
      'acad.macros.t': 'Macronutrients',
      'acad.macros.d': 'Protein, carbs and fats: what each does, how much you need, and how to split them.',
      'acad.systems.t': 'Diet systems',
      'acad.systems.d': 'Low carb, keto, carb cycling and carnivore: who each suits and how to run it.',
      'acad.vitamins.t': 'Vitamins & minerals',
      'acad.vitamins.d': 'The micronutrients that matter, hydration and electrolytes.',
      'acad.lesson.calories': 'Calories: your real number',
      'acad.lesson.macros': 'Macros',
      'acad.lesson.lowcarb': 'Low carb',
      'acad.lesson.keto': 'Keto',
      'acad.lesson.carbcycling': 'Carb cycling',
      'acad.lesson.carnivore': 'Carnivore',
      'acad.lesson.vitamins': 'Vitamins & water',
      'tools.title': 'Your tools',
      'tool.calc.t': 'Needs calculator', 'tool.calc.d': 'Full inputs: activity and goal, your BMR, daily target and macros.',
      'tool.food.t': 'Food database', 'tool.food.d': '120+ items per 100 g, and logging your day.',
      'tool.today.t': "Today's log", 'tool.today.d': "What you ate today and the calorie total.",
      'food.title': 'Food guide',
      'food.sub': 'Values per 100 g, Egyptian and international. Pick the item, set the amount, and the app does the maths.',
      'food.all': 'Open the full food database', 'food.per100': 'per 100 g',
      'foot.note': 'Figures are estimates from the Mifflin-St Jeor equation and are not a substitute for a doctor or dietitian. If you have a chronic condition, take medication, are pregnant or breastfeeding, ask your doctor first.',
      'foot.about': 'About the app', 'foot.pdf': 'PDF of the book',
      'today.title': 'Today', 'today.of': 'of', 'today.eaten': 'What you ate', 'today.add': 'Add food',
      'today.left': 'Left', 'today.over': 'Over target by',
      'today.empty': 'Nothing logged today yet.<br>Tap “Add food” and pick what you ate.',
      'today.hint': '<div>These numbers assume a <b>2,000 kcal</b> target until you calculate yours. Open <b>“Calc”</b>, enter your weight, height and age, and your target and macros follow.</div>',
      'count.one': '1 item', 'count.two': '2 items',
      'add.title': 'Add food', 'add.search': 'Search: ful, chicken, rice, eggs…',
      'add.recents': 'You eat these often', 'add.all': 'All foods',
      'add.empty': 'No food matches that name.<br>Try another word or pick a category above.',
      'calc.title': 'Your daily needs', 'calc.sex': 'Sex', 'calc.male': 'Male', 'calc.female': 'Female',
      'calc.age': 'Age (years)', 'calc.weight': 'Weight (kg)', 'calc.height': 'Height (cm)',
      'calc.act': 'Daily activity level', 'calc.goal': 'Goal',
      'calc.bmr': 'BMR', 'calc.tdee': 'Daily requirement', 'calc.goalday': 'Your daily target',
      'calc.save': 'Use these numbers',
      'calc.note': 'Estimates use the Mifflin-St Jeor equation and are not a substitute for a doctor or dietitian. If you have a condition or take medication, ask your doctor.',
      'act.1': 'Mostly seated', 'act.2': 'Light · training 2 days a week',
      'act.3': 'Moderate · training 4 days a week', 'act.4': 'High · training 6 days a week',
      'act.5': 'Very high · physical job and daily training',
      'guide.back': 'The book',
      'tab.home': 'Home', 'tab.today': 'Today', 'tab.add': 'Add', 'tab.calc': 'Calc', 'tab.guide': 'Book',
      'tab.progress': 'Progress', 'common.back': 'Back',
      'pwa.inst': 'Install Know Your Body on your screen and open it like an app', 'pwa.btn': 'Install', 'pwa.off': 'You are offline. What you log is saved on your device and syncs when the connection is back.', 'pwa.ios': 'On iPhone: in Safari tap Share, then "Add to Home Screen".',
      'tab.pricing': 'Pricing', 'unit.egp': 'EGP',
      'price.title': 'Pick your plan', 'price.sub': 'One price, no auto-renewal. Payment is confirmed with us on WhatsApp, and access turns on after confirmation.',
      'price.founders.tag': 'Founders offer · first 10 members only', 'price.founders.name': 'Founders',
      'price.basic.name': 'Standard price', 'price.founders.after': 'Once the ten places are gone, the standard price is 799 EGP', 'price.pro.name': 'Platform + 1:1 assessment', 'price.pro.tag': 'Limited places each month',
      'price.term': 'One year of access', 'price.pay.h': 'Payment', 'price.pay.n': 'InstaPay or Vodafone Cash to', 'price.pay.f': 'After the transfer, message us on WhatsApp and we confirm payment and activate the code.', 'price.pro.note': 'A 1:1 assessment + coaching follow-up',
      'price.f1': 'Full academy: 6 sections, 23 questions', 'price.f2': 'Calculator: your calories and macros with Mifflin–St Jeor',
      'price.f3': 'Food guide: 122 items with calories', 'price.f4': 'Daily meal log and day total',
      'price.f5': 'Progress: weight, waist and two charts', 'price.f6': '37-page book + PDF download',
      'price.f7': 'Arabic and English',
      'price.p1': 'Everything in the standard price', 'price.p2': 'A 1:1 assessment of your data and goals',
      'price.p3': 'A written plan built on your numbers', 'price.p4': 'One follow-up review after two weeks',
      'price.cta': 'Order on WhatsApp',
      'lock.title': 'This content is for subscribers', 'lock.sub': 'Subscribe to open the academy, the daily meal log and progress tracking. The calculator and the food guide are open to everyone without a code.', 'lock.cta': 'See plans and pricing', 'lock.code': 'I have a code', 'lock.close': 'Back',
      'ord.title': 'Order here', 'ord.sub': 'Fill in your details and upload the transfer receipt; we review it and message you on WhatsApp.', 'ord.name': 'Name', 'ord.phone': 'Mobile / WhatsApp number', 'ord.plan': 'Plan', 'ord.plan1': 'Founders offer — 399 EGP', 'ord.plan2': 'Standard price — 799 EGP', 'ord.tx': 'Transaction or transfer reference (optional)', 'ord.receipt': 'Receipt image (JPG, PNG, WEBP or PDF, up to 5 MB)', 'ord.notes': 'Notes (optional)', 'ord.send': 'Send order', 'ord.ok': 'We received your order, we will review it and contact you on WhatsApp.', 'ord.e.name': 'Enter your name.', 'ord.e.phone': 'Enter a valid mobile number.', 'ord.e.file': 'Please upload the receipt image.', 'ord.e.size': 'The file is larger than 5 MB.', 'ord.e.type': 'The file must be an image or a PDF.', 'ord.e.net': 'Something went wrong. Try again or message us on WhatsApp.', 'ord.sending': 'Sending…',
      'price.svc': 'Customer support with you step by step on WhatsApp, and your data in your account is visible to nobody but you.', 'price.disc': 'Prices are final and paid once. There is no payment gateway in the app: you message us on WhatsApp and we confirm payment before access is turned on.',
      'price.wa': 'Hi, I want to subscribe to the', 'price.wa2': 'plan for', 'price.wa3': 'EGP. My name is:',
      'acc.signed': 'Signed in', 'acc.out': 'Sign out', 'auth.e.confirm': 'Account created. Confirm the email we sent, then sign in.', 'auth.e.generic': 'Something went wrong. Try again.', 'auth.e.offline': 'No connection to the server right now.',
      'prog.title': 'Progress', 'prog.sub': 'Log your weight and waist once a week and watch the long-term trend. The number that moves slowly and steadily is the one that matters.',
      'prog.weight': 'Weight (kg)', 'prog.waist': 'Waist (cm)', 'prog.date': 'Date',
      'prog.note': 'Note (optional)', 'prog.notePh': 'Better energy, poor sleep, weak adherence…',
      'prog.save': 'Save reading', 'prog.saved': 'Saved', 'prog.del': 'Delete',
      'prog.empty': 'No readings yet. Your first one starts today.', 'prog.need': 'Enter a weight or a waist measurement first.',
      'prog.from': 'From', 'prog.to': 'To', 'prog.total': 'Total',
      'auth.title': 'Your Know Your Body account', 'auth.sub': 'Sign in so your day, your numbers and your progress stay yours, and continue from any device.',
      'auth.signin': 'Sign in', 'auth.signup': 'New account', 'auth.name': 'Your name', 'auth.pass': 'Password (6 characters or more)',
      'auth.skip': 'Continue without an account', 'auth.note': 'Your data is saved on this device in this version. The server account turns on soon.',
      'auth.e.email': 'Enter a valid email.', 'auth.e.pass': 'Password must be at least 6 characters.', 'auth.e.exists': 'That email already has an account. Try signing in.',
      'auth.e.invalid': 'Email or password is incorrect.', 'auth.hi': 'Hi',
      'auth.forgot': 'Forgot your password?', 'auth.reset.sent': 'If an account exists for that email, a reset link is on its way. Check your inbox and spam.',
      'np.title': 'New password', 'np.sub': 'Set a new password for your account, then sign in with it.',
      'np.pass': 'Password (8 characters or more)', 'np.pass2': 'Type it again', 'np.btn': 'Save',
      'np.ok': 'Password changed. You can sign in with it now.', 'np.e.short': 'Password must be at least 8 characters.',
      'np.e.match': 'The two passwords do not match.', 'np.e.generic': 'Something went wrong. Try again.', 'np.e.offline': 'No connection to the server right now.',
      'intro.title': 'Know Your Body',
      'intro.sub': 'A nutrition book from scratch, a calorie calculator, and an Egyptian food database. One place.',
      'intro.i1': '<b>The book</b> — eleven chapters and an appendix: calories, macros, low carb, keto, carb cycling, carnivore, vitamins and water, common mistakes, the free meal, and from numbers to a plan.',
      'intro.i2': '<b>The calculator</b> — your weight, height, age and activity, giving your BMR, daily requirement and macros.',
      'intro.i3': '<b>The food database</b> — more than <span class="num">120</span> Egyptian and international items with their calories. Log your day and see the total.',
      'intro.note': 'All figures are estimates from established equations and are not a substitute for a doctor or dietitian. If you have a chronic condition, take medication, are pregnant or breastfeeding, ask your doctor first.',
      'intro.go': 'Start', 'intro.guide': 'Open the book',
      'gate.title': 'Access code',
      'gate.sub': 'Enter the code that came with the product. One code works on one phone.',
      'gate.btn': 'Enter', 'gate.help': "If the code doesn't work or you lost it, message us on WhatsApp.",
      'sheet.g': 'Grams', 'sheet.s': 'Servings', 'sheet.save': 'Add to today', 'sheet.del': 'Remove from today',
      'toast.qty': 'Enter an amount above zero', 'toast.edited': 'Updated', 'toast.added': 'Added to today',
      'toast.deleted': 'Removed', 'toast.goal': 'Your daily target is set', 'toast.needAll': 'Fill in age, weight and height first',
      'confirm.del': 'Remove “', 'confirm.del2': '” from today?',
      'cat.الكل': 'All', 'cat.مصري': 'Egyptian', 'cat.بروتين': 'Protein', 'cat.نشويات': 'Carbs',
      'cat.خضار وفاكهة': 'Veg & fruit', 'cat.ألبان': 'Dairy', 'cat.مكسرات وزيوت': 'Nuts & oils',
      'cat.مشروبات': 'Drinks', 'cat.عالمي': 'International',
      'guide.download': 'Download the PDF',
      'guide.pdfnote': 'The PDF holds all ten chapters and the appendix, and updates itself when the text changes.',
      'guide.about': 'About the app',
      'guide.progress': 'Read', 'guide.of': 'of', 'guide.notstarted': 'Not started yet',
      'guide.soon': 'soon', 'guide.prev': 'Previous chapter', 'guide.next': 'Next chapter',
      'guide.done': 'Mark as read', 'guide.doneon': 'Read ✓', 'guide.appendix': 'Appendix',
      'guide.enbody': 'Chapter text is in Arabic.',
      'meal.b': 'Breakfast', 'meal.l': 'Lunch', 'meal.d': 'Dinner', 'meal.s': 'Snacks', 'meal.unspecified': 'Not set',
      'meal.add': 'Add', 'meal.edit': 'Edit entry', 'meal.nothing': 'Nothing yet', 'meal.copyYest': 'Same as yesterday', 'meal.copied': 'Copied from yesterday',
      'home.today': 'Today', 'home.yesterday': 'Yesterday',
      'home.left': 'Left of your goal', 'home.over': 'Over your goal', 'home.eaten': 'Eaten', 'home.goal': 'Daily goal',
      'home.noGoalTitle': 'No target set yet', 'home.noGoalSub': 'Work it out in 30 seconds', 'home.openCalc': 'Open the calculator',
      'home.addFood': 'Add food', 'home.weight': 'Your weight and progress', 'home.numbers': 'My numbers',
      'home.guide': 'The guide', 'home.chapters': '10 chapters',
      'rep.title': 'Weekly report', 'rep.thisWeek': 'This week', 'rep.lastWeek': 'Last week', 'rep.weekOf': 'Week of',
      'rep.calories': 'Calories', 'rep.macros': 'Macros', 'rep.total': 'Total calories', 'rep.avg': 'Daily average',
      'rep.goal': 'Goal', 'rep.logged': 'Days logged', 'rep.byMeal': 'Calories by meal', 'rep.share': 'Share',
      'rep.kcal': 'kcal', 'rep.proteinAvg': 'Average protein per day',
      'set.title': 'My account', 'set.sub': 'Your settings', 'set.active': 'Subscription active', 'set.noCode': 'No code',
      'set.myData': 'My numbers', 'set.targets': 'My targets and macros', 'set.weightProg': 'My weight and progress',
      'set.code': 'Code and subscription', 'set.activate': 'Activate code', 'set.lang': 'Language', 'set.reminders': 'Meal reminders',
      'set.soon': 'Soon', 'set.soonToast': 'Not in this version yet', 'set.about': 'About the app', 'set.logout': 'Sign out',
      'set.back': 'Back to my account', 'guest': 'Guest', 'unit.kg': 'kg', 'unit.cm': 'cm', 'common.delete': 'Delete',
      'err.saveFailed': 'Not saved to the server', 'err.refused': 'the server refused the save',
      'err.offline': 'no connection to the server', 'err.pending': 'Some changes are not on the server yet. Your log is safe on this device — tap to retry.',
      'err.stale': 'Saved, but some old rows could not be removed — they will go with the next save'
    }
  };

  var CH_EN = {
    calories: { t: 'Calories: your real number', s: 'Resting burn, activity factor, maintenance, deficit and surplus, and how to adjust without breaking.' },
    macros: { t: 'Macros: protein, carbs, fats', s: 'What each macro does, how much you need, and how to split them.' },
    lowcarb: { t: 'Low carb', s: 'What it is, who it suits, and how to run it without losing muscle.' },
    keto: { t: 'Keto', s: 'Ketosis, the rules, the traps, and what to expect in the first weeks.' },
    carbcycling: { t: 'Carb cycling', s: 'High, medium and low days, and how to place them around training.' },
    carnivore: { t: 'Carnivore', s: 'What the evidence says, and what to watch for.' },
    vitamins: { t: 'Vitamins, minerals and water', s: 'The micronutrients that matter, hydration and electrolytes.' },
    mistakes: { t: 'Mistakes that break the diet', s: 'The repeated errors that stall progress even when the numbers are right.' },
    freemeal: { t: 'The free meal, done right', s: 'How to take it without undoing the week.' },
    plan: { t: 'From numbers to a plan', s: 'Turning your numbers into meals, training and a week you can keep.' },
    appendix: { t: 'Appendix: quick review table', s: 'One table to review the whole book before you start.' }
  };

  var ACAD = ['calories', 'macros', 'lowcarb', 'keto', 'vitamins', 'mistakes'];

  function T(k) {
    var d = D[lang] || D.ar;
    if (d[k] !== undefined) return d[k];
    if (D.ar[k] !== undefined) return D.ar[k];
    return k;
  }
  function get() { return lang; }
  function isEN() { return lang === 'en'; }

  function apply() {
    var html = document.documentElement;
    html.setAttribute('lang', lang === 'en' ? 'en' : 'ar');
    html.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-i18n');
      var v = T(k);
      if (v === k) continue;
      if (v.indexOf('<') > -1) els[i].innerHTML = v; else els[i].textContent = v;
    }
    var ph = document.querySelectorAll('[data-i18n-ph]');
    for (var j = 0; j < ph.length; j++) {
      ph[j].setAttribute('placeholder', T(ph[j].getAttribute('data-i18n-ph')));
    }
    var lic = document.getElementById('licBadge');
    if (lic && lic.getAttribute('data-name')) {
      var nm = lic.getAttribute('data-name');
      lic.textContent = lang === 'en' ? 'Licensed to ' + nm : 'نسخة لـ ' + nm;
    }
    var lbl = document.getElementById('langLbl');
    if (lbl) lbl.textContent = lang === 'en' ? 'ع' : 'EN';
    document.title = lang === 'en' ? 'Know Your Body — calorie tracker' : 'اعرف جسمك';
  }

  function set(l) {
    lang = (l === 'en') ? 'en' : 'ar';
    try { localStorage.setItem(LKEY, lang); } catch (e) { }
    apply();
    try { window.dispatchEvent(new Event('langchange')); } catch (e) { }
  }
  function toggle() { set(lang === 'en' ? 'ar' : 'en'); }

  function chapter(ch) {
    if (lang !== 'en') return { title: ch.title, sum: ch.sum };
    var e = CH_EN[ch.id];
    return e ? { title: e.t, sum: e.s } : { title: ch.title, sum: ch.sum };
  }

  function init() {
    apply();
    var b = document.getElementById('langBtn');
    if (b) b.addEventListener('click', toggle);
  }

  return { T: T, get: get, set: set, toggle: toggle, apply: apply, init: init, isEN: isEN, chapter: chapter, acad: ACAD };
})();
window.T = function (k) { return window.I18N ? window.I18N.T(k) : k; };


