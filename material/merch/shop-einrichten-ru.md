# Spreadshop «LernWerk Merch» — настройка по порядку

Магазин: **lernwerk-merch.myspreadshop.de**.
Картинки для загрузки лежат в папке `shop-bilder/`, тексты в `shop-texte.txt`.
Ставь галочки ☐ по ходу дела.

---

## 0. Сначала исправь (увидел на скриншотах)

☐ **Адрес.** Номер дома стоит в поле «Straße» и ещё раз в «Adresszusatz».
   Улицу без номера оставь в «Straße», номер перенеси в «Hausnummer», «Adresszusatz» очисти.
   Эти данные могут появиться публично в Impressum магазина. **Решайте с родителями**, чей адрес там будет.
   Телефон, Handelsregisternummer и USt-IdNr. оставь пустыми: их у тебя нет.

☐ **Логотип вверху обрезан и размыт.** Туда нужна картинка 380×68 px, а была загружена квадратная.
   Нажми «Ersetzen» и загрузи `shop-bilder/header-logo.png`.

☐ **Наценка (Deine Marge) стоит слишком высокая:** худи 42,99 €, футболка 27,99 €. Для школьников это дорого, см. шаг 5.

☐ **Две скидки с «!»** (26.12–31.12 и 01.01–04.01) пересекаются с акцией «25 %» (23.12–05.01). Выключи эти две, см. шаг 6.

---

## 1. Einstellungen → Beschreibung

| Поле | Что вписать |
|---|---|
| Name | `LernWerk Merch` (уже стоит) |
| Beschreibung | `Merch von LernWerk – der kostenlosen Lern-App ohne Konto und ohne Werbung. Mit Lernie, unserem roten Lern-Roboter.` |
| URL-Name | `lernwerk-merch`, домен `de` (уже стоит) |

---

## 2. Aussehen

**Logo / Favicon / Rechnungslogo**

☐ Logo → `shop-bilder/header-logo.png` (380×68)
☐ Favicon → `shop-bilder/favicon.png` (192×192)
☐ Rechnungslogo → `shop-bilder/rechnungslogo.png`
☐ Галочку «Ich bestätige, dass ich Inhaber des Copyrights …» ставь спокойно: логотип и Lernie твои.

**Farben & Schriften** (нажми на кружок и впиши код цвета)

| Пункт | Цвет |
|---|---|
| Wichtigste Buttons, aktivierte Elemente | `#E2001A` |
| Hintergrund der Navigation (Header und Footer) | `#FFFFFF` |
| Hintergrund des Shops | `#F5F4F2` (светло-серый, как в приложении) |
| Sekundäre Buttons, Text | `#1C1B1A` |
| Navigationstext | `#1C1B1A` |
| Hintergrundfarbe für Produkte | `#FFFFFF` |

Шрифты: если в списке есть **Syne**, поставь его на «Überschrift». Если нет, бери **Montserrat** или оставь Raleway. «Text» оставь Raleway (или Inter, если есть).

**Modelfotos**

☐ Включи. Выбери 4–6 молодых моделей в футболках и худи. С моделями товары выглядят живее, чем просто вещь на белом фоне.

---

## 3. Seiten → Startseite (сверху вниз)

☐ **Teaser** (карандаш):
   - Überschrift: `Klick – und kapiert!` (вместо «Willkommen bei lernwerk-merch»)
   - Unterzeile: `Lernie auf Shirt, Hoodie und Tasse`
   - Button: `Jetzt einkaufen`
   - Bild: `shop-bilder/teaser.jpg`. Середина картинки пустая, туда встаёт текст.

☐ **Rabatt-Banner**: оставь, он сам показывает текущую скидку.
☐ **Produktvorschau**: оставь.
☐ **Designvorschau**: включи (сейчас «Deaktiviert»). Покупатели увидят все дизайны.
☐ **Designs & Produkte**: оставь.
☐ **Über den Shop**: включи и заполни:
   - Überschrift: `Über LernWerk Merch`
   - Mission-Statement: `Lernen soll Spaß machen – und gut aussehen.`
   - Beschreibung: длинный текст «Über uns» из `shop-texte.txt` (раздел 1)
   - Button: `Jetzt shoppen`
   - Bild hochladen → `shop-bilder/ueber-uns.jpg` (664×400)
