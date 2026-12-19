// ================= DATA: каталог вузов, предметов и демо-контент =================
// Университет → Факультет → Образовательная программа → Курс → Семестр → Предметы
const UNIS = [
  {id:'ala', name:'Ala-Too International University', short:'Ala-Too', domains:['alatoo.edu.kg'], faculties:[
    // Источник: alatoo.edu.kg (страница «Бакалавр») и college.alatoo.edu.kg; программы колледжа дополнены по списку направлений университета
    {id:'ala-eng', name:'Инженерии и информатики', programs:['Software Engineering','Applied Mathematics and Informatics','Data Analysis and Intelligent Systems','Artificial Intelligence and Robotics','Cybersecurity and Ethical Hacking','Management in Information Technologies']},
    {id:'ala-eco', name:'Экономики и управления', programs:['Finance and Credit','International Economics and Business','Management']},
    {id:'ala-law', name:'Международного и бизнес-права', programs:['International and Business Law']},
    {id:'ala-hum', name:'Социальных и гуманитарных наук', programs:['Linguistics and Translation','Philology','International Relations','Psychology','Pedagogy','Journalism','Foundations of Creative Industries']},
    {id:'ala-med', name:'Медицинский факультет', programs:['General Medicine']},
    {id:'ala-col', name:'IT & Business College', programs:['Software for Computer Technology and Automated Systems','Computer Systems and Complexes','Design','Marketing','Economics and Accounting','Finance and Banking']}]},
  {id:'auca', name:'Американский университет в Центральной Азии', short:'АУЦА', domains:['auca.kg'], faculties:[
    {id:'auca-se', name:'Software Engineering', programs:['Software Engineering','Applied Mathematics and Informatics']},
    {id:'auca-eco', name:'Economics and Business', programs:['Economics','Business Administration']},
    {id:'auca-icp', name:'International and Comparative Politics', programs:['International and Comparative Politics']}]},
  {id:'manas', name:'Кыргызско-Турецкий университет «Манас»', short:'Манас', domains:['manas.edu.kg'], faculties:[
    {id:'manas-eng', name:'Инженерный факультет', programs:['Компьютерная инженерия','Промышленная инженерия']},
    {id:'manas-eco', name:'Факультет экономики и управления', programs:['Экономика','Менеджмент']},
    {id:'manas-com', name:'Факультет коммуникации', programs:['Журналистика','Связи с общественностью']}]},
  {id:'krsu', name:'Кыргызско-Российский Славянский университет', short:'КРСУ', domains:['krsu.kg'], faculties:[
    {id:'krsu-nt', name:'Естественно-технический факультет', programs:['Прикладная информатика','Информационные системы']},
    {id:'krsu-eco', name:'Экономический факультет', programs:['Финансы и кредит','Экономика']},
    {id:'krsu-ir', name:'Факультет международных отношений', programs:['Международные отношения']}]},
  {id:'knu', name:'Кыргызский национальный университет им. Ж. Баласагына', short:'КНУ', domains:['knu.kg'], faculties:[
    {id:'knu-math', name:'Факультет математики и информатики', programs:['Прикладная математика и информатика','Математика']},
    {id:'knu-eco', name:'Экономический факультет', programs:['Экономика','Бухгалтерский учёт']}]},
  {id:'kstu', name:'Кыргызский государственный технический университет им. И. Раззакова', short:'КГТУ', domains:['kstu.kg'], faculties:[
    {id:'kstu-it', name:'Факультет информационных технологий', programs:['Информатика и вычислительная техника','Программная инженерия']},
    {id:'kstu-en', name:'Энергетический факультет', programs:['Электроэнергетика']}]}
];
// Сколько лет учатся на программе (по умолчанию 4 года бакалавриата)
const PROG_YEARS = {'General Medicine':6, 'Software for Computer Technology and Automated Systems':3, 'Computer Systems and Complexes':3, 'Design':3, 'Marketing':3, 'Economics and Accounting':3, 'Finance and Banking':3};
const progYears = p => PROG_YEARS[p] || 4;
const uniById = id => UNIS.find(u => u.id === id);
const facById = id => { for (const u of UNIS) { const f = u.faculties.find(x => x.id === id); if (f) return f; } return null; };
const uniShort = id => uniById(id)?.short || '';
const facName = id => facById(id)?.name || '';

