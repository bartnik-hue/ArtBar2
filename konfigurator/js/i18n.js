/**
 * ArtBar 3D Configurator - i18n Translation Module
 * Supports: Polish (pl) & English (en)
 */

export const TRANSLATIONS = {
    pl: {
        // Pomoc: 5 kroków
        help2_title: "Pomoc: konfigurator baru 3D w 5 krokach",
        help2_subtitle: "Pasek kroków u góry prowadzi od układu do wyceny. W każdy krok możesz wejść od razu, a przyciski Wstecz i Dalej są na dole panelu.",
        help2_c1_title: "1. Układ",
        help2_c1_i1: "Wybierz gotowy układ: <strong>Prosty</strong>, <strong>Litera L</strong>, <strong>Podkowa U</strong> lub <strong>Wyspa 360°</strong>. Na start wczytany jest układ prosty.",
        help2_c1_i2: "<strong>Zacznij od zera</strong> czyści scenę. Moduły dodasz w kroku 2.",
        help2_c1_i3: "Układ zmienisz w każdej chwili. Nowy układ zastępuje moduły na scenie.",
        help2_c1_i4: "Długość frontu baru widać cały czas na pasku kroków.",
        help2_c2_title: "2. Moduły",
        help2_c2_i1: "Dodawaj z panelu albo z dolnego paska: <strong>Bar prosty</strong> (150 cm), <strong>Róg</strong>, <strong>Regał</strong>, <strong>Lodówka 100 cm</strong>, <strong>Lodówka 50 cm</strong>. Kliknij na siatce, żeby postawić moduł (<span class=\"help-kbd\">R</span> obraca, <span class=\"help-kbd\">Esc</span> anuluje).",
        help2_c2_i2: "<span class=\"help-kbd\">PPM</span> na siatce otwiera menu wstawiania w miejscu kursora.",
        help2_c2_i3: "Kliknij moduł, żeby otworzyć menu: <strong>Obróć</strong> (<span class=\"help-kbd\">R</span>), <strong>Przesuń</strong>, <strong>Przesuń cały moduł</strong>, <strong>Grafika</strong>, <strong>Usuń</strong> (<span class=\"help-kbd\">Del</span>), <strong>Usuń cały moduł</strong> (<span class=\"help-kbd\">Shift</span> + <span class=\"help-kbd\">Del</span>).",
        help2_c2_i4: "<strong>Złote kropki</strong> przy zaznaczonym module dostawiają kolejny moduł w rzędzie. Moduły przyciągają się do siebie, a <span class=\"help-kbd\">Shift</span> wyłącza przyciąganie i zagęszcza siatkę.",
        help2_c3_title: "3. Wygląd frontów",
        help2_c3_i1: "<strong>Front basic</strong> (czarny) i wzory z katalogu są w cenie wynajmu.",
        help2_c3_i2: "<strong>Tło panoramiczne:</strong> wzór z katalogu albo własna grafika JPG lub PNG, jako ciągły pas lub powtarzana na każdym module.",
        help2_c3_i3: "<strong>Kolor frontów i regałów:</strong> z palety albo dowolny. Działa, gdy tło panoramiczne jest wyłączone.",
        help2_c3_i4: "<strong>Grafika na pojedynczy moduł:</strong> zaznacz bar, narożnik lub regał i wgraj jego grafikę. Wymagany wymiar widać w panelu.",
        help2_c3_i5: "<strong>Logotyp:</strong> wgraj logo i ustaw jego rozmiar oraz położenie.",
        help2_c4_title: "4. Oświetlenie LED",
        help2_c4_i1: "Włącz lub wyłącz podświetlenie i wybierz kolor z palety albo własny.",
        help2_c4_i2: "<strong>Podświetlenie półek regałów:</strong> świecący materiał półek, widoczny z obu stron.",
        help2_c4_i3: "W <strong>Więcej ustawień LED</strong> ustawisz jasność i wygląd listew po wyłączeniu (przezroczyste lub czarny mat).",
        help2_c5_title: "5. Wyślij do wyceny",
        help2_c5_i1: "<strong>Podsumowanie:</strong> liczba modułów i łączna długość frontu baru.",
        help2_c5_i2: "<strong>Wymiary grafik do druku:</strong> schemat cięcia grafiki na moduły dla każdego ciągu baru i regałów (front 149 × 107,1 cm, narożnik 2 × 63 × 107,1 cm, regał 149 × 131,2 cm).",
        help2_c5_i3: "<strong>Rysunek techniczny:</strong> rzut z góry z wymiarami, do druku lub zapisu jako PDF. Otworzysz go też z dolnego paska.",
        help2_c5_i4: "Przycisk <strong>Wyślij do wyceny</strong> otwiera formularz. Projekt trafia do nas razem z zapytaniem, a wycena jest bezpłatna.",
        help2_c6_title: "Kamera, widoki i menu Więcej",
        help2_c6_i1: "<span class=\"help-kbd\">LPM</span> + przeciągnij obraca kamerę, <span class=\"help-kbd\">PPM</span> lub <span class=\"help-kbd\">ŚPM</span> + przeciągnij przesuwa widok, <span class=\"help-kbd\">Rolka myszy</span> przybliża i oddala.",
        help2_c6_i2: "Dolny pasek: <strong>Widok 3D</strong>, <strong>Rzut z góry</strong>, <strong>Widok Ortho</strong> i <strong>Rysunek techniczny</strong>.",
        help2_c6_i3: "<strong>Więcej</strong> (prawy górny róg): ustawienia sceny (tło, słońce, połysk podłogi), zapis i wczytanie układu z pliku <code>.json</code> oraz czyszczenie sceny.",
        help2_c6_i4: "<strong>Pomoc</strong> otwiera tę instrukcję w każdej chwili.",

        // Kreator krok po kroku
        wiz_nav_label: "Kroki konfiguratora",
        wiz_step_layout: "Układy",
        wiz_step_modules: "Moduły",
        wiz_step_fronts: "Grafiki",
        wiz_step_led: "LED",
        wiz_step_send: "Wycena",
        wiz_front_length: "Front:",
        wiz_front_length_title: "Łączna długość frontu baru",
        wiz_step_counter: "Krok {n} z {total}.",
        wiz_hint_layout: "Wybierz układ i postaw go na scenie. Możesz dodać kolejny albo dołożyć pojedyncze elementy z dolnego paska.",
        wiz_hint_modules: "Dodaj lub usuń moduły. Długość frontu widzisz na górze.",
        wiz_hint_fronts: "Front basic, kolor, własna grafika lub logo.",
        wiz_hint_led: "Włącz podświetlenie i wybierz kolor.",
        wiz_hint_send: "Sprawdź zestawienie i wyślij zapytanie. Wycenę przygotujemy bezpłatnie.",
        wiz_prev: "Wstecz",
        wiz_next: "Dalej",
        wiz_send: "Wyślij do wyceny",
        wiz_modules_title: "Moduły baru",
        wiz_corner_desc: "narożnik 90°",
        wiz_shelf_desc: "zaplecze",
        wiz_fridges: "Lodówki",
        wiz_fridge_desc: "przeszklona",
        wiz_tip_click: "Kliknij moduł na scenie, żeby go obrócić, przesunąć lub usunąć.",
        wiz_tip_dots: "Złote kropki przy zaznaczonym module dostawiają kolejny moduł w rzędzie.",
        wiz_tip_shift: "Shift przy przesuwaniu wyłącza przyciąganie.",
        wiz_led_more: "Więcej ustawień LED",
        tool_more: "Więcej",
        tool_more_short: "Więcej",
        tool_more_title: "Scena, zapis i wczytanie układu, czyszczenie",
        preset_empty_name: "Zacznij od zera",
        preset_empty_desc: "Pusta scena. Elementy dodasz sam z dolnego paska",

        // Nowe: kolory, grafika modułu, wymiary druku, rysunek techniczny, LED półek
        radial_graphic: "Grafika",
        radial_graphic_title: "Grafika i fronty zaznaczenia",
        radial_led: "LED",
        radial_led_title: "Ustawienia podświetlenia LED",
        hud_tech_drawing: "Rysunek techniczny",
        hud_tech_drawing_short: "Rysunek",
        hud_tech_drawing_title: "Rysunek techniczny z wymiarami do wydruku",
        branding_upload_custom_hint: "JPG lub PNG, RGB. Wysokość frontu baru: 107,1 cm. Szerokość: suma modułów w ciągu (wymiary w Podsumowaniu).",
        branding_rental_note: "Wzory z katalogu i czarny front basic są w cenie wynajmu.",
        branding_basic_front_note: "Domyślny czarny front basic – w cenie wynajmu.",
        badge_rental: "w cenie wynajmu",
        branding_colors_title: "Kolor frontów i regałów",
        branding_colors_desc: "Masz tylko logo w PNG? Wybierz kolor marki dla frontów, a logo dodaj w sekcji Logotyp. Kolor działa, gdy tło panoramiczne jest wyłączone.",
        branding_colors_front: "Fronty baru:",
        branding_colors_shelf: "Regały:",
        branding_module_title: "Grafika na pojedynczy moduł",
        branding_module_desc: "Jeśli front nie ma wspólnej grafiki ani koloru, sąsiednie panele przejmą najbliższą grafikę modułu.",
        branding_span_fitted: "Automatyczna",
        multi_selection_count: "Zaznaczone obiekty ({count})",
        multi_selection_hint: "Grafika, kolor i LED dotyczą zaznaczonych obiektów. Shift + klik dodaje lub usuwa obiekt z zaznaczenia.",
        multi_selection_mixed: "Różne ustawienia",
        branding_module_none: "Nie zaznaczono modułu. Kliknij moduł na scenie.",
        branding_module_not_supported: "Ten moduł nie ma frontu na grafikę (lodówka).",
        branding_module_selected: "Zaznaczony: {name}",
        branding_module_has_graphic: " · ma własną grafikę",
        branding_module_upload: "Wgraj grafikę modułu",
        corner_graphic_hint: "Każdy bok: 63 × 107,1 cm. Własny plik zastępuje na tym boku grafikę z ciągu baru.",
        corner_graphic_side_one: "Grafika — bok 1",
        corner_graphic_side_two: "Grafika — bok 2",
        corner_graphic_upload_both: "Jedna grafika na oba boki",
        corner_graphic_upload_default: "Wgraj własną grafikę",
        corner_graphic_reset: "Resetuj",
        corner_graphic_reset_side: "Resetuj grafikę boku {n}",
        corner_graphic_status_own: "Własna grafika: {name}",
        corner_graphic_status_neighbor: "Z ciągu baru: {name}",
        corner_graphic_status_shared: "Wspólna grafika narożnika: {name}",
        corner_graphic_status_default: "Wygląd układu",
        corner_graphic_status_side: "Z boku {letter}: {name}",
        corner_graphic_status_side_color: "Kolor boku {letter}",
        sides_label: "Boki",
        prop_sub_side_next: "3. kliknięcie zaznaczy jeden bok",
        prop_sub_fourth: "4. kliknięcie przejdzie do 1 obiektu",
        prop_hint_next_side: "Kolejne kliknięcie zaznaczy jeden bok.",
        sides_whole_bars: "Cały bar",
        sides_whole_back: "Całe zaplecze",
        sides_whole_group: "Cały układ",
        sides_tile_aria: "Bok {letter}, {len} cm",
        sides_tile_own: "ma własną grafikę",
        sides_tile_joined: "połączony z poprzednim bokiem",
        sides_hint: "Wybierz bok, żeby nadać mu własną grafikę, kolor i długość wzoru.",
        side_scope_hint: "Grafika, kolor i długość wzoru dotyczą teraz tylko boku {letter}.",
        side_inherit_hint: "Bok {letter} pokazuje teraz wygląd całości. Wybierz wzór, wgraj plik albo kolor, żeby nadać mu własny.",
        side_joined_hint: "Bok {letter} jest połączony z bokiem {head} i pokazuje jego grafikę. Długość i wyrównanie dotyczą obu boków.",
        side_color_hint: "Bok {letter} ma własny kolor.",
        side_fit_label: "Długość wzoru",
        side_fit_side: "Cały bok",
        side_fit_custom: "Własna",
        side_fit_repeat: "Powtarzaj",
        side_width_label: "Szerokość wzoru:",
        side_align_label: "Wyrównanie",
        side_align_start: "Do lewej",
        side_align_center: "Środek",
        side_align_end: "Do prawej",
        side_join: "Połącz z bokiem {letter}",
        side_print: "Plik do druku: {w} × {h} cm, proporcje {ratio}.",
        side_print_joined: "Plik do druku dla boków {letters}: {w} × {h} cm, proporcje {ratio}.",
        side_member: "Ten moduł należy do boku {letter}.",
        side_member_corner: "Ten narożnik łączy boki {letters}.",
        side_edit: "Edytuj bok {letter}",
        side_name: "Bok {letter}",
        toast_side_reset: "Bok {letter} wrócił do wyglądu całości.",
        corner_graphic_load_error: "Nie udało się otworzyć grafiki boku. Wybierz poprawny plik obrazu.",
        branding_module_clear: "Usuń grafikę modułu",
        branding_module_clear_all: "Usuń grafiki ze wszystkich modułów",
        hint_close: "Zamknij podpowiedź",
        hint_layout: "Wybierz układ i postaw go myszką na scenie. Potem możesz wybrać kolejny, inny. Pojedyncze elementy (bar, róg, regał, lodówkę) dodasz z dolnego paska, który podświetlamy złotą ramką.",
        dock_toggle: "Zwiń / rozwiń panel",
        dock_collapse: "Zwiń panel",
        dock_expand: "Rozwiń panel",
        coach_skip: "Pomiń wskazówki",
        coach_show: "Pokaż wskazówki",
        coach_show_title: "Pokaż wskazówki krok po kroku",
        coach_0_title: "1. Wybierz układ",
        coach_0_text: "Zacznij od gotowego układu w panelu. Potem możesz go dowolnie zmienić.",
        coach_1_title: "2. Postaw go na scenie",
        coach_1_text: "Kliknij miejsce na scenie. R obraca układ, PPM albo Esc anuluje.",
        coach_1_touch_text: "Przesuwaj obiekt złotymi strzałkami, a potem dotknij Postaw.",
        coach_2_title: "3. Zmień go po swojemu",
        coach_2_text: "Kliknij element, żeby go obrócić, przesunąć lub usunąć. Menu ma też opcje dla całego modułu.",
        coach_3_title: "4. Dołóż kolejne elementy",
        coach_3_text: "Złote kropki dostawiają kolejny element w rzędzie. Pojedyncze elementy dodasz z paska na dole.",
        hint_hud: "Pojedyncze elementy dodasz stąd",
        empty_kicker: "Konfigurator barów",
        empty_title: "Zaprojektuj swój bar",
        empty_text: "Dodaj pojedyncze elementy albo wybierz gotowy układ.",
        hint_led: "Wybierz kolor i jasność listew. Półki regału świecą z obu stron.",
        hint_send: "Sprawdź zestawienie, wydrukuj kartę projektu z rysunkiem technicznym i wyślij zapytanie o bezpłatną wycenę.",
        hint_fronts_bar: "Odznacz „Wspólna grafika”, żeby każdy układ miał własną: zaznacz go na scenie i wybierz wzór.",
        hint_fronts_module: "Zmieniasz tylko ten moduł, pozostałe zostają bez zmian. Kliknij inny moduł, żeby ustawić go osobno.",
        layout_build_title: "Albo zbuduj scenę sam",
        layout_build_desc: "Dodaj pojedyncze moduły i ustaw je na scenie.",
        scope_back: "← Cały bar",
        tool_tour: "Tutorial",
        tool_tour_short: "Pomoc",
        tool_fs: "Pełny ekran",
        tool_fs_short: "Ekran",
        tool_fs_title: "Włącz / wyłącz pełny ekran (Esc – wyjście)",
        leave_warning: "Projekt nie został zapisany do pliku – jeśli zamkniesz kartę, zmiany zostaną utracone.",
        tool_tour_title: "Przewodnik krok po kroku (pomoc)",
        tour_step_of: "Krok {n} z {total}",
        tour_badge_intro: "Samouczek 3D",
        tour_act_1: "Akt I · Gotowy układ",
        tour_act_2: "Akt II · Budowa z klocków",
        tour_act_3: "Akt III · Wygląd i wycena",
        tour_act_done: "Samouczek ukończony!",
        tour_objective_done: "Zaliczone!",
        tour_auto: "Pokazuj przy każdym uruchomieniu",
        tour_skip: "Pomiń",
        tour_close: "Zamknij",
        tour_back: "Wstecz",
        tour_next: "Dalej",
        tour_skip_step: "Pomiń krok →",
        tour_continue: "Kontynuuj →",
        tour_start: "Rozpocznij samouczek",
        tour_finish: "Zakończ",
        tour_open_inspector_hint: "Najpierw otwórz panel Właściwości w prawym dolnym rogu.",
        prop_empty_title: "Brak zaznaczenia",
        prop_empty_desc: "Zaznacz układ lub pojedynczy element na scenie 3D, aby edytować jego właściwości.",
        tour_welcome_title: "Witaj w kreatorze ArtBar 3D",
        tour_welcome_text: "W <b>8 krótkich krokach</b> nauczysz się stawiać układy, wybierać ich części oraz zmieniać grafikę i LED.",
        tour_preset_title: "Postaw gotowy układ",
        tour_preset_text: "Otwórz <b>Dodaj</b> w prawym dolnym rogu, wybierz <b>Gotowe układy</b> i wskaż układ.",
        tour_preset_place_text: "Porusz myszką nad podłogą i <b>kliknij w wybrane miejsce</b>, aby postawić układ (<b>R</b> obraca).",
        tour_preset_place_touch_text: "Ustaw pozycję strzałkami na dole i dotknij <b>Postaw</b>.",
        tour_preset_obj: "Otwórz Gotowe układy i wybierz układ",
        tour_preset_obj_place: "Kliknij na scenie, aby postawić wybrany układ",
        tour_preset_obj_place_touch: "Dotknij „Postaw” na dolnym panelu",
        tour_group_tools_mobile_title: "Menu radialne na telefonie",
        tour_group_tools_mobile_text: "<b>Stuknięcie poza obiektami</b> (w pustą podłogę) odznacza zaznaczenie.<br>Stuknij bar raz. Podświetli się cały układ, a nad nim otworzy się menu radialne.<br><b>Obróć / Usuń</b> dotyczy stukniętego elementu. Przyciski z dopiskiem <b>cały moduł</b> działają na układ.<br><b>Grafika</b> otwiera ustawienia frontu, koloru i logo. <b>LED</b> otwiera ustawienia światła. Oba dotyczą zaznaczenia.<br>Aby przesunąć układ, przeciągnij złotą strzałkę na scenie.",
        tour_group_tools_mobile_obj: "Przeciągnij złotą strzałkę lub obróć cały układ.",
        tour_subgroup_mobile_title: "Drugie stuknięcie: bary lub zaplecze",
        tour_subgroup_mobile_text: "Stuknij ponownie w tym samym układzie. Wybierz bar, aby zaznaczyć bary, albo regał lub lodówkę, aby zaznaczyć zaplecze. <b>Grafika</b> i <b>LED</b> działają teraz w zakresie tej części układu.",
        tour_subgroup_mobile_obj: "Stuknij ponownie w bar, regał lub lodówkę z tego układu.",
        tour_single_mobile_title: "Kolejne stuknięcia: bok i jeden element",
        tour_single_mobile_text: "Trzecie stuknięcie zaznaczy <b>jeden bok</b> (do połowy narożnika), żeby zmienić wzór frontu tylko na nim. Czwarte stuknięcie wybierze <b>jeden element</b>. W menu nad nim możesz go obrócić lub usunąć. Stuknij złotą kropkę <b>+</b>, aby doczepić kolejny moduł.",
        tour_single_mobile_obj: "Stuknij jeszcze dwa razy ten sam element.",
        tour_build_blocks_mobile_title: "Dodawanie elementów dotykiem",
        tour_build_blocks_mobile_text: "Stuknij <b>Dodaj → Elementy</b> i wybierz moduł. Ustaw go dolnymi strzałkami, w razie potrzeby stuknij <b>Obróć</b>, a na końcu <b>Postaw</b>.",
        tour_build_blocks_mobile_obj: "Wybierz element i stuknij Postaw.",
        tour_graphics_mobile_title: "Grafika z menu radialnego",
        tour_led_mobile_title: "Światło z menu radialnego",
        tour_group_tools_title: "Menu radialne i przesuwanie",
        tour_group_tools_text: "<b>Kliknięcie poza obiektami</b> (w pustą podłogę) odznacza zaznaczenie.<br>Kliknij bar raz, aby zaznaczyć cały układ. <b>Przeciągnij złotą strzałkę</b>, aby go przesunąć. W menu nad barem obrócisz lub usuniesz kliknięty element albo cały układ. Grafikę i LED znajdziesz w panelu <b>Właściwości</b> po prawej.",
        tour_group_tools_obj: "Przesuń cały moduł złotą strzałką lub obróć go w menu radialnym",
        tour_subgroup_title: "2. kliknięcie: Bary lub Zaplecze",
        tour_subgroup_text: "<b>Kliknij drugi raz</b> w wybrany obiekt. Podświetlą się <b>same bary</b> albo <b>samo zaplecze</b> (regały i lodówki), zależnie od tego, co klikniesz.",
        tour_subgroup_obj: "Kliknij drugi raz w moduł na scenie 3D (Bary lub Zaplecze)",
        tour_single_title: "3. i 4. kliknięcie: bok i pojedynczy element",
        tour_single_text: "<b>Trzecie kliknięcie</b> zaznaczy <b>jeden bok</b> baru lub ciąg regałów (do połowy narożnika), żeby zmienić wzór frontu tylko na nim. <b>Czwarte kliknięcie</b> podświetli <b>tylko ten obiekt</b>. Złote kropki <b>+</b> pozwalają doczepić do niego kolejne moduły.",
        tour_single_obj: "Kliknij jeszcze dwa razy w obiekt, aby zaznaczyć 1 element",
        tour_build_blocks_title: "Budowanie z pojedynczych elementów",
        tour_build_blocks_text: "Wybierz <b>Dodaj → Elementy</b>, ustaw moduł kursorem i kliknij scenę. Naciśnij <b>R</b>, aby go obrócić, albo użyj złotej kropki <b>+</b>, aby doczepić moduł.",
        tour_build_blocks_obj: "Dostaw dowolny element lub kliknij Kontynuuj",
        tour_graphics_title: "Panel Właściwości i grafika",
        tour_graphics_text: "Zaznacz dowolny układ lub pojedynczy element, aby edytować jego właściwości w panelu po prawej stronie: wybierz <b>Wzór frontu</b> z katalogu, jednolity kolor, wgraj własną grafikę lub dodaj logotyp.",
        tour_graphics_mobile_text: "Zaznacz układ lub element i stuknij <b>Grafika</b> w menu nad obiektem, aby otworzyć okno wyboru wzoru, koloru, własnego pliku lub logotypu.",
        tour_graphics_obj: "Wybierz wzór z katalogu, kolor lub wgraj własną grafikę",
        tour_graphics_mobile_obj: "Stuknij Grafika w menu i zmień wzór lub kolor",
        tour_led_title: "Podświetlenie LED",
        tour_led_text: "W sekcji <b>Podświetlenie LED</b> wybierz kolor światła lub jasność. Możesz nadać osobne światło dla samych barów i osobne dla regałów.",
        tour_led_mobile_text: "W menu nad obiektem stuknij <b>LED</b>, aby otworzyć okienko światła i zmienić kolor lub jasność dla zaznaczenia.",
        tour_led_obj: "Zmień kolor lub jasność LED w panelu Właściwości",
        tour_led_mobile_obj: "Stuknij LED w menu i zmień kolor lub jasność",
        tour_quote_title: "Wycena i rysunek techniczny",
        tour_quote_text: "Kliknij <b>Wycena</b> na górnym pasku, aby zobaczyć pełną listę elementów, wymiary grafik do druku, rzut techniczny i wysłać zapytanie.",
        tour_quote_obj: "Kliknij przycisk Wycena na górnym pasku",
        tour_done_title: "Wszystko gotowe!",
        tour_done_text: "Ukończyłeś wszystkie kroki samouczka. Zaprojektuj swój bar, a do podpowiedzi zawsze wrócisz przyciskiem <b>Tutorial</b>.",
        led_common: "Wspólne ustawienia LED dla wszystkich modułów",
        led_common_pick: "Zaznacz układ na scenie, aby ustawić jego własne światło LED.",
        led_common_confirm: "Włączenie wspólnych ustawień LED usunie własne ustawienia poszczególnych układów. Kontynuować?",
        toast_led_common: "Wszystkie układy mają teraz wspólne ustawienia LED.",
        led_scope_title: "Ten układ ({n} el.)",
        led_scope_reset: "Użyj wspólnych ustawień",
        led_scope_desc: "Zmiany poniżej dotyczą tylko zaznaczonego układu.",
        common_look: "Wspólna grafika dla wszystkich modułów",
        common_look_pick: "Zaznacz układ na scenie, aby ustawić jego własną grafikę.",
        common_look_confirm: "Włączenie wspólnej grafiki usunie własne wyglądy poszczególnych układów. Kontynuować?",
        toast_common_look: "Wszystkie układy mają teraz wspólną grafikę.",
        scope_back_layout: "← Cały układ",
        layout_scope_title: "Ten układ ({n} el.)",
        layout_scope_desc: "Zmiany poniżej dotyczą tylko zaznaczonego układu.",
        layout_scope_only_module: "Tylko ten moduł",
        layout_scope_reset: "Użyj wspólnej grafiki",
        layout_scope_own: "Ten układ ma własny wygląd.",
        module_color_label: "Kolor frontu",
        module_catalog_label: "Wzór z katalogu",
        module_catalog_note: "Wzór jest przycięty do proporcji tego modułu.",
        module_reset: "Przywróć domyślny wygląd modułu",
        module_look_title: "Wygląd modułu",
        module_has_look: "Ten moduł ma własny wygląd.",
        module_own_graphic_title: "Ten moduł ma własną grafikę",
        module_own_color_title: "Ten moduł ma własny kolor",
        module_own_graphic_custom: "Wgrana grafika",
        module_reset_short: "Resetuj",
        module_change_short: "Zmień",
        module_no_front: "Lodówka nie ma frontu na grafikę ani kolor.",
        toast_module_graphic_loaded: "Grafika wgrana na zaznaczony moduł",
        toast_module_graphic_removed: "Usunięto grafikę modułu",
        toast_module_graphic_select: "Najpierw zaznacz bar, narożnik lub regał",
        summary_print_title: "Wymiary grafik do druku",
        tech_title: "Rysunek techniczny – rzut z góry",
        tech_subtitle: "Szkielet strefy barowej z wymiarami (cm) dla produkcji",
        tech_note: "Wymiary orientacyjne, liczone z modułów w konfiguratorze. Przed produkcją zweryfikuj je na miejscu.",
        tech_print: "Drukuj / zapisz PDF",
        tech_empty: "Dodaj moduły do sceny, aby zobaczyć rysunek.",
        led_shelves_title: "Podświetlenie półek regałów",
        led_shelves_desc: "Świecąca grafika półek regału podświetla butelki z obu stron.",
        quote_gfx_standard: "Chcę standardową grafikę Art Bar (w cenie wynajmu)",

        // Meta & Preloader
        page_title: "Artbar Solutions - Konfigurator Barów Eventowych 3D",
        loader_loading: "Ładowanie modeli 3D...",
        loader_progress: "Ładowanie modeli 3D... ({percent}%)",

        // Top Actions Toolbar
        tool_presets: "Gotowe Układy",
        tool_presets_short: "Układy",
        tool_presets_title: "Wybierz gotowy układ baru",

        tool_branding: "Branding / Grafika",
        tool_branding_short: "Branding",
        tool_branding_title: "Wgraj własną grafikę na fronty",

        tool_led: "Ustawienia LED",
        tool_led_short: "LED",
        tool_led_title: "Ustawienia podświetlenia LED (kolor i natężenie)",

        tool_scene: "Ustawienia Sceny",
        tool_scene_short: "Scena",
        tool_scene_title: "Ustawienia tła i oświetlenia sceny",

        tool_calib: "Kalibracja Offsetu",
        tool_calib_short: "Admin",
        tool_calib_title: "Narzędzie administracyjne kalibracji offsetów",

        tool_summary: "Podsumowanie",
        tool_summary_short: "Podsumowanie",
        tool_summary_title: "Zestawienie elementów baru",

        tool_save_send: "Zapisz i wyślij",
        tool_save_send_short: "Wyślij",
        tool_save_send_title: "Zapisz ten układ i wyślij formularz zapytania",

        tool_save_layout: "Zapisz Układ",
        tool_save_layout_short: "Zapisz",
        tool_save_layout_title: "Zapisz bieżący układ i grafikę do pliku JSON",

        tool_load_layout: "Wczytaj Układ",
        tool_load_layout_short: "Wczytaj",
        tool_load_layout_title: "Wczytaj układ z pliku JSON",

        tool_help: "Pomoc",
        tool_help_short: "Pomoc",
        tool_help_title: "Instrukcja obsługi konfiguratora 3D",

        tool_clear: "Wyczyść",
        tool_clear_short: "Wyczyść",
        tool_undo: "Cofnij",
        tool_redo: "Ponów",
        tool_redo_title: "Ponów cofniętą zmianę układu (Ctrl+Y lub Ctrl/⌘+Shift+Z)",
        toast_layout_redone: "Ponowiono zmianę układu.",
        tool_project_actions: "Narzędzia układu",
        tool_undo_title: "Cofnij ostatnią zmianę układu (Ctrl+Z lub ⌘+Z)",
        toast_layout_undone: "Cofnięto zmianę układu.",
        tool_clear_title: "Wyczyść całą scenę",

        // Bottom Controls HUD
        picker_title: "Dodaj do sceny",
        picker_add: "Dodaj",
        picker_quote: "Wycena",
        picker_quote_title: "Podsumowanie i wycena projektu",
        picker_close: "Zamknij katalog",
        picker_close_drawing: "Zamknij rysunek techniczny",
        picker_categories: "Kategorie katalogu",
        picker_dock: "Widok i budowanie",
        picker_camera: "Widok kamery",
        picker_elements: "Elementy",
        picker_layouts: "Gotowe układy",
        picker_straight: "Prosty",
        picker_l_shape: "Litera L",
        picker_l_shape_mirror: "Litera L odbita",
        picker_horseshoe: "Podkowa",
        picker_island: "Wyspa 360°",
        picker_empty: "Pusta scena",
        hud_add_label: "Dodaj:",
        hud_bar_straight: "Bar Prosty",
        hud_bar_straight_short: "Prosty",
        hud_bar_straight_title: "Postaw moduł prosty baru",

        hud_bar_corner: "Róg",
        hud_bar_corner_short: "Róg",
        hud_bar_corner_title: "Postaw narożnik 90° (automatyczne dopasowanie)",

        hud_back_shelf: "Regał",
        hud_back_shelf_short: "Regał",
        hud_back_shelf_title: "Postaw regał zaplecza",

        hud_back_fridge: "Lodówka 100 cm",
        hud_back_fridge_short: "Lodówka 100",
        hud_back_fridge_title: "Postaw przeszkloną lodówkę o szerokości 100 cm",

        hud_back_fridge_slim: "Lodówka 50 cm",
        hud_back_fridge_slim_short: "Lodówka 50",
        hud_back_fridge_slim_title: "Postaw przeszkloną lodówkę o szerokości 50 cm",

        hud_view_orbit: "Widok 3D",
        hud_view_orbit_short: "3D",
        hud_view_orbit_title: "Swobodny obrót kamery 3D wokół baru",

        hud_view_top: "Rzut z góry",
        hud_view_top_short: "Z góry",
        hud_view_top_title: "Rzut z góry (widok z góry)",

        hud_view_ortho: "Widok Ortho",
        hud_view_ortho_short: "Orto",
        hud_view_ortho_title: "Rzut aksonometryczny pod kątem (Orthographic)",

        // Canvas Hint
        canvas_hint_desktop: "Zaznacz element, by go obrócić, usunąć lub przesunąć.<br>Dotknij złotej kropki z boku elementu, aby wstawić nowy element w rzędzie.",
        canvas_hint_touch: "Zaznacz element, by go obrócić, usunąć lub przesunąć.<br>Dotknij złotej kropki z boku elementu, aby wstawić nowy element w rzędzie.",

        // Context Menu
        context_title_select: "Wybierz moduł",
        context_straight: "Moduł prosty baru (1.5m)",
        context_corner: "Narożnik 90°",
        context_shelf: "Regał zaplecza (1.5m)",
        context_fridge: "Lodówka 100 cm",
        context_fridge_slim: "Lodówka 50 cm",

        // Radial Menu
        radial_rotate: "Obróć",
        radial_rotate_title: "Obróć moduł o 90° (Klawisz R)",
        radial_rotate_all: "Obróć<br>cały moduł",
        radial_rotate_all_title: "Obróć cały moduł (bar z regałami) o 90° (Shift+R)",
        toast_rotated_all: "Obrócono cały układ ({count} el.)",
        preset_l_mirror_name: "Litera L (lustrzana)",
        preset_l_mirror_desc: "Odbicie lustrzane układu L: narożnik z lewej strony",
        radial_move: "Przesuń",
        radial_move_title: "Przesuń ten pojedynczy moduł",
        radial_move_all: "Przesuń<br>cały moduł",
        radial_move_all_title: "Przesuń cały moduł wraz ze wszystkimi połączonymi obiektami",
        radial_delete: "Usuń",
        radial_delete_title: "Usuń ten moduł (Klawisz Del)",
        radial_delete_all: "Usuń<br>cały moduł",
        radial_delete_all_title: "Usuń cały moduł wraz ze wszystkimi połączonymi obiektami (Shift+Del)",

        // Presets Panel
        presets_title: "Gotowe Układy Barów",
        preset_straight_name: "Układ Prosty (Długi)",
        preset_straight_desc: "Linia 7.5m (5 modułów) + 3 regały i 2 lodówki",
        preset_l_shape_name: "Litera L (Narożny)",
        preset_l_shape_desc: "Narożnik (8 modułów) + 3 regały i 2 lodówki",
        preset_horseshoe_name: "Podkowa (U)",
        preset_horseshoe_desc: "Układ U (11 modułów) + wyspa regałów i chłodziarek",
        preset_island_name: "Wyspa 360°",
        preset_island_desc: "Pełny obwód (16 modułów) + 4 regały centralne",

        // Branding Panel
        branding_panel_title: "Branding & Grafika Baru",
        branding_sec1_title: "1. Tło Frontów (Panorama)",
        branding_sec1_toggle_title: "Włącz lub wyłącz tło panoramiczne na frontach",
        branding_sec1_desc: "Grafika rozciąga się w płynną całość na połączonych frontach barów oraz regałów zaplecza (za półkami).",
        branding_mode_chain: "Ciągły pas (Cały bar)",
        branding_mode_chain_title: "Grafika tworzy jedną ciągłą całość na wszystkich modułach w linii",
        branding_mode_repeat: "Powtarzaj moduł",
        branding_mode_repeat_title: "Każdy moduł powtarza całą grafikę",
        branding_span_bar_label: "Długość na barze:",
        branding_span_shelf_label: "Długość na regałach:",
        branding_catalog_label: "Wybierz gotowy wzór z katalogu:",
        branding_upload_custom: "Wgraj własną grafikę",
        branding_reset_pano: "Przywróć domyślny front",

        // Panorama preset names
        pano_kwiaty2: "Kwiaty Botaniczne",
        pano_kwiaty3: "Kwiaty Egzotyczne",
        pano_palmy: "Palmy Tropikalne",
        pano_zloto: "Złota Elegancja",
        pano_art_deco: "Art Deco Gold",
        pano_emerald_gold: "Szmaragd & Złoto",
        pano_chevron_oak: "Dąb Chevron",
        pano_alcohol_ink: "Płynny Granat",
        pano_calacatta: "Marmur Calacatta",
        pano_seigaiha: "Japońska Fala",
        pano_baroque: "Ciemny Welwet",
        pano_cyberpunk: "Cyberpunk Neon",
        pano_rainforest: "Tropikalny Las",
        pano_circuit: "Cyber Schemat",
        pano_sage: "Szałwia Botanika",

        // Logo section
        branding_sec2_title: "Logotyp (Nakładka)",
        branding_sec2_toggle_title: "Włącz lub wyłącz logotyp na frontach",
        branding_sec2_desc: "Logotyp marki lub klienta wyświetlany centralnie na modułach baru.",
        branding_logo_upload: "Wgraj plik logo",
        branding_logo_upload_hint: "PNG z przezroczystością, JPG lub SVG",
        branding_logo_preview: "Podgląd wgranego logo:",
        branding_logo_apply: "Zastosuj do frontów",
        branding_logo_remove: "Usuń logo",
        branding_adjust_title: "Dopasowanie logo",
        branding_auto_aspect: "Auto-proporcje",
        branding_auto_aspect_title: "Dopasuj rozmiar do oryginalnych proporcji pliku graficznego",
        branding_scale_label: "Skala:",
        branding_lock_aspect: "Zablokuj proporcje (AR)",
        branding_width_label: "Szerokość:",
        branding_height_label: "Wysokość:",
        branding_posy_label: "Wysokość na barze (Pion):",

        // LED Panel
        led_panel_title: "Podświetlenie LED",
        led_enable_label: "Włącz LED",
        led_enable_desc: "Świecenie listew i elementów LED",
        led_off_title: "Gdy LED jest wyłączony",
        led_off_invisible: "Niewidoczna (Przezroczysta)",
        led_off_invisible_title: "Listwa LED staje się całkowicie niewidoczna / przezroczysta",
        led_off_black: "Czarny profil",
        led_off_black_title: "Listwa LED przyjmuje matowy czarny profil",
        led_color_title: "Kolor Światła LED",
        led_intensity_title: "Natężenie Świecenia (Emisja)",
        led_intensity_label: "Jasność LED:",
        led_intensity_subtle: "Dyskretne (0.2)",
        led_intensity_std: "Standard (2.5)",
        led_intensity_vivid: "Intensywny neon (8.0)",

        // Scene Panel
        scene_panel_title: "Ustawienia Sceny",
        scene_bg_title: "Kolor Tła Sceny",
        scene_light_intensity_title: "Natężenie Oświetlenia",
        scene_light_main: "Główne światło:",
        scene_light_ambient: "Światło otoczenia (Ambient):",
        scene_light_dir_title: "Kierunek Padania Światła",
        scene_light_azimuth: "Kierunek poziomy (Azymut):",
        scene_light_elevation: "Wysokość światła (Elewacja):",
        scene_floor_title: "Materiał Podłogi",
        scene_floor_roughness: "Połysk / Chropowatość:",
        scene_floor_high_gloss: "Wysoki połysk",
        scene_floor_semi_matte: "Półmat",
        scene_floor_full_matte: "Pełny mat",
        scene_floor_metalness: "Refleksyjność / Metaliczność:",

        // Summary Panel
        summary_panel_title: "Podsumowanie Konfiguracji",
        summary_spec_title: "Specyfikacja Sprzętu",
        summary_straight: "Moduł prosty baru (1.5m):",
        summary_corner: "Narożnik 90°:",
        summary_shelf: "Regał zaplecza z półkami:",
        summary_fridge: "Lodówka 100 cm:",
        summary_fridge_slim: "Lodówka 50 cm:",
        summary_total_length: "Łączna długość frontu baru:",
        summary_btn_print: "Karta projektu: drukuj / zapisz PDF",
        summary_btn_send: "Zapisz i wyślij zapytanie",
        unit_pcs: "szt.",

        // Help Modal
        help_modal_title: "Instrukcja Obsługi Konfiguratora Artbar",
        help_modal_subtitle: "Poznaj najważniejsze funkcje, skróty klawiszowe oraz techniki projektowania barów modułowych",
        help_card1_title: "Sterowanie Kamerą i Widok 3D",
        help_card1_item1: "<span class=\"help-kbd\">LPM</span> + przeciągnij – <strong>Obrót kamery</strong> wokół sceny.",
        help_card1_item2: "<span class=\"help-kbd\">PPM</span> lub <span class=\"help-kbd\">ŚPM</span> + przeciągnij – <strong>Przesuwanie widoku</strong> (panowanie).",
        help_card1_item3: "<span class=\"help-kbd\">Rolka myszy</span> – <strong>Przybliżanie / oddalanie</strong> (Zoom).",
        help_card1_item4: "<strong>Dolny pasek widoków:</strong> Szybkie przełączanie między <em>Widokiem 3D</em>, <em>Rzutem z góry</em> oraz <em>Widokiem Ortho</em>.",

        help_card2_title: "Wstawianie i Łączenie Modułów",
        help_card2_item1: "<strong>Dodaj → Elementy:</strong> Wybierz moduł, który chcesz postawić na scenie.",
        help_card2_item2: "<strong>Menu pod <span class=\"help-kbd\">PPM</span>:</strong> Kliknij prawym przyciskiem myszy na siatce, by wstawić moduł w punkcie kursora.",
        help_card2_item3: "<strong>Złote punkty łączenia:</strong> Po zaznaczeniu modułu kliknij złotą kropkę, aby natychmiast dostawić kolejny spasowany moduł.",
        help_card2_item4: "<strong>Magnetyczne przyciąganie:</strong> Przy przesuwaniu moduły samoczynnie przyciągają się i łączą w stabilny ciąg barowy!",
        help_card2_item5: "<span class=\"help-kbd\">Shift</span> – <strong>Precyzyjne ustawianie:</strong> Przytrzymaj Shift podczas wstawiania/przesuwania modułu – siatka zagęszcza się 4-krotnie i pozwala na swobodne ustawienie bez przyciągania do innych modułów.",

        help_card3_title: "Edycja, Obrót i Usuwanie",
        help_card3_item1: "<span class=\"help-kbd\">LPM</span> w moduł – Zaznacza element i wyświetla menu akcji nad barem.",
        help_card3_item2: "<span class=\"help-kbd\">R</span> lub przycisk <strong>Obróć</strong> – Obrót modułu o kąt 90°.",
        help_card3_item3: "<strong>Złote strzałki na scenie</strong> pozwalają przesunąć zaznaczenie.",
        help_card3_item4: "<strong>Na telefonie</strong> po stuknięciu baru otwórz <strong>Grafika</strong> lub <strong>LED</strong> w menu nad obiektem.",
        help_card3_item5: "Przycisk <strong>✕ Usuń</strong> (<span class=\"help-kbd\">Del</span>) – Usunięcie zaznaczonego modułu.",
        help_card3_item6: "Przycisk <strong>🗑 Usuń cały moduł</strong> (<span class=\"help-kbd\">Shift</span> + <span class=\"help-kbd\">Del</span>) – Usunięcie całego połączonego układu barowego.",

        help_card4_title: "Branding & Grafika Frontów",
        help_card4_item1: "Otwórz menu <strong>Branding / Grafika</strong> u góry ekranu.",
        help_card4_item2: "<strong>Tło Frontów (Panorama):</strong> Wybierz ekskluzywny wzór z katalogu (np. Złoto, Kamienie Szlachetne, Graffiti) lub wgraj grafikę JPG/PNG.",
        help_card4_item3: "<strong>Płynne łączenie na rogach:</strong> Grafika tworzy nieprzerwany, estetyczny ciąg wzdłuż całego baru i narożników.",
        help_card4_item4: "<strong>Logotyp:</strong> Wgraj logo firmy, dopasuj skalę, szerokość oraz wysokość na frontach.",

        help_card5_title: "Podświetlenie LED i Efekty",
        help_card5_item1: "Otwórz menu <strong>Ustawienia LED</strong>.",
        help_card5_item2: "Włącz lub wyłącz podświetlenie listew neonowych przełącznikiem głównym.",
        help_card5_item3: "Wybierz kolor z dedykowanej palety (m.in. Złoty Artbar, Ciepły Biały, Neon Blue) lub wskaż własny kolor.",
        help_card5_item4: "Reguluj <strong>Jasność LED</strong> – światło rzuca realistyczne odbicia na posadzkę.",
        help_card5_item5: "Gdy LED jest wyłączony: wybierz profil przezroczysty lub elegancki matowy czarny.",

        help_card6_title: "Gotowe Układy, Zapis i Podsumowanie",
        help_card6_item1: "<strong>Gotowe Układy:</strong> Szybki start z gotowych konfiguracji (Prosty, L-Shape, Podkowa U, Wyspa 360°).",
        help_card6_item2: "<strong>Ustawienia Sceny:</strong> Kolor tła, kąt słońca oraz stopień połysku podłogi (od lustra do matu).",
        help_card6_item3: "<strong>Zapisz / Wczytaj Układ:</strong> Zapis projektu do pliku <code>.json</code> i natychmiastowe wczytanie.",
        help_card6_item4: "<strong>Podsumowanie:</strong> Zestawienie ilości modułów, łączna długość frontu w metrach oraz druk specyfikacji.",

        help_dont_show: "Nie pokazuj automatycznie przy uruchomieniu",
        help_btn_start: "Rozpocznij projektowanie &rarr;",

        // Quote & Save/Send Modal
        quote_modal_title: "WYŚLIJ PROJEKT DO WYCENY",
        quote_modal_subtitle: "Twój układ baru 3D jest zapisany i trafi do nas razem z zapytaniem ofertowym.",
        quote_badge_attached: "TWÓJ PROJEKT",
        quote_spec_length: "Długość frontu:",
        quote_spec_modules: "Moduły:",
        quote_spec_shelves: "Regały zaplecza:",
        quote_spec_fridges: "Lodówki:",
        quote_spec_led: "Podświetlenie LED:",
        quote_btn_download_json: "Pobierz projekt (.json)",
        quote_btn_download_pdf: "Pobierz specyfikację (.pdf)",

        quote_sec_contact: "DANE KONTAKTOWE",
        quote_label_name: "Imię i nazwisko *",
        quote_ph_name: "np. Jan Kowalski",
        quote_label_company: "Firma / organizator",
        quote_ph_company: "np. Agencja Eventowa",
        quote_label_email: "E-mail *",
        quote_ph_email: "np. jan@firma.pl",
        quote_label_phone: "Telefon *",
        quote_ph_phone: "np. +48 123 456 789",

        quote_sec_event: "WYDARZENIE",
        quote_label_event_type: "Rodzaj eventu *",
        quote_event_type_placeholder: "Wybierz rodzaj eventu...",
        quote_event_festival: "Festiwal",
        quote_event_concert: "Koncert",
        quote_event_corporate: "Event firmowy",
        quote_event_gala: "Gala, bankiet",
        quote_event_expo: "Targi / wydarzenie marki",
        quote_event_wedding: "Wesele / impreza prywatna",
        quote_event_other: "Inne",
        quote_label_guests: "Szacowana liczba gości",
        quote_ph_guests: "np. 500",
        quote_label_date: "Data rozpoczęcia *",
        quote_label_days: "Liczba dni wynajmu *",
        quote_label_location: "Miejsce wydarzenia",
        quote_ph_location: "np. Warszawa, plener / hala",

        quote_sec_graphics: "GRAFIKA NA FRONTACH BARU",
        quote_gfx_own: "Mam własną grafikę",
        quote_gfx_add_file: "Dodaj plik",
        quote_gfx_file_later: "(możesz ją też przesłać później)",
        quote_gfx_design: "Potrzebuję projektu grafiki od Was",

        quote_sec_services: "DODATKOWE USŁUGI",
        quote_srv_bartenders: "Obsługa barmańska",
        quote_srv_ice: "Lód zaopatrzenie",
        quote_srv_cups: "Kubki eco",
        quote_srv_pos: "System sprzedażowy",
        quote_srv_openbar: "Open bar",

        quote_sec_notes: "UWAGI",
        quote_ph_notes: "np. godziny pracy baru, dostęp do prądu i wody, dojazd na teren…",
        quote_privacy: "Wysyłając zapytanie, przekazujesz projekt i dane kontaktowe Art Bar Sp. z o.o. w celu przygotowania bezpłatnej wyceny. Więcej w <a href=\"../index.html#polityka-prywatnosci\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"quote-privacy-link\">polityce prywatności</a>.",
        quote_marketing_consent: "Chcę otrzymywać oferty i informacje od Art Bar (opcjonalnie)",
        quote_btn_submit: "WYŚLIJ PROJEKT DO WYCENY",

        quote_success_title: "Dziękujemy! Projekt dotarł do nas.",
        quote_success_desc: "Odezwiemy się z wyceną w ciągu 24 h / 2 dni roboczych.",
        quote_mailto_cta: "Otwórz kopię zapytania w programie pocztowym",
        quote_btn_return: "Wróć do konfiguratora",

        // Dynamic strings & Toasts
        toast_models_loaded: "Modele 3D wczytane. Wybierz układ baru.",
        toast_models_error: "Wystąpił problem z wczytaniem niektórych modeli. Sprawdź konsolę.",
        // QA 12.2026: kolizje, błędy ładowania, wysyłka, teksty przeniesione z app.js
        toast_rotate_blocked: "Obrót niemożliwy – element nachodziłby na inny moduł.",
        toast_place_blocked: "Tu nie można postawić elementu – nachodzi na inny moduł.",
        loader_failed: "Nie udało się wczytać modeli 3D. Sprawdź połączenie z internetem i spróbuj ponownie.",
        loader_retry: "Spróbuj ponownie",
        toast_scope_reset: "Przywrócono domyślne ustawienia zaznaczenia.",
        toast_logo_aspect: "Dopasowano rozmiar do proporcji pliku graficznego.",
        toast_led_on: "Włączono podświetlenie LED.",
        toast_led_off: "Wyłączono podświetlenie LED.",
        toast_led_off_invisible: "Gdy LED wyłączony: elementy są niewidoczne.",
        toast_led_off_black: "Gdy LED wyłączony: czarny profil matowy.",
        ctx_module_title: "Moduł: {name}",
        ctx_rotate: "Obróć o 90° (R)",
        ctx_delete: "Usuń moduł (Del)",
        ctx_insert_title: "Wstaw moduł na scenę",
        ctx_fridge_glass_100: "Lodówka przeszklona 100 cm",
        ctx_fridge_glass_50: "Lodówka przeszklona 50 cm",
        ctx_attach_title: "Dołącz do: {name}",
        ctx_attach_straight: "Dostaw prosty bar (1.5m)",
        ctx_attach_corner: "Dostaw narożnik 90°",
        ctx_attach_shelf_straight: "Dostaw regał na wprost (1.5m)",
        ctx_attach_shelf: "Dostaw regał zaplecza",
        ctx_attach_shelf_90: "Dostaw regał pod kątem 90°",
        ctx_attach_fridge_100: "Dostaw lodówkę 100 cm",
        ctx_attach_fridge_50: "Dostaw lodówkę 50 cm",
        prop_scope_group: "Cały moduł ({n} elem.)",
        prop_sub_group_next: "2. kliknięcie zaznaczy podgrupę",
        prop_sub_layout: "Zaznaczony układ",
        prop_hint_next_bars: "Kolejne kliknięcie zaznaczy tylko bary.",
        prop_hint_next_back: "Kolejne kliknięcie zaznaczy tylko zaplecze.",
        prop_hint_next_single: "Kolejne kliknięcie zaznaczy pojedynczy element.",
        prop_scope_bars: "Tylko bary ({n} elem.)",
        prop_scope_back: "Tylko zaplecze ({n} elem.)",
        prop_sub_third: "Kolejne kliknięcie przejdzie do 1 obiektu",
        prop_hint_subgroup: "Zmiany grafiki i LED dotyczą teraz tylko wybranej podgrupy.",
        prop_scope_single: "{name} (1 elem.)",
        prop_sub_single_of_group: "Pojedynczy element z modułu",
        prop_sub_single: "Pojedynczy element",
        prop_hint_single: "Zmiany dotyczą wyłącznie tego jednego elementu.",
        prop_color: "Kolor: {hex}",
        prop_default_front: "Czarny front basic (domyślny)",
        catalog_apply_to: "Zastosuj do: {target}",
        all_modules: "Wszystkie moduły",
        prop_use_uploaded: "Użyj wgranej grafiki: {name}",
        prop_title: "Właściwości",
        quote_mail_title: "Ostatni krok: wyślij zapytanie e-mailem",
        quote_mail_desc: "Kliknij przycisk poniżej – otworzy się gotowa wiadomość do Art Bar z opisem projektu. Jeśli masz własną grafikę, dołącz plik do maila.",
        quote_mailto_send: "Wyślij zapytanie e-mailem",
        quote_failed_title: "Nie udało się wysłać zapytania",
        quote_failed_desc: "Wystąpił problem z połączeniem. Wyślij zapytanie e-mailem przyciskiem poniżej albo zadzwoń do nas.",
        toast_quote_sent: "Zapytanie wysłane. Dziękujemy!",
        toast_quote_send_error: "Nie udało się wysłać zapytania. Wyślij je e-mailem.",
        toast_module_removed: "Usunięto moduł.",
        toast_module_all_removed: "Usunięto cały moduł ({count} el.).",
        toast_module_placed: "Postawiono moduł.",
        touch_placement_title: "Ustaw położenie",
        touch_snapped: "Dopasowano",
        touch_move_up: "Przesuń w górę",
        touch_move_left: "Przesuń w lewo",
        touch_move_right: "Przesuń w prawo",
        touch_move_down: "Przesuń w dół",
        touch_place: "Postaw",
        touch_rotate: "Obróć",
        touch_cancel: "Anuluj",
        toast_module_cancelled: "Anulowano stawianie / przemieszczanie modułu.",
        toast_module_snapped: "Dodano moduł z automatycznym spasowaniem.",
        toast_layout_joined: "Połączono we wspólny moduł ({count} el.).",
        toast_ghost_attached: "Moduł przyklejony do kursora. Zbliż do złącza, aby przyciągnąć. LPM - postaw, R - obrót, PPM/ESC - anuluj.",
        toast_pick_straight: "Wybrano Bar Prosty. Kliknij lewym przyciskiem myszy na siatce, aby go postawić. R - obrót, ESC - anuluj.",
        toast_pick_corner: "Wybrano Narożnik 90°. Zbliż do złącza baru, aby dopasować stronę i kąt. R - obrót, ESC - anuluj.",
        toast_pick_shelf: "Wybrano Regał zaplecza. Kliknij lewym przyciskiem myszy na siatce, aby go postawić. R - obrót, ESC - anuluj.",
        toast_pick_fridge: "Wybrano lodówkę 100 cm. Kliknij lewym przyciskiem myszy na siatce, aby ją postawić. R - obrót, ESC - anuluj.",
        toast_pick_fridge_slim: "Wybrano lodówkę 50 cm. Kliknij lewym przyciskiem myszy na siatce, aby ją postawić. R - obrót, ESC - anuluj.",
        toast_rotated: "Obrócono moduł o 90°",
        toast_move_single: "Tryb przesuwania modułu. Zbliż do złącza, aby dociągnąć, lub postaw na siatce. ESC/PPM - powrót.",
        toast_move_all: "Przesuwanie całego modułu ({count} el.). R - obrót, LPM - postaw, ESC/PPM - powrót.",
        confirm_clear_scene: "Czy na pewno chcesz wyczyścić całą konfigurację baru?",
        toast_scene_cleared: "Wyczyszczono scenę.",
        toast_layout_saved: "Zapisano układ do pliku: {filename}",
        toast_layout_save_error: "Wystąpił błąd podczas zapisu projektu.",
        toast_layout_loaded: "Układ baru oraz grafiki zostały wczytane!",
        alert_layout_load_failed: "Nie udało się wczytać pliku. Upewnij się, że to poprawny plik konfiguracyjny Artbar (.json).",
        toast_preset_loaded: "Załadowano preset: {name}",
        toast_preset_ghost: "{name}: ustaw myszką na scenie i kliknij, aby postawić. R - obrót, PPM/ESC - anuluj. Możesz dodać kolejny układ.",
        toast_pano_enabled: "Włączono tło panoramiczne na frontach baru.",
        toast_pano_disabled: "Wyłączono tło panoramiczne na frontach.",
        toast_pano_chain: "Tryb tła: Ciągły pas (płynna panorama na całym ciągu baru).",
        toast_pano_repeat: "Tryb tła: Powtarzaj pełną grafikę na każdym module.",
        toast_pano_applied: "Zastosowano tło panoramiczne: {name}",
        toast_pano_custom_loaded: "Wgrano własną grafikę tła i zastosowano na frontach baru!",
        toast_pano_custom_error: "Nie udało się wczytać grafiki. Upewnij się, że plik to poprawny obraz JPG lub PNG.",
        toast_pano_reset: "Przywrócono domyślne tło frontów baru.",
        toast_logo_loaded: "Wgrano grafikę logo i zaktualizowano fronty baru!",
        toast_logo_applied: "Zastosowano logo do frontów baru.",
        toast_logo_removed: "Usunięto logo z frontów baru.",
        toast_quote_opened: "Zapisano układ baru. Uzupełnij formularz, aby wysłać zapytanie.",
        toast_quote_submitted: "Zapytanie z układem baru zostało przygotowane!",
        toast_quote_no_data: "Brak danych projektu do pobrania.",
        toast_quote_downloaded: "Pobrano plik projektu: {filename}",
        toast_quote_empty_hint: "Wskazówka: Dodaj moduły baru na scenie, aby przygotować precyzyjną wycenę.",
        toast_lang_changed: "Zmieniono język na: Polski",

        // Format helpers
        bars_count: "{n} barów ({m} m)",
        bar_count_single: "1 bar (1.5 m)",
        shelves_count: "{n} regały ({m} m)",
        shelf_count_single: "1 regał (1.5 m)",
        modules_breakdown: "{total} ({straight} prostych, {corners} narożne)",
        fridges_breakdown: "{total} szt. ({f2d} × 100 cm + {f1d} × 50 cm)",
        branding_default: "Standardowy ArtBar",
        branding_custom: "Własna grafika klienta",
        date_today: "Dzisiaj"
    },

    en: {
        // Pomoc: 5 kroków
        help2_title: "Help: the 3D bar configurator in 5 steps",
        help2_subtitle: "The step bar at the top takes you from layout to quote. You can jump to any step, and the Back and Next buttons sit at the bottom of the panel.",
        help2_c1_title: "1. Layout",
        help2_c1_i1: "Pick a ready layout: <strong>Straight</strong>, <strong>L-shape</strong>, <strong>U-shape</strong> or <strong>360° island</strong>. The straight layout loads at start.",
        help2_c1_i2: "<strong>Start from scratch</strong> clears the scene. Add modules in step 2.",
        help2_c1_i3: "You can change the layout at any time. A new layout replaces the modules in the scene.",
        help2_c1_i4: "The bar front length is always shown on the step bar.",
        help2_c2_title: "2. Modules",
        help2_c2_i1: "Add from the panel or the bottom bar: <strong>Straight bar</strong> (150 cm), <strong>Corner</strong>, <strong>Shelf</strong>, <strong>Fridge 100 cm</strong>, <strong>Fridge 50 cm</strong>. Click the grid to place the module (<span class=\"help-kbd\">R</span> rotates, <span class=\"help-kbd\">Esc</span> cancels).",
        help2_c2_i2: "<span class=\"help-kbd\">RMB</span> on the grid opens the insert menu at the cursor.",
        help2_c2_i3: "Click a module to open its menu: <strong>Rotate</strong> (<span class=\"help-kbd\">R</span>), <strong>Move</strong>, <strong>Move whole bar</strong>, <strong>Graphic</strong>, <strong>Delete</strong> (<span class=\"help-kbd\">Del</span>), <strong>Delete whole bar</strong> (<span class=\"help-kbd\">Shift</span> + <span class=\"help-kbd\">Del</span>).",
        help2_c2_i4: "<strong>Gold dots</strong> next to the selected module add the next module in line. Modules snap together, and <span class=\"help-kbd\">Shift</span> turns snapping off and refines the grid.",
        help2_c3_title: "3. Front design",
        help2_c3_i1: "The black <strong>basic front</strong> and catalogue patterns are included in the rental price.",
        help2_c3_i2: "<strong>Panorama background:</strong> a catalogue pattern or your own JPG or PNG, as a continuous strip or repeated on every module.",
        help2_c3_i3: "<strong>Front and shelf colour:</strong> from the palette or any colour. Applies when the panorama background is off.",
        help2_c3_i4: "<strong>Graphic on a single module:</strong> select a bar, corner or shelf and upload its graphic. The required size is shown in the panel.",
        help2_c3_i5: "<strong>Logo:</strong> upload your logo and set its size and position.",
        help2_c4_title: "4. LED lighting",
        help2_c4_i1: "Turn the lighting on or off and pick a palette colour or your own.",
        help2_c4_i2: "<strong>Shelf LED lighting:</strong> glowing shelf material, visible from both sides.",
        help2_c4_i3: "<strong>More LED settings</strong> holds brightness and how the strips look when switched off (transparent or matte black).",
        help2_c5_title: "5. Request a quote",
        help2_c5_i1: "<strong>Summary:</strong> module count and total bar front length.",
        help2_c5_i2: "<strong>Print graphic sizes:</strong> how to cut the graphic into modules for every bar and shelf run (front 149 × 107.1 cm, corner 2 × 63 × 107.1 cm, shelf 149 × 131.2 cm).",
        help2_c5_i3: "<strong>Technical drawing:</strong> a top view with dimensions to print or save as PDF. You can also open it from the bottom bar.",
        help2_c5_i4: "<strong>Request a quote</strong> opens the form. Your design reaches us with the enquiry, and the quote is free.",
        help2_c6_title: "Camera, views and the More menu",
        help2_c6_i1: "<span class=\"help-kbd\">LMB</span> + drag orbits the camera, <span class=\"help-kbd\">RMB</span> or <span class=\"help-kbd\">MMB</span> + drag pans, <span class=\"help-kbd\">Mouse wheel</span> zooms in and out.",
        help2_c6_i2: "Bottom bar: <strong>3D view</strong>, <strong>Top view</strong>, <strong>Ortho view</strong> and <strong>Technical drawing</strong>.",
        help2_c6_i3: "<strong>More</strong> (top right): scene settings (background, sun, floor gloss), saving and loading a layout as a <code>.json</code> file, and clearing the scene.",
        help2_c6_i4: "<strong>Help</strong> opens these instructions at any time.",

        // Step-by-step wizard
        wiz_nav_label: "Configurator steps",
        wiz_step_layout: "Layouts",
        wiz_step_modules: "Modules",
        wiz_step_fronts: "Graphics",
        wiz_step_led: "LED",
        wiz_step_send: "Quote",
        wiz_front_length: "Front:",
        wiz_front_length_title: "Total bar front length",
        wiz_step_counter: "Step {n} of {total}.",
        wiz_hint_layout: "Pick a layout and place it on the scene. Add another one or single items from the bottom bar.",
        wiz_hint_modules: "Add or remove modules. The front length is shown at the top.",
        wiz_hint_fronts: "Basic front, colour, your own graphic or logo.",
        wiz_hint_led: "Turn the lighting on and pick a colour.",
        wiz_hint_send: "Check the summary and send your enquiry. The quote is free.",
        wiz_prev: "Back",
        wiz_next: "Next",
        wiz_send: "Request a quote",
        wiz_modules_title: "Bar modules",
        wiz_corner_desc: "90° corner",
        wiz_shelf_desc: "back bar",
        wiz_fridges: "Fridges",
        wiz_fridge_desc: "glass door",
        wiz_tip_click: "Click a module in the scene to rotate, move or delete it.",
        wiz_tip_dots: "Gold dots next to the selected module add the next module in line.",
        wiz_tip_shift: "Hold Shift while moving to turn off snapping.",
        wiz_led_more: "More LED settings",
        tool_more: "More",
        tool_more_short: "More",
        tool_more_title: "Scene, save and load layout, clear",
        preset_empty_name: "Start from scratch",
        preset_empty_desc: "Empty scene. Add elements yourself from the bottom bar",

        // New: colours, module graphics, print sizes, technical drawing, shelf LED
        radial_graphic: "Graphics",
        radial_graphic_title: "Graphics and front patterns",
        radial_led: "LED",
        radial_led_title: "LED lighting settings",
        hud_tech_drawing: "Technical drawing",
        hud_tech_drawing_short: "Drawing",
        hud_tech_drawing_title: "Technical drawing with dimensions for printing",
        branding_upload_custom_hint: "JPG or PNG, RGB. Bar front height: 107.1 cm. Width: sum of modules in the run (sizes in the Summary).",
        branding_rental_note: "Catalogue patterns and the black basic front are included in the rental price.",
        branding_basic_front_note: "Default black basic front – included in rental.",
        badge_rental: "included in rental",
        branding_colors_title: "Front and shelf colour",
        branding_colors_desc: "Only have a PNG logo? Pick your brand colour for the fronts and add the logo in the Logo section. Colour applies when the panorama background is off.",
        branding_colors_front: "Bar fronts:",
        branding_colors_shelf: "Shelves:",
        branding_module_title: "Graphic on a single module",
        branding_module_desc: "If the front has no shared artwork or colour, nearby panels inherit the closest module artwork.",
        branding_span_fitted: "Automatic",
        multi_selection_count: "Selected objects ({count})",
        multi_selection_hint: "Artwork, colour and LED settings apply to the selected objects. Shift-click to add or remove an object.",
        multi_selection_mixed: "Mixed settings",
        branding_module_none: "No module selected. Click a module in the scene.",
        branding_module_not_supported: "This module has no front for a graphic (fridge).",
        branding_module_selected: "Selected: {name}",
        branding_module_has_graphic: " · has its own graphic",
        branding_module_upload: "Upload module graphic",
        corner_graphic_hint: "Each side: 63 × 107.1 cm. Upload a file to replace the continuous artwork on that side.",
        corner_graphic_side_one: "Artwork — side 1",
        corner_graphic_side_two: "Artwork — side 2",
        corner_graphic_upload_both: "One graphic for both sides",
        corner_graphic_upload_default: "Upload custom artwork",
        corner_graphic_reset: "Reset",
        corner_graphic_reset_side: "Reset artwork for side {n}",
        corner_graphic_status_own: "Custom artwork: {name}",
        corner_graphic_status_neighbor: "From the bar run: {name}",
        corner_graphic_status_shared: "Shared corner artwork: {name}",
        corner_graphic_status_default: "Layout appearance",
        corner_graphic_status_side: "From side {letter}: {name}",
        corner_graphic_status_side_color: "Side {letter} colour",
        sides_label: "Sides",
        prop_sub_side_next: "3rd click selects one side",
        prop_sub_fourth: "4th click selects a single item",
        prop_hint_next_side: "Next click selects one side.",
        sides_whole_bars: "Whole bar",
        sides_whole_back: "Whole back bar",
        sides_whole_group: "Whole layout",
        sides_tile_aria: "Side {letter}, {len} cm",
        sides_tile_own: "has its own artwork",
        sides_tile_joined: "joined with the previous side",
        sides_hint: "Pick a side to give it its own artwork, colour and pattern length.",
        side_scope_hint: "Artwork, colour and pattern length now apply to side {letter} only.",
        side_inherit_hint: "Side {letter} shows the overall look. Pick a pattern, upload a file or choose a colour to give it its own.",
        side_joined_hint: "Side {letter} is joined with side {head} and shows its artwork. Length and alignment apply to both sides.",
        side_color_hint: "Side {letter} has its own colour.",
        side_fit_label: "Pattern length",
        side_fit_side: "Whole side",
        side_fit_custom: "Custom",
        side_fit_repeat: "Repeat",
        side_width_label: "Pattern width:",
        side_align_label: "Alignment",
        side_align_start: "Left",
        side_align_center: "Centre",
        side_align_end: "Right",
        side_join: "Join with side {letter}",
        side_print: "Print file: {w} × {h} cm, ratio {ratio}.",
        side_print_joined: "Print file for sides {letters}: {w} × {h} cm, ratio {ratio}.",
        side_member: "This module belongs to side {letter}.",
        side_member_corner: "This corner joins sides {letters}.",
        side_edit: "Edit side {letter}",
        side_name: "Side {letter}",
        toast_side_reset: "Side {letter} is back to the overall look.",
        corner_graphic_load_error: "Could not open the artwork for this side. Select a valid image file.",
        branding_module_clear: "Remove module graphic",
        branding_module_clear_all: "Remove graphics from all modules",
        hint_close: "Close the tip",
        hint_layout: "Pick a layout and place it on the scene with the mouse. Then pick another, different one. Single items (bar, corner, shelf, fridge) are added from the bottom bar, outlined in gold.",
        dock_toggle: "Collapse / expand panel",
        dock_collapse: "Collapse panel",
        dock_expand: "Expand panel",
        coach_skip: "Skip the tips",
        coach_show: "Show tips",
        coach_show_title: "Show step-by-step tips",
        coach_0_title: "1. Pick a layout",
        coach_0_text: "Start with a ready layout in the panel. You can change it freely afterwards.",
        coach_1_title: "2. Place it on the scene",
        coach_1_text: "Click a spot on the scene. R rotates the layout, right-click or Esc cancels.",
        coach_1_touch_text: "Move the object with the golden arrows, then tap Place.",
        coach_2_title: "3. Make it yours",
        coach_2_text: "Click an element to rotate, move or remove it. The menu also has options for the whole module.",
        coach_3_title: "4. Add more elements",
        coach_3_text: "Gold dots add the next element in the row. Add single elements from the bar at the bottom.",
        hint_hud: "Add single items from here",
        empty_kicker: "Bar configurator",
        empty_title: "Design your bar",
        empty_text: "Add individual elements or choose a ready layout.",
        hint_led: "Pick the colour and brightness of the strips. Shelves glow from both sides.",
        hint_send: "Check the summary, print the project card with the technical drawing and send your request for a free quote.",
        hint_fronts_bar: "Untick “Common graphic” to give each layout its own: select it on the scene and pick a pattern.",
        hint_fronts_module: "You are changing this module only, the others stay as they are. Click another module to set it separately.",
        layout_build_title: "Or build the scene yourself",
        layout_build_desc: "Add single modules and place them in the scene.",
        scope_back: "← Whole bar",
        tool_tour: "Tutorial",
        tool_tour_short: "Help",
        tool_fs: "Full screen",
        tool_fs_short: "Screen",
        tool_fs_title: "Toggle full screen (Esc to exit)",
        leave_warning: "Your project has not been saved to a file – if you close this tab, your changes will be lost.",
        tool_tour_title: "Step-by-step guide through the whole configurator",
        tour_step_of: "Step {n} of {total}",
        tour_badge_intro: "3D Guide",
        tour_act_1: "Act I · Ready Layout",
        tour_act_2: "Act II · Building Blocks",
        tour_act_3: "Act III · Look & Quote",
        tour_act_done: "Guide complete!",
        tour_objective_done: "Completed!",
        tour_auto: "Show on every launch",
        tour_skip: "Skip",
        tour_close: "Close",
        tour_back: "Back",
        tour_next: "Next",
        tour_skip_step: "Skip step →",
        tour_continue: "Continue →",
        tour_start: "Start guide",
        tour_finish: "Finish",
        tour_open_inspector_hint: "First open Properties in the bottom-right corner.",
        prop_empty_title: "Nothing selected",
        prop_empty_desc: "Select a layout or single module on the 3D scene to edit its properties.",
        tour_welcome_title: "Welcome to ArtBar 3D Builder",
        tour_welcome_text: "In <b>8 short steps</b> you will learn how to place ready layouts, build with single blocks, use 3-stage selection, and customise graphics and LED.",
        tour_preset_title: "Place a ready layout",
        tour_preset_text: "Open <b>Add</b> at the bottom right, select <b>Ready layouts</b> and choose a layout.",
        tour_preset_place_text: "Move your cursor over the floor and <b>click to place</b> the layout (<b>R</b> rotates).",
        tour_preset_place_touch_text: "Adjust the position using the floor arrows and tap <b>Place</b>.",
        tour_preset_obj: "Open Layouts and choose a shape",
        tour_preset_obj_place: "Click on the floor to place the layout",
        tour_preset_obj_place_touch: "Tap “Place” on the bottom panel",
        tour_group_tools_mobile_title: "Radial menu on your phone",
        tour_group_tools_mobile_text: "<b>Tapping outside objects</b> (on the empty floor) clears the selection.<br>Tap the bar once to select the whole layout and open the radial menu.<br><b>Rotate / Delete</b> applies to the item you tapped. The <b>entire module</b> buttons act on the layout.<br><b>Graphics</b> opens front, colour and logo settings. <b>LED</b> opens lighting settings. Both apply to the selection.<br>Drag a gold arrow on the scene to move the layout.",
        tour_group_tools_mobile_obj: "Drag a gold arrow or rotate the entire layout.",
        tour_subgroup_mobile_title: "Second tap: bars or backbar",
        tour_subgroup_mobile_text: "Tap again in the same layout. Tap a bar to select the bars or a shelf or fridge to select the backbar. <b>Graphics</b> and <b>LED</b> now apply to that part of the layout.",
        tour_subgroup_mobile_obj: "Tap a bar, shelf or fridge in the same layout again.",
        tour_single_mobile_title: "Next taps: a side and one item",
        tour_single_mobile_text: "The third tap selects <b>one side</b> (up to half of the corner) so you can change the front pattern on it only. The fourth tap selects <b>one item</b>. Rotate or delete it from the radial menu. Tap a gold <b>+</b> marker to attach another module.",
        tour_single_mobile_obj: "Tap the same item two more times.",
        tour_build_blocks_mobile_title: "Add elements by touch",
        tour_build_blocks_mobile_text: "Tap <b>Add → Elements</b> and pick a module. Position it with the lower arrows, tap <b>Rotate</b> if needed, then tap <b>Place</b>.",
        tour_build_blocks_mobile_obj: "Choose an element and tap Place.",
        tour_graphics_mobile_title: "Graphics in the radial menu",
        tour_led_mobile_title: "Lighting in the radial menu",
        tour_group_tools_title: "Radial menu and movement",
        tour_group_tools_text: "<b>Clicking outside objects</b> (on the empty floor) clears the selection.<br>Click the bar once to select the whole layout. <b>Drag a gold arrow</b> to move it. The radial menu rotates or removes an individual item or the whole layout. Graphics and LED are in the <b>Properties</b> panel on the right.",
        tour_group_tools_obj: "Move the layout with a golden arrow or rotate it in the radial menu",
        tour_subgroup_title: "2nd click: Bars or Backbar",
        tour_subgroup_text: "<b>Click a second time</b> on an object. Either the <b>bars</b> or the <b>backbar</b> (shelves and fridges) will light up, depending on what you click.",
        tour_subgroup_obj: "Click a module a second time in the 3D scene (Bars or Backbar)",
        tour_single_title: "3rd and 4th click: a side and a single element",
        tour_single_text: "The <b>third click</b> selects <b>one side</b> of the bar or a shelf run (up to half of the corner) so you can change the front pattern on it only. The <b>fourth click</b> highlights <b>only that object</b>. Use the golden <b>+</b> dots to snap new modules onto it.",
        tour_single_obj: "Click the object two more times to select 1 element",
        tour_build_blocks_title: "Build from single elements",
        tour_build_blocks_text: "Choose <b>Add → Elements</b>, position the module with the cursor, and click the scene. Press <b>R</b> to rotate it or use a gold <b>+</b> marker to attach it.",
        tour_build_blocks_obj: "Place any element or click Continue",
        tour_graphics_title: "Properties & graphics",
        tour_graphics_text: "Select any layout or single element to edit its properties in the right-hand panel: pick a <b>Front pattern</b> from the catalogue, choose a solid colour, upload a custom image, or add a logo.",
        tour_graphics_mobile_text: "Select a layout or object and tap <b>Graphics</b> in the radial menu to open front patterns, colours, custom upload, and logo options.",
        tour_graphics_obj: "Choose a catalogue pattern, solid colour, or upload a graphic",
        tour_graphics_mobile_obj: "Tap Graphics in the menu and change pattern or colour",
        tour_led_title: "LED Lighting",
        tour_led_text: "In <b>LED Lighting</b>, pick a light colour or brightness. You can set separate lighting for Bars and for Backbar shelves.",
        tour_led_mobile_text: "Tap <b>LED</b> in the radial menu to open the lighting popup and set colour or brightness for the active selection.",
        tour_led_obj: "Change LED colour or brightness in Properties",
        tour_led_mobile_obj: "Tap LED in the menu and change colour or brightness",
        tour_quote_title: "Quote & technical drawing",
        tour_quote_text: "Click <b>Quote</b> in the top bar to see the parts list, print graphic dimensions, technical drawing, and send an inquiry.",
        tour_quote_obj: "Click the Quote button in the top bar",
        tour_done_title: "All set!",
        tour_done_text: "You completed every step of the guide. Have fun designing your bar — you can always reopen it from the <b>Tutorial</b> button.",
        led_common: "Common LED settings for all modules",
        led_common_pick: "Select a layout on the scene to set its own LED light.",
        led_common_confirm: "Turning on common LED settings removes the individual settings of each layout. Continue?",
        toast_led_common: "All layouts now share the common LED settings.",
        led_scope_title: "This layout ({n} items)",
        led_scope_reset: "Use common settings",
        led_scope_desc: "Changes below apply only to the selected layout.",
        common_look: "Common graphic for all modules",
        common_look_pick: "Select a layout on the scene to set its own graphic.",
        common_look_confirm: "Turning on the common graphic removes the individual looks of each layout. Continue?",
        toast_common_look: "All layouts now share the common graphic.",
        scope_back_layout: "← Whole layout",
        layout_scope_title: "This layout ({n} items)",
        layout_scope_desc: "Changes below apply only to this layout. Other layouts keep their look.",
        layout_scope_only_module: "This module only",
        layout_scope_reset: "Use the common graphic",
        layout_scope_own: "This layout has its own look.",
        module_color_label: "Front colour",
        module_catalog_label: "Design from the catalog",
        module_catalog_note: "The design is cropped to this module's proportions.",
        module_reset: "Restore the module's default look",
        module_look_title: "Module look",
        module_has_look: "This module has its own look.",
        module_own_graphic_title: "This module has its own graphic",
        module_own_color_title: "This module has its own colour",
        module_own_graphic_custom: "Uploaded graphic",
        module_reset_short: "Reset",
        module_change_short: "Change",
        module_no_front: "A fridge has no front for a graphic or colour.",
        toast_module_graphic_loaded: "Graphic applied to the selected module",
        toast_module_graphic_removed: "Module graphic removed",
        toast_module_graphic_select: "Select a bar, corner or shelf first",
        summary_print_title: "Print graphic sizes",
        tech_title: "Technical drawing – top view",
        tech_subtitle: "Bar layout skeleton with dimensions (cm) for production",
        tech_note: "Approximate dimensions calculated from the configurator modules. Verify on site before production.",
        tech_print: "Print / save PDF",
        tech_empty: "Add modules to the scene to see the drawing.",
        led_shelves_title: "Shelf LED lighting",
        led_shelves_desc: "The glowing shelf graphic lights the bottles from both sides.",
        quote_gfx_standard: "Standard Art Bar graphics (included in rental)",

        // Meta & Preloader
        page_title: "ArtBar Solutions - 3D Event Bar Configurator",
        loader_loading: "Loading 3D models...",
        loader_progress: "Loading 3D models... ({percent}%)",

        // Top Actions Toolbar
        tool_presets: "Ready Presets",
        tool_presets_short: "Presets",
        tool_presets_title: "Select a prebuilt bar layout",

        tool_branding: "Branding & Artwork",
        tool_branding_short: "Branding",
        tool_branding_title: "Upload custom artwork or branding to bar fronts",

        tool_led: "LED Lighting",
        tool_led_short: "LED",
        tool_led_title: "LED backlight settings (color and intensity)",

        tool_scene: "Scene Settings",
        tool_scene_short: "Scene",
        tool_scene_title: "Scene background and lighting settings",

        tool_calib: "Offset Calibration",
        tool_calib_short: "Admin",
        tool_calib_title: "Administrative module offset calibration tool",

        tool_summary: "Summary & Specs",
        tool_summary_short: "Summary",
        tool_summary_title: "Bar equipment breakdown and specifications",

        tool_save_send: "Save & Request Quote",
        tool_save_send_short: "Quote",
        tool_save_send_title: "Save this layout and submit inquiry form",

        tool_save_layout: "Save Layout",
        tool_save_layout_short: "Save",
        tool_save_layout_title: "Save current layout and graphics to JSON file",

        tool_load_layout: "Load Layout",
        tool_load_layout_short: "Load",
        tool_load_layout_title: "Load layout from JSON file",

        tool_help: "User Guide",
        tool_help_short: "Help",
        tool_help_title: "3D Configurator user guide and shortcuts",

        tool_clear: "Clear Scene",
        tool_clear_short: "Clear",
        tool_undo: "Undo",
        tool_redo: "Redo",
        tool_redo_title: "Redo the last undone layout change (Ctrl+Y or Ctrl/⌘+Shift+Z)",
        toast_layout_redone: "Layout change redone.",
        tool_project_actions: "Layout tools",
        tool_undo_title: "Undo the last layout change (Ctrl+Z or ⌘+Z)",
        toast_layout_undone: "Layout change undone.",
        tool_clear_title: "Clear the entire scene",

        // Bottom Controls HUD
        picker_title: "Add to scene",
        picker_add: "Add",
        picker_quote: "Quote",
        picker_quote_title: "Project summary and quote",
        picker_close: "Close catalogue",
        picker_close_drawing: "Close technical drawing",
        picker_categories: "Catalogue categories",
        picker_dock: "Views and building",
        picker_camera: "Camera view",
        picker_elements: "Elements",
        picker_layouts: "Ready layouts",
        picker_straight: "Straight",
        picker_l_shape: "L shape",
        picker_l_shape_mirror: "Mirrored L",
        picker_horseshoe: "Horseshoe",
        picker_island: "360° Island",
        picker_empty: "Empty scene",
        hud_add_label: "Add:",
        hud_bar_straight: "Straight Bar",
        hud_bar_straight_short: "Straight",
        hud_bar_straight_title: "Add straight bar module",

        hud_bar_corner: "Corner",
        hud_bar_corner_short: "Corner",
        hud_bar_corner_title: "Add 90° corner (automatic snap)",

        hud_back_shelf: "Back Shelf",
        hud_back_shelf_short: "Shelf",
        hud_back_shelf_title: "Add backbar storage shelf",

        hud_back_fridge: "Fridge 100 cm",
        hud_back_fridge_short: "Fridge 100",
        hud_back_fridge_title: "Add a 100 cm glass display fridge",

        hud_back_fridge_slim: "Fridge 50 cm",
        hud_back_fridge_slim_short: "Fridge 50",
        hud_back_fridge_slim_title: "Add a 50 cm glass display fridge",

        hud_view_orbit: "3D Orbit",
        hud_view_orbit_short: "3D",
        hud_view_orbit_title: "Free 3D camera orbit around the bar",

        hud_view_top: "Top View",
        hud_view_top_short: "Top",
        hud_view_top_title: "Top-down view (plan view)",

        hud_view_ortho: "Ortho View",
        hud_view_ortho_short: "Ortho",
        hud_view_ortho_title: "Axonometric angled view (Orthographic)",

        // Canvas Hint
        canvas_hint_desktop: "Select an element to rotate, delete, or move it.<br>Click the golden dot on the side of an element to insert a new element in a row.",
        canvas_hint_touch: "Select an element to rotate, delete, or move it.<br>Tap the golden dot on the side of an element to insert a new element in a row.",

        // Context Menu
        context_title_select: "Select Module",
        context_straight: "Straight bar module (1.5m)",
        context_corner: "90° Corner module",
        context_shelf: "Backbar shelf (1.5m)",
        context_fridge: "Fridge 100 cm",
        context_fridge_slim: "Fridge 50 cm",

        // Radial Menu
        radial_rotate: "Rotate",
        radial_rotate_title: "Rotate module 90° (Key R)",
        radial_rotate_all: "Rotate<br>whole module",
        radial_rotate_all_title: "Rotate the whole module (bar with shelves) 90° (Shift+R)",
        toast_rotated_all: "Whole layout rotated ({count} items)",
        preset_l_mirror_name: "L-Shape (mirrored)",
        preset_l_mirror_desc: "Mirror image of the L layout: corner on the left",
        radial_move: "Move",
        radial_move_title: "Move this single module",
        radial_move_all: "Move<br>entire bar",
        radial_move_all_title: "Move entire bar with all connected objects",
        radial_delete: "Delete",
        radial_delete_title: "Delete this module (Key Del)",
        radial_delete_all: "Delete<br>entire bar",
        radial_delete_all_title: "Delete entire connected bar layout (Shift+Del)",

        // Presets Panel
        presets_title: "Ready Bar Layouts",
        preset_straight_name: "Straight Line (Long)",
        preset_straight_desc: "7.5m bar line (5 modules) + 3 shelves & 2 fridges",
        preset_l_shape_name: "L-Shape (Corner)",
        preset_l_shape_desc: "Corner setup (8 modules) + 3 shelves & 2 fridges",
        preset_horseshoe_name: "Horseshoe (U-Shape)",
        preset_horseshoe_desc: "U-shape (11 modules) + backbar island & coolers",
        preset_island_name: "360° Island",
        preset_island_desc: "Full perimeter (16 modules) + 4 central shelves",

        // Branding Panel
        branding_panel_title: "Bar Branding & Graphics",
        branding_sec1_title: "1. Front Artwork (Panorama)",
        branding_sec1_toggle_title: "Toggle front panorama artwork on or off",
        branding_sec1_desc: "Artwork stretches seamlessly across connected bar fronts and backbar shelves (behind racks).",
        branding_mode_chain: "Continuous ribbon (Full bar)",
        branding_mode_chain_title: "Artwork forms one continuous panorama across all modules in line",
        branding_mode_repeat: "Repeat per module",
        branding_mode_repeat_title: "Each module repeats the entire artwork",
        branding_span_bar_label: "Length on bar:",
        branding_span_shelf_label: "Length on shelves:",
        branding_catalog_label: "Choose a design from catalog:",
        branding_upload_custom: "Upload custom artwork",
        branding_reset_pano: "Reset to default front",

        // Panorama preset names
        pano_kwiaty2: "Botanical Flowers",
        pano_kwiaty3: "Exotic Flowers",
        pano_palmy: "Tropical Palms",
        pano_zloto: "Gold Elegance",
        pano_art_deco: "Art Deco Gold",
        pano_emerald_gold: "Emerald & Gold",
        pano_chevron_oak: "Oak Chevron",
        pano_alcohol_ink: "Liquid Navy",
        pano_calacatta: "Calacatta Marble",
        pano_seigaiha: "Japanese Wave",
        pano_baroque: "Dark Velvet",
        pano_cyberpunk: "Cyberpunk Neon",
        pano_rainforest: "Rainforest Wildlife",
        pano_circuit: "Cyber Circuit",
        pano_sage: "Sage Botanical",

        // Logo section
        branding_sec2_title: "Logo Overlay",
        branding_sec2_toggle_title: "Toggle logo overlay on or off",
        branding_sec2_desc: "Brand or sponsor logo displayed centrally on bar modules.",
        branding_logo_upload: "Upload logo file",
        branding_logo_upload_hint: "Transparent PNG, JPG or SVG",
        branding_logo_preview: "Uploaded logo preview:",
        branding_logo_apply: "Apply to fronts",
        branding_logo_remove: "Remove logo",
        branding_adjust_title: "Logo Sizing",
        branding_auto_aspect: "Auto Aspect",
        branding_auto_aspect_title: "Adjust size to match original image proportions",
        branding_scale_label: "Scale:",
        branding_lock_aspect: "Lock aspect ratio (AR)",
        branding_width_label: "Width:",
        branding_height_label: "Height:",
        branding_posy_label: "Vertical position:",

        // LED Panel
        led_panel_title: "LED Illumination",
        led_enable_label: "Enable LED",
        led_enable_desc: "Glow of neon strips and bar components",
        led_off_title: "When LED is turned off",
        led_off_invisible: "Invisible (Transparent)",
        led_off_invisible_title: "LED strip becomes completely invisible / transparent",
        led_off_black: "Black profile",
        led_off_black_title: "LED strip adopts matte black architectural profile",
        led_color_title: "LED Light Color",
        led_intensity_title: "Emission Intensity",
        led_intensity_label: "LED Brightness:",
        led_intensity_subtle: "Subtle (0.2)",
        led_intensity_std: "Standard (2.5)",
        led_intensity_vivid: "Vivid neon (8.0)",

        // Scene Panel
        scene_panel_title: "Scene Settings",
        scene_bg_title: "Scene Background Color",
        scene_light_intensity_title: "Lighting Intensity",
        scene_light_main: "Key light:",
        scene_light_ambient: "Ambient light:",
        scene_light_dir_title: "Light Direction & Angle",
        scene_light_azimuth: "Horizontal angle (Azimuth):",
        scene_light_elevation: "Light elevation:",
        scene_floor_title: "Floor Material",
        scene_floor_roughness: "Gloss / Roughness:",
        scene_floor_high_gloss: "High gloss",
        scene_floor_semi_matte: "Semi-matte",
        scene_floor_full_matte: "Full matte",
        scene_floor_metalness: "Reflection / Metalness:",

        // Summary Panel
        summary_panel_title: "Configuration Summary",
        summary_spec_title: "Equipment Specification",
        summary_straight: "Straight bar module (1.5m):",
        summary_corner: "90° Corner module:",
        summary_shelf: "Backbar shelf with racks:",
        summary_fridge: "Fridge 100 cm:",
        summary_fridge_slim: "Fridge 50 cm:",
        summary_total_length: "Total bar front length:",
        summary_btn_print: "Project card: print / save PDF",
        summary_btn_send: "Save and request quote",
        unit_pcs: "pcs.",

        // Help Modal
        help_modal_title: "ArtBar Configurator User Guide",
        help_modal_subtitle: "Master key features, keyboard shortcuts, and modular bar design techniques",
        help_card1_title: "Camera Controls & 3D Navigation",
        help_card1_item1: "<span class=\"help-kbd\">LMB</span> + drag – <strong>Orbit camera</strong> around the scene.",
        help_card1_item2: "<span class=\"help-kbd\">RMB</span> or <span class=\"help-kbd\">MMB</span> + drag – <strong>Pan view</strong>.",
        help_card1_item3: "<span class=\"help-kbd\">Mouse wheel</span> – <strong>Zoom in / out</strong>.",
        help_card1_item4: "<strong>Bottom view bar:</strong> Instant switching between <em>3D Orbit</em>, <em>Top View</em>, and <em>Ortho View</em>.",

        help_card2_title: "Inserting & Magnetic Snapping",
        help_card2_item1: "<strong>Add → Elements:</strong> Choose the module you want to place in the scene.",
        help_card2_item2: "<strong><span class=\"help-kbd\">RMB</span> Menu:</strong> Right-click on floor grid to spawn module under cursor.",
        help_card2_item3: "<strong>Golden snap sockets:</strong> When a module is selected, click any gold dot to attach a perfectly aligned module.",
        help_card2_item4: "<strong>Magnetic snapping:</strong> While moving, modules automatically snap and join into a seamless bar layout!",
        help_card2_item5: "<span class=\"help-kbd\">Shift</span> – <strong>Precision placement:</strong> Hold Shift while placing/moving – grid subdivisions quadruple, disabling auto-snap.",

        help_card3_title: "Editing, Rotating & Deleting",
        help_card3_item1: "<span class=\"help-kbd\">LMB</span> on module – Selects object and reveals radial action menu.",
        help_card3_item2: "<span class=\"help-kbd\">R</span> or <strong>Rotate</strong> button – Rotate module by 90°.",
        help_card3_item3: "<strong>Gold arrows on the scene</strong> move the current selection.",
        help_card3_item4: "<strong>On a phone</strong>, tap the bar and choose <strong>Graphics</strong> or <strong>LED</strong> from the radial menu.",
        help_card3_item5: "<strong>✕ Delete</strong> (<span class=\"help-kbd\">Del</span>) – Remove the selected module.",
        help_card3_item6: "<strong>🗑 Delete entire bar</strong> (<span class=\"help-kbd\">Shift</span> + <span class=\"help-kbd\">Del</span>) – Remove entire connected bar layout.",

        help_card4_title: "Branding & Front Artwork",
        help_card4_item1: "Open <strong>Branding & Artwork</strong> from top toolbar.",
        help_card4_item2: "<strong>Front Panorama:</strong> Choose exclusive designs from catalog (e.g. Gold, Marble, Velvet) or upload custom JPG/PNG.",
        help_card4_item3: "<strong>Corner continuity:</strong> Artwork flows without interruption across straight and corner modules.",
        help_card4_item4: "<strong>Logo Overlay:</strong> Upload brand logo, adjust scale, width, and vertical positioning.",

        help_card5_title: "LED Lighting & Visual Effects",
        help_card5_item1: "Open <strong>LED Lighting</strong> settings.",
        help_card5_item2: "Toggle neon illumination on or off using the master switch.",
        help_card5_item3: "Select color from luxury palette (ArtBar Gold, Warm White, Neon Blue) or pick custom hex.",
        help_card5_item4: "Adjust <strong>LED Brightness</strong> – casts realistic floor light reflections.",
        help_card5_item5: "When LED is off: choose between transparent or sleek matte black profile.",

        help_card6_title: "Presets, Save & Export",
        help_card6_item1: "<strong>Ready Presets:</strong> Quick start with prebuilt setups (Straight, L-Shape, Horseshoe, 360° Island).",
        help_card6_item2: "<strong>Scene Settings:</strong> Background color, sun angle, and floor reflectivity (mirror to matte).",
        help_card6_item3: "<strong>Save / Load Layout:</strong> Export design to <code>.json</code> and reload anytime.",
        help_card6_item4: "<strong>Summary & Quote:</strong> Module count breakdown, total bar front length, and PDF/print spec.",

        help_dont_show: "Do not show automatically on startup",
        help_btn_start: "Start Designing &rarr;",

        // Quote & Save/Send Modal
        quote_modal_title: "SEND PROJECT FOR A QUOTE",
        quote_modal_subtitle: "Your 3D bar layout is saved and will be sent to us with your inquiry.",
        quote_badge_attached: "YOUR PROJECT",
        quote_spec_length: "Front length:",
        quote_spec_modules: "Modules:",
        quote_spec_shelves: "Back shelves:",
        quote_spec_fridges: "Fridges:",
        quote_spec_led: "LED lighting:",
        quote_btn_download_json: "Download project (.json)",
        quote_btn_download_pdf: "Download specification (.pdf)",

        quote_sec_contact: "CONTACT DETAILS",
        quote_label_name: "Full name *",
        quote_ph_name: "e.g. John Smith",
        quote_label_company: "Company / organizer",
        quote_ph_company: "e.g. Event Agency",
        quote_label_email: "E-mail *",
        quote_ph_email: "e.g. john@company.com",
        quote_label_phone: "Phone *",
        quote_ph_phone: "e.g. +48 123 456 789",

        quote_sec_event: "EVENT",
        quote_label_event_type: "Event type *",
        quote_event_type_placeholder: "Select event type...",
        quote_event_festival: "Festival",
        quote_event_concert: "Concert",
        quote_event_corporate: "Corporate event",
        quote_event_gala: "Gala, banquet",
        quote_event_expo: "Trade show / brand activation",
        quote_event_wedding: "Wedding / private party",
        quote_event_other: "Other",
        quote_label_guests: "Estimated guests",
        quote_ph_guests: "e.g. 500",
        quote_label_date: "Start date *",
        quote_label_days: "Rental days *",
        quote_label_location: "Event location",
        quote_ph_location: "e.g. Warsaw, outdoor / hall",

        quote_sec_graphics: "BAR FRONT GRAPHICS",
        quote_gfx_own: "I have my own artwork",
        quote_gfx_add_file: "Add file",
        quote_gfx_file_later: "(you can also send it later)",
        quote_gfx_design: "I need graphic design from you",

        quote_sec_services: "ADDITIONAL SERVICES",
        quote_srv_bartenders: "Bartending service",
        quote_srv_ice: "Ice supply",
        quote_srv_cups: "Eco cups",
        quote_srv_pos: "POS / sales system",
        quote_srv_openbar: "Open bar",

        quote_sec_notes: "NOTES",
        quote_ph_notes: "e.g. bar operating hours, power and water access, site access…",
        quote_privacy: "By sending this inquiry, you share your project and contact details with Art Bar Sp. z o.o. to prepare a free quote. More in our <a href=\"../index.html#polityka-prywatnosci\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"quote-privacy-link\">privacy policy</a>.",
        quote_marketing_consent: "I want to receive offers and updates from Art Bar (optional)",
        quote_btn_submit: "SEND PROJECT FOR A QUOTE",

        quote_success_title: "Thank you! Your project has reached us.",
        quote_success_desc: "We will get back to you with a quote within 24 hours / 2 business days.",
        quote_mailto_cta: "Open inquiry draft in your email client",
        quote_btn_return: "Return to configurator",

        // Dynamic strings & Toasts
        toast_models_loaded: "3D models loaded. Pick a bar layout.",
        toast_models_error: "Problem loading some 3D models. Please check console.",
        // QA 12.2026
        toast_rotate_blocked: "Can't rotate – the element would overlap another module.",
        toast_place_blocked: "Can't place it here – it overlaps another module.",
        loader_failed: "Couldn't load the 3D models. Check your connection and try again.",
        loader_retry: "Try again",
        toast_scope_reset: "Selection reset to default settings.",
        toast_logo_aspect: "Size matched to the image's original proportions.",
        toast_led_on: "LED lighting on.",
        toast_led_off: "LED lighting off.",
        toast_led_off_invisible: "When LED is off: the strips are invisible.",
        toast_led_off_black: "When LED is off: matte black profile.",
        ctx_module_title: "Module: {name}",
        ctx_rotate: "Rotate 90° (R)",
        ctx_delete: "Delete module (Del)",
        ctx_insert_title: "Add a module to the scene",
        ctx_fridge_glass_100: "Glass-door fridge 100 cm",
        ctx_fridge_glass_50: "Glass-door fridge 50 cm",
        ctx_attach_title: "Attach to: {name}",
        ctx_attach_straight: "Add straight bar (1.5m)",
        ctx_attach_corner: "Add 90° corner",
        ctx_attach_shelf_straight: "Add shelf in line (1.5m)",
        ctx_attach_shelf: "Add backbar shelf",
        ctx_attach_shelf_90: "Add shelf at 90°",
        ctx_attach_fridge_100: "Add fridge 100 cm",
        ctx_attach_fridge_50: "Add fridge 50 cm",
        prop_scope_group: "Whole layout ({n} items)",
        prop_sub_group_next: "2nd click selects a subgroup",
        prop_sub_layout: "Selected layout",
        prop_hint_next_bars: "Next click selects only the bars.",
        prop_hint_next_back: "Next click selects only the backbar.",
        prop_hint_next_single: "Next click selects a single item.",
        prop_scope_bars: "Bars only ({n} items)",
        prop_scope_back: "Backbar only ({n} items)",
        prop_sub_third: "Next click selects a single item",
        prop_hint_subgroup: "Graphics and LED changes now apply only to this subgroup.",
        prop_scope_single: "{name} (1 item)",
        prop_sub_single_of_group: "Single item of a layout",
        prop_sub_single: "Single item",
        prop_hint_single: "Changes apply only to this item.",
        prop_color: "Colour: {hex}",
        prop_default_front: "Basic black front (default)",
        catalog_apply_to: "Apply to: {target}",
        all_modules: "All modules",
        prop_use_uploaded: "Use uploaded graphic: {name}",
        prop_title: "Properties",
        quote_mail_title: "Last step: send your inquiry by email",
        quote_mail_desc: "Click the button below to open a ready-made email to Art Bar with your project details. If you have your own artwork, attach the file to the email.",
        quote_mailto_send: "Send inquiry by email",
        quote_failed_title: "We couldn't send your inquiry",
        quote_failed_desc: "There was a connection problem. Send the inquiry by email using the button below, or call us.",
        toast_quote_sent: "Inquiry sent. Thank you!",
        toast_quote_send_error: "Couldn't send the inquiry. Please send it by email.",
        toast_module_removed: "Module removed.",
        toast_module_all_removed: "Removed entire bar layout ({count} pcs).",
        toast_module_placed: "Module placed.",
        touch_placement_title: "Set position",
        touch_snapped: "Snapped",
        touch_move_up: "Move up",
        touch_move_left: "Move left",
        touch_move_right: "Move right",
        touch_move_down: "Move down",
        touch_place: "Place",
        touch_rotate: "Rotate",
        touch_cancel: "Cancel",
        toast_module_cancelled: "Module placement cancelled.",
        toast_module_snapped: "Module added with automatic magnetic snap.",
        toast_layout_joined: "Joined into one assembly ({count} pcs).",
        toast_ghost_attached: "Module attached to cursor. Move close to snap socket. LMB - place, R - rotate, RMB/ESC - cancel.",
        toast_pick_straight: "Straight Bar selected. Left-click on floor grid to place. R - rotate, ESC - cancel.",
        toast_pick_corner: "90° Corner selected. Move close to bar socket to snap. R - rotate, ESC - cancel.",
        toast_pick_shelf: "Backbar Shelf selected. Left-click on floor grid to place. R - rotate, ESC - cancel.",
        toast_pick_fridge: "100 cm fridge selected. Left-click on floor grid to place. R - rotate, ESC - cancel.",
        toast_pick_fridge_slim: "50 cm fridge selected. Left-click on floor grid to place. R - rotate, ESC - cancel.",
        toast_rotated: "Module rotated 90°",
        toast_move_single: "Repositioning single module. Move near socket to snap, or place on grid. ESC/RMB - back.",
        toast_move_all: "Moving entire bar assembly ({count} pcs). R - rotate, LMB - place, ESC/RMB - back.",
        confirm_clear_scene: "Are you sure you want to clear the entire bar configuration?",
        toast_scene_cleared: "Scene cleared.",
        toast_layout_saved: "Layout saved to file: {filename}",
        toast_layout_save_error: "Error occurred while saving project.",
        toast_layout_loaded: "Bar layout and artwork loaded successfully!",
        alert_layout_load_failed: "Failed to load file. Please make sure it is a valid ArtBar (.json) configuration.",
        toast_preset_loaded: "Preset loaded: {name}",
        toast_preset_ghost: "{name}: move over the scene and click to place. R - rotate, RMB/ESC - cancel. You can add another layout.",
        toast_pano_enabled: "Front panorama artwork enabled.",
        toast_pano_disabled: "Front panorama artwork disabled.",
        toast_pano_chain: "Artwork mode: Continuous ribbon (seamless across entire bar).",
        toast_pano_repeat: "Artwork mode: Repeat full graphic on each module.",
        toast_pano_applied: "Applied panorama artwork: {name}",
        toast_pano_custom_loaded: "Custom background graphic loaded and applied to bar fronts!",
        toast_pano_custom_error: "Failed to load graphic. Make sure the file is a valid JPG or PNG image.",
        toast_pano_reset: "Default bar front texture restored.",
        toast_logo_loaded: "Logo graphic uploaded and applied to bar fronts!",
        toast_logo_applied: "Logo applied to bar fronts.",
        toast_logo_removed: "Logo removed from bar fronts.",
        toast_quote_opened: "Bar layout saved. Complete the form to request a quote.",
        toast_quote_submitted: "Bar layout inquiry prepared successfully!",
        toast_quote_no_data: "No project data available to download.",
        toast_quote_downloaded: "Downloaded project file: {filename}",
        toast_quote_empty_hint: "Tip: Add bar modules to the scene to prepare an accurate quote.",
        toast_lang_changed: "Language switched to: English",

        // Format helpers
        bars_count: "{n} bars ({m} m)",
        bar_count_single: "1 bar (1.5 m)",
        shelves_count: "{n} shelves ({m} m)",
        shelf_count_single: "1 shelf (1.5 m)",
        modules_breakdown: "{total} ({straight} straight, {corners} corners)",
        fridges_breakdown: "{total} pcs ({f2d} × 100 cm + {f1d} × 50 cm)",
        branding_default: "Standard ArtBar",
        branding_custom: "Client Custom Artwork",
        date_today: "Today"
    }
};

