# Odprawiacz — symulator szkoleniowy

Niezależna aplikacja PWA do ćwiczenia przygotowania pociągu towarowego, kontroli składu, dokumentu R7, próby hamulca i KPH.

## Uruchomienie lokalne

Projekt nie wymaga MySQL ani instalowania paczek. W katalogu projektu uruchom:

```powershell
php -S 127.0.0.1:8090
```

Następnie otwórz `http://127.0.0.1:8090/`.

Alternatywnie, jeżeli PHP nie jest dostępne:

```powershell
python -m http.server 8090
```

## Numery EVN

Scenariusze używają wyłącznie numerów szkoleniowych:

- numer ma 12 cyfr,
- prefiks i pola techniczne są dobierane według reguł przypisania EVN,
- ostatnia cyfra jest automatycznie obliczana algorytmem cyfry kontrolnej,
- seria pojazdu korzysta z jawnego, wcześniej zweryfikowanego profilu cyfr technicznych (np. osobnego profilu dla `Eaos`),
- poprawność formalna nie oznacza, że numer został faktycznie przydzielony w EVR.

Prawdziwe numery można w przyszłości importować z danych własnych użytkownika. Europejski Rejestr Pojazdów nie jest anonimową, publiczną bazą do masowego pobierania danych — dostęp do danych pojazdów zależy od uprawnień zarządzanych przez jednostkę rejestrującą.

## Masy i dane hamulcowe

Wartości konkretnego pojazdu powinny pochodzić z napisów i tablic na pojeździe, dokumentacji dysponenta lub zatwierdzonego źródła przewoźnika. Oznaczenie serii, np. `Eaos`, nie wystarcza do jednoznacznego ustalenia masy własnej ani masy hamującej.

W scenariuszach każdy pojazd ma osobny arkusz danych: masa własna, masa ładunku, długość, nastawa oraz masy hamujące dla dostępnych nastaw. Dane przykładowe są fikcyjne, ale wzajemnie spójne i mieszczą się w realistycznych zakresach.

## Źródła reguł

- aktualne instrukcje PKP Polskich Linii Kolejowych S.A.,
- przepisy krajowe i TSI,
- zasady EVN publikowane przez Agencję Kolejową Unii Europejskiej,
- GCU, w szczególności zasady napisów i znaków na wagonach,
- Ilostan Pojazdów Trakcyjnych jako nieurzędowe źródło pomocnicze serii, typów i historii lokomotyw; każda wykorzystana informacja zachowuje adres źródła i datę odczytu,
- Cw-1 wyłącznie jako materiał pomocniczy dla procedur hamulcowych, po sprawdzeniu zgodności z aktualnymi zasadami.

Instrukcje PLK są chronione prawem autorskim. Projekt nie kopiuje ich pełnej treści; scenariusze zawierają własne opisy i odwołania do źródeł.

## Status pierwszej wersji

- responsywny interfejs desktop/iPad,
- zapis automatyczny w przeglądarce,
- praca offline po pierwszym załadowaniu,
- interaktywny skład 17 pojazdów: dwie lokomotywy różnych serii oraz 15 zróżnicowanych wagonów,
- wagony otwarte, kryte, platformy, cysterny, wagony samowyładowcze, specjalne i do przewozu drewna, z różnymi państwami rejestracji,
- losowanie nowego składu z puli 4 lokomotyw i 20 wagonów: kolejność, ładunki, niesprawny wagon oraz rodzaj i miejsce usterki,
- oględziny pojazdów,
- pusty R7 do samodzielnego przepisania ze składu i automatycznej kontroli,
- tablice przestawcze G/P oraz próżny/ładowny wraz z masą przestawczą,
- osobne przełączanie włączenia i wyłączenia hamulca każdego pojazdu,
- wierna, jednostronicowa karta KPH w układzie A4 pionowo: 4 próby, schemat 60 pozycji, tabela pojazdów z nieczynnym hamulcem, dokładny opis miejsca niesprawności i podpisy,
- wygodne formularze R7 i KPH z dużymi polami oraz automatycznie aktualizowanym podglądem właściwego druku,
- automatyczne przenoszenie danych scenariusza do próby 1, w tym mas, procentu hamowania, pozycji wyłączeń oraz opisu miejsca niesprawności,
- obliczenie masy ogólnej, masy hamującej i procentu hamowania,
- ocena decyzji i raport końcowy.

Jest to narzędzie szkoleniowe. Nie zastępuje instrukcji, uprawnień ani dokumentacji wymaganej w rzeczywistym ruchu kolejowym.