// Единый каталог предметов. Официальное название — основное; ru — подсказка, если название на другом языке.
// uni: null = встречается во многих вузах; area — направление; course/sem — где обычно изучается.
const SUBJ = [
  ['python','Programming in Python','Программирование на Python','cs',1,1],
  ['cpp','Programming in C++','Программирование на C++','cs',1,2],
  ['java','Programming in Java','Программирование на Java','cs',2,3],
  ['dsa','Data Structures and Algorithms','Структуры данных и алгоритмы','cs',2,3],
  ['discrete','Discrete Mathematics','Дискретная математика','math',1,2],
  ['calc','Calculus','Математический анализ','math',1,1],
  ['db','Database Systems','Базы данных','cs',2,4],
  ['web','Web Development','Веб-разработка','cs',2,4],
  ['js','Programming in JavaScript','Программирование на JavaScript','cs',1,2],
  ['dart','Mobile Development with Dart','Мобильная разработка на Dart','cs',2,4],
  ['testing','Software Testing and Debugging','Тестирование и отладка ПО','cs',2,4],
  ['micro','Microeconomics','Микроэкономика','eco',1,1],
  ['acc','Accounting','Бухгалтерский учёт','eco',1,2],
  ['psych','Psychology','Психология','hum',1,1],
  ['ling','Linguistics','Лингвистика','hum',1,1],
  ['anat','Human Anatomy','Анатомия человека','med',1,1],
  ['biochem','Biochemistry','Биохимия','med',2,3],
  ['uiux','UI/UX Design','Дизайн интерфейсов','cs',1,2],
  ['mkt','Marketing','Маркетинг','eco',1,2],
  ['en','English','Английский','lang',0,0],
  ['ru','Russian','Русский','lang',0,0],
  ['ky','Kyrgyz','Кыргызский','lang',0,0],
  ['tr','Turkish','Турецкий','lang',0,0],
  ['zh','Chinese','Китайский','lang',0,0],
  ['de','German','Немецкий','lang',0,0],
  ['fr','French','Французский','lang',0,0],
  ['ko','Korean','Корейский','lang',0,0]
].map(([id, name, ru, area, course, sem, uni]) => ({id, name, ru, area, course, sem, uni:uni || null}));
const subj = id => SUBJ.find(s => s.id === id) || {id, name:id};
// Какие предметы относятся к какому факультету (для подсказок)
const FAC_SUBJ = {'ala-eng':['python','cpp','java','js','dsa','discrete','calc','db','web','testing'], 'ala-eco':['micro','acc'], 'ala-hum':['psych','ling'], 'ala-med':['anat','biochem'], 'ala-col':['python','js','java','cpp','dart','db','testing','web','uiux','mkt','acc'], 'ala-law':['en']};
const sName = id => subj(id).name;
const sNames = ids => (ids || []).map(sName).join(', ');

const INTERESTS = ['Программирование','Дизайн','Математика','Английский язык','Походы в горы','Футбол','Кино','Хакатоны','Стартапы','Музыка','Учёба за рубежом','Волонтёрство','Data Science','Предпринимательство'];
const LANGS = ['Кыргызский','Русский','Английский','Турецкий','Немецкий','Корейский'];