let currentLang = 'pl';
const listeners = [];

export function getCurrentLang() {
    return currentLang;
}

export function onLanguageChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
}

export function t(key, params = {}) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.pl;
    let str = dict[key] || TRANSLATIONS.pl[key] || key;
    if (params && typeof params === 'object') {
        for (const [k, v] of Object.entries(params)) {
            str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
        }
    }
    return str;
}

export function formatBarSpan(span) {
    const m = (span * 1.5).toFixed(1);
    if (span === 1) return t('bar_count_single');
    return t('bars_count', { n: span, m });
}

export function formatShelfSpan(span) {
    const m = (span * 1.5).toFixed(1);
    if (span === 1) return t('shelf_count_single');
    return t('shelves_count', { n: span, m });
}

export function applyLanguage(lang, triggerToast = false) {
    if (lang !== 'pl' && lang !== 'en') lang = 'pl';
    currentLang = lang;
    try {
        localStorage.setItem('artbar_configurator_lang', lang);
    } catch (_) {}

    try {
        const url = new URL(window.location.href);
        url.searchParams.set('lang', lang);
        window.history.replaceState({}, '', url.toString());
    } catch (_) {}

    document.documentElement.lang = lang;
    document.title = t('page_title');

    // Update Language switcher buttons
    document.querySelectorAll('#config-lang-switch .lang-btn').forEach(btn => {
        if (btn.dataset.lang === lang) {
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');
        } else {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        }
    });

    // Translate all elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) {
            el.innerHTML = t(key);
        }
    });

    // Translate titles
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (key) {
            el.setAttribute('title', t(key));
        }
    });

    // Translate short labels (used for responsive button texts via CSS attr(data-short))
    document.querySelectorAll('[data-i18n-short]').forEach(el => {
        const key = el.getAttribute('data-i18n-short');
        if (key) {
            const shortVal = t(key);
            el.setAttribute('data-short', shortVal);
            el.dataset.short = shortVal;
        }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });

    // Translate placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) {
            el.setAttribute('placeholder', t(key));
        }
    });

    // Notify listeners
    listeners.forEach(fn => {
        try { fn(lang); } catch (e) { console.error('Error in i18n listener:', e); }
    });

    if (triggerToast && typeof window.showToast === 'function') {
        window.showToast(t('toast_lang_changed'));
    }
}