☐ **Trust Elements**: оставь.

**Seiten → Produktliste** (там, где «Alle Produkte»): оставь как есть, это 48 товаров на странице, фильтры, «Produkte im Fokus».

---

## 4. Дизайны и товары

☐ Названия товаров обрезаются («Lernie – der Le…»). Сделай название дизайна короче: просто **`Lernie`**.
☐ Загрузи остальные дизайны из `motive/`. Названия, описания и теги смотри в `shop-texte.txt`, раздел 2.
   Светлая вещь → файл `-hell`, тёмная или красная → `-dunkel`.
☐ Кепка с маленьким Lernie выглядит хорошо. На кружки лучше поставить `pruefungsmodus-an-hell` или `lernie-gefuehle`, а не только Lernie.

---

## 5. Preise & Rabatte → Preise im Shop

Пиши **Kundenpreis**, наценка посчитается сама.

| Товар | Basispreis | Kundenpreis | Твоя наценка |
|---|---|---|---|
| Männer / Frauen Premium Bio Hoodie | 31,99 € | **35,99 €** | 4,00 € |
| Unisex Hoodie | 29,99 € | **33,99 €** | 4,00 € |
| Männer / Frauen Premium Bio T-Shirt | 20,99 € | **23,99 €** | 3,00 € |
| Kinder Premium Bio T-Shirt | 17,49 € | **19,99 €** | 2,50 € |
| Кружки, сумки | — | Basispreis + **2 €** | 2 € |
| Стикеры | — | Basispreis + **0,50–1 €** | |

Другие товары, которых нет на скриншотах: футболки и кепки +3 €, худи и свитшоты +4 €.

☐ **Non-Profit-Shop** не включай, иначе ничего не заработаешь.
☐ Если хочешь, нажми «CSV herunterladen». Это таблица со всеми товарами: в ней можно быстро поменять цены и загрузить её обратно через «CSV hochladen».

---

## 6. Preise & Rabatte → Rabatt-Aktionen

☐ «Rabatte aktivieren»: оставь включённым. Акции Spreadshirt помогают продажам.
☐ Выключи две строки с красным «!»: **20 % 26.12–31.12** и **20 % ab 60 € 01.01–04.01**. Они пересекаются с «25 % 23.12–05.01».
☐ Остальные (15.–18.01: 20 %, 29.–31.01: 30 %) оставь.
☐ Нажми «Mehr Infos» и проверь, **из чьих денег скидка**: только из твоей наценки или Spreadshirt платит часть. Если только из твоей, то при наценке 3 € скидка 25 % может её съесть. Тогда оставь только одну акцию в месяц.

---

## 7. Marketing → оставить ПУСТЫМ

☐ Google Merchant Center, Google Property-ID: пусто.
☐ Meta (Produkt-Feed, Meta-Tag): пусто.
☐ Pinterest HTML-Tag, Pinterest Tag ID: пусто.
☐ TikTok Pixel: пусто.

Почему: «пиксели» следят за покупателями, а LernWerk обещает «без слежки». К тому же для этого нужны бизнес-аккаунты и согласие на cookies. Для начала это не нужно.

---

## 8. Einstellungen → Erweitert

☐ **CSS**: не трогать.
☐ **Shop in Website einbinden**: не трогать (на сайт LernWerk магазин не встраиваем).
☐ **Social Media Icons**:
   - Instagram: `https://www.instagram.com/lernwerk.app`
   - TikTok: `https://www.tiktok.com/@lernwerk.app`
   - YouTube: `https://www.youtube.com/@LernWerkLern-App`
☐ **Sprache & Währung**: Deutsch, Euro.

---

## 9. Перед тем как делиться ссылкой

☐ «Vorschau vergrößern»: посмотри магазин как на компьютере и как на телефоне.
☐ «Samples bestellen»: закажи 1 футболку и 1 кружку себе. Проверь цвета и печать.
☐ Вместе с родителями: Impressum, выплаты (PayPal или счёт), нужен ли Gewerbe.
☐ Только потом: ссылку в профиль (`🛍️ Merch: lernwerk-merch.myspreadshop.de`) и пост о запуске (`shop-texte.txt`, раздел 5).
