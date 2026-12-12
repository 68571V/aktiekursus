// Kursusindhold. Typer af spørgsmål:
//  num:  {type:"num", q, svar, tol?, enhed?, forkl}
//  mc:   {type:"mc", q, valg:[...], ret: index, forkl}
//  open: {type:"open", q, felt?:"kort"|"lang"}
// "vis" er trinene i "Jeg viser" – de vises ét ad gangen.
// Skattetal: indkomståret 2026 (tjekket december 2026 hos skat.dk m.fl.).

const KURSUS = [
{
  id: "00", titel: "Dit økonomiske fundament", ikon: "🧱", tid: 15,
  maal: ["Beregne hvor stor en buffer du skal have", "Afgøre om gæld skal betales af først", "Sortere penge efter tidshorisont"],
  vis: [
    { titel: "Regel 1 – Buffer først", html: "<p>Aktier kan falde 30–50 % på kort tid. Penge, du kan få brug for snart, må derfor <b>ikke</b> stå i aktier.</p><p class='regel'>Buffer = <b>3–6 måneders</b> faste udgifter på en almindelig konto.</p>" },
    { titel: "Regel 2 – Dyr gæld først", html: "<p>At betale gæld af er et <b>sikkert afkast</b> svarende til renten.</p><p>Et forbrugslån til 12–18 % rente slår næsten altid, hvad aktier giver i gennemsnit.</p>" },
    { titel: "Regel 3 – Lang horisont", html: "<p>Kun penge, du ikke skal bruge de næste <b>5 år eller mere</b>, bør gå i aktier.</p>" },
    { titel: "Eksempel: Mia", html: "<p>Mia har faste udgifter på <b>14.000 kr./md.</b>, 60.000 kr. på kontoen og et forbrugslån på 20.000 kr. til 14 %.</p>", trin: [
      "Buffer: 3 × 14.000 = <b>42.000 kr.</b>",
      "Forbrugslånet på 14 % betales af: <b>20.000 kr.</b>",
      "Tilbage: 60.000 − 20.000 − 42.000 = <b>−2.000 kr.</b>",
      "➡️ Mia er <b>ikke klar</b> endnu. Hun skal først spare 2.000 kr. mere op til bufferen."
    ]}
  ],
  stop: [
    { type: "num", q: "Faste udgifter 9.000 kr./md. og buffer på 3 måneder. Hvor stor er bufferen?", svar: 27000, enhed: "kr.", forkl: "3 × 9.000 = 27.000 kr." },
    { type: "mc", q: "Du har et lån til 15 % rente. Hvad gør du først?", valg: ["Investerer i aktier", "Betaler lånet af", "Sætter pengene på en lønkonto"], ret: 1, forkl: "15 % er et sikkert 'afkast' – det slår aktiers gennemsnit." }
  ],
  sammen: [
    { type: "num", q: "Jonas har udgifter på 10.000 kr./md. og vil have 4 måneders buffer. Hvor stor er bufferen?", svar: 40000, enhed: "kr.", hint: "Antal måneder × udgifter pr. måned.", forkl: "4 × 10.000 = 40.000 kr." },
    { type: "num", q: "Jonas har faste udgifter på 10.000 kr./md. (ydelsen på hans boliglån er regnet med) og vil have 4 måneders buffer. Han har 75.000 kr. på kontoen. Hans eneste gæld er boliglånet til 4 % rente. Hvor meget kan han investere?", svar: 35000, enhed: "kr.", hint: "Først bufferen: 4 × 10.000. Træk den fra opsparingen. Boliglån til lav rente skal normalt ikke betales ekstra af først.", forkl: "Buffer: 4 × 10.000 = 40.000 kr. Til investering: 75.000 − 40.000 = 35.000 kr. Boliglånet til 4 % er billig gæld, og ydelsen er allerede med i de faste udgifter." }
  ],
  selv: [
    { type: "num", q: "Lise har udgifter på 15.000 kr./md., vil have 3 måneders buffer og har 70.000 kr. Ingen gæld. Hvor meget kan hun investere?", svar: 25000, enhed: "kr.", forkl: "Buffer 45.000. 70.000 − 45.000 = 25.000 kr." },
    { type: "beregner", q: "Din egen situation (gemmes kun på din telefon)" }
  ],
  tjek: [
    { type: "mc", q: "Hvorfor skal en buffer ikke stå i aktier?", valg: ["Fordi aktier giver for lidt afkast", "Fordi aktier kan falde meget, netop når du har brug for pengene", "Fordi det er ulovligt"], ret: 1, forkl: "Aktier kan falde meget på kort tid." },
    { type: "mc", q: "Sara har et kreditkort med 18 % rente. Hvad bør hun gøre først?", valg: ["Investere", "Betale af"], ret: 1, forkl: "18 % sikker besparelse slår aktiers gennemsnit." },
    { type: "mc", q: "Du skal bruge 50.000 kr. til en bil om 1 år. Skal de i aktier?", valg: ["Ja", "Nej"], ret: 1, forkl: "Horisonten er for kort." },
    { type: "num", q: "Udgifter 12.000 kr./md., buffer 6 mdr. Hvor stor er bufferen?", svar: 72000, enhed: "kr.", forkl: "6 × 12.000 = 72.000 kr." },
    { type: "num", q: "Hvad er den korteste anbefalede tidshorisont for aktiepenge?", svar: 5, enhed: "år", forkl: "5 år." }
  ]
},
{
  id: "01", titel: "Hvad er en aktie?", ikon: "🏢", tid: 15,
  maal: ["Forklare hvad en aktie er", "Nævne de to måder at tjene penge på", "Beregne markedsværdi og ejerandel"],
  vis: [
    { titel: "En aktie = en ejerandel", html: "<p>En <b>aktie</b> er en lille del af et selskab. Har selskabet 1.000.000 aktier, og du ejer én, ejer du 1/1.000.000 af selskabet.</p><p>Aktier handles på en <b>børs</b>. Kursen bestemmes af <b>udbud og efterspørgsel</b> – hvad folk tror, selskabet er værd.</p>" },
    { titel: "To måder at tjene penge", html: "<ol><li><b>Kursstigning</b> – aktien bliver mere værd.</li><li><b>Udbytte</b> – selskabet udbetaler en del af overskuddet.</li></ol><p>⚠️ Du kan også <b>tabe</b>. Går selskabet konkurs, kan aktien blive 0 kr. værd.</p>" },
    { titel: "Eksempel: Cykelfabrikken A/S", html: "<p>2.000.000 aktier. Kurs 150 kr. Du køber 100 aktier.</p>", trin: [
      "Markedsværdi = 2.000.000 × 150 = <b>300.000.000 kr.</b>",
      "Dine aktier = 100 × 150 = <b>15.000 kr.</b>",
      "Udbytte 6 kr./aktie → 100 × 6 = <b>600 kr.</b>",
      "Kursen stiger til 165 kr. → gevinst = 100 × 15 = <b>1.500 kr.</b>"
    ]}
  ],
  stop: [
    { type: "num", q: "Du køber 100 aktier til 20 kr. Hvad betaler du (uden gebyr)?", svar: 2000, enhed: "kr.", forkl: "100 × 20 = 2.000 kr." },
    { type: "num", q: "3.000.000 aktier til kurs 10 kr. Hvad er markedsværdien?", svar: 30000000, enhed: "kr.", forkl: "3.000.000 × 10 = 30.000.000 kr." }
  ],
  sammen: [
    { type: "num", q: "Bagerkæden A/S: 500.000 aktier til 80 kr. Markedsværdi?", svar: 40000000, enhed: "kr.", hint: "Antal aktier × kurs.", forkl: "40.000.000 kr." },
    { type: "num", q: "Du køber 50 Bagerkæden-aktier. De udbetaler 3 kr. pr. aktie. Hvor meget udbytte får du?", svar: 150, enhed: "kr.", hint: "Antal aktier × udbytte pr. aktie.", forkl: "50 × 3 = 150 kr." }
  ],
  selv: [
    { type: "num", q: "Solpanel A/S: Du køber 250 aktier til 40 kr. Hvad betaler du?", svar: 10000, enhed: "kr.", forkl: "10.000 kr." },
    { type: "num", q: "Du har 250 Solpanel-aktier købt til 40 kr. Et år senere er kursen 36 kr., og der er udbetalt 1 kr. i udbytte pr. aktie. Hvad er dit samlede resultat? (brug ± ved tab)", svar: -750, enhed: "kr.", forkl: "Kurs: 250 × (36 − 40) = −1.000. Udbytte: +250. I alt −750 kr." }
  ],
  tjek: [
    { type: "mc", q: "Hvad ejer du, når du ejer en aktie?", valg: ["Et lån til selskabet", "En lille ejerandel af selskabet", "Et produkt fra selskabet"], ret: 1, forkl: "En ejerandel." },
    { type: "mc", q: "Hvilke to måder tjener man penge på en aktie?", valg: ["Renter og gebyrer", "Kursstigning og udbytte", "Skat og udbytte"], ret: 1, forkl: "Kursstigning og udbytte." },
    { type: "mc", q: "Hvad bestemmer kursen?", valg: ["Staten", "Udbud og efterspørgsel", "Selskabets direktør"], ret: 1, forkl: "Hvad investorer vil betale." },
    { type: "num", q: "1.000.000 aktier til 25 kr. Markedsværdi?", svar: 25000000, enhed: "kr.", forkl: "25.000.000 kr." },
    { type: "mc", q: "Kan en aktie blive 0 kr. værd?", valg: ["Ja", "Nej"], ret: 0, forkl: "Ja, ved konkurs." }
  ]
},
{
  id: "02", titel: "Afkast, risiko og renters rente", ikon: "📈", tid: 20,
  maal: ["Beregne afkast i procent", "Forklare risiko og afkast", "Bruge 72-reglen"],
  vis: [
    { titel: "Afkast i procent", html: "<p class='regel'>Afkast % = (slut − start + udbytte) ÷ start × 100</p>", trin: [
      "Køb for 10.000 kr. Værdi efter et år: 10.800 kr. Udbytte: 200 kr.",
      "(10.800 − 10.000 + 200) = 1.000",
      "1.000 ÷ 10.000 × 100 = <b>10 %</b>"
    ]},
    { titel: "Risiko og afkast", html: "<p>Aktier har historisk givet mere end en bankkonto – <b>fordi</b> de svinger meget. Det er prisen for det højere forventede afkast.</p><p>⚠️ Historisk afkast er ingen garanti. 7 % om året i kurset er et <b>regneeksempel</b>.</p>" },
    { titel: "Renters rente", html: "<p>Afkastet giver selv afkast. 10.000 kr. ved 7 %:</p><table><tr><td>10 år</td><td>19.672 kr.</td></tr><tr><td>20 år</td><td>38.697 kr.</td></tr><tr><td>30 år</td><td>76.123 kr.</td></tr></table><p class='regel'>72-reglen: 72 ÷ afkast % ≈ år til fordobling</p><p>Ved 7 %: 72 ÷ 7 ≈ <b>10 år</b>.</p>" },
    { titel: "1.000 kr. om måneden", html: "<table><tr><th></th><th>Indbetalt</th><th>Værdi (7 %)</th></tr><tr><td>10 år</td><td>120.000</td><td>ca. 173.000</td></tr><tr><td>20 år</td><td>240.000</td><td>ca. 521.000</td></tr><tr><td>30 år</td><td>360.000</td><td>ca. 1.220.000</td></tr></table><p><b>Tid</b> er den vigtigste ingrediens.</p>" }
  ],
  stop: [
    { type: "num", q: "Køb for 2.000 kr., værdi nu 2.200 kr., intet udbytte. Afkast?", svar: 10, enhed: "%", forkl: "200 ÷ 2.000 × 100 = 10 %." },
    { type: "num", q: "72-reglen ved 4 % afkast. Ca. hvor mange år til fordobling?", svar: 18, enhed: "år", forkl: "72 ÷ 4 = 18." }
  ],
  sammen: [
    { type: "num", q: "Køb for 5.000 kr., værdi nu 5.400 kr. Afkast?", svar: 8, enhed: "%", hint: "(5.400 − 5.000) ÷ 5.000 × 100", forkl: "8 %." },
    { type: "num", q: "Ved 9 % afkast: hvor mange år til fordobling?", svar: 8, enhed: "år", hint: "72 ÷ 9", forkl: "8 år." }
  ],
  selv: [
    { type: "num", q: "Køb for 20.000 kr., værdi nu 17.000 kr., udbytte 400 kr. Afkast? (brug minus)", svar: -13, enhed: "%", forkl: "(17.000 − 20.000 + 400) ÷ 20.000 × 100 = −13 %." },
    { type: "num", q: "Ved 6 % afkast: år til fordobling?", svar: 12, enhed: "år", forkl: "72 ÷ 6 = 12." }
  ],
  tjek: [
    { type: "mc", q: "Hvilken formel giver afkast i %?", valg: ["(slut − start + udbytte) ÷ start × 100", "slut ÷ start", "(start − slut) × 100"], ret: 0, forkl: "(slut − start + udbytte) ÷ start × 100." },
    { type: "mc", q: "Hvorfor forventes aktier at give mere end en bankkonto?", valg: ["Fordi de er garanteret af staten", "Fordi man tager mere risiko", "Fordi der ikke er skat"], ret: 1, forkl: "Højere risiko → højere forventet afkast." },
    { type: "num", q: "72-reglen ved 8 %?", svar: 9, enhed: "år", forkl: "9 år." },
    { type: "mc", q: "Er 7 % om året garanteret?", valg: ["Ja", "Nej"], ret: 1, forkl: "Nej." },
    { type: "mc", q: "Hvad er renters rente?", valg: ["Bankens gebyr", "Afkast på tidligere afkast", "Skat af renter"], ret: 1, forkl: "Afkast på afkastet." }
  ]
},
{
  id: "03", titel: "Spredning", ikon: "🧺", tid: 15,
  maal: ["Forklare hvorfor spredning mindsker risiko", "Kende enkeltaktie, fond og ETF", "Forklare kerne og satellit"],
  vis: [
    { titel: "Æggene i én kurv", html: "<p>Du har 10.000 kr.</p>", trin: [
      "Alt i 1 aktie, der falder 80 % → <b>2.000 kr.</b>",
      "10 aktier á 1.000 kr. – én falder 80 %, resten står stille → <b>9.200 kr.</b>",
      "➡️ Spredning gør ét fald langt mindre farligt."
    ]},
    { titel: "Tre måder at eje aktier", html: "<table><tr><th></th><th>Spredning</th><th>Analyse</th></tr><tr><td><b>Enkeltaktie</b><br>ét selskab</td><td>Ingen</td><td>Meget</td></tr><tr><td><b>Fond</b><br>kurv af aktier</td><td>Høj</td><td>Lidt</td></tr><tr><td><b>ETF</b><br>kurv, handles som aktie</td><td>Høj</td><td>Lidt</td></tr></table>" },
    { titel: "Indeksfonde", html: "<p>En <b>indeksfond</b> køber alle aktierne i et indeks – fx flere tusind selskaber fra hele verden. Den prøver <b>ikke</b> at slå markedet. Den <i>er</i> markedet.</p><p>Fordele: stor spredning og lave omkostninger.</p>" },
    { titel: "Kerne og satellit", html: "<ul><li><b>Kerne</b> (fx 80–90 %): brede, billige fonde</li><li><b>Satellit</b> (fx 10–20 %): enkeltaktier, du har analyseret</li></ul><p>Fordelingen er dit eget valg og afhænger af, hvor meget risiko du kan tåle.</p>" }
  ],
  stop: [
    { type: "num", q: "10.000 kr. ligeligt på 5 aktier. Én går konkurs, resten står stille. Hvad har du?", svar: 8000, enhed: "kr.", forkl: "4 × 2.000 = 8.000 kr." },
    { type: "mc", q: "Hvad kaldes det at fordele pengene på mange selskaber?", valg: ["Gearing", "Spredning", "Timing"], ret: 1, forkl: "Spredning (diversifikation)." }
  ],
  sammen: [
    { type: "num", q: "20.000 kr. på 4 aktier á 5.000 kr. Én stiger 40 %, én falder 60 %, to står stille. Hvad har du?", svar: 19000, enhed: "kr.", hint: "Regn hver aktie for sig: 5.000 × 1,4 og 5.000 × 0,4.", forkl: "7.000 + 2.000 + 5.000 + 5.000 = 19.000 kr." }
  ],
  selv: [
    { type: "num", q: "Du har 50.000 kr. og bruger 85 % kerne. Hvor mange kr. går til satellit?", svar: 7500, enhed: "kr.", forkl: "15 % af 50.000 = 7.500 kr." },
    { type: "mc", q: "Hvad er den største fordel ved en global indeksfond?", valg: ["Den stiger altid", "Stor spredning til lav pris", "Ingen skat"], ret: 1, forkl: "Stor spredning, lave omkostninger." }
  ],
  tjek: [
    { type: "mc", q: "Hvorfor mindsker spredning risikoen?", valg: ["Ét selskabs fald betyder mindre", "Man undgår skat", "Kurserne svinger ikke"], ret: 0, forkl: "Ét fald rammer kun en lille del." },
    { type: "mc", q: "Forskellen på en fond og en ETF?", valg: ["ETF'en handles løbende på børsen som en aktie", "Fonden har ingen aktier", "ETF'en er altid dyrere"], ret: 0, forkl: "ETF = Exchange Traded Fund." },
    { type: "mc", q: "Hvad prøver en indeksfond IKKE?", valg: ["At sprede", "At slå markedet", "At holde lave omkostninger"], ret: 1, forkl: "Den følger markedet." },
    { type: "mc", q: "Hvad betyder 'kerne og satellit'?", valg: ["Mest i enkeltaktier", "Størstedelen i brede fonde, en lille del i enkeltaktier", "Halvt i aktier, halvt i obligationer"], ret: 1, forkl: "Kerne = brede fonde." },
    { type: "mc", q: "Hvad kræver mest analyse?", valg: ["Enkeltaktie", "Fond", "ETF"], ret: 0, forkl: "Enkeltaktie." }
  ]
},
{
  id: "04", titel: "Omkostninger", ikon: "💸", tid: 15,
  maal: ["Kende ÅOP, kurtage og valutaveksling", "Beregne omkostninger over lang tid"],
  vis: [
    { titel: "De vigtigste omkostninger", html: "<ul><li><b>ÅOP</b> – fondens årlige omkostning i %</li><li><b>Kurtage</b> – gebyr pr. handel</li><li><b>Valutaveksling</b> – gebyr ved køb i fx USD</li><li><b>Depotgebyr</b> – mange har intet</li></ul>" },
    { titel: "ÅOP over 30 år", html: "<p>100.000 kr. én gang, 7 % om året før omkostninger:</p><table><tr><td>ÅOP 0 %</td><td>761.226 kr.</td></tr><tr><td>ÅOP 0,2 %</td><td>719.677 kr.</td></tr><tr><td>ÅOP 1,5 %</td><td>498.395 kr.</td></tr></table><p>Forskel på 0,2 % og 1,5 %: <b>ca. 221.000 kr.</b> Renters rente virker her <i>imod</i> dig.</p>" },
    { titel: "Kurtage på små beløb", html: "<p>Kurtage 29 kr.:</p>", trin: [
      "Køb for 500 kr. → 29 ÷ 500 = <b>5,8 %</b> i gebyr med det samme",
      "Køb for 10.000 kr. → 29 ÷ 10.000 = <b>0,29 %</b>",
      "➡️ Handl sjældnere og i større portioner – eller brug kurtagefri månedsopsparing."
    ]}
  ],
  stop: [
    { type: "num", q: "ÅOP 1 % på 100.000 kr. Hvad koster det det første år?", svar: 1000, enhed: "kr.", forkl: "1 % af 100.000 = 1.000 kr." },
    { type: "num", q: "Kurtage 50 kr. ved køb for 5.000 kr. Hvor mange %?", svar: 1, enhed: "%", forkl: "50 ÷ 5.000 × 100 = 1 %." }
  ],
  sammen: [
    { type: "num", q: "50.000 kr. i 20 år, 7 % før omkostninger, ÅOP 0,5 %. Hvad bliver det til? (50.000 × 1,065²⁰)", svar: 176182, tol: 0.01, enhed: "kr.", hint: "Brug lommeregneren: 1,065 ^ 20 ≈ 3,524. Gang med 50.000.", forkl: "ca. 176.182 kr. Med ÅOP 1,5 % kun ca. 145.888 kr." }
  ],
  selv: [
    { type: "num", q: "Du køber for 1.000 kr. med 25 kr. kurtage. Gebyr i %?", svar: 2.5, enhed: "%", forkl: "25 ÷ 1.000 × 100 = 2,5 %." },
    { type: "open", q: "Find prislisten hos din bank eller mægler. Skriv kurtage, valutagebyr og depotgebyr ned.", felt: "lang" }
  ],
  tjek: [
    { type: "mc", q: "Hvad står ÅOP for?", valg: ["Årlige omkostninger i procent", "Aktie-overskud pr. periode", "Årligt opsparingsprogram"], ret: 0, forkl: "Årlige omkostninger i procent." },
    { type: "mc", q: "Hvorfor betyder 1 % ÅOP så meget over 30 år?", valg: ["Renters rente", "Inflation", "Skat"], ret: 0, forkl: "Det tabte beløb ville selv have givet afkast." },
    { type: "mc", q: "Hvad er kurtage?", valg: ["Gebyr pr. handel", "Skat af gevinst", "Udbytte"], ret: 0, forkl: "Gebyr pr. handel." },
    { type: "num", q: "Køb for 2.000 kr. med 20 kr. kurtage. Gebyr i %?", svar: 1, enhed: "%", forkl: "1 %." },
    { type: "mc", q: "Ekstra omkostning ved at købe amerikanske aktier fra en dansk konto?", valg: ["Valutaveksling", "Moms", "Udbytte"], ret: 0, forkl: "DKK → USD koster et vekselgebyr." }
  ]
},
{
  id: "05", titel: "Kontotyper og skat", ikon: "🏦", tid: 25,
  maal: ["Kende aktiesparekonto, frit depot og pension", "Forklare lager- og realisationsbeskatning", "Beregne skat i 2026"],
  vis: [
    { titel: "Tre kontotyper (2026)", html: "<table><tr><th></th><th>Skat</th><th>Loft</th></tr><tr><td><b>Aktiesparekonto</b></td><td>17 %</td><td>174.200 kr. indskud</td></tr><tr><td><b>Frit depot</b></td><td>27 % op til 79.400 kr., 42 % over</td><td>Intet</td></tr><tr><td><b>Pension</b></td><td>15,3 %</td><td>Afhænger</td></tr></table><p>Du må kun have <b>én</b> aktiesparekonto.</p>" },
    { titel: "Lager eller realisation", html: "<p><b>Lagerbeskatning:</b> skat af årets stigning, <i>selvom du ikke sælger</i>. Aktiesparekonto og pension.</p><p><b>Realisationsbeskatning:</b> skat først, når du sælger med gevinst. Almindelige aktier i frit depot.</p><p>Mange udenlandske ETF'er på Skattestyrelsens <b>positivliste</b> lagerbeskattes også i frit depot.</p>" },
    { titel: "Eksempel: gevinst 100.000 kr. (ugift)", html: "", trin: [
      "Aktiesparekonto: 100.000 × 17 % = <b>17.000 kr.</b>",
      "Frit depot, første del: 79.400 × 27 % = 21.438 kr.",
      "Frit depot, resten: 20.600 × 42 % = 8.652 kr.",
      "Frit depot i alt: <b>30.090 kr.</b> Gift? Grænsen er det dobbelte (158.800 kr.)."
    ]},
    { titel: "Indskudsloftet", html: "<p>Loftet regnes ud fra kontoens værdi den <b>31. december året før</b>.</p><p>Var kontoen 100.000 kr. værd 31/12-2025, kan du indskyde 174.200 − 100.000 = <b>74.200 kr.</b> i 2026.</p><p class='note'>På vej (aftalt politisk, ikke vedtaget dec. 2026): loft 257.300 kr. i 2027 og op til 514.600 kr. fra 2029. Tjek skat.dk.</p>" }
  ],
  stop: [
    { type: "num", q: "Gevinst 10.000 kr. på aktiesparekonto i 2026. Skat?", svar: 1700, enhed: "kr.", forkl: "10.000 × 17 % = 1.700 kr." },
    { type: "num", q: "Din aktiesparekonto var 150.000 kr. værd 31/12-2025. Hvor meget kan du indskyde i 2026?", svar: 24200, enhed: "kr.", forkl: "174.200 − 150.000 = 24.200 kr." }
  ],
  sammen: [
    { type: "num", q: "Gevinst 30.000 kr. i frit depot (ugift, 2026). Skat?", svar: 8100, enhed: "kr.", hint: "30.000 er under 79.400 – så alt beskattes med 27 %.", forkl: "30.000 × 27 % = 8.100 kr. (På aktiesparekonto: 5.100 kr.)" }
  ],
  selv: [
    { type: "num", q: "Gevinst 90.000 kr. solgt i frit depot i 2026 (ugift). Skat?", svar: 25890, enhed: "kr.", forkl: "79.400 × 27 % = 21.438. 10.600 × 42 % = 4.452. I alt 25.890 kr." },
    { type: "mc", q: "Almindelige aktier i frit depot er steget 20.000 kr., men du har ikke solgt. Skal du betale skat nu?", valg: ["Ja", "Nej"], ret: 1, forkl: "Nej – realisationsbeskatning." }
  ],
  tjek: [
    { type: "num", q: "Skattesatsen på aktiesparekonto i 2026?", svar: 17, enhed: "%", forkl: "17 %." },
    { type: "num", q: "Indskudsloftet på aktiesparekonto i 2026?", svar: 174200, enhed: "kr.", forkl: "174.200 kr." },
    { type: "mc", q: "Hvad er lagerbeskatning?", valg: ["Skat først ved salg", "Skat af årets stigning, selvom du ikke har solgt", "Skat af udbytte"], ret: 1, forkl: "Skat hvert år af stigningen." },
    { type: "num", q: "Ved hvilket beløb stiger skatten fra 27 % til 42 % i 2026 (ugift)?", svar: 79400, enhed: "kr.", forkl: "79.400 kr." },
    { type: "mc", q: "Hvad er positivlisten?", valg: ["Liste over gode aktier", "Skattestyrelsens liste over udenlandske fonde/ETF'er beskattet som aktieindkomst", "Bankens anbefalinger"], ret: 1, forkl: "Skattestyrelsens liste." }
  ]
},
{
  id: "06", titel: "Vurder en aktie", ikon: "🔍", tid: 25,
  maal: ["Beregne fire nøgletal", "Bruge en tjekliste før køb", "Skelne godt selskab fra god pris"],
  vis: [
    { titel: "Fire nøgletal", html: "<table><tr><td><b>Vækst</b></td><td>(omsætning i år − sidste år) ÷ sidste år</td></tr><tr><td><b>Overskudsgrad</b></td><td>nettoresultat ÷ omsætning</td></tr><tr><td><b>P/E</b></td><td>kurs ÷ overskud pr. aktie (EPS)</td></tr><tr><td><b>Gældsgrad</b></td><td>nettogæld ÷ EBITDA</td></tr></table><p>Tallene står i selskabets <b>årsrapport</b> (Investor Relations på hjemmesiden).</p>" },
    { titel: "Eksempel: Nordlys Energi (fiktivt)", html: "<p>Omsætning 800 → 920 mio. Resultat 92 mio. 23 mio. aktier. Kurs 50. Nettogæld 300 mio. EBITDA 200 mio.</p>", trin: [
      "Vækst = (920 − 800) ÷ 800 = <b>15 %</b>",
      "Overskudsgrad = 92 ÷ 920 = <b>10 %</b>",
      "EPS = 92 ÷ 23 = 4 kr. → P/E = 50 ÷ 4 = <b>12,5</b>",
      "Gældsgrad = 300 ÷ 200 = <b>1,5</b>",
      "➡️ Ingen røde flag. Det betyder <i>ikke</i>, at aktien vil stige."
    ]},
    { titel: "Godt selskab ≠ god pris", html: "<p>Høj P/E = markedet forventer stor vækst. Kommer den ikke, kan kursen falde, selvom selskabet tjener penge.</p><p>Selskaber uden overskud (fx tidlig biotek) har ingen meningsfuld P/E – værdien afhænger næsten kun af fremtiden. Meget høj risiko.</p>" },
    { titel: "Tjekliste før køb", html: "<ul class='tjekliste'><li>Jeg kan forklare forretningen i 2 sætninger</li><li>Jeg har læst seneste årsrapport</li><li>Jeg kender de fire nøgletal</li><li>Jeg kender de 3 største risici</li><li>Jeg ved, hvorfor prisen er rimelig</li><li>Aktien fylder højst min satellit-andel</li><li>Jeg har skrevet ned, hvornår jeg sælger</li></ul>" }
  ],
  stop: [
    { type: "num", q: "Kurs 30 kr., EPS 3 kr. P/E?", svar: 10, forkl: "30 ÷ 3 = 10." },
    { type: "num", q: "Omsætning 100 → 110 mio. Vækst?", svar: 10, enhed: "%", forkl: "10 ÷ 100 = 10 %." }
  ],
  sammen: [
    { type: "num", q: "Fjeldbryggeriet: resultat 26 mio., 10 mio. aktier, kurs 52 kr. P/E?", svar: 20, hint: "Først EPS = 26 ÷ 10 = 2,60 kr. Så kurs ÷ EPS.", forkl: "52 ÷ 2,60 = 20." },
    { type: "num", q: "Fjeldbryggeriet: nettogæld 160 mio., EBITDA 40 mio. Gældsgrad?", svar: 4, hint: "Nettogæld ÷ EBITDA.", forkl: "160 ÷ 40 = 4 – ret høj gæld." }
  ],
  selv: [
    { type: "num", q: "Omsætning 520 mio., resultat 26 mio. Overskudsgrad?", svar: 5, enhed: "%", forkl: "26 ÷ 520 = 5 %." },
    { type: "open", q: "Vælg et selskab, du er nysgerrig på. Find årsrapporten, beregn de fire nøgletal, og skriv en konklusion på 3–5 sætninger: hvad taler for og imod?", felt: "lang" }
  ],
  tjek: [
    { type: "num", q: "Kurs 120 kr., EPS 6 kr. P/E?", svar: 20, forkl: "20." },
    { type: "mc", q: "Hvad fortæller en høj P/E typisk?", valg: ["At aktien er billig", "At markedet forventer høj vækst", "At selskabet har meget gæld"], ret: 1, forkl: "Høje forventninger." },
    { type: "num", q: "Omsætning 200 → 250. Vækst?", svar: 25, enhed: "%", forkl: "25 %." },
    { type: "mc", q: "Hvorfor kan et godt selskab være en dårlig investering?", valg: ["Prisen kan være for høj", "Gode selskaber betaler ikke udbytte", "Det kan det ikke"], ret: 0, forkl: "Prisen kan allerede være for høj." },
    { type: "mc", q: "Hvor finder du årsrapporten?", valg: ["Selskabets hjemmeside (Investor Relations)", "Kun hos Skattestyrelsen", "På sociale medier"], ret: 0, forkl: "Investor Relations." }
  ]
},
{
  id: "07", titel: "Ordrer: køb i praksis", ikon: "🛒", tid: 15,
  maal: ["Kende markeds- og limitordre", "Kende trinene til første køb", "Forstå månedsopsparing"],
  vis: [
    { titel: "Fra konto til første køb", html: "<ol><li>Vælg bank/mægler (sammenlign gebyrer)</li><li>Opret konto med <b>MitID</b></li><li>Overfør penge</li><li>Søg papiret – tjek <b>ISIN-koden</b> (unik kode på 12 tegn)</li><li>Vælg ordretype og antal</li><li>Tjek totalpris inkl. kurtage → bekræft</li></ol>" },
    { titel: "Markedsordre vs. limitordre", html: "<p><b>Markedsordre:</b> handles straks til markedsprisen. Kan blive dyrere end forventet.</p><p><b>Limitordre:</b> du sætter maks. købspris. Handles kun, hvis prisen nås.</p>", trin: [
      "Aktien handles til ca. 100 kr. Du lægger limit 101 kr. for 20 stk.",
      "Du betaler højst 20 × 101 = <b>2.020 kr.</b> + kurtage",
      "Stiger kursen til 103 kr. først, bliver ordren <b>ikke</b> udført."
    ]},
    { titel: "Månedsopsparing", html: "<p>Køb automatisk for et fast beløb hver måned. Du skal ikke ramme det rigtige tidspunkt, og du køber automatisk <b>flere andele, når kursen er lav</b>.</p>" }
  ],
  stop: [
    { type: "num", q: "Limit 100 kr. for 10 aktier, kurtage 20 kr. Hvad betaler du højst?", svar: 1020, enhed: "kr.", forkl: "10 × 100 + 20 = 1.020 kr." },
    { type: "mc", q: "Hvilken ordre handles med det samme til markedsprisen?", valg: ["Limitordre", "Markedsordre"], ret: 1, forkl: "Markedsordre." }
  ],
  sammen: [
    { type: "num", q: "Du har 5.000 kr., limit 250 kr., kurtage 29 kr. Hvor mange aktier kan du højst købe?", svar: 19, enhed: "stk.", hint: "(5.000 − 29) ÷ 250 – rund ned.", forkl: "4.971 ÷ 250 = 19,88 → 19 stk." }
  ],
  selv: [
    { type: "num", q: "Månedsopsparing 1.500 kr. Fonden koster 75 kr. Hvor mange andele køber du?", svar: 20, enhed: "stk.", forkl: "1.500 ÷ 75 = 20." },
    { type: "mc", q: "Hvad er en ISIN-kode?", valg: ["Din adgangskode", "En unik kode for værdipapiret", "Bankens registreringsnummer"], ret: 1, forkl: "Unik kode – så du køber det rigtige papir." }
  ],
  tjek: [
    { type: "mc", q: "Hvad er en limitordre?", valg: ["En ordre med en maks./min. pris", "En ordre uden gebyr", "En automatisk månedsordre"], ret: 0, forkl: "Du sætter prisgrænsen." },
    { type: "mc", q: "Risikoen ved en markedsordre?", valg: ["Den bliver aldrig udført", "Du kan få en dårligere pris end forventet", "Den koster skat"], ret: 1, forkl: "Dårligere pris." },
    { type: "mc", q: "Hvad skal du bruge for at oprette konto i Danmark?", valg: ["Pas", "MitID", "Kørekort"], ret: 1, forkl: "MitID." },
    { type: "mc", q: "Fordelen ved månedsopsparing?", valg: ["Garanteret afkast", "Ingen timing – flere andele, når kursen er lav", "Ingen skat"], ret: 1, forkl: "Ingen timing nødvendig." },
    { type: "num", q: "Månedsopsparing 1.500 kr., kurs 100 kr. Hvor mange andele?", svar: 15, enhed: "stk.", forkl: "15." }
  ]
},
{
  id: "08", titel: "Psykologi og faldgruber", ikon: "🧠", tid: 15,
  maal: ["Genkende fem typiske fejl", "Have en plan for, når markedet falder"],
  vis: [
    { titel: "Fem typiske fejl", html: "<ul><li><b>FOMO</b> – køber, fordi alle taler om det</li><li><b>Panik</b> – sælger alt ved fald</li><li><b>Timing</b> – venter på det perfekte tidspunkt</li><li><b>For lidt spredning</b> – alt i få aktier</li><li><b>Sociale medier-tips</b> – 'den 10-dobles!'</li></ul>" },
    { titel: "Eksempel: Lars går i panik", html: "<p>100.000 kr. i en global indeksfond. Markedet falder 30 %.</p>", trin: [
      "Værdi efter fald: <b>70.000 kr.</b> Lars sælger.",
      "Året efter stiger markedet 40 %.",
      "Havde han holdt fast: 70.000 × 1,40 = <b>98.000 kr.</b>",
      "Han solgte: <b>70.000 kr.</b> ➡️ Det er salget i panik, der gør tabet permanent."
    ]},
    { titel: "Fald kræver mere at indhente", html: "<p>Falder noget 50 %, skal det stige <b>100 %</b> for at komme tilbage (5.000 → 10.000).</p><p>Derfor: spredning, lang horisont og en plan på forhånd.</p>" }
  ],
  stop: [
    { type: "num", q: "20.000 kr. falder 50 %. Hvad er de værd?", svar: 10000, enhed: "kr.", forkl: "10.000 kr." },
    { type: "mc", q: "'Jeg køber, fordi alle taler om den, og den er steget 80 %.' Hvilken fejl?", valg: ["Panik", "FOMO", "For lidt spredning"], ret: 1, forkl: "FOMO – frygt for at gå glip af noget." }
  ],
  sammen: [
    { type: "mc", q: "'Jeg sælger nu og køber tilbage, når krisen er overstået.'", valg: ["Markedstiming", "FOMO", "Sociale medier"], ret: 0, hint: "Han prøver at ramme det rigtige tidspunkt.", forkl: "Markedstiming (og ofte panik)." },
    { type: "mc", q: "'Jeg har alle mine penge i ét selskab, jeg tror på.'", valg: ["Panik", "For lidt spredning", "Timing"], ret: 1, hint: "Tænk på lektion 03.", forkl: "For lidt spredning." }
  ],
  selv: [
    { type: "num", q: "50.000 kr. falder 20 % og stiger derefter 25 %. Hvad er de værd?", svar: 50000, enhed: "kr.", forkl: "50.000 × 0,8 × 1,25 = 50.000 kr." },
    { type: "open", q: "Skriv din egen 'når markedet falder'-regel med mindst tre konkrete handlinger.", felt: "lang" }
  ],
  tjek: [
    { type: "mc", q: "Hvad er FOMO?", valg: ["Frygt for at gå glip af noget", "En type fond", "Et gebyr"], ret: 0, forkl: "Fear Of Missing Out." },
    { type: "mc", q: "Hvorfor er panik-salg risikabelt?", valg: ["Det koster ekstra skat", "Et midlertidigt tab bliver permanent", "Det er ulovligt"], ret: 1, forkl: "Du går glip af en eventuel genopretning." },
    { type: "mc", q: "Modgift mod markedstiming?", valg: ["Fast månedsopsparing", "Flere enkeltaktier", "Følge influencere"], ret: 0, forkl: "Fast månedsopsparing." },
    { type: "num", q: "10.000 kr. falder 50 %. Hvor mange % skal det stige for at komme tilbage?", svar: 100, enhed: "%", forkl: "5.000 → 10.000 = 100 %." },
    { type: "mc", q: "Hvilket spørgsmål bør du stille ved aktietips på sociale medier?", valg: ["Hvor mange følgere har de?", "Hvem tjener på, at jeg køber?", "Er videoen sjov?"], ret: 1, forkl: "Hvem tjener på det?" }
  ]
},
{
  id: "09", titel: "Din investeringsplan", ikon: "📋", tid: 30, plan: true,
  maal: ["Lave en skriftlig plan på én side, som du kan følge i mindst et år"],
  vis: [
    { titel: "Eksempel: Mias plan", html: "<ol class='plan'><li><b>Mål:</b> Formue om 15+ år</li><li><b>Buffer:</b> 45.000 kr. ✅</li><li><b>Beløb:</b> 2.000 kr./md. d. 1.</li><li><b>Konto:</b> Aktiesparekonto først, så frit depot</li><li><b>Fordeling:</b> 85 % global indeksfond, 15 % op til tre enkeltaktier</li><li><b>Omkostninger:</b> ÅOP under 0,5 %, højst 4 handler om året</li><li><b>Fald over 20 %:</b> sælger intet i 30 dage, fortsætter opsparing</li><li><b>Gennemgang:</b> hver januar, rebalancerer ved over 5 point afvigelse</li><li><b>Salg af enkeltaktie:</b> når grunden til købet ikke længere gælder</li></ol>" }
  ],
  stop: [], sammen: [],
  selv: [
    { type: "open", id: "p1", q: "1. Mål og tidshorisont", felt: "kort" },
    { type: "open", id: "p2", q: "2. Buffer – beløb og status", felt: "kort" },
    { type: "open", id: "p3", q: "3. Månedligt beløb og dato", felt: "kort" },
    { type: "open", id: "p4", q: "4. Konto(er) og rækkefølge", felt: "kort" },
    { type: "open", id: "p5", q: "5. Fordeling kerne/satellit", felt: "kort" },
    { type: "open", id: "p6", q: "6. Mine regler for omkostninger", felt: "kort" },
    { type: "open", id: "p7", q: "7. Bruger jeg tjeklisten for enkeltaktier?", felt: "kort" },
    { type: "open", id: "p8", q: "8. Når markedet falder, gør jeg…", felt: "lang" },
    { type: "open", id: "p9", q: "9. Hvornår gennemgår jeg planen?", felt: "kort" },
    { type: "open", id: "p10", q: "10. Hvornår sælger jeg?", felt: "kort" }
  ],
  tjek: []
},
{
  id: "10", titel: "Afsluttende test", ikon: "🏆", tid: 20, slut: true,
  maal: ["Vise at du mestrer hele forløbet (16/20 for at bestå)"],
  vis: [], stop: [], sammen: [], selv: [],
  tjek: "ALLE"   // 20 spørgsmål trækkes fra alle tidligere Tjek
}
];