export function initI18n() {
    // 1. Check URL search param (?lang=en / ?lang=pl) or hash (#lang=en)
    const urlParams = new URLSearchParams(window.location.search);
    let lang = urlParams.get('lang');
    if (!lang && window.location.hash.includes('lang=')) {
        const match = window.location.hash.match(/lang=([a-z]{2})/i);
        if (match) lang = match[1].toLowerCase();
    }

    // 2. Check main site language in localStorage (artbar_lang)
    if (!lang) {
        try {
            lang = localStorage.getItem('artbar_lang');
        } catch (_) {}
    }

    // 3. Fallback to 'pl'
    if (lang !== 'pl' && lang !== 'en') {
        lang = 'pl';
    }

    // Bind click/touch events on switcher buttons
    const bindSwitcher = () => {
        document.querySelectorAll('#config-lang-switch .lang-btn').forEach(btn => {
            const handleSwitch = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const targetLang = btn.dataset.lang;
                if (targetLang && targetLang !== currentLang) {
                    applyLanguage(targetLang, true);
                }
            };
            btn.onclick = handleSwitch;
        });
    };
    bindSwitcher();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindSwitcher);
    }

    // Listen for postMessage from parent iframe
    window.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'ARTBAR_SET_LANG') {
            const requestedLang = ev.data.lang;
            if (requestedLang && (requestedLang === 'pl' || requestedLang === 'en')) {
                applyLanguage(requestedLang, false);
            }
        }
    });

    applyLanguage(lang, false);
    return lang;
}

