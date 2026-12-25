# Math Trainer

Україномовний навчальний сайт з математики для 2–11 класів. Не потребує сервера застосунків, бази даних, зовнішніх бібліотек або інтернет-з'єднання для локального відкриття.

## Запуск і публікація

1. Повна збірка 003: розпакуйте архів в окрему порожню папку. Відкрийте `index.html` для локальної перевірки.
2. Зробіть резервну копію поточного репозиторію поза його робочою папкою. Залиште недоторканою приховану папку `.git`.
3. Для повної заміни старої збірки перенесіть старі файли сайту до резервної папки (не `.git`), потім скопіюйте весь вміст розпакованої збірки до кореня репозиторію, включно з `.nojekyll` та `.gitattributes`. Старий каталог `geometria/` не використовується; ромб тепер розташований у `interactive/geometry/rhombus.html`. Не видаляйте власні файли без перевірки резервної копії.
4. У GitHub Desktop перевірте зміни, зробіть один commit та Push origin до гілки, обраної в Settings → Pages → Build and deployment. Дочекайтеся успішної публікації.
5. Наступні **часткові оновлення** розпаковуйте поверх цієї базової збірки із заміною змінених файлів. Не очищуйте репозиторій перед частковим оновленням.
6. Перевірка даних: `node tools/test-learning.js`. Перебудова пакета даних (лише при змінах JSON): `python tools/build-data.py`.

Усі файлові шляхи — латиницею в нижньому регістрі, посилання відносні. `.nojekyll` позначає звичайний статичний сайт; `.gitattributes` фіксує LF для вихідних файлів. Порожні `.gitkeep` потрібні лише для збереження майбутніх каталогів у Git.

## Структура

- `index.html` — головна, каталог курсів, інтерактивна бібліотека, практикум, довідник.
- `assets/data/curriculum.js` — зміст 15 курсів. 67 розділів, 594 навчальні теми. Частини підручників об'єднані; повторювані заняття в початковій школі згруповані за темою.
- `courses/grade-xx/subject/` — каталоги майбутніх уроків.
- `interactive/geometry/rhombus.html` — інтерактивна лабораторія ромба з самоперевіркою.
- `interactive/functions/`, `coordinates/`, `numbers/`, `probability/` — майбутні категорії інтерактивних матеріалів.
- `assets/css/` — стилі темної теми.
- `assets/js/core.js` — загальні функції: випадкові числа, форматування, розбір відповідей, моделі задач, сховище, повноекранний режим.
- `assets/js/geometry.js` — побудова креслень, розміщення підписів, підсвічування елементів фігури.
- `assets/js/practice.js` — механізм генерації, введення, підказок, перевірки й статистики задач; використовує конфігурацію навчального модуля.
- `assets/js/rhombus.js` — формули, генератори умов задач, експерименти ромба.
- `assets/js/site.js` — навігація, дерево, зміна ширини панелі, локальні налаштування.

## Додавання уроку

Створіть HTML-файл для теми в каталозі відповідного класу й предмета, наприклад `courses/grade-08/geometry/rhombus-lesson.html`. У `curriculum.js` знайдіть відповідну тему за її стабільним ідентифікатором та замініть `"file": null` на шлях від кореня (наприклад `"file": "courses/grade-08/geometry/rhombus-lesson.html"`). Порожній шлях показує повідомлення про підготовку уроку без помилки 404. Для навчальних сторінок використовуйте відносні посилання назад на `index.html`.

Інтерактивні модулі не є уроками основного курсу: додайте файл до відповідного каталогу `interactive/` та його картку в розділі бібліотеки сайту. Модуль ромба має прямі посилання на власні розділи `#practice` та `#formulas`.

Поки що матеріали з інших тем не створено. Зміст першого класу не надано. Авторизація та синхронізація між пристроями не реалізовані; прогрес зберігається локально у браузері.

## Еталонний урок: 6 клас, § 1 «Дільники і кратні»

Після розпакування оновлення поверх попередньої збірки відкрийте `index.html#course/6/mathematics/t001`. Практика: `index.html#practice/6/mathematics/t001`. Довідник: `index.html#reference`.

- `courses/grade-06/mathematics/divisors-and-multiples/theory.json` — навчальний текст, семантичні блоки, формули, рисунки та моделі з ідентифікаторами.
- `courses/grade-06/mathematics/divisors-and-multiples/tasks.json` — 44 конфігурації вправ, без індивідуального JavaScript. Поля: id, number, title, rubric, level, work, computer, generator, parameters.
- `assets/js/engine/number-theory.js` — математичні функції; `assets/js/engine/tasks.js` — спільні генератори, перевірки та пояснення. Загальна система розширюється новими генераторами.
- `assets/js/lesson.js` та `assets/css/lesson.css` — спільне відображення уроків, моделей, практики, позначень і довідників.
- `assets/data/formulas.json`, `assets/data/symbols.json`, `reference/catalog.json` — спільні реєстри.
- `assets/data/lesson-data.js` — згенерований пакет даних. Для роботи без локального сервера JavaScript завантажує пакет, а не виконує fetch до JSON.

