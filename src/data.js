/* ============================================================
   MovieTG — Данные прототипа.
   В реальном продукте эти объекты приходят из API;
   структура полей совпадает с будущим ответом /api/v1/...
   ============================================================ */

export const SORT_OPTIONS = [
  { value: 'pop', label: 'По популярности' },
  { value: 'rating', label: 'По рейтингу' },
  { value: 'year', label: 'По дате выхода' },
  { value: 'title', label: 'По названию' },
];

export const FILMS = [
  { id: "dune-2", title: "Дюна: Часть вторая", orig: "Dune: Part Two", year: 2024, rating: 8.5, genres: ["фантастика", "приключения", "драма"], country: ["США", "Канада"], runtime: 166,
    logline: "Пол Атрейдес идёт по лезвию между пророчеством и местью, а пустыня забирает всё, что он любит." },
  { id: "oppenheimer", title: "Оппенгеймер", orig: "Oppenheimer", year: 2023, rating: 8.5, genres: ["биография", "драма", "триллер"], country: ["США", "Великобритания"], runtime: 180,
    logline: "Человек, который придумал бомбу, а потом всю жизнь учился с этим жить." },
  { id: "blade-runner-2049", title: "Бегущий по лезвию 2049", orig: "Blade Runner 2049", year: 2017, rating: 8.3, genres: ["фантастика", "триллер", "драма"], country: ["США", "Канада"], runtime: 164,
    logline: "Офицер Кей ищет человека, который сорок лет назад исчез из всех баз. Ответ меняет его самого." },
  { id: "interstellar", title: "Интерстеллар", orig: "Interstellar", year: 2014, rating: 8.6, genres: ["фантастика", "драма", "приключения"], country: ["США", "Великобритания"], runtime: 169,
    logline: "Отец улетает за горизонт событий, чтобы у дочери осталось время." },
  { id: "inception", title: "Начало", orig: "Inception", year: 2010, rating: 8.8, genres: ["фантастика", "триллер", "боевик"], country: ["США", "Великобритания"], runtime: 148,
    logline: "Профессионал по краже идей получает задание не украсть, а подбросить." },
  { id: "dune", title: "Дюна", orig: "Dune", year: 2021, rating: 8.0, genres: ["фантастика", "приключения", "драма"], country: ["США", "Канада"], runtime: 155,
    logline: "Планета без воды, специя дороже золота и мальчик, который пока не знает, кто он." },
  { id: "arrival", title: "Прибытие", orig: "Arrival", year: 2016, rating: 7.9, genres: ["фантастика", "драма", "детектив"], country: ["США"], runtime: 116,
    logline: "Лингвист учится говорить с тем, у кого нет ни рта, ни линейного времени." },
  { id: "past-lives", title: "Прошлые жизни", orig: "Past Lives", year: 2023, rating: 7.8, genres: ["драма", "мелодрама"], country: ["США", "Корея"], runtime: 105,
    logline: "Двое встречаются через двадцать четыре года, чтобы наконец выяснить, кем были друг другу." },
  { id: "la-la-land", title: "Ла-Ла Ленд", orig: "La La Land", year: 2016, rating: 8.3, genres: ["мелодрама", "комедия", "драма"], country: ["США"], runtime: 128,
    logline: "Лос-Анджелес обещает обоим всё — но только по одному контракту на двоих." },
  { id: "whiplash", title: "Одержимость", orig: "Whiplash", year: 2014, rating: 8.5, genres: ["драма", "музыка"], country: ["США"], runtime: 107,
    logline: "Барабанщик и наставник делят одну мечту. Места на ней хватает одному." },
  { id: "drive", title: "Драйв", orig: "Drive", year: 2011, rating: 7.7, genres: ["триллер", "драма", "криминал"], country: ["США"], runtime: 100,
    logline: "Неон, складной нож и человек, который говорит двенадцатью словами за весь фильм." },
  { id: "nightcrawler", title: "Стрингер", orig: "Nightcrawler", year: 2014, rating: 7.8, genres: ["триллер", "драма", "криминал"], country: ["США"], runtime: 117,
    logline: "Ночной Лос-Анджелес продаётся по кадрам. Он решил стать поставщиком." },
  { id: "parasite", title: "Паразиты", orig: "Parasite", year: 2019, rating: 8.5, genres: ["драма", "триллер", "комедия"], country: ["Корея"], runtime: 132,
    logline: "Одна семья живёт в подвале, другая — на холме. Второй этаж оказался с секретом." },
  { id: "grand-budapest", title: "Отель «Гранд Будапешт»", orig: "The Grand Budapest Hotel", year: 2014, rating: 8.1, genres: ["комедия", "приключения", "драма"], country: ["США", "Германия"], runtime: 99,
    logline: "Консьерж, лобби-бой и картина, из-за которой начинается война в розовых тонах." },
  { id: "spirited-away", title: "Унесённые призраками", orig: "Spirited Away", year: 2001, rating: 8.6, genres: ["аниме", "фэнтези", "приключения"], country: ["Япония"], runtime: 125,
    logline: "Девочка попадает в мир, где имена отбирают, а помнить надо всех." },
  { id: "your-name", title: "Твоё имя", orig: "Your Name", year: 2016, rating: 8.4, genres: ["аниме", "мелодрама", "фэнтези"], country: ["Япония"], runtime: 106,
    logline: "Двое просыпаются друг у друга — и не могут вспомнить, с какой стороны было небо." },
  { id: "fury-road", title: "Безумный Макс: Дорога ярости", orig: "Mad Max: Fury Road", year: 2015, rating: 8.1, genres: ["боевик", "приключения", "фантастика"], country: ["Австралия", "США"], runtime: 120,
    logline: "Два часа погони без единой лишней секунды." },
  { id: "furiosa", title: "Фуриоса: Хроники Безумного Макса", orig: "Furiosa", year: 2024, rating: 7.6, genres: ["боевик", "приключения", "фантастика"], country: ["Австралия", "США"], runtime: 148,
    logline: "Как девочка из Зелёного места стала человеком, за которым едут все." },
  { id: "the-batman", title: "Бэтмен", orig: "The Batman", year: 2022, rating: 7.8, genres: ["детектив", "триллер", "криминал"], country: ["США"], runtime: 176,
    logline: "Детектив в костюме летучей мыши, дождь и город, который врёт красиво." },
  { id: "john-wick", title: "Джон Уик", orig: "John Wick", year: 2014, rating: 7.4, genres: ["боевик", "триллер", "криминал"], country: ["США"], runtime: 101,
    logline: "Он просто хотел вернуть машину." },
  { id: "john-wick-4", title: "Джон Уик 4", orig: "John Wick: Chapter 4", year: 2023, rating: 7.6, genres: ["боевик", "триллер", "криминал"], country: ["США"], runtime: 169,
    logline: "Лестница к свободе снимается дольше, чем подъём по ней." },
  { id: "tenet", title: "Довод", orig: "Tenet", year: 2020, rating: 7.4, genres: ["фантастика", "триллер", "боевик"], country: ["США", "Великобритания"], runtime: 150,
    logline: "Время идёт вспять, и никто не предупредил оперативника." },
  { id: "matrix", title: "Матрица", orig: "The Matrix", year: 1999, rating: 8.7, genres: ["фантастика", "боевик"], country: ["США", "Австралия"], runtime: 136,
    logline: "Красная таблетка — самый цитируемый выбор в истории кино." },
  { id: "sicario", title: "Убийца", orig: "Sicario", year: 2015, rating: 7.6, genres: ["триллер", "криминал", "драма"], country: ["США", "Мексика"], runtime: 121,
    logline: "Граница на закате — самый честный кадр об американской политике." },
  { id: "no-country", title: "Старикам тут не место", orig: "No Country for Old Men", year: 2007, rating: 8.1, genres: ["триллер", "криминал", "драма"], country: ["США"], runtime: 122,
    logline: "Человек с баллоном и монеткой против всего Техаса." },
  { id: "eeaao", title: "Всё везде и сразу", orig: "Everything Everywhere All at Once", year: 2022, rating: 8.0, genres: ["фантастика", "комедия", "драма"], country: ["США"], runtime: 139,
    logline: "Налоговая проверка, которая оказалась мультивселенной." },
  { id: "anatomy-fall", title: "Анатомия падения", orig: "Anatomy of a Fall", year: 2023, rating: 7.7, genres: ["драма", "детектив", "триллер"], country: ["Франция"], runtime: 151,
    logline: "Судья не спрашивает, что было. Судья спрашивает, что звучит правдоподобно." },
  { id: "poor-things", title: "Бедные-несчастные", orig: "Poor Things", year: 2023, rating: 7.9, genres: ["фэнтези", "комедия", "драма"], country: ["Великобритания", "США"], runtime: 141,
    logline: "Женщина с мозгом младенца объезжает Европу быстрее, чем её создатель успевает краснеть." },
  { id: "avatar-2", title: "Аватар: Путь воды", orig: "Avatar: The Way of Water", year: 2022, rating: 7.5, genres: ["фантастика", "приключения", "боевик"], country: ["США"], runtime: 192,
    logline: "Пандора под водой — три часа, которые лучше смотреть в комнате с хорошим звуком." },
  { id: "maverick", title: "Топ Ган: Мэверик", orig: "Top Gun: Maverick", year: 2022, rating: 8.2, genres: ["боевик", "драма", "приключения"], country: ["США"], runtime: 130,
    logline: "Единственный сиквел, который летает лучше оригинала." },
  { id: "spiderverse-2", title: "Человек-паук: Паутина вселенных", orig: "Across the Spider-Verse", year: 2023, rating: 8.4, genres: ["аниме", "фэнтези", "приключения"], country: ["США"], runtime: 140,
    logline: "Каждый кадр — отдельный постер. Плотность, от которой болят глаза и не хочется мигать." },
  { id: "gotg3", title: "Стражи Галактики. Часть 3", orig: "Guardians of the Galaxy Vol. 3", year: 2023, rating: 7.9, genres: ["фэнтези", "комедия", "приключения"], country: ["США"], runtime: 150,
    logline: "Самая тёплая история про енота, которую снял блокбастер." },
  { id: "civil-war", title: "Гражданская война", orig: "Civil War", year: 2024, rating: 7.0, genres: ["драма", "триллер", "боевик"], country: ["США", "Великобритания"], runtime: 109,
    logline: "Война глазами фотографа, который не имеет права опустить камеру." },
  { id: "challengers", title: "Претенденты", orig: "Challengers", year: 2024, rating: 7.2, genres: ["мелодрама", "драма"], country: ["США"], runtime: 131,
    logline: "Теннис, трое, и каждый удар — реплика в старом споре." },
  { id: "alien-romulus", title: "Чужой: Ромул", orig: "Alien: Romulus", year: 2024, rating: 7.0, genres: ["ужасы", "фантастика", "триллер"], country: ["США", "Великобритания"], runtime: 119,
    logline: "Станция, куча подростков и одна очень плохая идея с криогеном." },
  { id: "fellowship", title: "Властелин колец: Братство Кольца", orig: "The Fellowship of the Ring", year: 2001, rating: 8.9, genres: ["фэнтези", "приключения", "драма"], country: ["США", "Австралия"], runtime: 178,
    logline: "Хоббит выходит за порог — и с этого шага начинается целая эпоха." },
  { id: "pans-labyrinth", title: "Лабиринт фавна", orig: "Pan's Labyrinth", year: 2006, rating: 8.2, genres: ["фэнтези", "драма", "ужасы"], country: ["Испания", "Мексика"], runtime: 118,
    logline: "Сказка, в которой чудовища честнее людей." },
  { id: "shape-of-water", title: "Форма воды", orig: "The Shape of Water", year: 2017, rating: 7.3, genres: ["фэнтези", "мелодрама", "драма"], country: ["США"], runtime: 123,
    logline: "Зелёная вода, красный свет и разговор без единого слова." },
  { id: "eternal-sunshine", title: "Вечное сияние чистого разума", orig: "Eternal Sunshine of the Spotless Mind", year: 2004, rating: 8.3, genres: ["мелодрама", "фантастика", "драма"], country: ["США"], runtime: 108,
    logline: "Стереть человека из памяти проще, чем перестать искать его в толпе." },
  { id: "before-sunrise", title: "Перед рассветом", orig: "Before Sunrise", year: 1995, rating: 8.1, genres: ["мелодрама", "драма"], country: ["США", "Австрия"], runtime: 101,
    logline: "Одна ночь в Вене и разговор, который не заканчивается тридцать лет." },
  { id: "green-knight", title: "Легенда о Зелёном рыцаре", orig: "The Green Knight", year: 2021, rating: 6.6, genres: ["фэнтези", "драма", "приключения"], country: ["США", "Германия"], runtime: 130,
    logline: "Что если путь за честью — это бесконечный туман и невозможность вернуться." },
  { id: "prisoners", title: "Пленницы", orig: "Prisoners", year: 2013, rating: 8.1, genres: ["триллер", "драма", "криминал"], country: ["США"], runtime: 153,
    logline: "Отец, детектив и дождь, который не кончается ни на минуту." },
  { id: "master-margarita", title: "Мастер и Маргарита", orig: "The Master and Margarita", year: 2024, rating: 7.4, genres: ["драма", "фэнтези", "детектив"], country: ["Россия"], runtime: 157,
    logline: "Москва тридцатых, Воланд на Патриарших и рукопись, которую нельзя сжечь." },
  { id: "gladiator-2", title: "Гладиатор II", orig: "Gladiator II", year: 2024, rating: 6.9, genres: ["боевик", "драма", "приключения"], country: ["США", "Великобритания"], runtime: 148,
    logline: "Колизей залит водой, Рим снова болен властью." },
  { id: "lost-in-translation", title: "Трудности перевода", orig: "Lost in Translation", year: 2003, rating: 7.7, genres: ["драма", "мелодрама", "комедия"], country: ["США", "Япония"], runtime: 102,
    logline: "Токио, бар отеля и двое, которым не нужно объяснять, что не так." },
  { id: "aftersun", title: "Солнце моё", orig: "Aftersun", year: 2022, rating: 7.6, genres: ["драма"], country: ["Великобритания", "США"], runtime: 102,
    logline: "Видеокамера помнит больше, чем тогда понимала дочь." },
  { id: "rogue-one", title: "Изгой-один", orig: "Rogue One", year: 2016, rating: 7.8, genres: ["фантастика", "боевик", "приключения"], country: ["США"], runtime: 133,
    logline: "Люди, которых не упомянут в титрах, но без которых нет ни одной победы." },
  { id: "gone-girl", title: "Исчезнувшая", orig: "Gone Girl", year: 2014, rating: 8.1, genres: ["триллер", "детектив", "драма"], country: ["США"], runtime: 149,
    logline: "Брак как жанр: сначала мелодрама, потом хоррор, в конце — процедура." },
  { id: "midsommar", title: "Середина лета", orig: "Midsommar", year: 2019, rating: 7.1, genres: ["ужасы", "драма", "триллер"], country: ["США", "Швеция"], runtime: 148,
    logline: "Самый светлый хоррор десятилетия — и от этого хуже." },
  { id: "fight-club", title: "Бойцовский клуб", orig: "Fight Club", year: 1999, rating: 8.7, genres: ["триллер", "драма"], country: ["США", "Германия"], runtime: 139,
    logline: "Первое правило этого фильма нарушили все." },
  { id: "social-network", title: "Социальная сеть", orig: "The Social Network", year: 2010, rating: 7.8, genres: ["биография", "драма"], country: ["США"], runtime: 120,
    logline: "Самый тихий фильм о том, как один сайт переписал дружбу." },
];