// ---------- Демо-репетиторы (у каждого — студенческий профиль + режим репетитора) ----------
const SEED_TUTORS = [
  {id:'t8',name:'Асель Жумалиева',uni:'ala',fac:'ala-med',program:'General Medicine',course:4,gpa:3.8,showGpa:true,subjects:['anat','biochem'],format:['offline'],price:450,about:'Помогаю первокурсникам с анатомией: атласы, схемы и разбор билетов к коллоквиумам.',exp:'2 года, ассистент на кафедре анатомии',academic:'verified',tests:{},reviews:[[5,'Нурай, 1 курс','Наконец разобралась с костной системой.'],[4,'Бакыт, 2 курс','Хорошо объясняет, но занятия только офлайн.']]},
  {id:'t9',name:'Эмир Сыдыков',uni:'ala',fac:'ala-col',program:'Software for Computer Technology and Automated Systems',course:2,gpa:3.6,showGpa:false,subjects:['uiux','web','mkt'],format:['online','offline'],price:300,about:'Делаю интерфейсы в Figma и сайты на HTML/CSS. Покажу, как собрать портфолио.',exp:'1 год, фриланс',academic:'pending',tests:{},reviews:[[5,'Айжан, 1 курс','Помог сделать первый макет в Figma.']]},
  {id:'t1',name:'Нурсултан Кадыров',uni:'ala',fac:'ala-cs',program:'Software Engineering',course:3,gpa:3.8,showGpa:true,subjects:['calc1','discrete','python','ds'],format:['online','offline'],price:400,about:'Объясняю через задачи с реальных мидтермов. Помогаю первокурсникам с математикой и Python.',exp:'2 года, 31 урок в Ordo',academic:'verified',tests:{calc1:92,python:95},reviews:[[5,'Алина, 1 курс','Объяснил пределы за один вечер, сдала мидтерм на 87.'],[5,'Тимур, 1 курс','Понятно и без воды, всегда даёт домашнее задание.'],[4,'Айбек, 2 курс','Хорошо, но иногда торопится.']]},
  {id:'t2',name:'Айдана Токтосунова',uni:'ala',fac:'ala-cs',program:'Software Engineering',course:4,gpa:3.9,showGpa:true,subjects:['calc1','calc2','prob','linalg'],format:['offline'],price:500,about:'Готовлю к экзаменам по математике. Первое занятие 20 минут — бесплатно.',exp:'3 года, ассистент преподавателя',academic:'verified',tests:{calc1:96,calc2:90},free:true,reviews:[[5,'Эрлан, 2 курс','Лучший разбор интегралов, который я видел.'],[5,'Дина, 1 курс','Сдала Calculus II с первого раза.']]},
  {id:'t3',name:'Бектур Эсенов',uni:'auca',fac:'auca-se',program:'Software Engineering',course:2,gpa:3.5,showGpa:false,subjects:['acad-en','ielts','phys1'],format:['online'],price:300,about:'IELTS 8.0. Помогаю с академическим письмом и speaking.',exp:'1 год',academic:'pending',tests:{ielts:85},free:true,reviews:[]},
  {id:'t4',name:'Мээрим Сатыбалдиева',uni:'manas',fac:'manas-com',program:'Журналистика',course:3,gpa:3.7,showGpa:true,subjects:['acad-en','turk','ielts'],format:['online','offline'],price:350,about:'Турецкий с нуля и английский для учёбы. Занимаюсь по учебникам «Манаса».',exp:'2 года',academic:'verified',tests:{turk:94},reviews:[[5,'Айгерим, 1 курс','IELTS speaking поднялся с 6 до 7.'],[4,'Улан, 2 курс','Хорошие материалы.']]},
  {id:'t5',name:'Данияр Абдыкеримов',uni:'kstu',fac:'kstu-it',program:'Программная инженерия',course:4,gpa:3.6,showGpa:true,subjects:['java','oop','db','web'],format:['online'],price:450,about:'Backend-разработчик на стажировке. Помогу с Java, SQL и курсовыми.',exp:'Стажировка в IT-компании, 12 уроков',academic:'verified',tests:{java:88,db:90},reviews:[[5,'Нурлан, 2 курс','Разобрали курсовую по базам данных за два занятия.']]},
  {id:'t6',name:'Камила Жээнбекова',uni:'krsu',fac:'krsu-eco',program:'Финансы и кредит',course:3,gpa:3.9,showGpa:false,subjects:['micro','macro','acc','fin'],format:['online','offline'],price:380,about:'Экономика и финансовый учёт простыми словами.',exp:'1,5 года',academic:'pending',tests:{micro:91},reviews:[[5,'Азиз, 1 курс','Наконец поняла эластичность спроса.']]},
  {id:'t7',name:'Тимур Асанов',uni:'knu',fac:'knu-math',program:'Прикладная математика и информатика',course:4,gpa:3.4,showGpa:true,subjects:['matan-ru','linalg','python'],format:['offline'],price:250,about:'Математический анализ по программе КНУ.',exp:'Полгода',academic:'none',tests:{},reviews:[]}
];
// ---------- Демо-студенты ----------
const SEED_STUDENTS = [
  {id:'s1',name:'Дастан Кенжебеков',uni:'ala',fac:'ala-cs',program:'Software Engineering',course:2,interests:['Дизайн','Походы в горы','Кино','Хакатоны'],can:['web'],need:['python','ds'],skills:['Figma','UI/UX','HTML/CSS'],format:['offline']},
  {id:'s2',name:'Алина Маратова',uni:'ala',fac:'ala-cs',program:'Software Engineering',course:1,interests:['Программирование','Музыка','Английский язык'],can:['python','acad-en'],need:['calc1','discrete'],skills:['Python'],format:['online','offline']},
  {id:'s3',name:'Эрлан Токтогулов',uni:'auca',fac:'auca-eco',program:'Economics',course:3,interests:['Стартапы','Английский язык','Футбол','Предпринимательство'],can:['acad-en','micro'],need:['prob'],skills:['Excel','Маркетинг'],format:['online']},
  {id:'s4',name:'Бекзат Эсенгулов',uni:'kstu',fac:'kstu-it',program:'Информатика и вычислительная техника',course:2,interests:['Футбол','Походы в горы','Программирование'],can:['java','oop'],need:['calc1','acad-en'],skills:['Java','Git'],format:['offline']},
  {id:'s5',name:'Мээрим Садыкова',uni:'krsu',fac:'krsu-ir',program:'Международные отношения',course:1,interests:['Учёба за рубежом','Кино','Английский язык','Волонтёрство'],can:['acad-en','turk'],need:['calc1','python'],skills:['Публичные выступления'],format:['online']},
  {id:'s6',name:'Жибек Алымбекова',uni:'ala',fac:'ala-hum',program:'International Relations',course:2,interests:['Волонтёрство','Музыка','Учёба за рубежом'],can:['turk','ir-intro'],need:['python'],skills:['Организация мероприятий'],format:['offline']},
  {id:'s7',name:'Азамат Бакиров',uni:'ala',fac:'ala-cs',program:'Software Engineering',course:3,interests:['Хакатоны','Программирование','Стартапы','Data Science'],can:['java','python','algo'],need:['acad-en'],skills:['Python','Django','PostgreSQL'],format:['online','offline']},
  {id:'s8',name:'Сезим Кадырова',uni:'auca',fac:'auca-eco',program:'Business Administration',course:2,interests:['Стартапы','Дизайн','Музыка','Предпринимательство'],can:['mkt','micro'],need:['web'],skills:['Маркетинг','Canva'],format:['online']}
];
const ABROAD = [
  {id:'a1',name:'Элина Мамбетова',uni:'ala',city:'Сеул',country:'Южная Корея',host:'Korea University',fac:'ala-cs',about:'Семестр по обмену, Software Engineering'},
  {id:'a2',name:'Данияр Жумабаев',uni:'manas',city:'Стамбул',country:'Турция',host:'Istanbul University',fac:'manas-eco',about:'Erasmus+, экономика'},
  {id:'a3',name:'Айсулуу Рыскулова',uni:'auca',city:'Берлин',country:'Германия',host:'TU Berlin',fac:'auca-se',about:'DAAD, программная инженерия'},
  {id:'a4',name:'Нурбек Осмонов',uni:'krsu',city:'Варшава',country:'Польша',host:'University of Warsaw',fac:'krsu-eco',about:'Магистратура, финансы'}
];
// Дата в демо — относительно 19.12.2026
const EVENTS0 = [
  {id:'e1',title:'День карьеры',date:'2026-12-24T14:00',place:'Ala-Too, главный корпус',uni:'ala',cat:'Карьера',kind:'uni',going:146,featured:true,icon:'brief',tags:['Программирование','Стартапы','Data Science'],desc:'Встречи с IT-компаниями, разбор резюме и открытые стажировки для студентов всех курсов.'},
  {id:'e2',title:'Новогодний вечер',date:'2026-12-22T18:00',place:'Ala-Too, актовый зал',uni:'ala',cat:'Праздник',kind:'uni',going:212,icon:'spark',tags:['Музыка'],desc:'Праздничный вечер для студентов: музыка, конкурсы и награждение активистов.'},
  {id:'e3',title:'Мастер-класс по Figma',date:'2026-12-23T16:00',place:'АУЦА, ауд. 204',uni:'auca',cat:'Обучение',kind:'uni',going:38,spots:40,icon:'pen',tags:['Дизайн'],desc:'Основы проектирования интерфейсов за два часа. Возьмите ноутбук.'},
  {id:'e4',title:'Хакатон «Smart City Bishkek»',date:'2026-12-27T10:00',place:'Коворкинг Tech Hub',uni:null,cat:'Хакатон',kind:'uni',going:64,spots:80,icon:'laptop',tags:['Хакатоны','Программирование','Стартапы'],desc:'24 часа, команды до 4 человек. Тема — цифровые сервисы для Бишкека.'},
  {id:'e5',title:'Поход в Ала-Арчу',date:'2026-12-26T08:00',place:'Сбор у главного корпуса Ala-Too',uni:'ala',cat:'Поход',kind:'students',going:6,spots:10,icon:'mount',tags:['Походы в горы'],org:'Дастан Кенжебеков',desc:'Едем на маршрутке, берём перекус и тёплую одежду.'},
  {id:'e6',title:'Футбол 5×5',date:'2026-12-21T17:00',place:'Спортзал КГТУ',uni:'kstu',cat:'Спорт',kind:'students',going:7,spots:10,icon:'users',tags:['Футбол'],org:'Бекзат Эсенгулов',desc:'Нужно ещё 3 игрока. Уровень любой.'},
  {id:'e7',title:'Тихая учёба к финалам',date:'2026-12-22T19:00',place:'Библиотека Ala-Too',uni:'ala',cat:'Учёба',kind:'students',going:3,spots:6,icon:'book',tags:['Математика'],org:'Алина Маратова',desc:'Два часа учёбы вместе, потом кофе.'},
  {id:'e8',title:'Лекция: как поступить на магистратуру в Европе',date:'2026-12-25T15:00',place:'КРСУ, конференц-зал',uni:'krsu',cat:'Карьера',kind:'uni',going:54,icon:'globe',tags:['Учёба за рубежом'],desc:'Выпускники рассказывают о DAAD, Erasmus+ и Chevening.'}
];
const OPPS = [
  {id:'o1',type:'Стажировка',title:'Junior Frontend стажировка',org:'IT-компания в Бишкеке',deadline:'2026-12-24',paid:true,tags:['Программирование'],areas:['cs'],desc:'Оплачиваемая стажировка на 3 месяца, React. Подходит студентам 3–4 курса.'},
  {id:'o2',type:'Обмен',title:'Семестр в Южной Корее',org:'Партнёрский университет',deadline:'2027-01-15',tags:['Учёба за рубежом'],areas:['cs','eco','hum'],desc:'Обмен на один семестр. Требования: GPA от 3.0 и английский B2.'},
  {id:'o3',type:'Грант',title:'Стипендия для отличников',org:'Фонд поддержки студентов',deadline:'2027-02-01',tags:[],areas:[],desc:'Частичное покрытие оплаты обучения для студентов с GPA от 3.7.'},
  {id:'o4',type:'Конкурс',title:'Конкурс студенческих стартапов',org:'Парк высоких технологий',deadline:'2027-01-20',tags:['Стартапы','Предпринимательство'],areas:['cs','eco'],desc:'Призовой фонд и менторская поддержка для лучших идей.'},
  {id:'o5',type:'Волонтёрство',title:'Волонтёры на городской марафон',org:'Мэрия Бишкека',deadline:'2027-01-10',tags:['Волонтёрство','Футбол'],areas:[],desc:'Сертификат и часы волонтёрства.'},
  {id:'o6',type:'Программа',title:'Data Science Bootcamp',org:'Образовательный центр',deadline:'2027-01-05',tags:['Data Science','Программирование'],areas:['cs','math'],desc:'8 недель, Python и машинное обучение. Для студентов 2–4 курса бесплатно.'},
  {id:'o7',type:'Стажировка',title:'Стажировка в отделе маркетинга',org:'Банк',deadline:'2027-01-12',paid:true,tags:['Предпринимательство'],areas:['eco'],desc:'Аналитика рекламных кампаний, Excel, отчёты.'}
];
const PROJECTS0 = [
  {id:'p1',title:'Хакатон «Smart City Bishkek»',desc:'Приложение для поиска свободной парковки в Бишкеке.',tag:'Хакатон',captain:'s7',members:['s7','s2'],size:4,need:[['UI/UX дизайнер','Figma'],['Backend-разработчик','Python']],tags:['Хакатоны','Программирование']},
  {id:'p2',title:'Доставка из столовой',desc:'Заказ еды между парами: забираешь без очереди.',tag:'Стартап',captain:'s8',members:['s8','s3'],size:5,need:[['Мобильный разработчик','Flutter'],['Маркетолог','Маркетинг']],tags:['Стартапы','Предпринимательство']},
  {id:'p3',title:'Дебатный клуб Ala-Too',desc:'Собираем первый состав, встречи по средам.',tag:'Клуб',captain:'s6',members:['s6','s5','s3','s1','s4'],size:12,need:[['Участник','Публичные выступления']],tags:['Английский язык']},
  {id:'p4',title:'Телеграм-бот расписания',desc:'Бот, который присылает расписание пар и замены.',tag:'Учебный проект',captain:'s4',members:['s4'],size:3,need:[['Python-разработчик','Python'],['Тестировщик','QA']],tags:['Программирование']}
];
const LIST0 = [
  {id:'l1',cat:'Учебники',title:'Stewart «Calculus», 8-е издание',price:800,who:'s7',uni:'ala',date:'2026-12-19',icon:'book',views:41},
  {id:'l2',cat:'Конспекты',title:'Конспекты Physics I (PDF)',price:150,who:'s2',uni:'ala',date:'2026-12-18',icon:'doc',views:63},
  {id:'l3',cat:'Техника',title:'Механическая клавиатура',price:2000,who:'s4',uni:'kstu',date:'2026-12-18',icon:'laptop',views:28},
  {id:'l4',cat:'Услуги',title:'Дизайн презентаций для защиты',price:500,who:'s1',uni:'ala',date:'2026-12-16',icon:'pen',views:52},
  {id:'l5',cat:'Бесплатно',title:'Конспекты по Microeconomics',price:0,who:'s8',uni:'auca',date:'2026-12-19',icon:'doc',views:77},
  {id:'l6',cat:'Учебники',title:'English File Intermediate',price:600,who:'s5',uni:'krsu',date:'2026-12-12',icon:'book',views:19}
];
// Тест знаний по предмету (этап 2 — пока по трём предметам)
const TESTS = {
  calc1:[['Чему равен предел sin(x)/x при x → 0?',['0','1','∞','Не существует'],1],['Производная x²?',['x','2x','x³/3','2'],1],['∫ 2x dx = ?',['x² + C','2x² + C','x + C','2 + C'],0],['Производная e^x?',['x·e^(x−1)','e^x','ln x','1'],1],['Функция непрерывна в точке, если…',['она определена','предел равен значению функции','производная равна нулю','она монотонна'],1]],
  python:[['Что выведет print(len("Ordo"))?',['3','4','5','Ошибка'],1],['Какой тип у [1, 2, 3]?',['tuple','list','set','dict'],1],['Как начать функцию?',['func f():','def f():','function f()','fn f():'],1],['Результат 7 // 2?',['3.5','3','4','1'],1],['Что делает append?',['удаляет элемент','добавляет элемент в конец','сортирует','копирует список'],1]],
  'acad-en':[['Choose the correct form: She ___ studied here since 2024.',['have','has','had','is'],1],['A synonym for "significant":',['tiny','important','quick','late'],1],['Which is a linking word for contrast?',['Moreover','However','Therefore','Firstly'],1],['Plural of "analysis":',['analysises','analyses','analysis','analysi'],1],['Formal alternative to "get":',['obtain','grab','take up','pick'],0]]
};