Щоб додати наступний урок, створіть каталог у відповідному курсі з файлами `theory.json` та `tasks.json`; ідентифікатор уроку має відповідати стабільному ключу теми в curriculum.js (наприклад grade-06.mathematics.t002). Додавайте нові генератори до спільного рушія тільки за потреби. Після зміни JSON запустіть з кореня `python tools/build-data.py`. Номери рисунків, моделей і таблиць формуються окремими послідовностями в межах курсу. Номери формул закріплюються в реєстрі формул; не змінюйте опубліковані номери. Пакет даних необхідно включати до кожного оновлення, що змінює JSON.

Прогрес, остання умова та введена відповідь зберігаються локально за ідентифікатором уроку. Після перегляду розв’язання правильна відповідь не зараховується як самостійна. Для різних браузерів і пристроїв прогрес не синхронізується. 

## Оновлення 004 (накладається поверх 003)

Розпакуйте частковий архів у корені наявного репозиторію з повною збіркою 003; замініть однойменні файли. Видаляти файли чи папки не потрібно.

- `assets/js/settings.js` — єдиний нижній напис `footerText` і ваги п'яти рівнів (обов'язкові: початковий, середній, достатній; бонусні: високий та олімпіадний).
- `assets/js/progress.js` — спільне обчислення балів. Один тип завдання зараховується лише один раз; повторні самостійні розв'язання можуть покращувати тренувальну статистику, але не нараховують бали повторно.
- `assets/data/sources.json` — внутрішній реєстр джерел. Непідтверджені автори, видання, посилання й дозволи позначені null; відомості зі змістів не вважаються перевіреними бібліографічними даними. Сторінка подяк ще не опублікована.
- Генератори повертають структуровані етапи рішення, таблиці та пояснення; аналізатор відрізняє помилку, неповну відповідь і формат.
- `localStorage`: попередні самостійно виконані типи та загальна кількість перевірок зберігаються. Незавершені старі варіанти оновлюються при першому відкритті, бо умови генераторів змінилися. Детальні показники точності/підказок/перших спроб збираються з 004. Дані локальні, не синхронізуються.
- Положення прокрутки та обраний режим конспекту зберігаються в поточному сеансі браузера.
- Перевірка: `node tools/test-learning.js`.

## Update 005 (2026-12-25)

- § 1 grade 6: source inventory from printed pages 7–11: oral 1–5, exercises 1–33, review 34–36, preparation 37–38, Wise Owl 39. Each subpart is separately selectable; original numbers are represented as `number.sourcePart`. New IDs use `v5-...`; legacy results remain in browser storage but are not credited to unrelated exercises.
- `teaches` on theory blocks is the canonical registration of terms/signs; `tools/build-data.py` creates reverse links and stable anchors in the bundled data. Use explicit introduction links, not every occurrence. Rebuild after source JSON edits.
- `assets/js/reference.js`: reference views, local search, compact tables, formulas using shared task engine, unit categories and conversion factors. Historical units with variable local values are marked, not converted. `assets/js/report.js`: offline browser-generated PDF with short/detail formats (raster pages to render Ukrainian characters without external fonts). No server, no identity verification.
- `ProgressEngine.category` separates scoring from guided proof, review, preparation and owl. Extra variants counted by distinct condition only after unassisted correct check; not added to credit. Timing is approximate and excludes idle periods from active time. Old records lack new metrics.
- Run `python tools/build-data.py`, then `node tools/test-learning.js`. Check the published site visually; no live browser binary in the build environment.
- Apply the update ZIP over release 004 (or its full 003 + update 004 base). No deletion or name-case changes required.

## Update 006 (2026-12-25)

Apply over 005 by extracting at the repository root and replacing matching files. Only changed/new files are shipped; do not remove old files. No new lessons, task identifiers or storage versions.
- Збереження конспекту PDF; розгорнута статистика та окремий список додаткової практики; звіт PDF також із «Мої результати». Вікна мають фіксовану шапку, зміну розміру, розгортання й відновлення.
- Прапорці для вибору чисел, послідовні підказки, повторне проходження логічних завдань, фільтр стану й перехід до наступного невиконаного. Таймер не працює після першого виконання та під час повторних варіантів зарахованого завдання. Раніше зібраний час не перераховується.
- Довідник: конвертер з обміном одиниць, синхронізовані таблиці, розширені одиниці, точні дроби та округлення. Таблиця чисел до 1000 з підсвічуванням простих.
- Для майбутніх уроків: необов'язковий масив `theory.afterLessons` з блоками стандартного формату для «Коли зроблено уроки». У § 1 підручника окремого блоку немає. Навігація між сусідніми опублікованими темами формується з дерева курсу.
- Перевірка: `node tools/test-learning.js`. PDF A4 створюється локально, без серверної ідентифікації. Перевірте інтерактивні жести у браузері після публікації.