/* Постеры и палитры подтягиваются по id */
export const POSTER = (id) => `assets/posters/${id}.jpg`;

/* ---- Прогресс «Продолжить просмотр» ---- */
export const CONTINUE = [
  { id: "dune-2", progress: 51, left: "1 ч 22 мин", ep: null },
  { id: "blade-runner-2049", progress: 18, left: "2 ч 14 мин", ep: null },
  { id: "parasite", progress: 74, left: "34 мин", ep: null },
  { id: "fellowship", progress: 9, left: "2 ч 41 мин", ep: null },
  { id: "eeaao", progress: 63, left: "51 мин", ep: null },
];

/* ---- Комнаты ---- */
export const ROOMS = [
  { id: "night-of-dune", film: "dune-2", title: "Ночь Дюны", host: "nika", members: 5, private: false, moment: "01:24:38", mood: "обсуждаем финал" },
  { id: "neon-club", film: "blade-runner-2049", title: "Неоновый клуб", host: "maks", members: 3, private: false, moment: "00:42:11", mood: "без спойлеров" },
  { id: "ghibli-sunday", film: "spirited-away", title: "Джибли-воскресенье", host: "polina", members: 8, private: false, moment: "00:18:52", mood: "первый раз смотрим" },
  { id: "quiet-room", film: "past-lives", title: "Тихая комната", host: "lena", members: 2, private: true, moment: "00:07:03", mood: "только для своих" },
];

