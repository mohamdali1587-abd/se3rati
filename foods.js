/* قاعدة الأكل: كل القيم لكل 100 جرام. u = [اسم الحصة, وزن الحصة بالجرام] */
window.FOODS = [
  // ===== مصري =====
  {id:'ful', ar:'فول مدمس', en:'Ful medames', cat:'مصري', kcal:110, p:7.6, c:19, f:0.9, u:['طبق صغير',200], pop:1},
  {id:'ful_oil', ar:'فول بالزيت', en:'Ful with oil', cat:'مصري', kcal:165, p:7.8, c:17, f:8, u:['طبق صغير',200]},
  {id:'taameya', ar:'طعمية', en:'Falafel', cat:'مصري', kcal:330, p:13, c:32, f:18, u:['قرص',30], pop:1},
  {id:'koshari', ar:'كشري', en:'Koshari', cat:'مصري', kcal:175, p:6, c:30, f:3.5, u:['طبق',350], pop:1},
  {id:'baladi', ar:'عيش بلدي', en:'Baladi bread', cat:'مصري', kcal:265, p:8.6, c:53, f:1.2, u:['رغيف',90], pop:1},
  {id:'fino', ar:'عيش فينو', en:'Fino bread', cat:'مصري', kcal:275, p:8.5, c:55, f:1.5, u:['رغيف',60]},
  {id:'eish_sen', ar:'عيش سن', en:'Whole wheat baladi', cat:'مصري', kcal:247, p:9.5, c:45, f:1.5, u:['رغيف',90]},
  {id:'molokhia', ar:'ملوخية', en:'Molokhia', cat:'مصري', kcal:60, p:4, c:5, f:3, u:['طبق',250]},
  {id:'mahshi', ar:'محشي ورق عنب', en:'Stuffed vine leaves', cat:'مصري', kcal:130, p:2.5, c:22, f:4, u:['٣ قطع',90]},
  {id:'bechamel', ar:'مكرونة بالبشاميل', en:'Bechamel pasta', cat:'مصري', kcal:190, p:8, c:20, f:9, u:['طبق',300]},
  {id:'moussaka', ar:'مسقعة', en:'Moussaka', cat:'مصري', kcal:150, p:3, c:12, f:10, u:['طبق',200]},
  {id:'hawawshi', ar:'حواوشي', en:'Hawawshi', cat:'مصري', kcal:290, p:14, c:25, f:15, u:['رغيف',150]},
  {id:'feteer', ar:'فطير مشلتت', en:'Feteer meshaltet', cat:'مصري', kcal:400, p:7, c:45, f:21, u:['حتة',100]},
  {id:'basbousa', ar:'بسبوسة', en:'Basbousa', cat:'مصري', kcal:350, p:5, c:50, f:14, u:['قطعة',60]},
  {id:'konafa', ar:'كنافة', en:'Konafa', cat:'مصري', kcal:380, p:6, c:50, f:17, u:['قطعة',100]},
  {id:'rice_pudding', ar:'رز بلبن', en:'Rice pudding', cat:'مصري', kcal:130, p:3, c:22, f:3.5, u:['كوباية',200]},
  {id:'halawa', ar:'حلاوة طحينية', en:'Halva', cat:'مصري', kcal:500, p:12, c:50, f:30, u:['معلقة',20]},
  {id:'basturma', ar:'بسطرمة', en:'Basturma', cat:'مصري', kcal:300, p:30, c:1, f:20, u:['شريحة',15]},
  {id:'lentil_soup', ar:'شوربة عدس', en:'Lentil soup', cat:'مصري', kcal:70, p:4, c:12, f:1, u:['طبق',250]},
  {id:'karkade', ar:'كركديه بدون سكر', en:'Hibiscus tea', cat:'مشروبات', kcal:8, p:0.1, c:2, f:0, u:['كوباية',240]},

  // ===== بروتين =====
  {id:'lamb', ar:'لحمة ضاني مشوية', en:'Grilled lamb', cat:'بروتين', kcal:294, p:25, c:0, f:21, u:['حتة',100]},
  {id:'kofta', ar:'كفتة مشوية', en:'Grilled kofta', cat:'بروتين', kcal:235, p:20, c:3, f:16, u:['سيخ',80]},
  {id:'liver', ar:'كبدة مقلية', en:'Fried liver', cat:'بروتين', kcal:175, p:26, c:4, f:6, u:['حتة',100]},
  {id:'salmon', ar:'سلمون', en:'Salmon', cat:'بروتين', kcal:208, p:20, c:0, f:13, u:['حتة',150]},
  {id:'mackerel', ar:'سمك ماكريل', en:'Mackerel', cat:'بروتين', kcal:205, p:19, c:0, f:13, u:['حتة',150]},
  {id:'tuna_oil', ar:'تونة بالزيت', en:'Tuna in oil', cat:'بروتين', kcal:198, p:25, c:0, f:10, u:['علبة',80]},
  {id:'egg_fried', ar:'بيضة مقلية', en:'Fried egg', cat:'بروتين', kcal:196, p:13.6, c:0.8, f:15, u:['بيضة',50]},
  {id:'turkey', ar:'رومي مدخن', en:'Smoked turkey', cat:'بروتين', kcal:104, p:17, c:2, f:3, u:['شريحة',20]},
  {id:'sausage', ar:'سجق', en:'Sausage', cat:'بروتين', kcal:320, p:15, c:3, f:28, u:['حتة',60]},
  {id:'pane', ar:'بانيه', en:'Breaded chicken', cat:'بروتين', kcal:250, p:15, c:15, f:15, u:['حتة',120]},
  {id:'whey', ar:'بروتين واي', en:'Whey protein', cat:'بروتين', kcal:400, p:80, c:8, f:5, u:['سكوب',30]},

  // ===== ألبان =====
  {id:'cheese_white', ar:'جبنة بيضاء', en:'White cheese', cat:'ألبان', kcal:250, p:17, c:2, f:20, u:['حتة',30], pop:1},
  {id:'cheese_cheddar', ar:'جبنة شيدر', en:'Cheddar', cat:'ألبان', kcal:403, p:25, c:1.3, f:33, u:['شريحة',20]},
  {id:'cheese_mozzarella', ar:'جبنة موتزاريلا', en:'Mozzarella', cat:'ألبان', kcal:280, p:22, c:2.2, f:22, u:['حتة',30]},
  {id:'milk_full', ar:'لبن كامل الدسم', en:'Whole milk', cat:'ألبان', kcal:61, p:3.2, c:4.8, f:3.3, u:['كوباية',240], pop:1},
  {id:'greek_yogurt', ar:'زبادي يوناني', en:'Greek yogurt', cat:'ألبان', kcal:59, p:10, c:3.6, f:0.4, u:['علبة',170]},

  // ===== نشويات =====
  {id:'rice_brown', ar:'رز بني مطبوخ', en:'Cooked brown rice', cat:'نشويات', kcal:112, p:2.6, c:24, f:0.9, u:['كوباية',150]},
  {id:'toast', ar:'عيش توست أبيض', en:'White toast', cat:'نشويات', kcal:265, p:9, c:49, f:3.2, u:['شريحة',28]},
  {id:'potato_boiled', ar:'بطاطس مسلوقة', en:'Boiled potato', cat:'نشويات', kcal:87, p:2, c:20, f:0.1, u:['حبة وسط',150], pop:1},
  {id:'fries', ar:'بطاطس مقلية', en:'French fries', cat:'نشويات', kcal:312, p:3.4, c:41, f:15, u:['حصة',100]},
  {id:'sweet_potato', ar:'بطاطا مسلوقة', en:'Boiled sweet potato', cat:'نشويات', kcal:86, p:1.6, c:20, f:0.1, u:['حبة',150]},
  {id:'oats', ar:'شوفان', en:'Oats', cat:'نشويات', kcal:389, p:16.9, c:66, f:6.9, u:['نص كوباية',40]},
  {id:'cornflakes', ar:'كورن فليكس', en:'Cornflakes', cat:'نشويات', kcal:357, p:7, c:84, f:0.4, u:['كوباية',30]},
  {id:'quinoa', ar:'كينوا مطبوخة', en:'Cooked quinoa', cat:'نشويات', kcal:120, p:4.4, c:21, f:1.9, u:['كوباية',150]},
  {id:'freekeh', ar:'فريك مطبوخ', en:'Cooked freekeh', cat:'نشويات', kcal:110, p:5, c:20, f:1, u:['كوباية',150]},
  {id:'fasolia', ar:'فاصوليا بيضاء مطبوخة', en:'Cooked white beans', cat:'نشويات', kcal:127, p:8.7, c:22.8, f:0.5, u:['كوباية',150]},
  {id:'lobia', ar:'لوبيا مطبوخة', en:'Cooked black-eyed peas', cat:'نشويات', kcal:116, p:7.7, c:20.8, f:0.5, u:['كوباية',150]},
  {id:'hummus_dip', ar:'حمص بالطحينة', en:'Hummus dip', cat:'نشويات', kcal:166, p:8, c:14, f:10, u:['معلقة كبيرة',30]},
  {id:'peas', ar:'بسلة مطبوخة', en:'Cooked peas', cat:'نشويات', kcal:84, p:5.4, c:15.6, f:0.4, u:['كوباية',150]},
  {id:'corn', ar:'ذرة مسلوقة', en:'Boiled corn', cat:'نشويات', kcal:96, p:3.4, c:21, f:1.5, u:['كوباية',150]},

  // ===== خضار وفاكهة =====
  {id:'salad', ar:'سلطة خضرا', en:'Green salad', cat:'خضار وفاكهة', kcal:45, p:1.5, c:6, f:1.5, u:['طبق',200]},
  {id:'lettuce', ar:'خس', en:'Lettuce', cat:'خضار وفاكهة', kcal:15, p:1.4, c:2.9, f:0.2, u:['طبق',100]},
  {id:'arugula', ar:'جرجير', en:'Arugula', cat:'خضار وفاكهة', kcal:25, p:2.6, c:3.7, f:0.7, u:['طبق',100]},
  {id:'zucchini', ar:'كوسة مطبوخة', en:'Cooked zucchini', cat:'خضار وفاكهة', kcal:17, p:1.2, c:3.1, f:0.3, u:['كوباية',150]},
  {id:'okra', ar:'بامية مطبوخة', en:'Cooked okra', cat:'خضار وفاكهة', kcal:35, p:2, c:6, f:0.3, u:['طبق',200]},
  {id:'eggplant', ar:'باذنجان مشوي', en:'Grilled eggplant', cat:'خضار وفاكهة', kcal:35, p:0.8, c:8, f:0.2, u:['حبة',150]},
  {id:'broccoli', ar:'بروكلي', en:'Broccoli', cat:'خضار وفاكهة', kcal:34, p:2.8, c:6.6, f:0.4, u:['كوباية',150]},
  {id:'green_beans', ar:'فاصوليا خضرا', en:'Green beans', cat:'خضار وفاكهة', kcal:31, p:1.8, c:7, f:0.1, u:['كوباية',150]},
  {id:'mushroom', ar:'مشروم', en:'Mushrooms', cat:'خضار وفاكهة', kcal:22, p:3.1, c:3.3, f:0.3, u:['كوباية',100]},
  {id:'beetroot', ar:'بنجر', en:'Beetroot', cat:'خضار وفاكهة', kcal:43, p:1.6, c:10, f:0.2, u:['كوباية',150]},
  {id:'apple', ar:'تفاح', en:'Apple', cat:'خضار وفاكهة', kcal:52, p:0.3, c:13.8, f:0.2, u:['حبة',180]},
  {id:'grapes', ar:'عنب', en:'Grapes', cat:'خضار وفاكهة', kcal:69, p:0.7, c:18, f:0.2, u:['كوباية',150]},
  {id:'avocado', ar:'أفوكادو', en:'Avocado', cat:'خضار وفاكهة', kcal:160, p:2, c:8.5, f:15, u:['حبة',150]},

  // ===== مكسرات وزيوت =====
  {id:'ghee', ar:'سمنة بلدي', en:'Ghee', cat:'مكسرات وزيوت', kcal:900, p:0, c:0, f:100, u:['معلقة',13]},
  {id:'tahini', ar:'طحينة', en:'Tahini', cat:'مكسرات وزيوت', kcal:595, p:17, c:21, f:53, u:['معلقة كبيرة',15]},
  {id:'cashew', ar:'كاجو', en:'Cashews', cat:'مكسرات وزيوت', kcal:553, p:18, c:30, f:44, u:['حصة',30]},
  {id:'hazelnut', ar:'بندق', en:'Hazelnuts', cat:'مكسرات وزيوت', kcal:628, p:15, c:17, f:61, u:['حصة',30]},
  {id:'pistachio', ar:'فستق', en:'Pistachios', cat:'مكسرات وزيوت', kcal:560, p:20, c:28, f:45, u:['حصة',30]},
  {id:'peanut_butter', ar:'زبدة فول سوداني', en:'Peanut butter', cat:'مكسرات وزيوت', kcal:588, p:25, c:20, f:50, u:['معلقة كبيرة',16]},

  // ===== مشروبات =====
  {id:'tea', ar:'شاي بدون سكر', en:'Tea, no sugar', cat:'مشروبات', kcal:1, p:0, c:0.3, f:0, u:['كوباية',240]},
  {id:'coffee', ar:'قهوة سادة', en:'Black coffee', cat:'مشروبات', kcal:2, p:0.1, c:0, f:0, u:['كوباية',240]},
  {id:'oj', ar:'عصير برتقان', en:'Orange juice', cat:'مشروبات', kcal:45, p:0.7, c:10.4, f:0.2, u:['كوباية',240]},
  {id:'mango_juice', ar:'عصير مانجا', en:'Mango juice', cat:'مشروبات', kcal:54, p:0.4, c:13, f:0.2, u:['كوباية',240]},
  {id:'cola', ar:'كوكاكولا', en:'Cola', cat:'مشروبات', kcal:42, p:0, c:10.6, f:0, u:['علبة',330]},

  // ===== عالمي =====
  {id:'pizza', ar:'بيتزا', en:'Pizza', cat:'عالمي', kcal:266, p:11, c:33, f:10, u:['قطعة',100]},
  {id:'burger', ar:'برجر لحم', en:'Beef burger', cat:'عالمي', kcal:254, p:17, c:20, f:12, u:['ساندوتش',150]},
  {id:'shawarma', ar:'شاورما فراخ', en:'Chicken shawarma', cat:'عالمي', kcal:220, p:18, c:10, f:12, u:['ساندوتش',200]},
  {id:'chips', ar:'شيبسي', en:'Chips', cat:'عالمي', kcal:536, p:7, c:53, f:34, u:['كيس',50]},
  {id:'chocolate', ar:'شوكولاتة', en:'Chocolate', cat:'عالمي', kcal:546, p:5, c:61, f:31, u:['قطعة',25]},
  {id:'rice_cakes', ar:'ساندوتش جبنة', en:'Cheese sandwich', cat:'عالمي', kcal:280, p:12, c:30, f:12, u:['ساندوتش',120]},
  {id:'protein_bar', ar:'بروتين بار', en:'Protein bar', cat:'عالمي', kcal:350, p:30, c:35, f:9, u:['بار',60]}
];