export function getTranslatedMailto({ name, company, email, phone, eventType, guests, date, days, location, graphicsChoice, graphicsFileName, services, notes, stats, ledColor }) {
    const isEn = currentLang === 'en';
    const mailSubject = isEn
        ? encodeURIComponent(`Bar Quote Request - 3D Configurator: ${name}${company ? ' (' + company + ')' : ''}`)
        : encodeURIComponent(`Zapytanie Ofertowe - Konfigurator Baru 3D: ${name}${company ? ' (' + company + ')' : ''}`);

    const servicesText = (services && services.length > 0) ? services.join(', ') : (isEn ? 'None selected' : 'Brak');
    const graphicsText = graphicsChoice === 'own'
        ? (isEn ? `Own artwork${graphicsFileName ? ' (' + graphicsFileName + ')' : ''}` : `Własna grafika${graphicsFileName ? ' (' + graphicsFileName + ')' : ''}`)
        : graphicsChoice === 'design'
            ? (isEn ? 'Need graphic design from Art Bar' : 'Potrzebny projekt grafiki od Art Bar')
            : (isEn ? 'Standard Art Bar graphics' : 'Standardowa grafika Art Bar');

    const mailBody = isEn
        ? encodeURIComponent(
`Dear ArtBar Solutions Team,

I am submitting a quote inquiry for a 3D bar layout created in the online configurator.

CONTACT DETAILS:
- Full Name: ${name}
- Company / Organizer: ${company || 'Not provided'}
- Email: ${email}
- Phone: ${phone}

EVENT:
- Event type: ${eventType || 'Not provided'}
- Estimated guests: ${guests || 'Not provided'}
- Start date: ${date || 'To be determined'}
- Rental days: ${days || 1}
- Event location: ${location || 'To be determined'}

PROJECT SPECIFICATIONS:
- Front length: ${stats.totalFrontMeters.toFixed(1)} m
- Modules: ${stats.BAR_STRAIGHT + stats.BAR_CORNER} (${stats.BAR_STRAIGHT} straight, ${stats.BAR_CORNER} corners)
- Back shelves: ${stats.BACK_SHELF}
- Fridges: ${stats.BACK_FRIDGE + stats.BACK_FRIDGE_SLIM}
- LED Lighting: ${ledColor}
- Bar front graphics: ${graphicsText}
- Additional services: ${servicesText}

NOTES:
${notes || 'No additional notes.'}

---
Sent from ArtBar Solutions 3D Event Bar Configurator
https://artbar.com.pl`
        )
        : encodeURIComponent(
`Dzień dobry Zespole ArtBar Solutions,

Przesyłam zapytanie ofertowe dotyczące konfiguracji baru 3D przygotowanej w konfiguratorze.

DANE KONTAKTOWE:
- Imię i nazwisko: ${name}
- Firma / organizator: ${company || 'Nie podano'}
- E-mail: ${email}
- Telefon: ${phone}

WYDARZENIE:
- Rodzaj eventu: ${eventType || 'Nie podano'}
- Szacowana liczba gości: ${guests || 'Nie podano'}
- Data rozpoczęcia: ${date || 'Do ustalenia'}
- Liczba dni wynajmu: ${days || 1}
- Miejsce wydarzenia: ${location || 'Do ustalenia'}

TWÓJ PROJEKT:
- Długość frontu: ${stats.totalFrontMeters.toFixed(1).replace('.', ',')} m
- Moduły: ${stats.BAR_STRAIGHT + stats.BAR_CORNER} (${stats.BAR_STRAIGHT} prostych, ${stats.BAR_CORNER} narożne)
- Regały zaplecza: ${stats.BACK_SHELF}
- Lodówki: ${stats.BACK_FRIDGE + stats.BACK_FRIDGE_SLIM}
- Podświetlenie LED: ${ledColor}
- Grafika na frontach baru: ${graphicsText}
- Dodatkowe usługi: ${servicesText}

UWAGI:
${notes || 'Brak dodatkowych uwag.'}

---
Wiadomość z Konfiguratora Barów 3D ArtBar Solutions
https://artbar.com.pl`
        );

    return `mailto:eventy@artbar.com.pl?subject=${mailSubject}&body=${mailBody}`;
}