/* ---- Пользователи ---- */
export const USERS = {
  nika: { name: "Ника Соколова", nick: "nika.frames", avatar: "nika", level: 34, rank: "Режиссёр II", title: "Полуночный зритель" },
  maks: { name: "Максим Орлов", nick: "maks_kadr", avatar: "maks", level: 27, rank: "Монтажёр II", title: "Неоновый житель" },
  polina: { name: "Полина Ветрова", nick: "polina.zip", avatar: "polina", level: 41, rank: "Кинокритик III", title: "Хранитель аниме" },
  kirill: { name: "Кирилл Дьяков", nick: "kirill42", avatar: "kirill", level: 12, rank: "Зритель III", title: "Новичок года" },
  danya: { name: "Даниил Раев", nick: "danya", avatar: "danya", level: 19, rank: "Сценарист I", title: "Любитель титров" },
  lena: { name: "Елена Ким", nick: "lena.cut", avatar: "lena", level: 30, rank: "Режиссёр I", title: "Тихий зритель" },
  theo: { name: "Тео Вайс", nick: "theo", avatar: "theo", level: 22, rank: "Композитор II", title: "Слушает саундтреки" },
  vera: { name: "Вера Соловьёва", nick: "vera.kino", avatar: "vera", level: 36, rank: "Режиссёр III", title: "Королева подборок" },
  artem: { name: "Артём Гущин", nick: "artem_g", avatar: "artem", level: 8, rank: "Зритель I", title: "Первый сеанс" },
  anya: { name: "Аня Полякова", nick: "anya.watch", avatar: "anya", level: 25, rank: "Монтажёр I", title: "Ночная смена" },
};

