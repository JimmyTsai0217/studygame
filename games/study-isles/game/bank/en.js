// 英文：a = 單字島，b = 句子島
(function () {
  const { M, P, K, S, subject } = Bank; subject('en');
  const voc = { qa: '「@」的英文是哪一個？', qb: '「@」是什麼意思？', e: '@ → $' }, pic = { qa: '圖片是哪一個英文單字？', pic: 1, e: '@ → $' }, past = { qa: '@ 的過去式是哪一個？', e: '@ → $' };
  const say = '照順序點，排成正確的英文句子', J = { join: ' ' };

  P(1, 'a', 1, '大小寫配對', '唱一唱字母歌，想想它的樣子。', 'A=a,B=b,D=d,E=e,F=f,G=g,H=h,L=l,M=m,N=n,Q=q,R=r,T=t,Y=y', { qa: '大寫 @ 的小寫是哪一個？', qb: '小寫 @ 的大寫是哪一個？', e: '大寫 @，小寫 $。' });
  P(1, 'a', 1, '動物單字', '按「唸題目」聽聽看，或從第一個字母猜。', '🐶=dog,🐱=cat,🐷=pig,🐟=fish,🐦=bird,🐰=rabbit,🐻=bear,🐵=monkey,🦁=lion,🐸=frog', pic);
  M(1, 'a', 2, '字母順序', '從 A 開始小聲唸。', `
A, B, C, □|D|E|F|G
E, F, □, H|G|I|D|J
L, M, N, □|O|P|Q|K
Q, R, □, T|S|U|P|V
W, X, Y, □|Z|V|U|A
哪一個字母在 K 的前面一個？|J|L|I|M
哪一個字母在 B 的後面一個？|C|A|D|E
英文字母一共有幾個？|26|24|25|28`);
  M(1, 'a', 3, '開頭的聲音', '唸出單字，聽第一個聲音。', `
apple 的第一個字母是？|a|e|b|p
哪一個字開頭和 ball 一樣？|book|cat|dog|sun
哪一個字開頭和 cat 一樣？|cup|dog|bag|pen
哪一個字開頭和 sun 一樣？|sock|moon|fish|ten
哪一個字開頭和 milk 一樣？|moon|nose|pig|leg
哪一個字開頭和 ten 一樣？|tiger|dog|pen|net
哪一個字開頭和 pig 一樣？|pen|big|dig|cat
哪一個字開頭和 fish 一樣？|five|dish|van|hat`);
  M(1, 'b', 1, '打招呼', '想想現在是什麼時候、什麼情況。', `
早上見到老師，要說什麼？|Good morning!|Good night!|Goodbye!|I'm sorry.
睡覺前要說什麼？|Good night!|Good morning!|Hello!|Thank you!
要離開了，和朋友說什麼？|Goodbye!|Hello!|Thank you!|I'm fine.
別人送你禮物，要說什麼？|Thank you!|Sorry!|Goodbye!|No!
不小心踩到別人，要說什麼？|I'm sorry.|Thank you.|Good night.|Hello.
有人說 Hello!，你可以說？|Hi!|Bye!|Sorry!|Good night!
別人說 Thank you.，你可以說？|You're welcome.|I'm sorry.|Good morning.|Goodbye.
下午見到老師，要說什麼？|Good afternoon!|Good morning!|Good night!|Goodbye!`);
  P(1, 'b', 1, '數字 1 到 10', '從 one 開始數。', '1=one,2=two,3=three,4=four,5=five,6=six,7=seven,8=eight,9=nine,10=ten', { qa: '@ 的英文是哪一個？', qb: '@ 是多少？', e: '@ → $' });
  P(1, 'b', 2, '顏色', '看看圓點的顏色。', '🔴=red,🔵=blue,🟢=green,🟡=yellow,🟠=orange,🟣=purple,⚫=black,⚪=white,🟤=brown', { qa: '這是什麼顏色？', pic: 1, e: '@ → $' });
  M(1, 'b', 3, '聽指令做動作', '老師上課常說這些話。', `
Stand up. 要做什麼？|站起來|坐下|安靜|舉手
Sit down. 要做什麼？|坐下|站起來|開門|看書
Open your book. 要做什麼？|打開書|闔上書|拿鉛筆|站起來
Raise your hand. 要做什麼？|舉手|洗手|拍手|揮手
Be quiet. 要做什麼？|安靜|大聲唱|跑步|坐下
Close the door. 要做什麼？|關門|開門|關窗|開燈
Clap your hands. 要做什麼？|拍手|舉手|洗手|跺腳
Listen. 要做什麼？|仔細聽|用力看|寫字|畫畫`);

  P(2, 'a', 1, '食物單字', '從第一個字母的聲音猜猜看。', '🍎=apple,🍌=banana,🥚=egg,🍰=cake,🥛=milk,🍚=rice,🍇=grapes,🍞=bread,🍕=pizza,🍋=lemon', pic);
  P(2, 'a', 1, '身體部位', '指一指自己的身體。', '眼睛=eye,耳朵=ear,鼻子=nose,嘴巴=mouth,手=hand,腳=foot,頭=head,手臂=arm,腿=leg,臉=face', voc);
  P(2, 'a', 2, '教室用品', '看看你的書桌。', '書=book,原子筆=pen,鉛筆=pencil,尺=ruler,橡皮擦=eraser,書桌=desk,椅子=chair,書包=schoolbag,門=door,窗戶=window', voc);
  M(2, 'a', 3, '短母音拼字', '慢慢把三個音連起來。', `
🐱 c□t|a|e|i|o
🐶 d□g|o|a|e|i
🐷 p□g|i|a|o|e
☀️ s□n|u|a|e|i
🖊️ p□n（原子筆）|e|a|u|o
🔟 t□n|e|a|o|u
🎩 h□t（帽子）|a|i|u|e
📦 b□x|o|a|e|u
🚌 b□s|u|a|i|e
👄 l□p（嘴唇）|i|a|e|u`);
  M(2, 'b', 1, '認識你', '問什麼，就答什麼。', `
What's your name?|I'm Amy.|I'm seven.|It's red.|Yes, it is.
How are you?|I'm fine, thank you.|I'm a boy.|It's a pen.|I'm eight.
How old are you?|I'm eight.|I'm happy.|I'm Tom.|It's eight o'clock.
Nice to meet you.|Nice to meet you, too.|Goodbye.|I'm nine.|It's a dog.
What color is it?|It's blue.|It's a cat.|I'm fine.|It's ten.
Is it a dog?|Yes, it is.|I'm a dog.|It's red.|Nice to meet you.
What's this?|It's a book.|I'm a student.|It's green.|Yes, I am.
Are you happy?|Yes, I am.|It's happy.|I'm Amy.|It's a pen.`);
  S(2, 'b', 2, '排英文句子', '大寫開頭的放第一個，有句號的放最後。', say, `
I/am/a/student.#我是學生。
This/is/my/book.#這是我的書。
It/is/a red/apple.#它是一顆紅蘋果。
I/have/two/pencils.#我有兩枝鉛筆。
What/is/your/name?#你叫什麼名字？
She/is/my/sister.#她是我的姐姐。
I/like/my/school.#我喜歡我的學校。
How/old/are/you?#你幾歲？`, J);
  M(2, 'b', 2, 'a 還是 an', '看後面的字開頭是不是母音 a, e, i, o, u 的聲音。', `
It's □ apple.|an|a|two|are#apple 開頭是母音，用 an。
It's □ book.|a|an|two|am#book 開頭是子音，用 a。
It's □ egg.|an|a|are|two
It's □ dog.|a|an|are|three
It's □ orange.|an|a|am|two
It's □ pencil.|a|an|are|two
It's □ umbrella.|an|a|are|three#umbrella 開頭是母音，用 an。
It's □ eraser.|an|a|am|two`);
  M(2, 'b', 3, '讀小短文', '一句一句指著唸。', `
I am Ben. I am eight. I have a cat.\\nHow old is Ben?|Eight|Seven|Nine|Ten
I am Ben. I have a cat. It is black.\\nWhat color is the cat?|Black|White|Red|Brown
This is my mom. She is a teacher.\\nWho is a teacher?|My mom|My dad|My sister|I am
I have a red ball and a blue kite.\\nWhat is blue?|The kite|The ball|The cat|The book
I like milk. I don't like tea.\\nWhat do I like?|Milk|Tea|Juice|Water
The dog is big. The cat is small.\\nWhich is small?|The cat|The dog|The bird|The pig
It is sunny. I am happy.\\nHow is the weather?|Sunny|Rainy|Cold|Windy
Amy has three books and one pen.\\nHow many books?|Three|One|Two|Four`);

  P(3, 'a', 1, '家人', '先想是男生還是女生。', '爸爸=father,媽媽=mother,兄弟=brother,姐妹=sister,爺爺=grandfather,奶奶=grandmother,叔叔=uncle,阿姨=aunt,嬰兒=baby,朋友=friend', voc);
  P(3, 'a', 1, '天氣和心情', '字尾常有 -y。', '晴朗的=sunny,下雨的=rainy,多雲的=cloudy,有風的=windy,下雪的=snowy,快樂的=happy,難過的=sad,生氣的=angry,疲倦的=tired,飢餓的=hungry', voc);
  K(3, 'a', 2, '單字分類', '先想中文意思。', { '動物 animals': 'tiger,elephant,duck,horse', '水果 fruit': 'banana,peach,mango,grape', '顏色 colors': 'purple,yellow,pink,green', '職業 jobs': 'teacher,doctor,cook,farmer', '文具 school things': 'marker,ruler,eraser,pencil' }, { one: '「@」屬於哪一類？', which: '哪一個是「$」？', all: '選出「$」', e: '@：$。' });
  M(3, 'a', 3, '長母音 magic e', '字尾的 e 不發音，讓前面的母音唸自己的名字。', `
🎂 c□ke|a|i|o|u#cake
🚲 b□ke|i|a|o|u#bike
👃 n□se|o|a|i|u#nose
5️⃣ f□ve|i|a|o|e#five
🏠 h□me（家）|o|a|i|u#home
🪁 k□te|i|a|o|u#kite
哪一個字的 a 和 cake 發音一樣？|name|cat|hat|bag
哪一個字的 i 和 bike 發音一樣？|nine|pig|big|six
哪一個字的 o 和 nose 發音一樣？|rose|dog|box|hot`);
  M(3, 'b', 1, '對話接龍', '先看疑問詞：What、Who、How。', `
Who is he?|He's my brother.|She's my mom.|It's a dog.|He's ten o'clock.
How's the weather?|It's rainy.|I'm rainy.|It's Monday.|He's sad.
What can you do?|I can swim.|I'm a boy.|It's a bird.|Yes, I can.
Can you sing?|Yes, I can.|Yes, I am.|I'm singing a cat.|It's a song.
Is she a nurse?|No, she isn't.|No, he isn't.|Yes, I am.|She's ten.
What do you like?|I like dogs.|I'm fine.|Yes, I do.|It's a dog.
Do you like tea?|No, I don't.|No, I'm not.|I'm tea.|Yes, I am.
How many cats do you have?|I have two cats.|They're cute.|I like cats.|It's a cat.`);
  S(3, 'b', 2, '排英文句子', '肯定句先主詞再動詞；問句把 Can、Do、Is 放前面。', say, `
Can/you/ride/a bike?#你會騎腳踏車嗎？
I/can/swim/fast.#我能游得很快。
Do/you/like/apples?#你喜歡蘋果嗎？
He/is/a/doctor.#他是醫生。
It/is/cloudy/today.#今天多雲。
We/are/good/friends.#我們是好朋友。
She/can/play/the piano.#她會彈鋼琴。
How/many/dogs/do you have?#你有幾隻狗？`, J);
  M(3, 'b', 2, 'am、is、are', 'I 用 am；你和很多人用 are；一個人或東西用 is。', `
I □ ten years old.|am|is|are|be
She □ my teacher.|is|am|are|be
They □ happy.|are|is|am|be
You □ tall.|are|is|am|be
The cat □ under the desk.|is|are|am|be
Tom and I □ friends.|are|am|is|be#Tom and I 是「我們」，用 are。
□ he your brother?|Is|Are|Am|Do
My books □ on the table.|are|is|am|be#books 是很多本，用 are。
It □ sunny today.|is|are|am|be`);
  M(3, 'b', 3, '讀小短文', '先看問題，再找答案。', `
Leo can run fast, but he can't swim.\\nWhat can Leo do?|Run|Swim|Fly|Cook
It's rainy. Amy is sad. She can't play outside.\\nWhy is Amy sad?|It's rainy.|She is hungry.|It's sunny.|She is tired.
My father is a cook. He can make good pizza.\\nWhat does the father do?|He is a cook.|He is a doctor.|He is a farmer.|He is a driver.
There are five birds in the tree. Two are blue. Three are red.\\nHow many birds are red?|Three|Two|Five|One
Ken has a dog. Its name is Lucky. It is brown and white.\\nWho is Lucky?|A dog|A boy|A cat|A teacher
I like apples and bananas. My sister likes apples, too.\\nWhat do we both like?|Apples|Bananas|Milk|Oranges
This is my grandmother. She is seventy. She can dance.\\nHow old is she?|70|17|60|7
The book is on the chair. The bag is under the chair.\\nWhere is the bag?|Under the chair|On the chair|In the book|On the desk`);

  P(4, 'a', 1, '星期', '每個字都用 day 結尾。', '星期日=Sunday,星期一=Monday,星期二=Tuesday,星期三=Wednesday,星期四=Thursday,星期五=Friday,星期六=Saturday,今天=today', voc);
  P(4, 'a', 1, '地點', '想想你在那裡會做什麼。', '公園=park,圖書館=library,醫院=hospital,超級市場=supermarket,餐廳=restaurant,學校=school,動物園=zoo,銀行=bank,郵局=post office,博物館=museum', voc);
  P(4, 'a', 2, '日常動作', '圖片或動作演演看。', '起床=get up,刷牙=brush my teeth,吃早餐=eat breakfast,上學=go to school,寫功課=do my homework,看電視=watch TV,洗澡=take a bath,上床睡覺=go to bed,洗手=wash my hands,打掃房間=clean my room', voc);
  P(4, 'a', 3, '相反的形容詞', '兩個字意思相反。', 'big=small,tall=short,hot=cold,new=old,fast=slow,happy=sad,clean=dirty,heavy=light,early=late,easy=difficult', { qa: '@ 的相反是哪一個字？', qb: '@ 的相反是哪一個字？', e: '@ ↔ $' });
  M(4, 'b', 1, '時間和地點', 'at 幾點；on 星期幾；in 月份或裡面。', `
I get up □ seven o'clock.|at|on|in|to#幾點鐘用 at。
We have art class □ Monday.|on|at|in|of#星期幾用 on。
The cat is □ the box.（在裡面）|in|on|under|at
The ball is □ the table.（在上面）|on|in|under|to
The dog is □ the chair.（在下面）|under|on|in|at
My birthday is □ May.|in|on|at|to#月份用 in。
The park is next □ the school.|to|at|on|in#next to：在……旁邊。
What time is it? (7:30)|It's seven thirty.|It's seven o'clock.|It's three seventy.|It's thirteen seven.`);
  S(4, 'b', 2, '排英文句子', '疑問詞放最前面，時間常放最後。', say, `
Where/are/you/going?#你要去哪裡？
I/go to school/at/seven thirty.#我七點半上學。
What/day/is it/today?#今天星期幾？
She/is/reading/a book.#她正在看書。
There/are/three books/on the desk.#桌上有三本書。
What/are/you/doing?#你正在做什麼？
He/wants/some/orange juice.#他想要一些柳橙汁。
We/play basketball/on/Saturday.#我們星期六打籃球。`, J);
  M(4, 'b', 2, '現在進行式', 'be 動詞＋動詞 -ing，表示正在做。', `
She is □ a song.|singing|sing|sings|sang
They are □ in the park.|running|run|runs|ran
I am □ my homework.|doing|do|does|did
He is □ a cake.|making|make|makes|made
Look! The baby is □.|sleeping|sleep|sleeps|slept
□ you watching TV?|Are|Is|Do|Am
What □ she doing?|is|are|do|does
We □ playing soccer now.|are|is|am|do`);
  M(4, 'b', 3, '讀短文', '圈出時間、地點、人物。', `
Tina gets up at six thirty. She eats breakfast at seven. She goes to school at seven thirty.\\nWhat time does Tina eat breakfast?|7:00|6:30|7:30|6:00
Today is Friday. Tomorrow we will go to the zoo.\\nWhat day will they go to the zoo?|Saturday|Friday|Sunday|Thursday
The library is between the park and the bank.\\nWhat is next to the park?|The library|The bank|The school|The zoo
Mom: Are you hungry? Sam: No, but I'm thirsty.\\nWhat does Sam want?|Some water|A sandwich|A bed|A book
The blue shirt is 200 dollars. The red shirt is 350 dollars. Jay has 300 dollars.\\nWhich shirt can Jay buy?|The blue shirt|The red shirt|Both shirts|No shirt
It's Sunday. Dad is cooking. Mom is reading. I am playing with my dog.\\nWho is reading?|Mom|Dad|I am|The dog
Joe is tall and thin. Bob is short, but he runs faster than Joe.\\nWho is a faster runner?|Bob|Joe|They are the same.|We don't know.
Please don't eat or drink here. Please be quiet. You can borrow five books.\\nWhere are you?|In a library|In a restaurant|At home|In a park`);

  P(5, 'a', 1, '月份', '有些字和它的順序有關。', '一月=January,二月=February,三月=March,四月=April,五月=May,六月=June,七月=July,八月=August,九月=September,十月=October,十一月=November,十二月=December', voc);
  P(5, 'a', 1, '交通工具和運動', '想想它的聲音或動作。', '火車=train,飛機=airplane,船=ship,捷運=MRT,公車=bus,計程車=taxi,足球=soccer,棒球=baseball,羽球=badminton,游泳=swimming', voc);
  P(5, 'a', 2, '第三人稱動詞', '多數加 s；字尾 s、sh、ch、o 加 es。', 'go=goes,do=does,have=has,watch=watches,study=studies,play=plays,wash=washes,eat=eats,fly=flies,teach=teaches', { qa: '主詞是 he 或 she 時，@ 要變成哪一個？', e: 'he/she 用 $。' });
  K(5, 'a', 3, '可數與不可數', '能一個一個數的，後面可以加 s。', { 可數名詞: 'apple,egg,book,chair,sandwich', 不可數名詞: 'water,rice,milk,bread,money' }, { one: '「@」是哪一種名詞？', which: '哪一個是「$」？', all: '選出「$」', e: '@ 是$。' });
  M(5, 'b', 1, '生活對話', '看清楚問的是「多少錢」「怎麼去」還是「哪裡不舒服」。', `
How much is this hat?|It's 150 dollars.|It's big.|I have a hat.|It's 3 o'clock.
How do you go to school?|By bus.|At seven.|With my book.|Very good.
What's wrong?|I have a cold.|I have a car.|It's right.|You're welcome.
May I help you?|Yes. I want a hamburger.|No, I can't help.|You help me not.|I am help.
What would you like?|I'd like some noodles.|I like my sister.|Yes, I would.|It's Tuesday.
When is your birthday?|It's in October.|It's a party.|I'm eleven.|It's on the table.
Whose bag is this?|It's Amy's.|It's a bag.|Amy is here.|It's big.
Where's the post office?|It's on Park Road.|It's a letter.|It's at nine.|It's open.`);
  S(5, 'b', 2, '排英文句子', '頻率副詞 often、always 放在一般動詞前面。', say, `
I/usually/walk/to school.#我通常走路上學。
How/much/are/these shoes?#這雙鞋多少錢？
She/always/gets up/early.#她總是很早起。
Turn/left/at/the bank.#在銀行左轉。
My brother/doesn't/like/vegetables.#我弟弟不喜歡蔬菜。
What/does/he do/after school?#他放學後做什麼？
I/have/a/headache.#我頭痛。
Do/you want/to go/with me?#你想跟我一起去嗎？`, J);
  M(5, 'b', 2, 'do 還是 does', 'he、she、it 用 does；其他用 do。', `
□ you like math?|Do|Does|Are|Is
□ she play the piano?|Does|Do|Is|Are
He □ like fish.|doesn't|don't|isn't|aren't
They □ eat meat.|don't|doesn't|isn't|am not
What □ your father do?|does|do|is|are
Where □ they live?|do|does|are|is
Does he □ to school by bus?|go|goes|going|went#Does 後面用原形動詞。
My sister □ English every day.|studies|study|studying|studys
We often □ TV at night.|watch|watches|watching|to watch`);
  M(5, 'b', 3, '讀短文', '留意 but、because、first、then。', `
Mark usually takes the bus, but today he is walking because the bus is late.\\nWhy is Mark walking today?|The bus is late.|He likes walking.|He has no money.|It's Sunday.
First, wash the apples. Then, cut them. Finally, put them in the oven for thirty minutes.\\nWhat do you do after you wash the apples?|Cut them|Eat them|Put them in the oven|Buy them
Go straight for two blocks. Turn right at the school. The museum is on your left.\\nWhere do you turn right?|At the school|At the museum|At the park|After one block
Lily has a fever and a sore throat. The doctor tells her to drink more water and rest.\\nWhat should Lily do?|Rest and drink water|Go swimming|Eat ice cream|Go to school
Movie times: 1:00, 3:30, 6:00. Peter gets to the theater at 4:00.\\nWhich movie can he watch from the beginning?|6:00|3:30|1:00|4:00
A pen is ten dollars. A notebook is thirty dollars. Eva buys two pens and one notebook.\\nHow much does she pay?|50 dollars|40 dollars|70 dollars|30 dollars
Dragon Boat Festival is in summer. People eat rice dumplings and watch boat races.\\nWhat do people eat?|Rice dumplings|Moon cakes|Turkey|Pumpkin pie
Hi, Nina. I can't go to your party on Saturday. My grandma is in the hospital. I'm sorry. —Ray\\nWhy can't Ray go?|His grandma is sick.|He is sick.|He is busy with homework.|He forgot the party.`);

  P(6, 'a', 1, '國家', '有些字的發音和中文很像。', '臺灣=Taiwan,日本=Japan,美國=the USA,英國=the UK,法國=France,加拿大=Canada,澳洲=Australia,德國=Germany,韓國=Korea,泰國=Thailand', voc);
  P(6, 'a', 2, '不規則過去式', '這些字不是加 ed，要特別記。', 'go=went,eat=ate,see=saw,have=had,buy=bought,take=took,make=made,drink=drank,write=wrote,come=came,give=gave,swim=swam', past);
  P(6, 'a', 2, '規則過去式', '加 ed；字尾 e 只加 d；子音＋y 改 ied；有些要重複字尾。', 'play=played,watch=watched,study=studied,dance=danced,stop=stopped,visit=visited,cook=cooked,cry=cried,live=lived,clean=cleaned', past);
  P(6, 'a', 3, '比較級', '短的字加 er；長的字前面加 more；有些不規則。', 'tall=taller,big=bigger,happy=happier,good=better,bad=worse,beautiful=more beautiful,fast=faster,easy=easier,interesting=more interesting,hot=hotter', { qa: '@ 的比較級是哪一個？', e: '@ → $' });
  M(6, 'b', 1, '過去的事', '看到 yesterday、last、ago，動詞要用過去式。', `
I □ to the beach yesterday.|went|go|goes|going
She □ a movie last night.|watched|watches|watch|watching
□ you finish your homework yesterday?|Did|Do|Does|Are
He didn't □ breakfast this morning.|eat|ate|eats|eating#didn't 後面用原形動詞。
We □ at home last Sunday.|were|was|are|is
I □ sick two days ago.|was|were|am|is
Where did you □ last summer?|go|went|goes|going
They □ a big cake yesterday.|made|make|makes|making`);
  M(6, 'b', 1, '未來的計畫', 'be going to 和 will 後面都接原形動詞。', `
I am going to □ my uncle tomorrow.|visit|visited|visits|visiting
She will □ a doctor in the future.|be|is|was|being
What □ you going to do this weekend?|are|do|is|will
It □ rain tomorrow. Take an umbrella.|will|did|was|is
They are □ to have a picnic.|going|go|went|goes
He is going to □ basketball after school.|play|plays|played|playing
We □ go camping next month.|will|are|did|was
□ he going to come?|Is|Are|Will|Does`);
  S(6, 'b', 2, '排英文句子', '比較用 than；過去的時間常放句尾。', say, `
My brother/is/taller/than me.#我哥哥比我高。
What/did/you do/last weekend?#你上週末做了什麼？
I/am going to/visit/my grandparents.#我要去拜訪祖父母。
She/bought/a new bike/yesterday.#她昨天買了一輛新腳踏車。
This/is/the tallest building/in the city.#這是這座城市最高的建築。
We/should/protect/the Earth.#我們應該保護地球。
He/was/reading/when I came in.#我進來時他正在看書。
How/was/your/summer vacation?#你的暑假過得如何？`, J);
  M(6, 'b', 3, '讀短文', '注意順序和暗示的意思。', `
Last summer, Emma went to Japan with her family. They stayed for five days. She ate sushi and saw Mt. Fuji. She wants to go again.\\nHow does Emma feel about the trip?|She enjoyed it.|She was bored.|She was angry.|She didn't go.
Tom is 150 cm tall. Jack is taller than Tom. Eric is shorter than Tom.\\nWho is the tallest?|Jack|Tom|Eric|We don't know.
We use too much plastic. We can bring our own bags and bottles. Small changes can make a big difference.\\nWhat is the main idea?|Use less plastic|Buy more bottles|Bags are expensive|Water is good
Jenny wanted to be a singer when she was six. Now she is twelve, and she wants to be a vet because she loves animals.\\nWhat does Jenny want to be now?|A vet|A singer|A teacher|A nurse
The sky got dark. Ken closed the windows and brought in the clothes.\\nWhat did Ken think?|It was going to rain.|It was time to get up.|It was too hot.|He wanted new clothes.
To: Ms. Lin. Thank you for teaching us. We will miss you after we graduate. From: Class 602\\nWhat kind of writing is this?|A thank-you card|A menu|A news story|A recipe
Sea turtles sometimes eat plastic bags because they look like jellyfish.\\nWhat do turtles think the bags are?|Jellyfish|Fish|Plants|Shells
Amy missed the 8:10 train. The next train is twenty-five minutes later.\\nWhat time is the next train?|8:35|8:25|8:30|9:10`);
})();