// ---------- Пока Ordo работает только в Ala-Too: приводим демо-данные к одному вузу ----------
const SUBJ_MAP = {calc1:'calc',calc2:'calc',linalg:'calc',prob:'calc','matan-ru':'calc',vyshmat:'calc',ds:'dsa',algo:'dsa',oop:'java','intro-prog':'python',os:'python',ml:'python','cpp-ru':'cpp',phys1:'calc','acad-en':'en',ielts:'en',turk:'tr',macro:'micro',fin:'acc','ir-intro':'psych',polsci:'psych'};
const FAC_MAP = {'ala-cs':'ala-eng','auca-se':'ala-eng','manas-eng':'ala-eng','krsu-nt':'ala-eng','knu-math':'ala-eng','kstu-it':'ala-eng','kstu-en':'ala-eng','auca-eco':'ala-eco','manas-eco':'ala-eco','krsu-eco':'ala-eco','knu-eco':'ala-eco','auca-icp':'ala-hum','manas-com':'ala-hum','krsu-ir':'ala-hum'};
{
  const SM = SUBJ_MAP, FM = FAC_MAP;
  const m = a => [...new Set((a || []).map(x => SM[x] || x))];
  const fix = p => { p.uni = 'ala'; p.fac = FM[p.fac] || p.fac; const f = facById(p.fac); if (f && !f.programs.includes(p.program)) p.program = f.programs[0]; };
  for (const x of SEED_TUTORS) { fix(x); x.subjects = m(x.subjects); const t = {}; for (const [k, v] of Object.entries(x.tests || {})) { const k2 = SM[k] || k; t[k2] = Math.max(t[k2] || 0, v); } x.tests = t; }
  for (const x of SEED_STUDENTS) { fix(x); x.can = m(x.can); x.need = m(x.need).filter(n => !x.can.includes(n)); }
  for (const x of ABROAD) { x.uni = 'ala'; x.fac = FM[x.fac] || x.fac; }
  for (const l of LIST0) l.uni = 'ala';
  const PLACE = {e3:'Ala-Too, ауд. 204', e6:'Спортзал Ala-Too', e8:'Ala-Too, конференц-зал'};
  for (const e of EVENTS0) { e.uni = 'ala'; if (PLACE[e.id]) e.place = PLACE[e.id]; }
  for (const k of Object.keys(TESTS)) if (SM[k]) { TESTS[SM[k]] = TESTS[k]; delete TESTS[k]; }
  for (const u of UNIS) if (u.id !== 'ala') u.faculties = [];
}

// Демо-контент можно выключить в config.js (demoContent: false), тогда остаются только реальные пользователи
if (typeof window !== 'undefined' && window.ORDO_CONFIG?.demoContent === false) for (const a of [SEED_TUTORS, SEED_STUDENTS, ABROAD, EVENTS0, PROJECTS0, LIST0]) a.length = 0;