/* ---- Участники комнаты (страница «Комната») ---- */
export const ROOM_MEMBERS = [
  { user: "nika", host: true, online: true, time: "01:24:38", followed: true, lag: false },
  { user: "maks", host: false, online: true, time: "01:24:38", followed: true, lag: false },
  { user: "polina", host: false, online: true, time: "01:24:31", followed: false, lag: false },
  { user: "danya", host: false, online: true, time: "01:19:04", followed: false, lag: true },
  { user: "kirill", host: false, online: false, time: "00:56:12", followed: false, lag: false },
];

/* ---- Чат ---- */
export const CHAT = [
  { type: "sys", text: "Комната создана · фильм синхронизирован у всех участников" },
  { user: "nika", time: "21:04", text: "поехали, я на паузу только на чай" },
  { user: "maks", time: "21:04", text: "готов, звук проверь у себя — у меня в 5.1 слишком громко" },
  { user: "polina", time: "21:05", text: "у меня норм. кто первый раз смотрит — не гуглите имена персонажей" },
  { user: "danya", time: "21:06", text: "я отстаю на минуту, догоню" },
  { type: "sys", text: "danya отстаёт на 05:27 · синхронизация выключена" },
  { user: "nika", time: "21:07", text: "лучше включи, там дальше без пауз вообще" },
  { user: "polina", time: "21:09", text: "линия с Полом в этой сцене вообще лучшая в фильме. всё" },
  { user: "maks", time: "21:10", text: "спойлер года, спасибо" },
  { user: "nika", time: "21:10", text: "я предупреждала 🙃" },
];

