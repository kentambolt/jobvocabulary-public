'use strict';
var LessonCopy = {
  languages: ['da','en','ru','uk','pl','ro','lt','bg'],
  rows: {
    teacher: ["Til undervisere","For teachers","Для преподавателей","Для викладачів","Dla nauczycieli","Pentru profesori","Mokytojams","За преподаватели"],
    resume: ["Fortsæt, hvor du slap","Continue where you left off","Продолжить занятие","Продовжити заняття","Kontynuuj naukę","Continuă de unde ai rămas","Tęsti mokymąsi","Продължи оттам, докъдето стигна"],
    round: ["Opgaver pr. runde","Tasks per round","Заданий за раунд","Завдань за раунд","Zadania w rundzie","Exerciții pe rundă","Užduotys per etapą","Задачи в рунд"],
    unlimited: ["Ubegrænset","Unlimited","Без ограничений","Без обмежень","Bez limitu","Fără limită","Be ribų","Без ограничение"],
    roundDone: ["Runden er færdig","Round complete","Раунд завершён","Раунд завершено","Runda zakończona","Rundă încheiată","Etapas baigtas","Рундът приключи"],
    result: ["{n} af {m} svar var rigtige","{n} of {m} answers correct","Правильных ответов {n} из {m}","Правильних відповідей {n} з {m}","Poprawne odpowiedzi {n} z {m}","Răspunsuri corecte {n} din {m}","Teisingi atsakymai {n} iš {m}","Верни отговори {n} от {m}"],
    again: ["Tag en runde mere","Start another round","Ещё один раунд","Ще один раунд","Kolejna runda","Încă o rundă","Kitas etapas","Следващ рунд"],
    home: ["Forside","Home","Главная","Головна","Strona główna","Acasă","Pradžia","Начало"],
    skills: ["Færdigheder","Skills","Навыки","Навички","Umiejętności","Competențe","Įgūdžiai","Умения"],
    practised: ["{n} af {m} øvet","{n} of {m} practised","Пройдено {n} из {m}","Опрацьовано {n} із {m}","Przećwiczono {n} z {m}","Exersate {n} din {m}","Praktikuota {n} iš {m}","Упражнени {n} от {m}"],
    review: ["Øv igen","Practise again","Повторить","Повторити","Powtórz","Mai exersează","Pakartoti","Упражни отново"],
    details: ["Ord og detaljer","Words and details","Слова и подробности","Слова й подробиці","Słowa i szczegóły","Cuvinte și detalii","Žodžiai ir informacija","Думи и подробности"],
    selection: ["Din øvelse","Your lesson","Ваше упражнение","Ваша вправа","Twoje ćwiczenie","Exercițiul tău","Tavo užduotis","Твоето упражнение"],
    change: ["Skift emne","Change topic","Сменить тему","Змінити тему","Zmień temat","Schimbă tema","Keisti temą","Смени темата"],
    scope: ["{n} på dette niveau · {m} i alt","{n} at this level · {m} in total","На этом уровне {n} · всего {m}","На цьому рівні {n} · усього {m}","Na tym poziomie {n} · łącznie {m}","{n} la acest nivel · {m} în total","Šiame lygyje {n} · iš viso {m}","На това ниво {n} · общо {m}"],
    shortDone: ["Du har gennemført de første 20","You finished the first 20","Вы прошли первые 20","Ви завершили перші 20","Pierwsze 20 za tobą","Ai terminat primele 20","Baigei pirmąsias 20 užduočių","Премина първите 20"],
    transfer: ["Dine svar tæller med i hele kurset. Fortsæt nu, eller hold en pause.","Your answers count towards the full course. You can stop here or keep going.","Ваши ответы сохранятся в полном курсе. Продолжайте или сделайте перерыв.","Ваші відповіді збережуться в повному курсі. Продовжуйте або зробіть перерву.","Twoje odpowiedzi liczą się w całym kursie. Kontynuuj lub zrób przerwę.","Răspunsurile tale se păstrează în cursul complet. Continuă sau ia o pauză.","Atsakymai bus įskaityti į visą kursą. Tęsk arba pailsėk.","Отговорите ти се зачитат в целия курс. Продължи или си почини."],
    say: ["Prøv at sige det højt","Try saying this out loud","Произнесите вслух","Спробуйте сказати вголос","Powiedz to na głos","Încearcă să spui cu voce tare","Pabandyk pasakyti garsiai","Опитай да го кажеш на глас"],
    notSaved: ["Din browser kan ikke gemme dine fremskridt. De kan gå tabt, når du lukker siden.","Your browser cannot save your progress. It may be lost when you leave.","Браузер не может сохранить ваш прогресс. При выходе он может быть потерян.","Браузер не може зберегти ваш прогрес. Після виходу його можна втратити.","Przeglądarka nie może zapisać postępów. Po wyjściu możesz je utracić.","Browserul nu poate salva progresul. Îl poți pierde când închizi pagina.","Naršyklė negali išsaugoti pažangos. Uždarę puslapį galite ją prarasti.","Браузърът не може да запази напредъка ти. Може да го загубиш при излизане."],
    topicHint: ["Vælg mindst ét emne.","Choose at least one topic.","Выберите хотя бы одну тему.","Виберіть хоча б одну тему.","Wybierz przynajmniej jeden temat.","Alege cel puțin o temă.","Pasirink bent vieną temą.","Избери поне една тема."],
    course: ["Kursus","Course","Курс","Курс","Kurs","Curs","Kursas","Курс"],
    search: ["Find et kursus","Find a course","Найти курс","Знайти курс","Znajdź kurs","Caută un curs","Rasti kursą","Намери курс"],
    level: ["Sværhedsgrad","Difficulty","Сложность","Складність","Poziom trudności","Dificultate","Sudėtingumas","Трудност"],
    allSkills: ["Alle valgte opgavetyper","All selected skills","Все выбранные задания","Усі вибрані типи завдань","Wszystkie wybrane umiejętności","Toate competențele selectate","Visi pasirinkti įgūdžiai","Всички избрани умения"],
    summary: ["Runde","Round","Раунд","Раунд","Runda","Rundă","Etapas","Рунд"],
  },
  text(lang,key,vars={}) {
    const value = this.rows[key][this.languages.indexOf(lang)] || this.rows[key][1];
    return value.replace(/\{(\w+)\}/g, (match,name)=>vars[name] ?? match);
  },
  teacherUrl(lang) { return '/' + lang + '/' + (lang === 'da' ? 'undervisere' : 'teachers') + '/'; }
};
if(typeof module!=='undefined') module.exports = LessonCopy;
