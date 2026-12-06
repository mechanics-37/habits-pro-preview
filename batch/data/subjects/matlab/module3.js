/* Module 3 content - authored from Mohamed's Lecture 3 slides (matrix functions, linear systems, 2-D graphics). Step-by-step lesson, question bank covering every slide item and all 26 Table 1.29 functions (Dec 1, 2026) */
var HUB_MODULE_3 = {
  lessonHtml: "<h3>1. مقدمة وأهداف المحاضرة (Overview &amp; Learning Objectives)</h3>\n<p>المحاضرة دي فيها تلاتة محاور: <strong>التعامل مع المصفوفات</strong> (استخراج الأجزاء المثلثية، قلب المصفوفة، المعكوس، والبحث عن عناصر)، <strong>حل أنظمة المعادلات الخطية</strong> AX = B بطريقتين، و<strong>الرسم ثنائي الأبعاد</strong> بأمر plot.</p>\n<p>بنهاية المحاضرة ح تكون قادر على:</p>\n<ul><li>استخراج الجزء السفلي والعلوي من مصفوفة بـ tril و triu.</li>\n<li>قلب المصفوفة رأسياً بـ flipud وأفقياً بـ fliplr.</li>\n<li>حساب معكوس مصفوفة بـ inv والبحث عن عناصر بشرط بـ find.</li>\n<li>حل نظام معادلات خطية بطريقة المعكوس وبطريقة القسمة A\\B والتأكد من الحل.</li>\n<li>رسم منحنى أو أكتر بـ plot، واختيار اللون والخط والعلامة، وكتابة عناوين المحاور وحدودها.</li>\n<li>التعرف على دوال الرسم المتخصصة في الجدول 1.29.</li></ul>\n<h3>2. الأجزاء المثلثية: tril و triu</h3>\n<p>عندنا المصفوفة a دي، وح نستخدمها في كل المحاور الأولى من المحاضرة:</p>\n<div class=\"code\">&gt;&gt; a = [1 2 3; 4 5 6; 7 8 9]\na =\n     1     2     3\n     4     5     6\n     7     8     9</div>\n<p><strong><code>tril(a)</code></strong> (lower triangle) بتخلّي القطر الرئيسي وكل العناصر <em>تحته</em> زي ما هي، وأي عنصر فوق القطر بيبقى صفر:</p>\n<div class=\"code\">&gt;&gt; tril(a)\nans =\n     1     0     0\n     4     5     0\n     7     8     9</div>\n<p><strong><code>triu(a)</code></strong> (upper triangle) العكس: بتخلّي القطر وكل العناصر <em>فوقه</em>، وأي عنصر تحت القطر بيبقى صفر:</p>\n<div class=\"code\">&gt;&gt; triu(a)\nans =\n     1     2     3\n     0     5     6\n     0     0     9</div>\n<p>حاجة مهمة: القطر نفسو بيفضل في الاتنين. وحجم المصفوفة ما بيتغير، بس بتتصفّر عناصر. مثال إضافي بمصفوفة 2×2:</p>\n<div class=\"code\">&gt;&gt; m = [2 7; 5 1];\n&gt;&gt; tril(m)\nans =\n     2     0\n     5     1\n&gt;&gt; triu(m)\nans =\n     2     7\n     0     1</div>\n<p><strong>خلاصة:</strong> tril بتحتفظ بالقطر وما تحتو، triu بتحتفظ بالقطر وما فوقو، والباقي أصفار.</p>\n<h3>3. قلب المصفوفة: flipud و fliplr</h3>\n<p>الاسمين فيهم اختصار: <code>ud</code> يعني up-down و<code>lr</code> يعني left-right.</p>\n<p><strong><code>flipud(a)</code></strong> بتقلب الصفوف من فوق لتحت، يعني الصف الأخير يبقى الأول:</p>\n<div class=\"code\">&gt;&gt; flipud(a)\nans =\n     7     8     9\n     4     5     6\n     1     2     3</div>\n<p><strong><code>fliplr(a)</code></strong> بتقلب الأعمدة من اليمين للشمال، يعني العمود الأخير يبقى الأول:</p>\n<div class=\"code\">&gt;&gt; fliplr(a)\nans =\n     3     2     1\n     6     5     4\n     9     8     7</div>\n<p>مثال إضافي بمصفوفة صغيرة، عشان تتأكد إنك فاهم:</p>\n<div class=\"code\">&gt;&gt; n = [1 2; 3 4];\n&gt;&gt; flipud(n)\nans =\n     3     4\n     1     2\n&gt;&gt; fliplr(n)\nans =\n     2     1\n     4     3</div>\n<p><strong>خلاصة:</strong> ud يقلب الصفوف (رأسي)، lr يقلب الأعمدة (أفقي). العناصر نفسها ما بتتغير، بس مكانها.</p>\n<h3>4. معكوس المصفوفة: inv</h3>\n<p>الأمر <code>inv(b)</code> بيرجّع معكوس المصفوفة المربعة b. في المحاضرة:</p>\n<div class=\"code\">&gt;&gt; b = [2 3; 4 5]\nb =\n     2     3\n     4     5\n&gt;&gt; inv(b)\nans =\n   -2.5000    1.5000\n    2.0000   -1.0000</div>\n<p>خلينا نتأكد من الناتج بالإيد. محدد b = (2×5) − (3×4) = 10 − 12 = −2. والمعكوس = (1 / −2) × [5 −3; −4 2] = [−2.5 1.5; 2 −1]، ودي نفس الأرقام اللي طلعت في ماتلاب.</p>\n<p>مثال إضافي على مصفوفة قطرية، وفيها المعكوس بيطلع بقلب كل عنصر على القطر:</p>\n<div class=\"code\">&gt;&gt; inv([2 0; 0 4])\nans =\n    0.5000         0\n         0    0.2500</div>\n<p>وانتبه: المصفوفة لازم تكون <strong>مربعة وغير شاذة (non-singular)</strong> عشان يكون ليها معكوس. لو شاذة (محددها صفر) ماتلاب بيطلع تحذير ويرجّع Inf.</p>\n<h3>5. البحث عن عناصر: find</h3>\n<p><strong><code>find(a &gt; 5)</code></strong> ما بترجّع القيم نفسها، بترجّع <strong>مواقع</strong> العناصر اللي بتحقق الشرط. وفي المحاضرة:</p>\n<div class=\"code\">&gt;&gt; find(a&gt;5)\nans =\n     3\n     6\n     8\n     9</div>\n<p>ليه الأرقام دي؟ لأنو ماتلاب بيرقّم عناصر المصفوفة <strong>عمود بعد عمود</strong> (column-major): بينزل العمود الأول من فوق لتحت، بعدين العمود التاني، وهكذا. للمصفوفة a الترقيم كده:</p>\n<div class=\"code\">موقع:   1  2  3  4  5  6  7  8  9\nالقيمة: 1  4  7  2  5  8  3  6  9</div>\n<p>العناصر الأكبر من 5 هي: 7 (موقع 3)، 8 (موقع 6)، 6 (موقع 8)، 9 (موقع 9). عشان كده طلع 3، 6، 8، 9.</p>\n<p>مثال إضافي بمتجه صف:</p>\n<div class=\"code\">&gt;&gt; v = [3 8 1 9 4];\n&gt;&gt; find(v&gt;3)\nans =\n     2     4     5</div>\n<p>العناصر 8 و 9 و 4 في المواقع 2 و 4 و 5.</p>\n<p><strong>خلاصة:</strong> find بترجّع مواقع مش قيم، والترقيم عمود بعد عمود.</p>\n<h3>6. أنظمة المعادلات الخطية (Section 1.14)</h3>\n<p>النظام بيكون <strong>غير شاذ (non-singular)</strong> لما مصفوفة المعاملات A ما تكون شاذة. نظام المعادلات الخطية المتزامنة غير الشاذ بالشكل <strong>AX = B</strong> بنحلو بطريقتين:</p>\n<ul><li><strong>(a)</strong> طريقة القسمة (Matrix Division): <code>X = A\\B</code></li>\n<li><strong>(b)</strong> طريقة المعكوس (Matrix Inversion): <code>X = inv(A)*B</code></li></ul>\n<p>الفكرة الرياضية لطريقة المعكوس: نضرب الطرفين في A<sup>-1</sup> من الشمال. AX = B تبقى A<sup>-1</sup>AX = A<sup>-1</sup>B، و A<sup>-1</sup>A = I (مصفوفة الوحدة)، فيبقى IX = A<sup>-1</sup>B يعني <strong>X = A<sup>-1</sup>B</strong>. والقسمة A\\B هي برضو حل نفس المعادلة.</p>\n<h3>7. مسألة E1.3: الحل خطوة بخطوة</h3>\n<p>المطلوب نجيب x1 و x2 و x3 للنظام ده:</p>\n<div class=\"code\">      x2 - 3x3 = -5\n2x1 + 3x2 -  x3 =  7\n4x1 + 5x2 - 2x3 = 10</div>\n<p>الخطوة الأولى: نكتب مصفوفة المعاملات A ومتجه الطرف الأيمن B. لاحظ أنو المعادلة الأولى ما فيها x1، فمعاملو صفر:</p>\n<div class=\"code\">&gt;&gt; A = [0 1 -3; 2 3 -1; 4 5 -2];\n&gt;&gt; B = [-5; 7; 10];</div>\n<p>الخطوة التانية: الحل بالمعكوس:</p>\n<div class=\"code\">&gt;&gt; x = inv(A)*B\nx =\n   -1.0000\n    4.0000\n    3.0000</div>\n<p>الخطوة التالتة: نتأكد إنو الحل صح بإننا نضرب A في x ونشوف هل يرجع B:</p>\n<div class=\"code\">&gt;&gt; check = A*x\ncheck =\n    -5\n     7\n    10</div>\n<p>وبالطريقة التانية (القسمة)، من المحاضرة:</p>\n<div class=\"code\">&gt;&gt; x = A\\B\nx =\n    -1\n     4\n     3</div>\n<p>الحلين نفس الحل: x1 = −1 و x2 = 4 و x3 = 3. لو عوّضنا بالإيد في المعادلة التانية: 2(−1) + 3(4) − 3 = −2 + 12 − 3 = 7 ✓.</p>\n<p>مثال إضافي صغير: x + y = 3 و x − y = 1.</p>\n<div class=\"code\">&gt;&gt; A = [1 1; 1 -1];\n&gt;&gt; B = [3; 1];\n&gt;&gt; x = A\\B\nx =\n     2\n     1</div>\n<p>يعني x = 2 و y = 1. اتأكد: 2+1 = 3 و 2−1 = 1.</p>\n<p><strong>خلاصة:</strong> نكتب A و B، ونحل بـ inv(A)*B أو بـ A\\B، ونتأكد بـ A*x. B لازم يكون عمود.</p>\n<h3>8. الرسم الأساسي: plot (Section 1.17.1)</h3>\n<p>ماتلاب فيه أوامر كتيرة للرسم: رسم ثنائي الأبعاد، رسم فوق بعض، رسومات متخصصة، رسم ثلاثي الأبعاد، وسطوح. المحاضرة بتركز على الرسم ثنائي الأبعاد.</p>\n<p>الأمر الأساسي هو:</p>\n<div class=\"code\">plot(x values, y values, 'style option')</div>\n<ul><li><strong>x values</strong> و <strong>y values</strong> متجهات فيها إحداثيات x و y للنقاط.</li>\n<li><strong>style option</strong> وسيط اختياري بيحدد اللون ونوع الخط وشكل العلامة. ولازم يتكتب بين علامتي تنصيص ' '.</li></ul>\n<p>مثال إضافي بسيط:</p>\n<div class=\"code\">&gt;&gt; x = 0:0.5:2;\n&gt;&gt; y = x.^2;\n&gt;&gt; plot(x, y, 'r--o')</div>\n<p>x = [0 0.5 1 1.5 2] و y = [0 0.25 1 2.25 4]. الرسمة خط أحمر متقطع وعلى كل نقطة دايرة. والمتجهين لازم يكون طولهم نفس الطول.</p>\n<h3>9. خيارات الألوان والخطوط والعلامات (Table 1.28)</h3>\n<p>الـ style option بيتكوّن من تلاتة أجزاء، تقدر تكتب جزء واحد أو أكتر وبأي ترتيب: لون، نوع خط، علامة.</p>\n<p><strong>الألوان:</strong></p>\n<ul><li><code>y</code> أصفر، <code>m</code> أرجواني (magenta)، <code>c</code> سماوي (cyan)، <code>r</code> أحمر</li>\n<li><code>g</code> أخضر، <code>b</code> أزرق، <code>w</code> أبيض، <code>k</code> أسود</li></ul>\n<p><strong>أنواع الخط:</strong></p>\n<ul><li><code>-</code> مصمت (solid)</li>\n<li><code>--</code> متقطع (dashed)</li>\n<li><code>:</code> منقّط (dotted)</li>\n<li><code>-.</code> شرطة ونقطة (dash-dot)</li></ul>\n<p><strong>العلامات:</strong></p>\n<ul><li><code>+</code> علامة زائد، <code>o</code> دايرة، <code>*</code> نجمة، <code>x</code> علامة ضرب</li>\n<li><code>.</code> نقطة، <code>^</code> مثلث لفوق، <code>s</code> مربع، <code>d</code> معيّن (diamond)، وغيرها</li></ul>\n<p>نقرأ كم style: <code>'g:s'</code> يعني أخضر منقّط وعلامات مربعة. <code>'k-.'</code> أسود شرطة ونقطة. <code>'b'</code> أزرق بس. انتبه: <code>k</code> هو الأسود مش <code>b</code>، لأنو b محجوزة للأزرق.</p>\n<h3>10. مسألة الرسم: تقريب sin(t)</h3>\n<p>في المحاضرة، بنرسم دالة الجيب sin(t) مع تقريبين ليها في رسمة واحدة:</p>\n<div class=\"code\">t = linspace(0, 2*pi, 100);\ny1 = sin(t);\ny2 = t;\ny3 = t - (t.^3)/6 + (t.^5)/120 - (t.^7)/5040;\nplot(t, y1, t, y2, '-', t, y3, 'o')\naxis([0 5 -1 5])\nxlabel('t')\nylabel('sin(t) approximation')\ntitle('sin(t) function')</div>\n<p>نمشي عليها سطر بسطر:</p>\n<ul><li><code>linspace(0, 2*pi, 100)</code> بتعمل 100 نقطة متساوية البعد من 0 لـ 2π.</li>\n<li><code>y1 = sin(t)</code> الدالة الحقيقية. <code>y2 = t</code> هو التقريب الخطي.</li>\n<li><code>y3</code> تقريب بأربعة حدود: t − t³/6 + t⁵/120 − t⁷/5040 (والمقامات 3! و 5! و 7!). لاحظ استخدام <code>.^</code> لأنو t متجه، والرفع للأس لازم يكون عنصر بعنصر.</li>\n<li><code>plot</code> بتاخد تلاتة أزواج في أمر واحد: (t, y1) من غير style فيطلع الخط الافتراضي، (t, y2) بخط مصمت '-'، و (t, y3) بعلامات دوائر 'o' من غير خط.</li>\n<li><code>axis([0 5 -1 5])</code> بتحدد الحدود: x من 0 لـ 5 و y من −1 لـ 5، بالترتيب [xmin xmax ymin ymax]. ولأنو t بتوصل لـ 6.28، الرسمة بتتقصّ عند 5.</li>\n<li><code>xlabel</code> و <code>ylabel</code> و <code>title</code> بيكتبوا اسم محور x واسم محور y وعنوان الرسمة. النص بين علامتي تنصيص.</li></ul>\n<p>في الرسمة الناتجة، التقريب الأربعة حدود بيلزق على sin(t) في أول الرسمة وبعدين بيبتدي يبعد، بينما التقريب الخطي بيبعد من بدري.</p>\n<h3>11. دوال الرسم المتخصصة (Table 1.29)</h3>\n<p>الجدول 1.29 بيسرد دوال لرسم بيانات x-y. ما محتاج تحفظ كل واحدة بالتفصيل، لكن اعرف الاسم والوظيفة:</p>\n<ul><li><code>area</code> رسم مساحة مملوءة. <code>bar</code> أعمدة رأسية. <code>barh</code> أعمدة أفقية.</li>\n<li><code>comet</code> رسم متحرك (animated). <code>compass</code> أسهم للأعداد المركبة. <code>feather</code> رسم ريشة.</li>\n<li><code>contour</code> خطوط كنتور. <code>contourf</code> كنتور مملوء.</li>\n<li><code>errorbar</code> رسم مع أشرطة الخطأ. <code>fill</code> مضلعات مملوءة بلون محدد. <code>fplot</code> رسم دالة بمتغير واحد.</li>\n<li><code>hist</code> هستوجرام. <code>rose</code> هستوجرام زاوي. <code>pareto</code> رسم باريتو. <code>pie</code> دائرة نسب.</li>\n<li><code>loglog</code> مقياس لوغاريتمي على x و y معاً. <code>semilogx</code> لوغاريتمي على x بس. <code>semilogy</code> لوغاريتمي على y بس.</li>\n<li><code>pcolor</code> رسم ألوان زائف للمصفوفة. <code>plotmatrix</code> مصفوفة نقاط انتشار. <code>scatter</code> نقاط منفصلة.</li>\n<li><code>plotyy</code> محورين y. <code>polar</code> إحداثيات قطبية. <code>quiver</code> مجالات المتجهات.</li>\n<li><code>stairs</code> رسم درجات. <code>stem</code> رسم ساق ودايرة للبيانات المتقطعة.</li></ul>\n<p>طريقة تحفظ: اربط الاسم بالمعنى. stem = ساق، pie = فطيرة، polar = قطبي، stairs = سلالم، loglog = لوغاريتم مرتين.</p>\n<h3>12. ملخص المحاضرة (Summary)</h3>\n<ul><li><strong>tril</strong> يحتفظ بالقطر وما تحتو، <strong>triu</strong> بالقطر وما فوقو.</li>\n<li><strong>flipud</strong> يقلب الصفوف، <strong>fliplr</strong> يقلب الأعمدة.</li>\n<li><strong>inv</strong> معكوس لمصفوفة مربعة غير شاذة. <strong>find</strong> بترجّع مواقع (عمود بعد عمود).</li>\n<li>AX = B بنحلو بـ <code>inv(A)*B</code> أو <code>A\\B</code>، ونتأكد بـ <code>A*x</code>.</li>\n<li><code>plot(x, y, 'style')</code> والـ style لون + خط + علامة. وبعدو axis و xlabel و ylabel و title.</li>\n<li>الجدول 1.29 فيه دوال الرسم المتخصصة: bar, pie, stem, stairs, loglog, polar وغيرها.</li></ul>",
  questions: [
  {
    "cat": "syntax",
    "q": "The function ________ returns the upper triangular part of a matrix.",
    "options": [
      "`tril()`",
      "`inv()`",
      "`flipud()`",
      "`triu()`"
    ],
    "answer": 3,
    "ar": "triu هي upper triangle: بتحتفظ بالقطر وما فوقو وتصفّر ما تحتو."
  },
  {
    "cat": "syntax",
    "q": "The function ________ returns the lower triangular part of a matrix.",
    "options": [
      "`find()`",
      "`tril()`",
      "`triu()`",
      "`fliplr()`"
    ],
    "answer": 1,
    "ar": "tril هي lower triangle: بتحتفظ بالقطر وما تحتو وتصفّر ما فوقو."
  },
  {
    "cat": "syntax",
    "q": "Which function reverses the order of the rows of a matrix (flips it upside down)?",
    "options": [
      "`flipud()`",
      "`fliplr()`",
      "`triu()`",
      "`inv()`"
    ],
    "answer": 0,
    "ar": "ud يعني up-down، فالصفوف بتتقلب من فوق لتحت."
  },
  {
    "cat": "syntax",
    "q": "Which function reverses the order of the columns of a matrix (flips it left to right)?",
    "options": [
      "`fliplr()`",
      "`flipud()`",
      "`tril()`",
      "`find()`"
    ],
    "answer": 0,
    "ar": "lr يعني left-right، فالأعمدة بتتقلب من اليمين للشمال."
  },
  {
    "cat": "output",
    "q": "If `a = [1 2 3; 4 5 6; 7 8 9]`, what is the output of `tril(a)`?",
    "options": [
      "`[1 2 3; 0 5 6; 0 0 9]`",
      "`[0 0 0; 4 0 0; 7 8 0]`",
      "`[1 0 0; 4 5 0; 7 8 9]`",
      "`[1 2 3; 4 5 0; 7 0 0]`"
    ],
    "answer": 2,
    "ar": "tril بتخلّي القطر وما تحتو وتصفّر ما فوقو."
  },
  {
    "cat": "output",
    "q": "If `a = [1 2 3; 4 5 6; 7 8 9]`, what is the output of `triu(a)`?",
    "options": [
      "`[0 2 3; 0 0 6; 0 0 0]`",
      "`[1 2 3; 4 5 6; 0 0 0]`",
      "`[1 0 0; 4 5 0; 7 8 9]`",
      "`[1 2 3; 0 5 6; 0 0 9]`"
    ],
    "answer": 3,
    "ar": "triu بتخلّي القطر وما فوقو وتصفّر ما تحتو."
  },
  {
    "cat": "output",
    "q": "If `a = [1 2 3; 4 5 6; 7 8 9]`, what is the output of `flipud(a)`?",
    "options": [
      "`[7 8 9; 4 5 6; 1 2 3]`",
      "`[9 8 7; 6 5 4; 3 2 1]`",
      "`[3 2 1; 6 5 4; 9 8 7]`",
      "`[1 4 7; 2 5 8; 3 6 9]`"
    ],
    "answer": 0,
    "ar": "الصفوف بتتقلب: الأخير [7 8 9] بقى الأول."
  },
  {
    "cat": "output",
    "q": "If `a = [1 2 3; 4 5 6; 7 8 9]`, what is the output of `fliplr(a)`?",
    "options": [
      "`[7 8 9; 4 5 6; 1 2 3]`",
      "`[3 2 1; 6 5 4; 9 8 7]`",
      "`[9 8 7; 6 5 4; 3 2 1]`",
      "`[1 4 7; 2 5 8; 3 6 9]`"
    ],
    "answer": 1,
    "ar": "الأعمدة بتتقلب: العمود الأخير [3;6;9] بقى الأول."
  },
  {
    "cat": "tf",
    "q": "The function `triu()` replaces the elements below the main diagonal with zeros.",
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "ar": "صح. triu بتحتفظ بالقطر وما فوقو، والعناصر تحت القطر بتتصفّر."
  },
  {
    "cat": "tf",
    "q": "The function `tril()` returns the upper triangular part of a matrix.",
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "ar": "غلط. tril هي الجزء السفلي (lower). الجزء العلوي هو triu."
  },
  {
    "cat": "tf",
    "q": "The function `flipud()` interchanges the columns of a matrix from left to right.",
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "ar": "غلط. flipud بتقلب الصفوف (up-down). اللي بتقلب الأعمدة هي fliplr."
  },
  {
    "cat": "syntax",
    "q": "To find the inverse of a square matrix `b`, use ________.",
    "options": [
      "`inv(b)`",
      "`triu(b)`",
      "`flipud(b)`",
      "`b'`"
    ],
    "answer": 0,
    "ar": "inv(b) بترجّع معكوس المصفوفة المربعة غير الشاذة."
  },
  {
    "cat": "output",
    "q": "If `b = [2 3; 4 5]`, what is the output of `inv(b)`?",
    "options": [
      "`[2.5000 -1.5000; -2.0000 1.0000]`",
      "`[5 -3; -4 2]`",
      "`[0.5000 0.3333; 0.2500 0.2000]`",
      "`[-2.5000 1.5000; 2.0000 -1.0000]`"
    ],
    "answer": 3,
    "ar": "المحدد −2 والمعكوس (1/−2)×[5 −3; −4 2] = [−2.5 1.5; 2 −1]. الصيغة اللي بتديك مقلوب كل عنصر لوحدو (0.5 و0.3333...) غلط، لأن inv مش 1/x على العناصر."
  },
  {
    "cat": "syntax",
    "q": "Which function is used to find the indices of the elements of a matrix that satisfy a condition?",
    "options": [
      "`search()`",
      "`index()`",
      "`find()`",
      "`locate()`"
    ],
    "answer": 2,
    "ar": "find بترجّع مواقع (indices) العناصر اللي بتحقق الشرط."
  },
  {
    "cat": "output",
    "q": "If `a = [1 2 3; 4 5 6; 7 8 9]`, what is the output of `find(a>5)`?",
    "options": [
      "`[7 8 9]`",
      "`[1; 2; 3; 4]`",
      "`[7; 8; 6; 9]`",
      "`[3; 6; 8; 9]`"
    ],
    "answer": 3,
    "ar": "المواقع عمود بعد عمود. 7 في موقع 3، 8 في 6، 6 في 8، 9 في 9."
  },
  {
    "cat": "output",
    "q": "If `a = [1 2 3; 4 5 6; 7 8 9]`, what is the output of `find(a==5)`?",
    "options": [
      "`1`",
      "`[2 2]`",
      "`5`",
      "`2`"
    ],
    "answer": 2,
    "ar": "الترقيم عمود بعد عمود: 1، 4، 7، 2، 5. فالرقم 5 في الموقع الخامس."
  },
  {
    "cat": "output",
    "q": "If `a = [1 2 3; 4 5 6; 7 8 9]`, what is the output of `find(a>8)`?",
    "options": [
      "`9`",
      "`[7; 8; 9]`",
      "`[8; 9]`",
      "`3`"
    ],
    "answer": 0,
    "ar": "العنصر الوحيد الأكبر من 8 هو 9 وهو في الموقع 9."
  },
  {
    "cat": "tf",
    "q": "`find(a>5)` returns the values of the elements that are greater than 5.",
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "ar": "غلط. find بترجّع مواقع العناصر، مش قيمها."
  },
  {
    "cat": "tf",
    "q": "MATLAB numbers the elements of a matrix column by column, so `find` returns column-major indices.",
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "ar": "صح. الترقيم بينزل العمود الأول وبعدين التاني وهكذا."
  },
  {
    "cat": "tf",
    "q": "The function `inv()` can be applied to any matrix, even a non-square one.",
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "ar": "غلط. inv للمصفوفة المربعة بس."
  },
  {
    "cat": "debug",
    "q": "What is the output of the following code? `inv([1 2 3; 4 5 6])`",
    "options": [
      "Error",
      "`[-2 1; 1.5 -0.5]`",
      "`[0 0 0; 0 0 0]`",
      "`[1 4; 2 5; 3 6]`"
    ],
    "answer": 0,
    "ar": "المصفوفة 2×3 مش مربعة، فـ inv بتطلع Error."
  },
  {
    "cat": "debug",
    "q": "What is the output of the following code? `A = [1 2; 3 4]; B = [1 2 3]; A\\B`",
    "options": [
      "`[0.5 1 1.5]`",
      "`[-2 1 0]`",
      "`[1 2 3]`",
      "Error"
    ],
    "answer": 3,
    "ar": "A عندها صفين و B عندها صف واحد، فالأبعاد ما بتتوافق وبتطلع Error."
  },
  {
    "cat": "concept",
    "q": "A system of simultaneous linear equations AX = B can be solved using two methods: matrix division and ________.",
    "options": [
      "Matrix transposition",
      "Matrix inversion",
      "Matrix flipping",
      "Matrix addition"
    ],
    "answer": 1,
    "ar": "المحاضرة بتقول طريقتين: القسمة (A\\B) والمعكوس (inv(A)*B)."
  },
  {
    "cat": "concept",
    "q": "A system of linear equations is non-singular if the matrix A containing the coefficients of the equations is ________.",
    "options": [
      "A zero matrix",
      "Non-singular",
      "A row vector",
      "Singular"
    ],
    "answer": 1,
    "ar": "النظام غير الشاذ مصفوفة معاملاتو A غير شاذة، يعني ليها معكوس."
  },
  {
    "cat": "syntax",
    "q": "Which command solves AX = B by the matrix inversion method?",
    "options": [
      "`X = inv(B)*A`",
      "`X = inv(A)*B`",
      "`X = A*inv(B)`",
      "`X = inv(A)+B`"
    ],
    "answer": 1,
    "ar": "نضرب الطرفين في معكوس A من الشمال، فيبقى X = inv(A)*B."
  },
  {
    "cat": "syntax",
    "q": "Which command solves AX = B by the matrix division method?",
    "options": [
      "`X = B\\A`",
      "`X = A*B`",
      "`X = A/B`",
      "`X = A\\B`"
    ],
    "answer": 3,
    "ar": "A\\B هي القسمة اليسارية وبتحل AX = B. اتجاه الشرطة المايلة مهم."
  },
  {
    "cat": "concept",
    "q": "To solve AX = B by inversion we multiply both sides by A^-1. Since A^-1 · A = ________, we get X = A^-1 · B.",
    "options": [
      "The matrix A",
      "The matrix B",
      "The zero matrix",
      "The identity matrix I"
    ],
    "answer": 3,
    "ar": "A^-1 A = I و IX = X، فيبقى X = A^-1 B."
  },
  {
    "cat": "syntax",
    "q": "For problem E1.3, the matrix B is entered as ________.",
    "options": [
      "`B = (-5; 7; 10);`",
      "`B = [-5; 7; 10];`",
      "`B = [-5 7 10];`",
      "`B = [-5, 7, 10];`"
    ],
    "answer": 1,
    "ar": "الفاصلة المنقوطة بين القيم بتعمل صفوف جديدة، فالنتيجة عمود 3×1."
  },
  {
    "cat": "syntax",
    "q": "For problem E1.3 (x2 - 3x3 = -5, 2x1 + 3x2 - x3 = 7, 4x1 + 5x2 - 2x3 = 10), the coefficient matrix is entered as ________.",
    "options": [
      "`A = [1 -3; 3 -1; 5 -2];`",
      "`A = [0 2 4; 1 3 5; -3 -1 -2];`",
      "`A = [2 3 -1; 4 5 -2; 0 1 -3];`",
      "`A = [0 1 -3; 2 3 -1; 4 5 -2];`"
    ],
    "answer": 3,
    "ar": "كل معادلة صف، والمعادلة الأولى ما فيها x1 فمعاملو صفر. المصفوفة المنقولة (transpose) غلط لأن كل معادلة لازم تكون صف مش عمود."
  },
  {
    "cat": "output",
    "q": "For the equations x2 - 3x3 = -5, 2x1 + 3x2 - x3 = 7 and 4x1 + 5x2 - 2x3 = 10, what is the solution `x`?",
    "options": [
      "`x = [-5; 7; 10]`",
      "`x = [-1; 4; 3]`",
      "`x = [-1; 3; 4]`",
      "`x = [1; 4; 3]`"
    ],
    "answer": 1,
    "ar": "من المحاضرة: x1 = −1 و x2 = 4 و x3 = 3."
  },
  {
    "cat": "output",
    "q": "In problem E1.3, after `x = A\\B`, what is the output of `check = A*x`?",
    "options": [
      "`[1; 1; 1]`",
      "`[-5; 7; 10]`",
      "`[-1; 4; 3]`",
      "`[0; 0; 0]`"
    ],
    "answer": 1,
    "ar": "لو الحل صح، A*x لازم يرجّع B، يعني [−5; 7; 10]."
  },
  {
    "cat": "output",
    "q": "Solve 3x + y = 5 and 2x + 3y = 7 using `A = [3 1; 2 3]; B = [5; 7]; x = A\\B`. What is `x` (format short)?",
    "options": [
      "`[1.1429; 1.5714]`",
      "`[1.5714; 1.1429]`",
      "`[2; 1]`",
      "`[1; 2]`"
    ],
    "answer": 0,
    "ar": "من المعادلة الأولى y = 5 − 3x، نعوّض في التانية: 2x + 15 − 9x = 7 يعني x = 8/7 = 1.1429 و y = 11/7 = 1.5714."
  },
  {
    "cat": "tf",
    "q": "The matrix inversion method can be used when the coefficient matrix A is singular.",
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "ar": "غلط. المصفوفة الشاذة ما عندها معكوس."
  },
  {
    "cat": "tf",
    "q": "In `X = A\\B`, the backslash is the left matrix division operator.",
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "ar": "صح. A\\B قسمة يسارية وبتحل AX = B."
  },
  {
    "cat": "tf",
    "q": "`check = A*x` should return the matrix B if the solution x is correct.",
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "ar": "صح. A*x = B للحل الصحيح."
  },
  {
    "cat": "debug",
    "q": "What is the output of the following code? `A = [0 1 -3; 2 3 -1; 4 5 -2]; B = [-5 7 10]; x = A\\B`",
    "options": [
      "`x = [0; 0; 0]`",
      "`x = [-1 4 3]`",
      "Error",
      "`x = [-1; 4; 3]`"
    ],
    "answer": 2,
    "ar": "B اتكتب كصف 1×3 بدل عمود 3×1، فالأبعاد ما بتتوافق وبتطلع Error."
  },
  {
    "cat": "debug",
    "q": "What is the output of the following code? `A = [1 2 3; 4 5 6; 7 8 10]; B = [1; 2; 3]; x = A/B`",
    "options": [
      "`x = [0; 0; 1]`",
      "Error",
      "`x = 1`",
      "`x = [1; 2; 3]`"
    ],
    "answer": 1,
    "ar": "/ هي القسمة اليمنى، و A عندها 3 أعمدة بينما B عمود واحد، فالأبعاد ما بتتوافق وبتطلع Error. نظام AX = B بياخد A\\B."
  },
  {
    "cat": "syntax",
    "q": "The basic command for producing a simple 2-D plot is ________.",
    "options": [
      "`legend()`",
      "`plot()`",
      "`plot3()`",
      "`display()`"
    ],
    "answer": 1,
    "ar": "plot(x values, y values, 'style option') هو الأمر الأساسي للرسم ثنائي الأبعاد."
  },
  {
    "cat": "concept",
    "q": "In `plot(x values, y values, 'style option')`, x values and y values are ________.",
    "options": [
      "Scalars only",
      "Strings that name the axes",
      "The color and the line style",
      "Vectors containing the x- and y-coordinates of the points"
    ],
    "answer": 3,
    "ar": "x values و y values متجهات فيها إحداثيات x و y للنقاط."
  },
  {
    "cat": "concept",
    "q": "The style option in the `plot` command is ________.",
    "options": [
      "An optional argument that specifies the color, line-style and point-marker style",
      "An optional argument that specifies the title of the plot",
      "A required argument that specifies the axis limits",
      "A required argument that specifies the number of points"
    ],
    "answer": 0,
    "ar": "الـ style option اختياري، وبيحدد اللون ونوع الخط وشكل العلامة."
  },
  {
    "cat": "concept",
    "q": "MATLAB graphics commands can be used to create ________.",
    "options": [
      "Basic 2-D plots, overlay plots, specialized 2-D plots, 3-D plots, and mesh and surface plots",
      "Only basic 2-D plots",
      "Only text output, with no graphics",
      "Only 3-D plots"
    ],
    "answer": 0,
    "ar": "المحاضرة بتقول إنو ماتلاب فيه أوامر لرسم 2-D أساسي، رسم فوق بعض، رسومات 2-D متخصصة، 3-D، ورسم mesh و surface."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the color letter `r` stands for ________.",
    "options": [
      "Green",
      "Blue",
      "Red",
      "Black"
    ],
    "answer": 2,
    "ar": "r أحمر (red)."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the color letter `k` stands for ________.",
    "options": [
      "Black",
      "Yellow",
      "White",
      "Blue"
    ],
    "answer": 0,
    "ar": "k هو الأسود. الأزرق هو b."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the letters `y`, `m` and `c` stand for ________ respectively.",
    "options": [
      "Yellow, magenta, cyan",
      "Yellow, magenta, red",
      "Yellow, black, cyan",
      "White, magenta, cyan"
    ],
    "answer": 0,
    "ar": "y أصفر، m أرجواني (magenta)، c سماوي (cyan)."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the letters `g`, `b` and `w` stand for ________ respectively.",
    "options": [
      "Green, black, white",
      "Green, blue, yellow",
      "Gray, blue, white",
      "Green, blue, white"
    ],
    "answer": 3,
    "ar": "g أخضر، b أزرق، w أبيض."
  },
  {
    "cat": "concept",
    "q": "The line-style option `--` produces a ________.",
    "options": [
      "Solid line",
      "Dashed line",
      "Dash-dot line",
      "Dotted line"
    ],
    "answer": 1,
    "ar": "-- متقطع (dashed)."
  },
  {
    "cat": "concept",
    "q": "The line-style option `:` produces a ________.",
    "options": [
      "Solid line",
      "Dotted line",
      "Dash-dot line",
      "Dashed line"
    ],
    "answer": 1,
    "ar": ": منقّط (dotted)."
  },
  {
    "cat": "concept",
    "q": "The line-style option `-.` produces a ________.",
    "options": [
      "Dash-dot line",
      "Dotted line",
      "Solid line",
      "Dashed line"
    ],
    "answer": 0,
    "ar": "-. شرطة ونقطة (dash-dot)."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the marker `o` is a ________.",
    "options": [
      "Circle",
      "Point",
      "Square",
      "Plus sign"
    ],
    "answer": 0,
    "ar": "o دايرة. العلامة + هي plus sign و s هي المربع."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the marker `^` is a ________.",
    "options": [
      "Up triangle",
      "X-mark",
      "Square",
      "Diamond"
    ],
    "answer": 0,
    "ar": "^ مثلث لفوق (up triangle)."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the marker `s` is a ________.",
    "options": [
      "Asterisk",
      "Diamond",
      "Circle",
      "Square"
    ],
    "answer": 3,
    "ar": "s مربع (square). الماسة (diamond) هي d."
  },
  {
    "cat": "concept",
    "q": "In the plot style option, the markers `+`, `*` and `x` are ________ respectively.",
    "options": [
      "Asterisk, plus sign, x-mark",
      "Plus sign, asterisk, diamond",
      "Plus sign, point, x-mark",
      "Plus sign, asterisk, x-mark"
    ],
    "answer": 3,
    "ar": "+ علامة زائد، * نجمة، x علامة ضرب."
  },
  {
    "cat": "output",
    "q": "What does `plot(x, y, 'g:s')` draw?",
    "options": [
      "A green dashed line with circle markers",
      "A dotted line with green stars",
      "A green solid line with square markers",
      "A green dotted line with square markers"
    ],
    "answer": 3,
    "ar": "g أخضر، : منقّط، s مربع."
  },
  {
    "cat": "output",
    "q": "What does `plot(x, y, 'r--o')` draw?",
    "options": [
      "A blue dashed line with circle markers",
      "A red dash-dot line with star markers",
      "A red dotted line with circle markers",
      "A red dashed line with circle markers"
    ],
    "answer": 3,
    "ar": "r أحمر، -- متقطع، o دايرة."
  },
  {
    "cat": "output",
    "q": "What does `plot(x, y, 'k-.')` draw?",
    "options": [
      "A black dashed line",
      "A blue dash-dot line",
      "A black dotted line",
      "A black dash-dot line"
    ],
    "answer": 3,
    "ar": "k أسود و -. شرطة ونقطة."
  },
  {
    "cat": "tf",
    "q": "The color code `b` stands for black in a plot style option.",
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "ar": "غلط. b هي الأزرق (blue). الأسود هو k."
  },
  {
    "cat": "tf",
    "q": "The color code `w` stands for white.",
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "ar": "صح. w أبيض."
  },
  {
    "cat": "tf",
    "q": "The marker `d` draws diamonds.",
    "options": [
      "True",
      "False"
    ],
    "answer": 0,
    "ar": "صح. d معيّن (diamond)."
  },
  {
    "cat": "tf",
    "q": "The line style `--` draws a dotted line.",
    "options": [
      "True",
      "False"
    ],
    "answer": 1,
    "ar": "غلط. -- متقطع (dashed). المنقّط هو :."
  },
  {
    "cat": "concept",
    "q": "The command `t = linspace(0, 2*pi, 100)` generates ________.",
    "options": [
      "100 points equally spaced between 0 and 100",
      "100 points equally spaced between 0 and 2π",
      "2 points between 0 and 100",
      "A step of 2π starting from 0"
    ],
    "answer": 1,
    "ar": "linspace(بداية، نهاية، عدد النقاط): 100 نقطة متساوية من 0 لـ 2π."
  },
  {
    "cat": "syntax",
    "q": "Which command sets the x-axis from 0 to 5 and the y-axis from -1 to 5?",
    "options": [
      "`axis([0 -1 5 5])`",
      "`axis([0 5 -1 5])`",
      "`axis(0, 5, -1, 5)`",
      "`axis[0 5 -1 5]`"
    ],
    "answer": 1,
    "ar": "الترتيب [xmin xmax ymin ymax] داخل متجه بين أقواس مربعة وبين قوسين دائريين."
  },
  {
    "cat": "syntax",
    "q": "To label the horizontal axis with the text t, use ________.",
    "options": [
      "`xlabel('t')`",
      "`label('t')`",
      "`title('t')`",
      "`ylabel('t')`"
    ],
    "answer": 0,
    "ar": "xlabel لمحور x و ylabel لمحور y."
  },
  {
    "cat": "syntax",
    "q": "To label the vertical axis with the text sin(t) approximation, use ________.",
    "options": [
      "`axis('sin(t) approximation')`",
      "`title('sin(t) approximation')`",
      "`ylabel('sin(t) approximation')`",
      "`xlabel('sin(t) approximation')`"
    ],
    "answer": 2,
    "ar": "ylabel لمحور y الرأسي."
  },
  {
    "cat": "syntax",
    "q": "To write the text sin(t) function at the top of a plot, use ________.",
    "options": [
      "`ylabel('sin(t) function')`",
      "`title('sin(t) function')`",
      "`axis('sin(t) function')`",
      "`xlabel('sin(t) function')`"
    ],
    "answer": 1,
    "ar": "title بتكتب عنوان الرسمة."
  },
  {
    "cat": "concept",
    "q": "In `plot(t, y1, t, y2, '-', t, y3, 'o')`, the number of curves plotted is ________.",
    "options": [
      "4",
      "3",
      "2",
      "1"
    ],
    "answer": 1,
    "ar": "في ثلاث أزواج (t,y1) و (t,y2) و (t,y3)."
  },
  {
    "cat": "output",
    "q": "In the sin(t) program, `plot(t, y3, 'o')` draws the curve y3 as ________.",
    "options": [
      "A dotted line with squares",
      "Circle markers only, with no connecting line",
      "A solid line with circles",
      "A dashed line"
    ],
    "answer": 1,
    "ar": "الـ style 'o' هو علامة فقط، فبتطلع دوائر من غير خط."
  },
  {
    "cat": "concept",
    "q": "In the sin(t) program, `y2 = t` is called the ________ approximation of sin(t).",
    "options": [
      "4-term",
      "Quadratic",
      "Logarithmic",
      "Linear"
    ],
    "answer": 3,
    "ar": "في الرسمة اسمو Linear approximation. الأربعة حدود هو y3."
  },
  {
    "cat": "concept",
    "q": "In the sin(t) program, `y3 = t - (t.^3)/6 + (t.^5)/120 - (t.^7)/5040` is the ________ approximation of sin(t).",
    "options": [
      "Linear",
      "4-term",
      "Logarithmic",
      "2-term"
    ],
    "answer": 1,
    "ar": "y3 فيه أربعة حدود: t و t³ و t⁵ و t⁷."
  },
  {
    "cat": "syntax",
    "q": "To raise every element of the vector `t` to the power 3, we write ________.",
    "options": [
      "`t.^3`",
      "`t**3`",
      "`t^^3`",
      "`t^3`"
    ],
    "answer": 0,
    "ar": "النقطة قبل ^ بتخلّي الرفع للأس عنصر بعنصر."
  },
  {
    "cat": "debug",
    "q": "What is the output of the following code? `t = linspace(0, 2*pi, 100); y = t^3;`",
    "options": [
      "`y` becomes a vector of 100 cubes",
      "`y` becomes a 100x100 matrix",
      "`y = 0`",
      "Error"
    ],
    "answer": 3,
    "ar": "t متجه 1×100، و ^ لوحدها بتحاول ترفع مصفوفة لأس فبتطلع Error. الصحيح t.^3."
  },
  {
    "cat": "debug",
    "q": "What is the output of the following code? `plot([1 2 3], [4 5])`",
    "options": [
      "A plot with 5 points",
      "A plot with 2 points",
      "Error",
      "A plot with 3 points"
    ],
    "answer": 2,
    "ar": "المتجهين مختلفين في الطول (3 و 2) فبتطلع Error."
  },
  {
    "cat": "debug",
    "q": "What is the output of the following code? `axis[0 5 -1 5]`",
    "options": [
      "Prints 0 5 -1 5",
      "Error",
      "Opens a new figure window",
      "Sets the limits of the plot"
    ],
    "answer": 1,
    "ar": "axis دالة، فلازم قوسين دائريين: axis([0 5 -1 5]). من غيرهم بتطلع Error."
  },
  {
    "cat": "syntax",
    "q": "Which function creates a filled area plot?",
    "options": [
      "`area()`",
      "`pie()`",
      "`bar()`",
      "`stairs()`"
    ],
    "answer": 0,
    "ar": "area بتعمل رسم مساحة مملوءة."
  },
  {
    "cat": "syntax",
    "q": "Which function creates a bar graph?",
    "options": [
      "`area()`",
      "`bar()`",
      "`stem()`",
      "`pie()`"
    ],
    "answer": 1,
    "ar": "bar بتعمل رسم أعمدة."
  },
  {
    "cat": "concept",
    "q": "Which function creates a horizontal bar graph?",
    "options": [
      "`bar()`",
      "`barh()`",
      "`hist()`",
      "`pareto()`"
    ],
    "answer": 1,
    "ar": "barh أعمدة أفقية (h من horizontal)."
  },
  {
    "cat": "concept",
    "q": "Which function makes an animated 2-D plot?",
    "options": [
      "`feather()`",
      "`stairs()`",
      "`compass()`",
      "`comet()`"
    ],
    "answer": 3,
    "ar": "comet رسم متحرك (animated)."
  },
  {
    "cat": "concept",
    "q": "Which function creates an arrow graph for complex numbers?",
    "options": [
      "`compass()`",
      "`polar()`",
      "`quiver()`",
      "`rose()`"
    ],
    "answer": 0,
    "ar": "compass أسهم للأعداد المركبة."
  },
  {
    "cat": "concept",
    "q": "Which function makes contour plots?",
    "options": [
      "`pcolor()`",
      "`area()`",
      "`contour()`",
      "`fill()`"
    ],
    "answer": 2,
    "ar": "contour بتعمل خطوط كنتور."
  },
  {
    "cat": "concept",
    "q": "Which function makes filled contour plots?",
    "options": [
      "`contour()`",
      "`pcolor()`",
      "`area()`",
      "`contourf()`"
    ],
    "answer": 3,
    "ar": "contourf كنتور مملوء. الـ f من filled."
  },
  {
    "cat": "concept",
    "q": "Which function plots a graph and puts error bars?",
    "options": [
      "`errorbar()`",
      "`stem()`",
      "`scatter()`",
      "`feather()`"
    ],
    "answer": 0,
    "ar": "errorbar بترسم وتحط أشرطة الخطأ."
  },
  {
    "cat": "concept",
    "q": "Which function makes a feather plot?",
    "options": [
      "`comet()`",
      "`pareto()`",
      "`feather()`",
      "`stairs()`"
    ],
    "answer": 2,
    "ar": "feather رسم ريشة."
  },
  {
    "cat": "syntax",
    "q": "Which function draws filled polygons of a specified color?",
    "options": [
      "`fill()`",
      "`pie()`",
      "`bar()`",
      "`area()`"
    ],
    "answer": 0,
    "ar": "fill بترسم مضلعات مملوءة بلون محدد."
  },
  {
    "cat": "concept",
    "q": "Which function plots a function of a single variable?",
    "options": [
      "`hist()`",
      "`pcolor()`",
      "`plotyy()`",
      "`fplot()`"
    ],
    "answer": 3,
    "ar": "fplot بترسم دالة بمتغير واحد."
  },
  {
    "cat": "syntax",
    "q": "Which function makes histograms?",
    "options": [
      "`pareto()`",
      "`bar()`",
      "`hist()`",
      "`rose()`"
    ],
    "answer": 2,
    "ar": "hist بتعمل هستوجرام."
  },
  {
    "cat": "concept",
    "q": "Which function creates a plot with a log scale on both the x and y axes?",
    "options": [
      "`loglog()`",
      "`semilogx()`",
      "`plotyy()`",
      "`semilogy()`"
    ],
    "answer": 0,
    "ar": "loglog لوغاريتمي على المحورين. semilogx و semilogy على محور واحد بس."
  },
  {
    "cat": "concept",
    "q": "Which function makes Pareto plots?",
    "options": [
      "`hist()`",
      "`errorbar()`",
      "`pareto()`",
      "`pie()`"
    ],
    "answer": 2,
    "ar": "pareto بترسم رسم باريتو."
  },
  {
    "cat": "concept",
    "q": "Which function makes a pseudo color plot of a matrix?",
    "options": [
      "`pcolor()`",
      "`plotmatrix()`",
      "`contourf()`",
      "`scatter()`"
    ],
    "answer": 0,
    "ar": "pcolor رسم ألوان زائف للمصفوفة."
  },
  {
    "cat": "syntax",
    "q": "Which function creates a pie chart?",
    "options": [
      "`pie()`",
      "`bar()`",
      "`polar()`",
      "`rose()`"
    ],
    "answer": 0,
    "ar": "pie بتعمل دائرة نسب."
  },
  {
    "cat": "concept",
    "q": "Which function makes a double y-axis plot?",
    "options": [
      "`semilogy()`",
      "`plotyy()`",
      "`loglog()`",
      "`polar()`"
    ],
    "answer": 1,
    "ar": "plotyy محورين y."
  },
  {
    "cat": "concept",
    "q": "Which function makes a scatter plot of a matrix?",
    "options": [
      "`plotmatrix()`",
      "`pcolor()`",
      "`hist()`",
      "`scatter()`"
    ],
    "answer": 0,
    "ar": "plotmatrix مصفوفة نقاط انتشار. scatter لنقاط عادية."
  },
  {
    "cat": "concept",
    "q": "Which function plots curves in polar coordinates?",
    "options": [
      "`compass()`",
      "`polar()`",
      "`pie()`",
      "`rose()`"
    ],
    "answer": 1,
    "ar": "polar إحداثيات قطبية."
  },
  {
    "cat": "concept",
    "q": "Which function plots vector fields?",
    "options": [
      "`compass()`",
      "`feather()`",
      "`quiver()`",
      "`fill()`"
    ],
    "answer": 2,
    "ar": "quiver مجالات المتجهات."
  },
  {
    "cat": "concept",
    "q": "Which function makes angled histograms?",
    "options": [
      "`rose()`",
      "`pie()`",
      "`hist()`",
      "`polar()`"
    ],
    "answer": 0,
    "ar": "rose هستوجرام زاوي."
  },
  {
    "cat": "syntax",
    "q": "Which function creates a scatter plot?",
    "options": [
      "`hist()`",
      "`scatter()`",
      "`plotmatrix()`",
      "`stem()`"
    ],
    "answer": 1,
    "ar": "scatter نقاط منفصلة (scatter plot)."
  },
  {
    "cat": "concept",
    "q": "Which function makes a semilog plot with a log scale on the x-axis?",
    "options": [
      "`semilogy()`",
      "`loglog()`",
      "`semilogx()`",
      "`plotyy()`"
    ],
    "answer": 2,
    "ar": "semilogx لوغاريتمي على محور x."
  },
  {
    "cat": "concept",
    "q": "Which function makes a semilog plot with a log scale on the y-axis?",
    "options": [
      "`semilogy()`",
      "`semilogx()`",
      "`loglog()`",
      "`plotyy()`"
    ],
    "answer": 0,
    "ar": "semilogy لوغاريتمي على محور y."
  },
  {
    "cat": "syntax",
    "q": "Which function plots a stair graph?",
    "options": [
      "`bar()`",
      "`stairs()`",
      "`area()`",
      "`stem()`"
    ],
    "answer": 1,
    "ar": "stairs رسم درجات."
  },
  {
    "cat": "syntax",
    "q": "Which function plots a stem graph?",
    "options": [
      "`stairs()`",
      "`stem()`",
      "`bar()`",
      "`hist()`"
    ],
    "answer": 1,
    "ar": "stem رسم ساق وعلامة."
  }
],
  flashcards: [
  {
    "front": "tril and triu",
    "back": "tril(a) بتحتفظ بالقطر وما تحتو وتصفّر ما فوقو (lower). triu(a) بتحتفظ بالقطر وما فوقو وتصفّر ما تحتو (upper). مثلاً triu([1 2;3 4]) = [1 2;0 4]."
  },
  {
    "front": "flipud vs fliplr",
    "back": "flipud بتقلب الصفوف رأسياً (up-down) و fliplr بتقلب الأعمدة أفقياً (left-right). مثلاً fliplr([1 2;3 4]) = [2 1;4 3]."
  },
  {
    "front": "inv(b)",
    "back": "معكوس المصفوفة المربعة غير الشاذة. للمصفوفة b = [2 3;4 5] المحدد −2 والمعكوس [−2.5 1.5; 2 −1]. لو المحدد صفر ماتلاب بيحذّر ويرجّع Inf."
  },
  {
    "front": "find(a>5)",
    "back": "بترجّع مواقع العناصر اللي بتحقق الشرط، مش قيمها. الترقيم عمود بعد عمود. للمصفوفة 1..9 الناتج [3;6;8;9]."
  },
  {
    "front": "حل AX = B: طريقتين",
    "back": "النظام لازم يكون غير شاذ. طريقة المعكوس: X = inv(A)*B. طريقة القسمة: X = A\\B. والتأكد: check = A*x لازم يرجّع B."
  },
  {
    "front": "ليه X = inv(A)*B؟",
    "back": "AX = B، نضرب في A^-1 من الشمال: A^-1 A X = A^-1 B، و A^-1 A = I، فيبقى X = A^-1 B."
  },
  {
    "front": "مسألة E1.3",
    "back": "A = [0 1 -3; 2 3 -1; 4 5 -2] و B = [-5; 7; 10] (عمود). الحل x = [-1; 4; 3] بالطريقتين."
  },
  {
    "front": "plot(x, y, 'style')",
    "back": "x و y متجهات إحداثيات بنفس الطول. الـ style option اختياري وبين علامتي تنصيص وبيحدد اللون والخط والعلامة."
  },
  {
    "front": "ألوان الـ plot",
    "back": "y أصفر، m أرجواني، c سماوي، r أحمر، g أخضر، b أزرق، w أبيض، k أسود (b للأزرق مش للأسود)."
  },
  {
    "front": "خطوط وعلامات الـ plot",
    "back": "الخطوط: - مصمت، -- متقطع، : منقّط، -. شرطة ونقطة. العلامات: + o * x . ^ s d. مثلاً 'g:s' أخضر منقّط بمربعات."
  },
  {
    "front": "مسألة sin(t)",
    "back": "plot(t,y1,t,y2,'-',t,y3,'o') بترسم ثلاث منحنيات في أمر واحد. بعدها axis([xmin xmax ymin ymax]) ثم xlabel و ylabel و title. استخدم .^ لأنو t متجه."
  },
  {
    "front": "دوال الرسم المتخصصة (Table 1.29)",
    "back": "bar/barh أعمدة، pie دائرة، stem ساق، stairs درجات، hist هستوجرام، loglog/semilogx/semilogy لوغاريتمي، polar قطبي، compass أسهم مركبة، quiver مجال متجهات، plotyy محورين y، scatter نقاط منفصلة."
  }
]
};