/* ---- Достижения ---- */
export const ACHIEVEMENTS = [
  { icon: "crown", name: "Хозяин вечера", desc: "Провёл 25 комнат с 3+ участниками", gold: true },
  { icon: "moon", name: "Полуночный зритель", desc: "100 часов просмотра после 00:00", gold: true },
  { icon: "flame", name: "Марафонец", desc: "5 фильмов подряд за одну сессию", gold: false },
  { icon: "users", name: "Точка сбора", desc: "Пригласил 10 друзей на MovieTG", gold: false },
  { icon: "star", name: "Вкус подтверждён", desc: "500 отметок «понравилось»", gold: false },
  { icon: "chat", name: "Душа комнаты", desc: "1 000 сообщений в чатах", gold: false },
  { icon: "lock", name: "Киноман года", desc: "365 дней подряд в сервисе", gold: false, locked: true },
  { icon: "lock", name: "Коллекционер", desc: "200 фильмов в избранном", gold: false, locked: true },
];

/* ---- Библиотека профиля ---- */
export const LIBRARY = {
  watching: ["dune-2", "blade-runner-2049", "parasite", "eeaao"],
  will: ["poor-things", "anatomy-fall", "challengers", "civil-war", "green-knight", "midsommar"],
  watched: ["oppenheimer", "interstellar", "inception", "la-la-land", "whiplash", "spirited-away", "your-name", "past-lives", "matrix", "fellowship", "prisoners", "aftersun"],
  dropped: ["gladiator-2", "tenet"],
  liked: ["interstellar", "past-lives", "la-la-land", "parasite", "eeaao", "whiplash", "spirited-away", "aftersun"],
  favorite: ["dune-2", "blade-runner-2049", "interstellar", "fellowship", "matrix"],
  history: [
    { id: "dune-2", when: "сегодня, 21:04", progress: 51 },
    { id: "parasite", when: "вчера, 23:40", progress: 74 },
    { id: "eeaao", when: "3 декабря, 20:15", progress: 63 },
    { id: "aftersun", when: "1 декабря, 22:02", progress: 100 },
    { id: "whiplash", when: "28 ноября, 19:30", progress: 100 },
    { id: "tenet", when: "25 ноября, 21:48", progress: 31 },
  ],
};

