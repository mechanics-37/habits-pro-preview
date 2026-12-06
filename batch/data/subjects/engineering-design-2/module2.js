/* Mechanical Design II, Module 2 (Power Screws) content: explanations, quiz questions with answers, extra questions.
   Answers were derived from the lecture notes and the textbook chapter and recomputed. A flag marks any answer that needs a second look. */
window.M37_ED2_CONTENT = window.M37_ED2_CONTENT || {};
window.M37_ED2_CONTENT[2] = [
 {
  "exp": [
   "برغي القدرة (power screw) جهاز بيحوّل الحركة الدورانية لحركة خطية وبينقل القدرة. اسمو كمان <span dir=\"ltr\">translation screw</span>.",
   "استخداماته: رفع الحمل (جاك)، حركة دقيقة في التشغيل (lead screw في المخرطة)، تثبيت قطعة (ملزمة vice)، وتحميل عينة (جهاز الشد UTM).",
   "أجزاؤه التلاتة: البرغي، الصامولة، وجزء بيمسك البرغي أو الصامولة في مكانو.",
   "طريقتين للتشغيل: البرغي بيدور والصامولة بتتحرك محورياً (lead screw المخرطة). أو الصامولة ثابتة والبرغي بيتحرك محورياً (الجاك والملزمة).",
   "المزايا: سعة تحميل كبيرة، حجم صغير، تصميم سهل وتصنيع بسيط، ميزة ميكانيكية كبيرة (<span dir=\"ltr\">15 kN</span> بقوة <span dir=\"ltr\">400 N</span>)، حركة دقيقة، تشغيل هادي بدون صيانة، أجزاء قليلة، وممكن يكون ذاتي القفل.",
   "العيوب: كفاءة ضعيفة جداً (حتى <span dir=\"ltr\">40%</span>)، فبيستخدم للحركة المتقطعة مش المستمرة. والاحتكاك العالي بيسبب تآكل: الصامولة من مادة أنعم وبتتبدّل.",
   "لما التآكل يزيد بنبدّل الصامولة (أو نضبطها لو كانت مشقوقة split nut)، والبرغي نفسو بيفضل سليم لأنو أقوى.",
   "تطبيقات كفاءة عالية: lead screw والمكابس. تطبيقات كفاءة منخفضة مقصودة (للقفل الذاتي): الجاك والمشابك والملازم.",
   "الكفاءة بتزيد لو استبدلنا الاحتكاك الانزلاقي بالدحرجي، وده مبدأ الـ recirculating ball screw."
  ],
  "quiz": [
   {
    "q": "A power screw is a mechanical device primarily used for converting:",
    "o": [
     "Linear motion into rotary motion.",
     "Rotary motion into linear motion.",
     "High torque into low torque.",
     "High speed into low speed."
    ],
    "a": 1,
    "w": "الـ power screw بيحوّل الحركة الدورانية لحركة خطية وبينقل القدرة."
   },
   {
    "q": "Which of the following is NOT a main application of power screws?",
    "o": [
     "Screw-jack to raise a load.",
     "Lead-screw of a lathe for accurate motion.",
     "Clamping a work piece in a vice.",
     "Continuous power transmission in machine tools."
    ],
    "a": 3,
    "w": "كفاءتو ضعيفة، فما بيستخدم للنقل المستمر للقدرة (إلا lead screw)."
   },
   {
    "q": "The three essential parts of a power screw mechanism are:",
    "o": [
     "Screw, bolt, and washer.",
     "Screw, nut, and bearing/holding part.",
     "Screw, gear, and shaft.",
     "Screw, spring, and frame."
    ],
    "a": 1,
    "w": "البرغي والصامولة وجزء بيمسك أحدهما."
   },
   {
    "q": "In a screw jack application, the nut is typically:",
    "o": [
     "Rotating and moving axially.",
     "Stationary, and the screw moves axially.",
     "Rotating, and the screw is stationary.",
     "Both the nut and the screw stay fixed."
    ],
    "a": 1,
    "w": "في الجاك والملزمة الصامولة ثابتة والبرغي هو اللي بيتحرك محورياً (حسب الكتاب)."
   },
   {
    "q": "A major disadvantage of a power screw is its:",
    "o": [
     "Small load carrying capacity.",
     "Complex design.",
     "Very poor efficiency (as low as 40%).",
     "Requirement for specialized machinery."
    ],
    "a": 2,
    "w": "العيب الكبير هو الكفاءة الضعيفة، وممكن تنزل لحوالي 40%، بسبب الاحتكاك الانزلاقي."
   },
   {
    "q": "The self-locking property in a power screw is required to:",
    "o": [
     "Increase the efficiency of the screw.",
     "Prevent the load from descending on its own.",
     "Reduce the manufacturing cost.",
     "Compensate for thread wear."
    ],
    "a": 1,
    "w": "القفل الذاتي بيمنع الحمل من النزول براهو لما نشيل القوة، وده مهم في الجاك."
   },
   {
    "q": "The efficiency of a power screw can be increased if:",
    "o": [
     "Sliding friction is increased.",
     "Sliding friction is replaced by rolling friction.",
     "The helix angle is decreased.",
     "A split-type nut is used."
    ],
    "a": 1,
    "w": "الكفاءة بتزيد لما نستبدل الاحتكاك الانزلاقي باحتكاك دحرجي، لأنو أقل."
   },
   {
    "q": "The principle of replacing sliding friction with rolling friction is used in a:",
    "o": [
     "Acme screw.",
     "Square thread screw.",
     "Recirculating ball screw.",
     "Buttress thread screw."
    ],
    "a": 2,
    "w": "الـ recirculating ball screw بيستبدل الاحتكاك الانزلاقي باحتكاك دحرجي عن طريق الكريات."
   },
   {
    "q": "Power screws are mainly used for:",
    "o": [
     "Continuous power transmission.",
     "Intermittent motion.",
     "High-speed applications.",
     "Applications requiring very high efficiency."
    ],
    "a": 1,
    "w": "كفاءتها ضعيفة، فبتستخدم للحركة المتقطعة."
   },
   {
    "q": "A power screw provides a large mechanical advantage. A load of 15 kN can be raised by applying an effort as small as:",
    "o": [
     "15 kN",
     "400 N",
     "1500 N",
     "40 N"
    ],
    "a": 1,
    "w": "ده من مزايا الـ power screw: حمل 15 kN بقوة 400 N بس."
   },
   {
    "q": "Which characteristic of a power screw reduces cost and increases reliability?",
    "o": [
     "High friction in threads.",
     "Large load carrying capacity.",
     "Few parts in the mechanism.",
     "Poor efficiency."
    ],
    "a": 2,
    "w": "الأجزاء القليلة بتقلل التكلفة وبتزيد الاعتمادية (reliability)."
   },
   {
    "q": "In a lathe's lead screw, the screw rotates in its bearing, while the nut has:",
    "o": [
     "Rotary motion.",
     "Axial motion.",
     "No motion.",
     "Oscillating motion."
    ],
    "a": 1,
    "w": "في الـ lead screw بتاع المخرطة البرغي بيدور في مكانو والصامولة هي البتتحرك محورياً."
   },
   {
    "q": "Power screws are preferred over fastening threads for power transmission because:",
    "o": [
     "They provide high frictional force.",
     "They reduce friction between the screw and nut.",
     "They are easier to manufacture.",
     "They have a smaller thread angle."
    ],
    "a": 1,
    "w": "سنون النقل هدفها تقليل الاحتكاك، وسنون التثبيت هدفها زيادتو."
   },
   {
    "q": "The overall dimensions of a power screw are small, resulting in:",
    "o": [
     "High maintenance.",
     "Compact construction.",
     "Low load carrying capacity.",
     "High wear rate."
    ],
    "a": 1,
    "w": "الحجم الصغير بيدي تصميم مدمج (compact)."
   },
   {
    "q": "The self-locking condition is generally desired in applications like:",
    "o": [
     "Lead screws.",
     "Presses.",
     "Screw jacks.",
     "High-speed actuators."
    ],
    "a": 2,
    "w": "الجاك والمشابك والملازم عايزة قفل ذاتي، أما lead screw والمكابس فعايزة كفاءة عالية (حسب الكتاب)."
   },
   {
    "q": "A power screw is also called a translation screw.",
    "tf": true,
    "a": true,
    "w": "صح. اسمو التاني translation screw لأنو بيحوّل الدوران لحركة انتقالية."
   },
   {
    "q": "V threads are generally preferred for power screws due to their high efficiency.",
    "tf": true,
    "a": false,
    "w": "سنون V للتثبيت (احتكاك عالي) ومش مناسبة للقدرة."
   },
   {
    "q": "The lead screw of a lathe is a case where the nut is kept stationary and the screw moves axially.",
    "tf": true,
    "a": false,
    "w": "في lead screw المخرطة البرغي بيدور والصامولة بتتحرك محورياً."
   },
   {
    "q": "A power screw provides large load carrying capacity.",
    "tf": true,
    "a": true,
    "w": "صح. سعة التحميل الكبيرة من أهم مزايا الـ power screw."
   },
   {
    "q": "The manufacturing of a power screw is always complex, requiring specialized machinery.",
    "tf": true,
    "a": false,
    "w": "خطأ. تصنيعو بسيط وما محتاج ماكينات خاصة."
   },
   {
    "q": "High friction in threads causes rapid wear of the screw or the nut.",
    "tf": true,
    "a": true,
    "w": "صح. الاحتكاك الانزلاقي العالي بيبلي السنون بسرعة، ولذلك الصامولة بتتصنع من مادة أنعم وبتتبدّل."
   },
   {
    "q": "Applications where high efficiency is desired include screw jacks and clamps.",
    "tf": true,
    "a": false,
    "w": "الجاك والمشابك عايزين كفاءة منخفضة (قفل ذاتي)."
   },
   {
    "q": "A screw jack application is a case where low efficiency is desired for self-locking.",
    "tf": true,
    "a": true,
    "w": "صح. في الجاك بنقصد كفاءة قليلة عشان البرغي يقفل ذاتياً والحمل ما ينزل."
   },
   {
    "q": "Wear is a less serious problem in power screws compared to other mechanical devices.",
    "tf": true,
    "a": false,
    "w": "التآكل مشكلة جدية في برغي القدرة."
   },
   {
    "q": "A power screw is simple to design.",
    "tf": true,
    "a": true,
    "w": "صح. تصميمو بسيط، وده من مزاياه."
   },
   {
    "q": "A power screw gives smooth and quiet service with very little maintenance.",
    "tf": true,
    "a": true,
    "w": "صح: من مزايا الـ power screw تشغيل هادي وناعم وصيانة قليلة جداً. (بيحتاج تزييت ومتابعة للتآكل، فمش بدون صيانة تماماً)."
   }
  ],
  "extra": [
   {
    "q": "Which of the following is NOT a part of the basic power screw mechanism?",
    "o": [
     "Screw",
     "Nut",
     "A part that holds the screw or the nut",
     "Gear train"
    ],
    "a": 3,
    "w": "الأجزاء: برغي وصامولة وجزء ماسك. الـ gear train ما منها."
   },
   {
    "q": "In a machine vice, the arrangement is usually:",
    "o": [
     "The screw rotates and the nut moves axially.",
     "The nut is stationary and the screw moves axially.",
     "Both the screw and the nut rotate.",
     "Both are stationary."
    ],
    "a": 1,
    "w": "الملزمة زي الجاك: الصامولة ثابتة والبرغي بيتحرك."
   },
   {
    "q": "Which of these applications needs LOW efficiency so the screw can lock itself?",
    "o": [
     "Lead screw of a lathe",
     "Presses",
     "A C-clamp",
     "Continuous power transmission"
    ],
    "a": 2,
    "w": "المشابك (clamps) من تطبيقات القفل الذاتي."
   },
   {
    "q": "Why is the nut made of a softer material than the screw?",
    "o": [
     "The nut is cheaper to replace than the screw.",
     "To increase the efficiency.",
     "To increase the strength of the screw.",
     "To avoid self-locking."
    ],
    "a": 0,
    "w": "التآكل بيقع في الأنعم، والصامولة أرخص من البرغي."
   },
   {
    "q": "Which of the following is NOT an advantage of a power screw?",
    "o": [
     "Small load carrying capacity",
     "Compact construction",
     "Few parts",
     "Large mechanical advantage"
    ],
    "a": 0,
    "w": "سعة التحميل كبيرة، فالخيار ده غلط."
   },
   {
    "q": "A load of 15 kN is raised with an effort of 400 N. The mechanical advantage is about:",
    "o": [
     "3.75",
     "37.5",
     "375",
     "15"
    ],
    "a": 1,
    "w": "الميزة الميكانيكية = الحمل ÷ القوة = 15000 ÷ 400 = 37.5."
   },
   {
    "q": "Which of the following machines uses a power screw to apply heavy test loads on material specimens?",
    "o": [
     "CNC milling machine",
     "Universal testing machine (UTM)",
     "Shaping machine",
     "Lathe tailstock"
    ],
    "a": 1,
    "w": "الـ UTM بتستخدم البرغي عشان تدي حمل شد أو ضغط كبير ودقيق على العينة."
   },
   {
    "q": "To reduce wear of a power screw assembly, the nut is commonly made of:",
    "o": [
     "Hardened alloy steel",
     "A softer material such as bronze or cast iron",
     "Aluminum alloy",
     "High speed steel (HSS)"
    ],
    "a": 1,
    "w": "الصامولة بتتصنع من مادة أطرى عشان التآكل يحصل فيها هي، وتبديلها أرخص وأسهل من تبديل البرغي."
   },
   {
    "q": "Power screws are recommended for continuous high-speed drives.",
    "tf": true,
    "a": false,
    "w": "الاحتكاك الانزلاقي بيولّد حرارة وتآكل، فالـ power screws بتناسب الحمل الكبير والسرعة البطيئة."
   }
  ]
 },
 {
  "exp": [
   "سنون التثبيت (V) هدفها احتكاك عالي عشان ما تفك. سنون القدرة هدفها تقليل الاحتكاك، فسنون V غير مناسبة.",
   "الأشهر: المربعة (square) وشبه المنحرفة (ISO trapezoidal). وفي كمان Acme والمنشارية (buttress).",
   "زاوية السن في المربعة <span dir=\"ltr\">0°</span> (وجه السن عمودي على المحور)، وده سبب إنها ما بتدي ضغط جانبي.",
   "<b>المربعة:</b> كفاءة أعلى، وما فيها ضغط جانبي (side thrust) على الصامولة. عيوبها: صعبة التصنيع (أداة قطع واحدة على المخرطة)، سماكتها عند الـ core أقل (أضعف)، والتآكل ما بيتعوّض (بتتبدّل الصامولة).",
   "<b>شبه المنحرفة:</b> اقتصادية (thread milling بأداة متعددة الأسنان)، أقوى (سماكة أكبر عند الـ core)، والتآكل المحوري بيتعوّض بصامولة مشقوقة (split nut). عيوبها: كفاءة أقل وضغط جانبي (bursting pressure).",
   "<b>Acme:</b> نفس شبه المنحرفة تماماً، الفرق في زاوية السن: <span dir=\"ltr\">29°</span> بدل <span dir=\"ltr\">30°</span>.",
   "<b>المنشارية (buttress):</b> بتجمع مزايا المربعة وشبه المنحرفة، وأقوى منهم (سماكة أكبر عند القاعدة)، لكن بتنقل القدرة في اتجاه واحد بس.",
   "الاستخدام: المربعة للجاك والمكابس والمشابك. شبه المنحرفة وAcme لـ lead screw وأجهزة نقل الحركة في الماكينات. المنشارية للملازم (قوة في اتجاه واحد) ووصل الأجزاء الأنبوبية زي سبطانة المدفع.",
   "التسمية: <span dir=\"ltr\">Sq 30 × 6</span> = مربعة وحيدة المدخل، قطر اسمي 30 وخطوة 6 مم. <span dir=\"ltr\">Tr 40 × 7</span> = شبه منحرفة وحيدة المدخل. <span dir=\"ltr\">Tr 40 × 14 (P 7)</span> = متعددة المداخل (التقدم 14 والخطوة 7)."
  ],
  "quiz": [
   {
    "q": "Which thread form has the highest efficiency and no radial pressure (side thrust) on the nut?",
    "o": [
     "Acme threads.",
     "Trapezoidal threads.",
     "Square threads.",
     "Buttress threads."
    ],
    "a": 2,
    "w": "المربعة: أعلى كفاءة وما فيها ضغط جانبي (side thrust) على الصامولة."
   },
   {
    "q": "Square threads are typically manufactured by:",
    "o": [
     "Thread milling machine.",
     "Single-point cutting tool on a lathe.",
     "Grinding machine.",
     "Multi-point cutting tool."
    ],
    "a": 1,
    "w": "السنون المربعة بتتعمل بأداة قطع واحدة (single-point) على المخرطة."
   },
   {
    "q": "A disadvantage of square threads is that:",
    "o": [
     "They are economical to manufacture.",
     "They have a large thickness at the core diameter.",
     "It is not possible to compensate for wear.",
     "They result in side thrust on the nut."
    ],
    "a": 2,
    "w": "عيب المربعة إنو التآكل ما بيتعوّض، فبتتبدّل الصامولة كلها."
   },
   {
    "q": "Trapezoidal threads are economical to manufacture because they are made on a:",
    "o": [
     "Lathe with a single-point cutting tool.",
     "Thread milling machine with a multi-point cutting tool.",
     "CNC machine with a diamond tool.",
     "Broaching machine."
    ],
    "a": 1,
    "w": "thread milling بأداة متعددة الأسنان."
   },
   {
    "q": "Which thread form is stronger than the square thread because of its greater thickness at the core diameter, while still transmitting power in both directions?",
    "o": [
     "Square threads.",
     "Straight-sided rectangular threads with a larger pitch.",
     "Trapezoidal threads.",
     "Buttress threads."
    ],
    "a": 2,
    "w": "شبه المنحرفة أقوى من المربعة بسبب سماكة الـ core، وبتنقل القدرة في الاتجاهين. المنشارية أقوى كمان لكنها بتنقل القدرة في اتجاه واحد بس."
   },
   {
    "q": "The axial wear on the surface of trapezoidal threads can be compensated by using a:",
    "o": [
     "Solid nut.",
     "Split-type nut.",
     "Bronze nut.",
     "Hardened steel nut."
    ],
    "a": 1,
    "w": "الصامولة المشقوقة (split nut) بتتشد عشان تعوّض التآكل المحوري في سنون شبه المنحرفة."
   },
   {
    "q": "The thread angle for an Acme thread is:",
    "o": [
     "60°",
     "30°",
     "29°",
     "0°"
    ],
    "a": 2,
    "w": "Acme = 29°، وشبه المنحرفة ISO = 30°."
   },
   {
    "q": "Which thread form is ideally suited for connecting tubular components that must carry large forces in one direction?",
    "o": [
     "Square threads.",
     "Acme threads.",
     "Trapezoidal threads.",
     "Buttress threads."
    ],
    "a": 3,
    "w": "المنشارية (مثال الكتاب: سبطانة المدفع)."
   },
   {
    "q": "The main disadvantage of Buttress threads is that they:",
    "o": [
     "Have lower efficiency than trapezoidal threads.",
     "Can transmit power and motion only in one direction.",
     "Are difficult to manufacture.",
     "Result in radial pressure on the nut."
    ],
    "a": 1,
    "w": "عيب المنشارية إنها بتنقل القدرة والحركة في اتجاه واحد بس."
   },
   {
    "q": "Trapezoidal and Acme threads are primarily used for:",
    "o": [
     "Screw jacks and clamps.",
     "Vices where force is applied in one direction.",
     "Lead-screw and other power transmission devices in machine tools.",
     "Fastening purposes."
    ],
    "a": 2,
    "w": "شبه المنحرفة وAcme بتستخدم في الـ lead screw وأجهزة نقل الحركة في ماكينات التشغيل."
   },
   {
    "q": "The radial pressure or side thrust on the nut is a disadvantage associated with:",
    "o": [
     "Square threads.",
     "Buttress threads.",
     "Trapezoidal threads.",
     "Recirculating ball threads."
    ],
    "a": 2,
    "w": "الضغط الجانبي (bursting pressure) عيب في شبه المنحرفة، والمربعة ما فيها."
   },
   {
    "q": "In case of square threads, the nut is usually made of soft material and replaced when worn out because:",
    "o": [
     "It is more expensive to replace the nut than the screw.",
     "The soft material reduces friction.",
     "Wear cannot be compensated.",
     "It increases the load carrying capacity."
    ],
    "a": 2,
    "w": "السبب في الكتاب: ما في طريقة لتعويض التآكل في المربعة، فبنبدّل الصامولة."
   },
   {
    "q": "Which thread form combines the advantages of square and trapezoidal threads?",
    "o": [
     "Acme threads.",
     "Buttress threads.",
     "V threads.",
     "ISO metric threads."
    ],
    "a": 1,
    "w": "المنشارية بتجمع مزايا المربعة (الكفاءة) وشبه المنحرفة (القوة)."
   },
   {
    "q": "A power screw designated as Tr 40 x 7 indicates:",
    "o": [
     "Square threads with 40 mm nominal diameter and 7 mm pitch.",
     "Single-start trapezoidal threads with 40 mm nominal diameter and 7 mm pitch.",
     "Double-start trapezoidal threads with 40 mm nominal diameter and 7 mm lead.",
     "Buttress threads with 40 mm nominal diameter and 7 mm pitch."
    ],
    "a": 1,
    "w": "Tr = شبه منحرفة، والتسمية بدون قوسين = وحيدة المدخل."
   },
   {
    "q": "A power screw designated as Sq 30 x 6 indicates:",
    "o": [
     "Single-start square threads with 30 mm nominal diameter and 6 mm pitch.",
     "Double-start square threads with 30 mm nominal diameter and 6 mm pitch.",
     "Trapezoidal threads with 30 mm nominal diameter and 6 mm pitch.",
     "Square threads with 30 mm core diameter and 6 mm pitch."
    ],
    "a": 0,
    "w": "Sq = مربعة، قطر اسمي 30، خطوة 6."
   },
   {
    "q": "Square threads have less thickness at the core diameter than trapezoidal threads, which reduces their load carrying capacity.",
    "tf": true,
    "a": true,
    "w": "صح. المربعة سماكتها عند الـ core أقل، فهي أضعف من شبه المنحرفة."
   },
   {
    "q": "It is possible to compensate for wear in square threads by using a split-type nut.",
    "tf": true,
    "a": false,
    "w": "الصامولة المشقوقة لشبه المنحرفة، والمربعة ما بتتعوّض."
   },
   {
    "q": "Trapezoidal threads result in side thrust or radial pressure on the nut.",
    "tf": true,
    "a": true,
    "w": "صح. وجه السن المائل بيدي ضغط جانبي (radial) على الصامولة، وده من عيوبها."
   },
   {
    "q": "Acme threads have a thread angle of 30°.",
    "tf": true,
    "a": false,
    "w": "خطأ. زاوية سن Acme هي 29°، والـ 30° هي لشبه المنحرفة ISO."
   },
   {
    "q": "Buttress threads can transmit power and motion in both directions.",
    "tf": true,
    "a": false,
    "w": "خطأ. المنشارية بتنقل القدرة في اتجاه واحد بس."
   },
   {
    "q": "Square threads are typically used for lead-screw and other power transmission devices in machine tools.",
    "tf": true,
    "a": false,
    "w": "الكتاب: المربعة للجاك والمكابس والمشابك، وlead screw لشبه المنحرفة وAcme."
   },
   {
    "q": "Trapezoidal threads are generally weaker than square threads.",
    "tf": true,
    "a": false,
    "w": "خطأ. شبه المنحرفة أقوى من المربعة لأنّ سماكتها عند الـ core أكبر."
   },
   {
    "q": "The motion of the nut is uniform in square threads because there is no side thrust.",
    "tf": true,
    "a": true,
    "w": "صح. ما في ضغط جانبي، فحركة الصامولة منتظمة وعمرها بيزيد."
   },
   {
    "q": "The strength of a screw depends upon the thread thickness at the core diameter.",
    "tf": true,
    "a": true,
    "w": "صح. قوة البرغي بتعتمد على سماكة السن عند الـ core diameter."
   },
   {
    "q": "Buttress threads have a higher efficiency compared with trapezoidal threads.",
    "tf": true,
    "a": true,
    "w": "صح. كفاءة المنشارية أعلى من شبه المنحرفة."
   },
   {
    "q": "Square threads cannot compensate wear in the nut, but a split-type nut can compensate wear for trapezoidal threads.",
    "tf": true,
    "a": true,
    "w": "صح: التآكل في المربعة ما بيتعوّض، والصامولة المشقوقة بتعوّض التآكل في شبه المنحرفة."
   },
   {
    "q": "The term 'bursting pressure' on the nut refers to the radial pressure or side thrust.",
    "tf": true,
    "a": true,
    "w": "صح. الـ bursting pressure هو نفسو الضغط الشعاعي أو الجانبي على الصامولة."
   }
  ],
  "extra": [
   {
    "q": "The nut of a lathe lead screw is split into two halves so the wear can be taken up. This is possible with:",
    "o": [
     "Square threads",
     "Trapezoidal threads",
     "V threads",
     "Rectangular threads"
    ],
    "a": 1,
    "w": "الصامولة المشقوقة لشبه المنحرفة."
   },
   {
    "q": "The thread angle of an ISO metric trapezoidal thread is:",
    "o": [
     "60°",
     "30°",
     "29°",
     "0°"
    ],
    "a": 1,
    "w": "زاوية سن شبه المنحرفة ISO هي 30°، أما Acme فهي 29°."
   },
   {
    "q": "Tr 36 x 6 indicates:",
    "o": [
     "Single-start trapezoidal thread, 36 mm nominal diameter, 6 mm pitch.",
     "Double-start square thread, 36 mm nominal diameter.",
     "Single-start square thread, 36 mm core diameter.",
     "Trapezoidal thread, 36 mm pitch and 6 mm diameter."
    ],
    "a": 0,
    "w": "Tr = شبه منحرفة، 36 قطر اسمي، 6 خطوة."
   },
   {
    "q": "What is the lead of a power screw designated Sq 40 x 7?",
    "o": [
     "3.5 mm",
     "7 mm",
     "14 mm",
     "40 mm"
    ],
    "a": 1,
    "w": "وحيد المدخل: التقدم = الخطوة = 7 مم."
   },
   {
    "q": "Why are V threads not used for power transmission?",
    "o": [
     "They give high friction, which power screws must avoid.",
     "They are too expensive.",
     "They cannot carry axial load.",
     "They have no thread angle."
    ],
    "a": 0,
    "w": "سنون V صممت لاحتكاك عالي (تثبيت)."
   },
   {
    "q": "Which thread form transmits power in one direction only?",
    "o": [
     "Square",
     "Trapezoidal",
     "Acme",
     "Buttress"
    ],
    "a": 3,
    "w": "المنشارية بتنقل القدرة في اتجاه واحد بس."
   },
   {
    "q": "In the textbook designation style (diameter × pitch), which designation represents a single-start right-hand square thread with a 24 mm nominal diameter and a 5 mm pitch?",
    "o": [
     "Tr 24 x 5",
     "Sq 24 x 5",
     "Sq 24 x 5 LH",
     "Tr 24 x 10 (P 5)"
    ],
    "a": 1,
    "w": "Sq معناها سنون مربعة، وبعدها القطر × الخطوة. من غير LH معناها يمين، ومن غير قوسين معناها single-start."
   },
   {
    "q": "The radial (bursting) pressure on the nut is zero for which thread profile?",
    "o": [
     "Square thread",
     "Acme thread",
     "Metric trapezoidal thread",
     "V-thread"
    ],
    "a": 0,
    "w": "وجه السن المربع عمودي على محور البرغي، فالحمل محوري بالكامل وما في مركبة شعاعية. السنون المائلة (Acme وtrapezoidal وV) بتدي ضغط شعاعي على الصامولة."
   }
  ]
 },
 {
  "exp": [
   "<b>الخطوة (pitch, p):</b> المسافة بين نقطة على سن والنقطة المقابلة في السن اللي بعدو، موازية لمحور البرغي.",
   "<b>التقدم (lead, l):</b> المسافة اللي بتتحركها الصامولة في دورة واحدة. <span dir=\"ltr\">l = n·p</span> حيث n عدد المداخل. وحيد المدخل: التقدم = الخطوة. ثنائي: التقدم = 2 × الخطوة.",
   "دورة كاملة <span dir=\"ltr\">360°</span> للبرغي بتحرك الصامولة مسافة التقدم. مثال: برغي triple-start وخطوتو 4 مم، التقدم = <span dir=\"ltr\">3 × 4 = 12 mm</span>.",
   "<b>القطر الاسمي (d):</b> أكبر قطر (major). <b>قطر الجذر (dc):</b> أصغر قطر (minor): <span dir=\"ltr\">dc = d − p</span>.",
   "<b>القطر المتوسط:</b> <span dir=\"ltr\">dm = d − 0.5p</span> (متوسط d وdc).",
   "<b>زاوية الحلزون (α)</b> (تسمى lead angle): زاوية الحلزون مع المستوى العمودي على المحور. <span dir=\"ltr\">tan α = l / (π·dm)</span>.",
   "حسابات الميزة الميكانيكية وعزم الاحتكاك كلها بتتم عند القطر المتوسط <span dir=\"ltr\">dm</span>.",
   "البرغي متعدد المداخل (multi-start): سرعة التحرك أكبر (ثنائي = ضعف السرعة)، وكفاءة أعلى (زاوية الحلزون أكبر).",
   "عيوبو: ميزة ميكانيكية أقل (محتاج قوة أكتر)، وممكن القفل الذاتي يضيع (خطير في الجاك). بيستخدم في المشغلات السريعة وصمامات البوابة (sluice valves).",
   "تسمية متعدد المداخل: <span dir=\"ltr\">Tr 40 × 14 (P 7)</span>: التقدم 14 والخطوة 7، فعدد المداخل = 14 ÷ 7 = 2."
  ],
  "quiz": [
   {
    "q": "The distance measured parallel to the axis of the screw from a point on one thread to the corresponding point on the adjacent thread is the:",
    "o": [
     "Lead.",
     "Nominal diameter.",
     "Pitch.",
     "Core diameter."
    ],
    "a": 2,
    "w": "الخطوة (pitch) هي المسافة بين نقطة على سن والنقطة المقابلة في السن اللي بعدو، موازية للمحور."
   },
   {
    "q": "The distance the nut will advance in one revolution of the screw is the:",
    "o": [
     "Pitch.",
     "Nominal diameter.",
     "Lead.",
     "Helix angle."
    ],
    "a": 2,
    "w": "التقدم (lead) هو المسافة اللي بتتحركها الصامولة في دورة واحدة."
   },
   {
    "q": "For a single-threaded screw, the lead is:",
    "o": [
     "Twice the pitch.",
     "Half the pitch.",
     "Same as the pitch.",
     "Independent of the pitch."
    ],
    "a": 2,
    "w": "في وحيد المدخل التقدم = الخطوة."
   },
   {
    "q": "The largest diameter of the screw is also called the:",
    "o": [
     "Core diameter.",
     "Minor diameter.",
     "Mean diameter.",
     "Nominal diameter (or major diameter)."
    ],
    "a": 3,
    "w": "أكبر قطر هو القطر الاسمي (nominal)، واسمو كمان major diameter."
   },
   {
    "q": "The smallest diameter of the screw thread is the:",
    "o": [
     "Nominal diameter.",
     "Core diameter (or minor diameter).",
     "Mean diameter.",
     "Pitch diameter."
    ],
    "a": 1,
    "w": "أصغر قطر هو قطر الجذر (core)، واسمو كمان minor diameter."
   },
   {
    "q": "The helix angle (α) is the angle made by the helix of the thread with a plane:",
    "o": [
     "Parallel to the axis of the screw.",
     "Perpendicular to the axis of the screw.",
     "Tangential to the mean diameter.",
     "Parallel to the thread flank."
    ],
    "a": 1,
    "w": "زاوية الحلزون بتتقاس مع المستوى العمودي على محور البرغي."
   },
   {
    "q": "The relationship between helix angle (α), lead (l), and mean diameter (dm) is given by:",
    "o": [
     "tan α = π·dm / l",
     "tan α = l / (π·dm)",
     "sin α = l / dm",
     "cos α = π·dm / l"
    ],
    "a": 1,
    "w": "من المثلث المنفرد للحلزون: القاعدة π·dm والارتفاع l."
   },
   {
    "q": "For a double-start screw, the travelling speed is:",
    "o": [
     "Half that of a single-start screw.",
     "The same as a single-start screw.",
     "Twice that of a single-start screw.",
     "Four times that of a single-start screw."
    ],
    "a": 2,
    "w": "في double-start التقدم ضعف الخطوة، فالسرعة ضعف سرعة الـ single-start."
   },
   {
    "q": "The efficiency of a multi-threaded screw is generally:",
    "o": [
     "Less than a single-threaded screw.",
     "More than a single-threaded screw.",
     "The same as a single-threaded screw.",
     "Independent of the number of starts."
    ],
    "a": 1,
    "w": "زاوية الحلزون أكبر، فالكفاءة أعلى."
   },
   {
    "q": "A disadvantage of multiple threaded screws is that:",
    "o": [
     "They provide a large mechanical advantage.",
     "The self-locking property may be lost.",
     "They are used in low-speed applications.",
     "They have a lower helix angle."
    ],
    "a": 1,
    "w": "عيب المتعدد المداخل إنو القفل الذاتي ممكن يضيع لأنّ زاوية الحلزون بتكبر."
   },
   {
    "q": "In the designation Tr 40 x 14 (P 7), the number of starts is:",
    "o": [
     "1",
     "2",
     "7",
     "14"
    ],
    "a": 1,
    "w": "عدد المداخل = التقدم ÷ الخطوة = 14 ÷ 7 = 2."
   },
   {
    "q": "The mean diameter (dm) of a power screw is given by:",
    "o": [
     "dm = d − p",
     "dm = dc + p",
     "dm = d − 0.5p",
     "dm = d + 0.5p"
    ],
    "a": 2,
    "w": "القطر المتوسط: dm = d − 0.5p."
   },
   {
    "q": "For a double-threaded screw, the lead is twice the pitch.",
    "tf": true,
    "a": true,
    "w": "صح. في ثنائي المداخل التقدم l = 2p."
   },
   {
    "q": "The nominal diameter is the smallest diameter of the screw.",
    "tf": true,
    "a": false,
    "w": "خطأ. القطر الاسمي هو أكبر قطر، وأصغر قطر هو الـ core."
   },
   {
    "q": "The core diameter is also called the minor diameter.",
    "tf": true,
    "a": true,
    "w": "صح. الـ core diameter اسمو كمان minor diameter."
   },
   {
    "q": "The helix angle is also called the lead angle.",
    "tf": true,
    "a": true,
    "w": "صح. زاوية الحلزون اسمها كمان lead angle."
   },
   {
    "q": "The screw can be considered as an inclined plane with the helix angle (α) as the inclination.",
    "tf": true,
    "a": true,
    "w": "صح. بنعتبر البرغي مستوى مائل زاويتو α، وده أساس تحليل العزم."
   },
   {
    "q": "Multiple threaded screws are used when higher travelling speed is required.",
    "tf": true,
    "a": true,
    "w": "صح. التقدم الأكبر معناهو سرعة تحرك أكبر."
   },
   {
    "q": "In the designation Tr 40 x 14 (P 7), the lead is 7 mm.",
    "tf": true,
    "a": false,
    "w": "خطأ. التقدم 14 مم والخطوة 7 مم."
   },
   {
    "q": "The core diameter (dc) is calculated as dc = d − p.",
    "tf": true,
    "a": true,
    "w": "صح. dc = d − p للسنون المربعة."
   },
   {
    "q": "The mean diameter (dm) is the arithmetic mean of the nominal and core diameters.",
    "tf": true,
    "a": true,
    "w": "صح. dm = (d + dc) / 2."
   },
   {
    "q": "Multiple threaded screws have a lower mechanical advantage than single-threaded screws.",
    "tf": true,
    "a": true,
    "w": "صح. المتعدد المداخل محتاج قوة أكبر، يعني ميزتو الميكانيكية أقل."
   },
   {
    "q": "Multiple threaded screws are generally used in sluice valves.",
    "tf": true,
    "a": true,
    "w": "صح. بتستخدم في الـ sluice valves وفي المشغلات السريعة."
   }
  ],
  "extra": [
   {
    "q": "The core diameter of a power screw designated Sq 30 x 6 is:",
    "o": [
     "18 mm",
     "24 mm",
     "27 mm",
     "30 mm"
    ],
    "a": 1,
    "w": "dc = d − p = 30 − 6 = 24 mm."
   },
   {
    "q": "The mean diameter of a power screw designated Sq 30 x 6 is:",
    "o": [
     "24 mm",
     "25 mm",
     "27 mm",
     "30 mm"
    ],
    "a": 2,
    "w": "dm = d − 0.5p = 30 − 3 = 27 mm."
   },
   {
    "q": "A double-start screw has a pitch of 5 mm. After 12 revolutions the nut advances:",
    "o": [
     "60 mm",
     "120 mm",
     "240 mm",
     "12 mm"
    ],
    "a": 1,
    "w": "l = 2 × 5 = 10 مم، و12 × 10 = 120."
   },
   {
    "q": "A single-start screw has a pitch of 6 mm and a mean diameter of 27 mm. The helix angle is about:",
    "o": [
     "2.0°",
     "4.05°",
     "8.1°",
     "12.7°"
    ],
    "a": 1,
    "w": "tan α = 6 / (π × 27) = 0.0707، فـ α ≈ 4.05°."
   },
   {
    "q": "A triple-start square screw has a nominal diameter of 50 mm and a pitch of 8 mm. The helix angle is about:",
    "o": [
     "3.17°",
     "9.43°",
     "18.2°",
     "24°"
    ],
    "a": 1,
    "w": "l = 24، dm = 46، tan α = 24 / (π × 46) = 0.166، فـ α ≈ 9.43°."
   },
   {
    "q": "A triple-start screw has a pitch of 4 mm. What is its lead?",
    "o": [
     "4 mm",
     "8 mm",
     "12 mm",
     "16 mm"
    ],
    "a": 2,
    "w": "الـ lead = عدد المداخل × الخطوة = 3 × 4 = 12 mm."
   },
   {
    "q": "The mechanical advantage and friction torque of a power screw are calculated using which diameter?",
    "o": [
     "Major diameter (d)",
     "Minor (core) diameter (dc)",
     "Mean diameter (dm)",
     "Outside collar diameter (Do)"
    ],
    "a": 2,
    "w": "بنحسب عند الـ mean diameter dm، لأنو هو القطر المتوسط البتتوزع عليه قوة الحمل والاحتكاك في السن."
   }
  ]
 },
 {
  "exp": [
   "اعتبر البرغي مستوى مائل زاويتو α. الحمل W دايماً لأسفل، والقوة P عمودية على W وبتعمل عزم <span dir=\"ltr\">P·dm/2</span>. معامل الاحتكاك <span dir=\"ltr\">μ = tan φ</span> (φ زاوية الاحتكاك).",
   "<b>رفع الحمل:</b> <span dir=\"ltr\">P = W·tan(φ + α)</span> و <span dir=\"ltr\">Mt = (W·dm/2)·tan(φ + α)</span>.",
   "<b>إنزال الحمل:</b> <span dir=\"ltr\">Mt = (W·dm/2)·tan(φ − α)</span>.",
   "<b>القفل الذاتي (self-locking):</b> <span dir=\"ltr\">φ > α</span> (يعني <span dir=\"ltr\">μ > tan α</span>). الحمل ما بينزل براهو ومحتاج عزم موجب عشان ينزل. زيادة التزييت أو زيادة التقدم (مداخل أكتر) بتضيّع القفل.",
   "لما <span dir=\"ltr\">φ = α</span> بالظبط بتكون حالة حدية: عزم الإنزال = 0 (<span dir=\"ltr\">tan 0 = 0</span>)، والحمل واقف ما بينزل ولا بيطلع من نفسو.",
   "<b>الانهيار (overhauling):</b> <span dir=\"ltr\">φ < α</span>: عزم الإنزال بيطلع سالب، يعني الحمل بيدوّر البرغي براهو وبينزل إلا لو في عزم كابح.",
   "<b>الكفاءة (مربعة):</b> <span dir=\"ltr\">η = tan α / tan(φ + α)</span>. بتزيد بزيادة α لحد حوالي 40 إلى 45°، وبتقل بزيادة μ. أقصى كفاءة عند <span dir=\"ltr\">α = 45° − φ/2</span> وقيمتها <span dir=\"ltr\">(1 − sin φ)/(1 + sin φ)</span>.",
   "الكفاءة للبرغي ذاتي القفل أقل من <span dir=\"ltr\">50%</span>.",
   "<b>شبه المنحرفة وAcme:</b> نستخدم نفس المعادلات لكن بدل μ نضع <span dir=\"ltr\">μ·sec θ</span> (θ = نصف زاوية السن).",
   "<b>احتكاك الطوق (collar):</b> uniform wear: <span dir=\"ltr\">(Mt)c = μc·W·(Do + Di)/4</span>. العزم الكلي <span dir=\"ltr\">(Mt)t = Mt + (Mt)c</span>.",
   "<b>الكفاءة الكلية:</b> <span dir=\"ltr\">η0 = W·l / (2π·(Mt)t)</span>، وهي أقل من كفاءة السنون لأن احتكاك الطوق بيضاف.",
   "متوسط μ للسنون المزيتة بزيت معدني = <span dir=\"ltr\">0.15</span>. محمل كراتي في الطوق بيقلل احتكاكو لحوالي 1/10."
  ],
  "quiz": [
   {
    "q": "The torque required to raise the load (Mt) is given by the formula (where φ is the friction angle):",
    "o": [
     "Mt = (W·dm/2)·tan(φ − α)",
     "Mt = (W·dm/2)·tan(φ + α)",
     "Mt = (W·dm/2)·tan(α − φ)",
     "Mt = (W·dm/2)·tan(α + φ)"
    ],
    "a": 1,
    "w": "في الرفع الاحتكاك بيشتغل ضد الحركة، فالعزم Mt = (W·dm/2)·tan(φ + α)."
   },
   {
    "q": "The condition for a power screw to be self-locking is:",
    "o": [
     "α > φ",
     "α > 2φ",
     "α ≤ φ",
     "α = 2φ"
    ],
    "a": 2,
    "w": "القفل الذاتي لما α ≤ φ. عند α = φ بالضبط البرغي على حافة القفل وعزم الإنزال صفر."
   },
   {
    "q": "A screw is said to be overhauling if:",
    "o": [
     "α < φ",
     "α = φ",
     "α > φ",
     "α = 0"
    ],
    "a": 2,
    "w": "الـ overhauling بيحصل لما α أكبر من φ (α > φ)، فالحمل بينزل براهو."
   },
   {
    "q": "The efficiency of a power screw is maximum when the helix angle (α) is:",
    "o": [
     "45°",
     "90°",
     "45° − φ/2",
     "45° + φ/2"
    ],
    "a": 2,
    "w": "الكفاءة بتوصل أقصاها لما α = 45° − φ/2."
   },
   {
    "q": "In the textbook lowering-torque equation Ml = (W·dm/2)·tan( ? ), a negative value means the load descends by itself (overhauling, α > φ). Which expression replaces the question mark?",
    "o": [
     "tan(α + φ)",
     "tan(φ − α)",
     "tan(α − φ)",
     "0 (no torque term at all)"
    ],
    "a": 1,
    "w": "معادلة الإنزال في الكتاب (6.8) هي tan(φ − α)، وبتطلع سالبة لما α > φ، يعني الحمل بينزل براهو. (لو أخذنا المقدار بس، العزم الكابح اللازم بيكون tan(α − φ))."
   },
   {
    "q": "The torque required to lower the load (Ml) when α < φ (self-locking) is:",
    "o": [
     "Ml = (W·dm/2)·tan(φ − α)",
     "Ml = (W·dm/2)·tan(α − φ)",
     "Ml = (W·dm/2)·tan(α + φ)",
     "Ml = 0"
    ],
    "a": 0,
    "w": "موجب، يعني لازم عزم عشان الحمل ينزل."
   },
   {
    "q": "The overall efficiency of a power screw mechanism includes the friction from:",
    "o": [
     "Threads only.",
     "Collar only.",
     "Threads and collar.",
     "Bearings only."
    ],
    "a": 2,
    "w": "الكفاءة الكلية بتحسب احتكاك السنون واحتكاك الطوق (collar) مع بعض."
   },
   {
    "q": "The effort P required to raise or lower the load acts parallel to the load W.",
    "tf": true,
    "a": false,
    "w": "خطأ. القوة P عمودية على الحمل W."
   },
   {
    "q": "The torque required to raise the load is given by Mt = P × dm.",
    "tf": true,
    "a": false,
    "w": "خطأ. العزم Mt = P × dm/2، لأنّ P بتؤثر على نصف القطر."
   },
   {
    "q": "The condition for overhauling is that the helix angle (α) is less than the friction angle (φ).",
    "tf": true,
    "a": false,
    "w": "خطأ. الـ overhauling لما α أكبر من φ، مش أقل."
   },
   {
    "q": "If a screw is self-locking, the load will descend on its own unless an effort is applied to prevent it.",
    "tf": true,
    "a": false,
    "w": "خطأ. ده وصف الانهيار (overhauling). القفل الذاتي معناهو إنو الحمل ما بينزل براهو."
   },
   {
    "q": "The maximum efficiency of a power screw occurs when the helix angle is 45°.",
    "tf": true,
    "a": false,
    "w": "خطأ. أقصى كفاءة عند α = 45° − φ/2، مش 45° بالظبط."
   },
   {
    "q": "The torque required to lower the load is always zero for a self-locking screw.",
    "tf": true,
    "a": false,
    "w": "موجب (محتاج عزم للإنزال). بيساوي صفر عند α = φ بس."
   },
   {
    "q": "The friction in the collar bearing is generally neglected in the analysis of power screws.",
    "tf": true,
    "a": false,
    "w": "بيدخل في العزم الكلي والكفاءة الكلية."
   },
   {
    "q": "In the textbook table of collar friction coefficients (Table 6.3), the coefficient for steel on bronze is higher than for steel on cast iron.",
    "tf": true,
    "a": false,
    "w": "خطأ. حسب جدول 6.3 فولاذ–برونز أقل احتكاكاً من فولاذ–حديد زهر."
   },
   {
    "q": "The overall efficiency of a power screw is always higher than the thread efficiency.",
    "tf": true,
    "a": false,
    "w": "خطأ. الكفاءة الكلية أقل من كفاءة السنون لأنّ احتكاك الطوق بيضاف."
   },
   {
    "q": "The load W always acts in a vertically downward direction when analyzing the forces on the inclined plane model.",
    "tf": true,
    "a": true,
    "w": "صح. الحمل W دايماً لأسفل في نموذج المستوى المائل."
   },
   {
    "q": "The torque required to lower the load when α = φ (boundary of self-locking) is zero.",
    "tf": true,
    "a": true,
    "w": "صح. عند α = φ عزم الإنزال tan(φ − α) = tan 0 = 0."
   },
   {
    "q": "The coefficient of friction (μ) is equal to tan φ, where φ is the friction angle.",
    "tf": true,
    "a": true,
    "w": "صح. μ = tan φ، حيث φ زاوية الاحتكاك."
   },
   {
    "q": "The overall efficiency is calculated by dividing the useful work (work done on the load) by the total work input.",
    "tf": true,
    "a": true,
    "w": "صح. الكفاءة = الشغل المفيد ÷ الشغل المبذول."
   },
   {
    "q": "The maximum efficiency of a power screw is always less than 100%.",
    "tf": true,
    "a": true,
    "w": "ηmax = (1 − sin φ)/(1 + sin φ) < 1."
   }
  ],
  "extra": [
   {
    "q": "A single-start square screw has dm = 36 mm, lead 6 mm and μ = 0.12. Neglecting collar friction, the torque to raise a 10 kN load is about:",
    "o": [
     "11.9 N·m",
     "31.3 N·m",
     "62.7 N·m",
     "180 N·m"
    ],
    "a": 1,
    "w": "α = 3.04°، φ = 6.84°، Mt = 10000 × 18 × tan(9.88°) = 31 349 N·mm ≈ 31.3 N·m."
   },
   {
    "q": "For the same screw (dm = 36 mm, lead 6 mm, μ = 0.12, W = 10 kN), the torque to lower the load is about:",
    "o": [
     "12.0 N·m, so the screw is self-locking",
     "12.0 N·m, so the screw is overhauling",
     "−12.0 N·m, so the screw is self-locking",
     "0 N·m"
    ],
    "a": 0,
    "w": "Mt = 10000 × 18 × tan(6.84° − 3.04°) = 11 974 N·mm ≈ 12.0 N·m، موجب، يعني قفل ذاتي (φ > α)."
   },
   {
    "q": "The thread efficiency of the same screw (α = 3.04°, φ = 6.84°) is about:",
    "o": [
     "15%",
     "30%",
     "50%",
     "70%"
    ],
    "a": 1,
    "w": "η = tan α / tan(φ + α) = 0.0531 / 0.1741 = 30.5%."
   },
   {
    "q": "For μ = 0.1, the maximum efficiency of a square threaded screw is about:",
    "o": [
     "50%",
     "66%",
     "82%",
     "95%"
    ],
    "a": 2,
    "w": "φ = 5.71°، ηmax = (1 − sin φ)/(1 + sin φ) = 0.9005/1.0995 = 81.9%."
   },
   {
    "q": "Using the uniform wear theory, the collar friction torque for W = 20 kN, μc = 0.12, Do = 80 mm and Di = 50 mm is:",
    "o": [
     "39 N·m",
     "78 N·m",
     "156 N·m",
     "312 N·m"
    ],
    "a": 1,
    "w": "(Mt)c = μc·W·(Do + Di)/4 = 0.12 × 20000 × 130 / 4 = 78 000 N·mm = 78 N·m."
   },
   {
    "q": "A screw with α = 5° runs with μ = 0.08. The screw is:",
    "o": [
     "Self-locking",
     "Overhauling",
     "Exactly at the limit of self-locking",
     "Impossible to analyse"
    ],
    "a": 1,
    "w": "φ = atan 0.08 = 4.57° < α = 5°، يعني α > φ: انهيار."
   },
   {
    "q": "For an ISO metric trapezoidal thread (θ = 15°) with μ = 0.15, the value of μ·sec θ used in the equations is about:",
    "o": [
     "0.145",
     "0.155",
     "0.173",
     "0.300"
    ],
    "a": 1,
    "w": "μ·sec θ = 0.15 / cos 15° = 0.1553."
   },
   {
    "q": "The efficiency of a self-locking power screw is always:",
    "o": [
     "Equal to 100%",
     "Greater than 50%",
     "Less than 50%",
     "Exactly 75%"
    ],
    "a": 2,
    "w": "القفل الذاتي معناهو α ≤ φ، وكفاءة الرفع η = tan α / tan(α + φ)، فبتطلع أقل من 50%."
   },
   {
    "q": "According to the uniform wear theory, the collar friction torque is:",
    "o": [
     "(μc·W/3)·(Do³ − Di³)/(Do² − Di²)",
     "(μc·W/4)·(Do + Di)",
     "μc·W·(Do − Di)",
     "(μc·W/2)·dm"
    ],
    "a": 1,
    "w": "نصف القطر الفعال للـ collar = (Do + Di)/4، فالعزم = μc·W·(Do + Di)/4. الصيغة الأولى هي الـ uniform pressure."
   },
   {
    "q": "The self-locking property is lost when the lead of the screw is large.",
    "tf": true,
    "a": true,
    "w": "الـ lead الكبير بيكبّر زاوية الـ helix α (tan α = l / πdm)، ولما α تبقى أكبر من φ البرغي بيبطل يقفل ذاتياً."
   },
   {
    "q": "A power screw has a friction angle φ = 8° and a helix angle α = 5°. Is the screw self-locking?",
    "o": [
     "Yes, because φ > α",
     "No, because φ > α",
     "No, because α < 10°",
     "Not enough data"
    ],
    "a": 0,
    "w": "القفل الذاتي بيحصل لما φ أكبر من أو تساوي α (α ≤ φ). هنا 8° أكبر من 5°، فالبرغي بيقفل ذاتياً."
   },
   {
    "q": "For Acme threads (θ = half the thread angle = 14.5°), the coefficient of friction μ in the thread torque calculation is replaced by:",
    "o": [
     "μ·cos θ",
     "μ·sec θ",
     "μ·tan θ",
     "μ / sec θ"
    ],
    "a": 1,
    "w": "وجه السن مائل بزاوية θ، فالاحتكاك الفعّال بيزيد: μ' = μ·sec θ = μ / cos θ."
   }
  ]
 },
 {
  "exp": [
   "<b>الجاك (screw jack):</b> برغي يدور داخل صامولة ثابتة، رأسو فيها كأس بتشيل الحمل. وفي احتكاك طوق بين الكأس والرأس.",
   "<b>المواد:</b> البرغي فولاذ (مثلاً 30C8 أو 45C8) ومقوّى السطح. الصامولة برونز (phosphor bronze) لأنو أنعم وأرخص تبديل. الهيكل حديد زهر.",
   "<b>إجهادات البرغي:</b> ضغط مباشر <span dir=\"ltr\">σc = 4W/(π·dc²)</span>، التواء <span dir=\"ltr\">τ = 16(Mt)t/(π·dc³)</span>، وقص عرضي للسنون <span dir=\"ltr\">τs = W/(π·dc·t·z)</span>.",
   "<b>أقصى إجهاد قص للبرغي:</b> بنجمع الضغط والالتواء مع بعض: <span dir=\"ltr\">τmax = √((σc/2)² + τ²)</span>.",
   "<b>ضغط التلامس بين البرغي والصامولة:</b> <span dir=\"ltr\">Sb = 4W / (π·z·(d² − dc²))</span>، وz عدد السنون المتعشقة. ومنو بنحسب طول الصامولة <span dir=\"ltr\">= z·p</span>.",
   "<b>خطوات تصميم الجاك:</b> (1) سنون مربعة أو Acme عشان القفل الذاتي، (2) إجهادات البرغي (ضغط والتواء)، (3) أقصى إجهاد قص <span dir=\"ltr\">τmax</span>، (4) قص السنون وضغط التلامس <span dir=\"ltr\">Sb</span>، (5) فحص الانبعاج (buckling) لو الارتفاع كبير.",
   "<b>البرغي التفاضلي (differential):</b> برغيين على التوالي بنفس اتجاه الحلزون، الحركة الناتجة = الفرق <span dir=\"ltr\">p1 − p2</span>. بيعطي حركة صغيرة جداً لدورة كبيرة (ضبط دقيق).",
   "<b>البرغي المركب (compound):</b> نفس الفكرة لكن اتجاه الحلزون معاكس، الحركة الناتجة = المجموع <span dir=\"ltr\">p1 + p2</span> (حركة سريعة).",
   "<b>Recirculating ball screw:</b> كرات بين البرغي والصامولة، فاحتكاك دحرجي. كفاءة حتى <span dir=\"ltr\">90%</span>، ما فيو stick-slip، تقريباً بدون تآكل، وسعة تحميل أكبر.",
   "عيوب الـ ball screw: غالي، غالباً بينهار (overhauling) فمحتاج فرامل، مشاكل الانبعاج والسرعة الحرجة، ومحتاج نظافة عالية وزيت رقيق. بيستخدم في دركسون السيارات، الـ actuators وماكينات CNC."
  ],
  "quiz": [
   {
    "q": "A differential screw is defined as a mechanical device consisting of:",
    "o": [
     "Two screws in parallel.",
     "Two screws in series.",
     "A screw and a gear.",
     "A screw with a variable pitch."
    ],
    "a": 1,
    "w": "برغيين على التوالي، والحركة هي الفرق بينهم."
   },
   {
    "q": "A differential screw is used to obtain very small axial motion for a large rotation of the screw.",
    "tf": true,
    "a": true,
    "w": "صح. الحركة في الدورة = p1 − p2، وهي صغيرة جداً."
   }
  ],
  "extra": [
   {
    "q": "The nut of a screw jack is usually made of phosphor bronze because it:",
    "o": [
     "Is softer than the steel screw and cheaper to replace.",
     "Has a higher coefficient of friction than steel.",
     "Is stronger than the screw.",
     "Prevents self-locking."
    ],
    "a": 0,
    "w": "أنعم من البرغي، فالتآكل بيكون فيها."
   },
   {
    "q": "A differential screw has two right-hand threads with pitches 4 mm and 3 mm. One turn of the nut moves the screw by:",
    "o": [
     "1 mm",
     "3.5 mm",
     "7 mm",
     "12 mm"
    ],
    "a": 0,
    "w": "الحركة = الفرق بين الخطوتين: 4 − 3 = 1 مم."
   },
   {
    "q": "A compound screw has pitches 4 mm and 3 mm with opposite hands. One turn moves the nut by:",
    "o": [
     "1 mm",
     "3.5 mm",
     "7 mm",
     "12 mm"
    ],
    "a": 2,
    "w": "الحركة = مجموع الخطوتين: 4 + 3 = 7 مم."
   },
   {
    "q": "A load of 7 kN is carried by a nut with 4 engaged threads (d = 40 mm, dc = 33 mm). The unit bearing pressure is about:",
    "o": [
     "2.2 N/mm²",
     "4.4 N/mm²",
     "8.7 N/mm²",
     "17.5 N/mm²"
    ],
    "a": 1,
    "w": "Sb = 4W / (π·z·(d² − dc²)) = 28000 / (π × 4 × 511) = 4.36 N/mm²."
   },
   {
    "q": "A screw (dc = 33 mm, thread thickness at the core t = 3.5 mm) carries 10 kN with 4 threads engaged. The transverse shear stress in the screw is about:",
    "o": [
     "3.4 N/mm²",
     "6.9 N/mm²",
     "13.8 N/mm²",
     "27.6 N/mm²"
    ],
    "a": 1,
    "w": "τs = W / (π·dc·t·z) = 10000 / (π × 33 × 3.5 × 4) = 6.89 N/mm²."
   },
   {
    "q": "The efficiency of a recirculating ball screw can be as high as:",
    "o": [
     "40%",
     "60%",
     "90%",
     "100%"
    ],
    "a": 2,
    "w": "الكفاءة بتوصل حوالي 90%، مقابل حوالي 40% للبرغي العادي."
   },
   {
    "q": "Which statement about recirculating ball screws is correct?",
    "o": [
     "They are usually overhauling, so a separate brake is needed.",
     "They are cheaper than conventional power screws.",
     "They have a serious stick-slip problem.",
     "They wear out faster than conventional screws."
    ],
    "a": 0,
    "w": "احتكاكها قليل، فبتنهار وتحتاج فرامل."
   },
   {
    "q": "A differential screw mechanism is used to obtain:",
    "o": [
     "Very large axial motion for a small rotation",
     "Very small axial motion for a large rotation of the screw",
     "High efficiency with self-locking",
     "High rotational speed"
    ],
    "a": 1,
    "w": "الإزاحة في الدورة = الفرق بين الخطوتين (p1 − p2)، فبتطلع حركة صغيرة جداً ودقيقة."
   },
   {
    "q": "In a compound screw with pitches p1 and p2 of opposite hand, the net advance per revolution is:",
    "o": [
     "p1 − p2",
     "p1 + p2",
     "p1 × p2",
     "(p1 + p2) / 2"
    ],
    "a": 1,
    "w": "اتجاه السنون متعاكس، فالحركتين بيتجمعوا والإزاحة = p1 + p2."
   },
   {
    "q": "Which of the following is an advantage of recirculating ball screws over conventional screws?",
    "o": [
     "Lower manufacturing cost",
     "Inherent self-locking",
     "High efficiency (up to about 90%) and no stick-slip",
     "Simple construction with no lubrication needed"
    ],
    "a": 2,
    "w": "الكريات بتحوّل الانزلاق لتدحرج، فالاحتكاك قليل جداً والكفاءة بتوصل حوالي 90% وما في stick-slip."
   },
   {
    "q": "The main reason for using a thrust ball bearing at the collar instead of sliding contact is to:",
    "o": [
     "Make the screw self-locking",
     "Greatly reduce the collar friction torque and raise the efficiency",
     "Reduce the strength required of the screw",
     "Prevent buckling of the screw"
    ],
    "a": 1,
    "w": "الـ thrust ball bearing بيشيل معظم احتكاك الـ collar، فالعزم المطلوب بيقل والكفاءة بتزيد."
   },
   {
    "q": "In designing the nut of a screw jack, the number of engaged threads z is determined from:",
    "o": [
     "Torsional shear stress",
     "Tensile strength of the screw",
     "Permissible bearing pressure Sb",
     "Buckling limit"
    ],
    "a": 2,
    "w": "بنحسب z من الضغط المسموح بين السنون: z = 4W / (π (d² − dc²) Sb)، عشان وجوه السنون ما تتكسر من الضغط."
   },
   {
    "q": "A differential screw uses two threads of opposite hand on the same rod.",
    "tf": true,
    "a": false,
    "w": "الـ differential اتجاه السنين فيهو واحد والخطوتين مختلفتين. السنين المتعاكسة دي الـ compound screw."
   },
   {
    "q": "Recirculating ball screws need a separate brake because they are not self-locking.",
    "tf": true,
    "a": true,
    "w": "احتكاكها قليل جداً، فالحمل بينزل براهو (overhauling) ومحتاجين فرامل أو قفل."
   },
   {
    "q": "In a screw jack, the body of the screw is subjected to combined compression and torsion.",
    "tf": true,
    "a": true,
    "w": "الحمل بيدي ضغط محوري، وإدارة البرغي بتدي عزم لي، فالاتنين بيحصلوا مع بعض (combined stress)."
   },
   {
    "q": "Which application typically uses a recirculating ball screw because of its high precision and low wear?",
    "o": [
     "Hand-operated machine vice",
     "CNC machine tool slides",
     "Mechanical car jack",
     "Manual C-clamp"
    ],
    "a": 1,
    "w": "ماكينات الـ CNC محتاجة حركة دقيقة جداً وتآكل قليل، والـ ball screw بيدي كده. الملزمة والمشبك والجاك اليدوي ما محتاجين دقة زي دي."
   },
   {
    "q": "The bearing pressure between the screw and nut threads is inversely proportional to the number of engaged threads.",
    "tf": true,
    "a": true,
    "w": "Sb = 4W / (π z (d² − dc²))، يعني كل ما z زادت الحمل اتوزع والضغط قل."
   }
  ]
 }
];