/* ---- Подборки ---- */
export const COLLECTIONS = [
  { id: "love", title: "Любовь на плёнке", desc: "Пять историй о том, как близко можно подойти и не коснуться.", films: ["past-lives", "la-la-land", "before-sunrise", "eternal-sunshine", "lost-in-translation"] },
  { id: "fantasy", title: "Магия и хаос", desc: "Пять миров, где правила придумывают на ходу.", films: ["fellowship", "pans-labyrinth", "green-knight", "shape-of-water", "spirited-away"] },
  { id: "neon", title: "Неон и сталь", desc: "Пять ночных городов, дождь и очень мало слов.", films: ["blade-runner-2049", "matrix", "drive", "nightcrawler", "john-wick"] },
];
/* Доминирующие цвета постера — используются для ambient-подсветки карточек */
export const PALETTE = {"aftersun": ["#7B8F97", "#625957"], "alien-romulus": ["#C10F0C", "#210A09"], "anatomy-fall": ["#280101", "#4C0203"], "arrival": ["#21221E", "#766C58"], "avatar-2": ["#181C2D", "#3B3136"], "before-sunrise": ["#3D1814", "#B28774"], "blade-runner-2049": ["#071E42", "#C02C28"], "challengers": ["#392A25", "#8A6759"], "civil-war": ["#1B1C19", "#877F66"], "drive": ["#222526", "#CCCFB5"], "dune-2": ["#371A0A", "#894D13"], "dune": ["#6F9A91", "#3F2E26"], "eeaao": ["#2B141C", "#6A1018"], "eternal-sunshine": ["#2C2B2F", "#D3D9E7"], "fellowship": ["#2B2C18", "#605631"], "fight-club": ["#865644", "#39231E"], "furiosa": ["#933C13", "#421C0F"], "fury-road": ["#272929", "#F5C13E"], "gladiator-2": ["#644630", "#241B18"], "gone-girl": ["#898B86", "#1A2A38"], "gotg3": ["#33245A", "#CC9FA3"], "grand-budapest": ["#271C23", "#582720"], "green-knight": ["#B31110", "#580D0C"], "inception": ["#010F1A", "#183F50"], "interstellar": ["#2C343A", "#A9B6BD"], "john-wick-4": ["#AC867B", "#311816"], "john-wick": ["#0B1C25", "#4C7181"], "la-la-land": ["#04032D", "#2A1A6E"], "lost-in-translation": ["#2A1F16", "#814826"], "master-margarita": ["#1C344D", "#121227"], "matrix": ["#252123", "#6E667F"], "maverick": ["#2C291E", "#7F6B4A"], "midsommar": ["#986739", "#464122"], "nightcrawler": ["#13171A", "#1F2725"], "no-country": ["#2A2C29", "#82684E"], "oppenheimer": ["#350906", "#1A0504"], "pans-labyrinth": ["#1E1A17", "#362E28"], "parasite": ["#142123", "#537E5D"], "past-lives": ["#14171A", "#6F665A"], "poor-things": ["#A5B5BF", "#4A4141"], "prisoners": ["#151C24", "#293843"], "rogue-one": ["#131F29", "#C8D7D0"], "shape-of-water": ["#04142C", "#093042"], "sicario": ["#9CAE51", "#333014"], "social-network": ["#1F272D", "#1A252C"], "spiderverse-2": ["#170E1D", "#501E3E"], "spirited-away": ["#282120", "#473730"], "tenet": ["#1F1F24", "#57697A"], "the-batman": ["#5F1707", "#DD832F"], "whiplash": ["#1F1619", "#3B4A53"], "your-name": ["#4697CA", "#1A436E"]};