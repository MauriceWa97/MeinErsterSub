#!/usr/bin/env python3
"""Erzeugt src/data/produktdaten.json aus den recherchierten Werten.
Nährwerte: offizielles PDF "Nährwertinformationen November 2026" (Deutschland).
Allergene: offizielles PDF "Allergeninformationen" Stand 10.2026.
Preise: geschätzte Richtwerte (Drittanbieter-Preisübersichten, gerundet / eigene Schätzung).
"""
import json, sys

HEUTE = "2026-12-10"
Q_NW = "subway-naehrwerte-2026-11"
Q_AL = "subway-allergene-2026-10"
Q_MENU = "subway-speisekarte-2026-12"
Q_P1 = "preise-subwaypreise-2026-05"
Q_P2 = "preise-essenspreise-2026-10"
Q_EIGEN = "eigene-einschaetzung"

def nw(p, kcal, fett, ges, kh, zu, ei, salz):
    return dict(portionG=p, kcal=kcal, fett=fett, gesFett=ges, kh=kh, zucker=zu, eiweiss=ei, salz=salz)

def al(enth=(), spuren=(), details=None, status="bekannt"):
    d = dict(status=status, enthalten=list(enth), spuren=list(spuren), quelle=Q_AL if status == "bekannt" else None)
    if details: d["details"] = details
    if d["quelle"] is None: del d["quelle"]
    return d

UNBEKANNT = dict(status="unbekannt", enthalten=[], spuren=[])

def gp(w=0, s=0, c=0, f=0, h=0, sch=0, r=0):
    return dict(wuerzig=w, suess=s, cremig=c, frisch=f, herzhaft=h, scharf=sch, rauchig=r)

def preis(w, hinweis=None):
    d = {"wert": w}
    if hinweis: d["hinweis"] = hinweis
    return d

artikel = []

def add(**k):
    base = dict(passtZu=[], quellen=[Q_NW, Q_AL], aktualisiert=HEUTE, aktiv=True, verfuegbarkeit="regulaer",
                schaerfe=0, vergleich="", konsistenz="", geschmack="", gruppe=None)
    base.update(k)
    if base.get("gruppe") is None: base.pop("gruppe")
    artikel.append(base)

# ---------------- BROT ----------------
B = "brot"
add(id="brot-italian", name="Italian (Weißbrot)", kategorie=B,
    beschreibung="Das klassische helle Sub-Brot – der sichere Allrounder für den ersten Besuch.",
    geschmack="Mild, leicht hefig, neutral", konsistenz="Weich und fluffig, getoastet außen knusprig",
    vergleich="Wie ein weiches Baguette oder ein helles Brötchen", geschmacksprofil=gp(h=1),
    passtZu=["haupt-chicken-teriyaki", "haupt-italian-bmt", "haupt-tuna"],
    naehrwerte=nw(70,190,2.1,0,36,4.2,7,0.6), allergene=al(["gluten","soja"],details="Weizen"),
    vegetarisch="ja", vegan="unbekannt", bild=dict(motiv="brot", farbe="#E9B872", farbe2="#F6DDB0"),
    hinweis="Vegan-Status ist in der offiziellen Allergenliste nicht ausgewiesen.")
add(id="brot-sesam", name="Sesam (Weißbrot mit Sesam)", kategorie=B,
    beschreibung="Helles Brot mit Sesamkruste – bringt ein nussiges Aroma mit.",
    geschmack="Mild mit nussiger Sesamnote", konsistenz="Weich, Kruste mit leichtem Biss",
    vergleich="Wie ein Sesam-Burgerbrötchen in lang", geschmacksprofil=gp(h=1),
    passtZu=["haupt-chicken-teriyaki", "haupt-rotisserie"],
    naehrwerte=nw(75,187,4,1,29,1,8,1), allergene=al(["gluten","sesam","soja"],["schalenfruechte"],details="Weizen, Gerste"),
    vegetarisch="ja", vegan="unbekannt", bild=dict(motiv="brot", farbe="#E3AE66", farbe2="#FFF3D6"))
add(id="brot-cheese-oregano", name="Cheese Oregano (Weißbrot mit Käse & Oregano)", kategorie=B,
    beschreibung="Helles Brot mit Käse-Kräuter-Kruste. Für viele Stammgäste der Favorit.",
    geschmack="Würzig-käsig mit Oregano", konsistenz="Weich, Käsekruste wird getoastet schön kross",
    vergleich="Erinnert an Pizzabrot mit Käse überbacken", geschmacksprofil=gp(w=2,h=2,c=1),
    passtZu=["haupt-chicken-teriyaki", "haupt-italian-bmt", "haupt-philly"],
    naehrwerte=nw(81,195,3.9,1.6,30,1,9.3,0.7), allergene=al(["gluten","milch","soja"],details="Weizen"),
    vegetarisch="unbekannt", vegan="nein", bild=dict(motiv="brot", farbe="#E0A75C", farbe2="#F4C542"),
    hinweis="Enthält Käse (Milch); ob tierisches Lab verwendet wird, ist nicht angegeben.")
add(id="brot-honey-oat", name="Honey Oat (Vollkornbrot mit Honig & Haferflocken)", kategorie=B,
    beschreibung="Dunkleres Brot mit Haferflocken-Kruste und einem Hauch Honig.",
    geschmack="Leicht süßlich, kernig", konsistenz="Saftig, Haferflocken-Kruste",
    vergleich="Wie ein Haferflocken-Brötchen vom Bäcker", geschmacksprofil=gp(s=2,h=1),
    passtZu=["haupt-chicken-teriyaki", "haupt-tuna", "haupt-rotisserie"],
    naehrwerte=nw(96,235,2.6,0.5,41,9,9.5,0.5), allergene=al(["gluten","soja"],details="Weizen, Gerste, Hafer"),
    vegetarisch="ja", vegan="nein", bild=dict(motiv="brot", farbe="#C98B4A", farbe2="#EBD9B4"),
    hinweis="Enthält Honig – daher nicht vegan.")
add(id="brot-vollkorn", name="Vollkornbrot (mit Saatenmischung)", kategorie=B,
    beschreibung="Weizenvollkornbrot mit Saaten – die kernige, kalorienärmste Brotwahl.",
    geschmack="Herzhaft-kernig, leicht malzig", konsistenz="Fester, körnig",
    vergleich="Wie ein Mehrkornbrötchen", geschmacksprofil=gp(h=2),
    passtZu=["haupt-ham", "haupt-veggie-delite", "haupt-rotisserie"],
    naehrwerte=nw(76,157,0.8,0.2,27,1.4,7.5,1), allergene=al(["gluten","soja"],details="Weizen, Gerste"),
    vegetarisch="ja", vegan="unbekannt", bild=dict(motiv="brot", farbe="#A86F3D", farbe2="#D9B68A"))
add(id="brot-wrap", name="Weizenwrap (Tortilla)", kategorie=B,
    beschreibung="Weiche Weizen-Tortilla – wird beim Wrap statt Brot verwendet.",
    geschmack="Neutral", konsistenz="Weich und biegsam",
    vergleich="Wie ein Burrito- oder Dürüm-Fladen", geschmacksprofil=gp(),
    naehrwerte=nw(95,276,5.7,0.8,48,2.6,6.7,1.2), allergene=al(["gluten"],details="Weizen"),
    vegetarisch="ja", vegan="unbekannt", bild=dict(motiv="wrap", farbe="#F1D9A6", farbe2="#E2BD7A"))
add(id="brot-glutenfrei", name="Glutenfreies Brot", kategorie=B,
    beschreibung="Glutenfreie Alternative. Wird separat verpackt angeboten – aber nicht jede Filiale hat es.",
    geschmack="Mild", konsistenz="Etwas fester und krümeliger",
    vergleich="Wie glutenfreie Brötchen aus dem Supermarkt", geschmacksprofil=gp(),
    naehrwerte=nw(110,294,6.6,0.6,53,1.2,3.3,1.0), allergene=al([]),
    vegetarisch="unbekannt", vegan="unbekannt", verfuegbarkeit="filialabhaengig",
    bild=dict(motiv="brot", farbe="#D9B37A", farbe2="#F3E4C3"),
    hinweis="Laut Allergenliste ohne Hauptallergene. Kreuzkontamination in der Filiale ist trotzdem möglich – für Zöliakie keine Garantie. Nur ein Größe (ca. 15 cm) üblich.")
add(id="brot-zwiebel-salbei", name="Zwiebel-Salbei-Brot (Sage & Onion)", kategorie=B,
    beschreibung="Saisonales Festtagsbrot mit Zwiebel- und Salbei-Kruste.",
    geschmack="Würzig nach Zwiebel und Kräutern", konsistenz="Weich mit krümeliger Kruste",
    vergleich="Erinnert an Füllung vom Weihnachtsbraten", geschmacksprofil=gp(w=2,h=2),
    naehrwerte=nw(80,218,2.4,0.4,42,4.0,7.1,0.7), allergene=al(["gluten","soja"],details="Weizen"),
    vegetarisch="unbekannt", vegan="unbekannt", verfuegbarkeit="saisonal",
    bild=dict(motiv="brot", farbe="#D9A35E", farbe2="#7FA05A"))

# ---------------- HAUPTZUTATEN ----------------
H = "hauptzutat"
def haupt(id, name, gruppe, beschr, geschmack, konsistenz, vergleich, profil, einzel, ref, allerg, veg, vegan,
          preise, bild, schaerfe=0, passt=(), produktarten=("sub","wrap","salat"), verf="regulaer", hinweis=None,
          bestandteile=None, standard=None, einzel_unbekannt=False, quellen=None):
    d = dict(id=id, name=name, kategorie=H, gruppe=gruppe, beschreibung=beschr, geschmack=geschmack, konsistenz=konsistenz,
             vergleich=vergleich, geschmacksprofil=profil, schaerfe=schaerfe, passtZu=list(passt), naehrwerte=einzel,
             referenz=ref, allergene=allerg, vegetarisch=veg, vegan=vegan, preise=preise, bild=bild,
             produktarten=list(produktarten), verfuegbarkeit=verf)
    if hinweis: d["hinweis"] = hinweis
    if bestandteile: d["bestandteile"] = bestandteile
    if standard: d["standardBelag"] = standard
    if einzel_unbekannt: d["einzelwertUnbekannt"] = True
    if quellen: d["quellen"] = quellen
    else: d["quellen"] = [Q_NW, Q_AL, Q_MENU, Q_P1]
    add(**d)

def P(s15, s30, wrap, salat, potato=None, hinweis=None):
    d = {}
    for k, v in (("sub15",s15),("sub30",s30),("wrap",wrap),("salat",salat),("potato",potato)):
        if v is not None or k != "potato":
            d[k] = preis(v, hinweis)
    return d

# Referenz: sub15, wrap, salat, potato (offizielle Standard-Zusammenstellung)
haupt("haupt-chicken-teriyaki","Chicken Teriyaki","Hähnchen",
      "Hähnchenbrustfiletstreifen in süß-würziger Teriyaki-Marinade. Der Klassiker für Einsteiger.",
      "Süßlich-würzig, leicht nach Sojasoße","Zarte, saftige Streifen","Wie Hähnchen aus der Asia-Pfanne mit Teriyaki-Soße",
      gp(w=2,s=2,h=2), nw(74,81,1.3,0.4,4.0,3.0,13,0.7),
      dict(sub15=nw(227,270,3.3,1.4,38,10,22,1.3), wrap=nw(250,372,7.1,1.2,54,7.5,20,1.9), salat=nw(293,118,1.6,0.5,10,7.7,15,0.73),
           potato=nw(412,577,24,11,56,6.0,32,1.6)),
      al(["gluten","sesam","soja"],details="Weizen"),"nein","nein",P(7.90,15.70,7.90,10.40,7.49),
      dict(motiv="streifen", farbe="#B5652B", farbe2="#7A3B12"),
      passt=["sauce-sweet-onion","brot-honey-oat","brot-cheese-oregano","kaese-scheibenkaese"], produktarten=("sub","wrap","salat","potato"))
haupt("haupt-pb-chicken-teriyaki","Plant-based Chicken Teriyaki","Vegan",
      "Vegane Soja-Streifen in veganer Teriyaki-Marinade – schmeckt erstaunlich nah am Original.",
      "Süßlich-würzig","Zart, etwas fester als Hähnchen","Wie Teriyaki-Hähnchen – nur ohne Huhn",
      gp(w=2,s=2,h=2), nw(74,100,2.3,0.5,8.1,2.4,10,1.6),
      dict(sub15=nw(227,289,4.3,1.5,42,9.4,19,2.2), wrap=nw(250,391,8.1,1.3,58,6.9,17,2.8), salat=nw(293,137,2.6,0.6,14,7.1,12,1.6),
           potato=nw(412,575,25,11,60,5.0,25,2.3)),
      al(["gluten","sesam","soja"],["sellerie","senf"],details="Weizen"),"ja","ja",P(7.90,15.70,7.90,10.40,7.49),
      dict(motiv="streifen", farbe="#A86A3A", farbe2="#6E3F1C"),
      passt=["sauce-sweet-onion","kaese-vegan-slices","sauce-garlic-herb"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Vegan laut Rezeptur; nicht geeignet bei Milch- oder Eierallergie (Kreuzkontamination).")
haupt("haupt-chicken-fajita","Chicken Fajita","Hähnchen",
      "Hähnchenbrustfiletstreifen mit mexikanischer Würzmischung.",
      "Würzig, leicht paprikalastig, kaum scharf","Zarte Streifen","Wie Fajita-Hähnchen beim Mexikaner",
      gp(w=3,h=2,sch=1), nw(56,61,0.5,0.2,1.8,0.9,12,1.1),
      dict(sub15=nw(209,250,2.6,1.2,36,8,21,1.8), wrap=nw(232,352,6.4,1.0,52,5.5,20,2.4), salat=nw(275,98,0.9,0.3,7.9,5.7,14,1.2),
           potato=nw(394,547,24,11,54,4.6,27,1.8)),
      al(["gluten"],details="Weizen"),"nein","nein",P(7.90,13.70,7.90,10.40,7.49),
      dict(motiv="streifen", farbe="#C0602F", farbe2="#8C3A16"), schaerfe=1,
      passt=["sauce-chipotle","topping-guacamole","gemuese-paprika","gemuese-mais"], produktarten=("sub","wrap","salat","potato"))
haupt("haupt-rotisserie","Rotisserie-Style Chicken / Pulled Chicken Breast","Hähnchen",
      "Zarte, gezupfte Hähnchenbruststücke – pur und vielseitig.",
      "Mild, natürlich nach Hähnchen","Zart, gezupft","Wie gezupftes Brathähnchen",
      gp(h=2), nw(56,71,2.0,0.3,0.1,0.1,12,0.5),
      dict(sub15=nw(209,260,4,1.2,34,7.1,21,1.1), wrap=nw(232,362,7.8,1.1,50,4.6,20,1.7), salat=nw(290,109,2.2,0.4,6.4,5,15,0.5),
           potato=nw(394,546,25,11,52,2.7,27,1.2)),
      al([]),"nein","nein",P(8.20,13.90,8.20,10.20,7.49),
      dict(motiv="stuecke", farbe="#E3B27A", farbe2="#B9834A"),
      passt=["sauce-garlic-herb","sauce-honey-mustard","sauce-caesar","extra-bacon"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Auf der Speisekarte meist „Rotisserie-Style Chicken“, auf der Nährwertliste auch „Pulled Chicken Breast“.")
haupt("haupt-chicken-tandoori","Chicken Tandoori","Hähnchen",
      "Hähnchenbruststreifen, mariniert mit indischen Gewürzen.",
      "Würzig-aromatisch nach Curry und Paprika, mild-scharf","Zarte Streifen","Wie Tandoori-Hähnchen beim Inder",
      gp(w=3,h=2,sch=1), nw(71,89,1.4,0.4,1.8,0.9,18,0.6),
      dict(sub15=nw(199,388,14,5.9,39,10,26,2.3), wrap=nw(258,472,17,3.7,55,7.3,23,2.6), salat=nw(315,285,19,3.5,12,8,18,1.6),
           potato=nw(394,547,24,11,55,4.5,28,1.6)),
      al(["gluten"],details="Gerste"),"nein","nein",P(8.60,13.90,8.60,10.80,7.49),
      dict(motiv="streifen", farbe="#C44E2B", farbe2="#E07B39"), schaerfe=1,
      passt=["sauce-joghurt","sauce-garlic-herb","sauce-sweet-onion","gemuese-zwiebeln"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Die offizielle Sub-Referenz entspricht der Signature-Variante „Tasty Tandoori“ (mit doppelt Käse).")
haupt("haupt-nacho-chicken","Nacho Chicken","Hähnchen",
      "Knusprige Hähnchen-Bites in Nacho-Panade.",
      "Herzhaft, leicht käsig-würzig","Außen knusprig, innen zart","Wie Chicken Nuggets mit Nacho-Kruste",
      gp(w=2,h=3), nw(18,45,2.1,0.3,3.5,0.2,2.6,0.2),
      dict(sub15=nw(233,415,17,4.3,47,8.4,19,1.9), wrap=nw(256,530,22,4.3,62,6.2,18,2.5), salat=nw(313,337,23,4.1,20,7.2,13,1.5),
           potato=nw(392,610,29,11,62,3.1,23,1.4)),
      al(["gluten"],["milch","soja"],details="Weizen"),"nein","nein",P(7.50,13.50,7.50,10.40,7.49,"Eigene Schätzung – Quellenpreis wirkte wie Aktionspreis"),
      dict(motiv="bites", farbe="#D98B2B", farbe2="#A85C14"),
      passt=["sauce-chipotle","kaese-cheddar","gemuese-jalapenos"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Einzelwert gilt für ein Bite (18 g). Die Anzahl der Bites pro Sub ist offiziell nicht angegeben – daher nur Referenzwerte nutzbar.",
      einzel_unbekannt=True)
haupt("haupt-doelicious","Dölicious Chicken","Hähnchen",
      "Doppelte Portion Döner-Style Chicken – Subways Antwort auf den Döner. Kommt mit festem Belag.",
      "Würzig wie Döner, mit Knoblauch-Joghurt-Note","Saftig, dünn geschnitten","Wie ein Döner im Sub-Format",
      gp(w=3,h=3,c=1,sch=1), None, {},
      al(["sellerie"]),"nein","nein",P(8.90,15.90,8.90,10.90,None,"Eigene Schätzung"),
      dict(motiv="doener", farbe="#B86A35", farbe2="#E8C39A"), schaerfe=1,
      passt=["sauce-doener","gemuese-jalapenos"], verf="filialabhaengig",
      standard=dict(gemuese=["gemuese-salat","gemuese-tomaten","gemuese-gewuerzgurken","gemuese-zwiebeln","gemuese-jalapenos"], saucen=["sauce-doener"]),
      einzel_unbekannt=True,
      hinweis="Laut Speisekarte mit Salat, Tomaten, Gewürzgurken, Zwiebeln, Jalapeños und Döner Sauce. In der Nährwertliste 11/2026 nicht mehr enthalten – Verfügbarkeit bitte vor Ort prüfen.")
haupt("haupt-pb-doelicious","Plant-based Dölicious Chicken","Vegan",
      "Doppelte Portion pflanzliches Döner-Style Chicken mit Garlic & Herb Sauce.",
      "Würzig wie Döner","Saftig","Wie ein veganer Döner",
      gp(w=3,h=3,sch=1), None, {},
      al(["soja","sellerie"]),"ja","unbekannt",P(8.90,15.90,8.90,10.90,None,"Eigene Schätzung"),
      dict(motiv="doener", farbe="#A9733F", farbe2="#E8C39A"), schaerfe=1,
      passt=["sauce-garlic-herb"], verf="filialabhaengig",
      standard=dict(gemuese=["gemuese-salat","gemuese-tomaten","gemuese-gewuerzgurken","gemuese-zwiebeln","gemuese-jalapenos"], saucen=["sauce-garlic-herb"]),
      einzel_unbekannt=True,
      hinweis="Speisekarte kennzeichnet es mit (V). Ob die Zutat vegan ist, ist in der Allergenliste nicht ausdrücklich angegeben. In der Nährwertliste 11/2026 nicht enthalten.")
haupt("haupt-cheesy-gouda","Cheesy Gouda Chicken","Hähnchen",
      "Neu in der Nährwertliste: Hähnchen mit einer großen Portion Gouda.",
      "Herzhaft, käsig","Zart und schmelzend","Wie ein Hähnchen-Käse-Toast",
      gp(h=3,c=2), None,
      dict(sub15=nw(292,460,16,8.3,50,10,30,1.9), wrap=nw(307,518,19,8.7,55,8.5,30,2.2), salat=nw(381,284,14,8.1,15,12,24,1.6),
           potato=nw(518,618,26,16,59,8.1,35,3.3)),
      UNBEKANNT,"nein","nein",P(8.90,15.50,8.90,10.90,7.49,"Eigene Schätzung"),
      dict(motiv="stuecke", farbe="#E8B678", farbe2="#F2C94C"),
      produktarten=("sub","wrap","salat","potato"), verf="filialabhaengig", einzel_unbekannt=True,
      hinweis="Nur in der Nährwertliste 11/2026 gefunden, nicht auf der Online-Speisekarte und nicht in der Allergenliste. Allergene daher unbekannt.")
haupt("haupt-tuna","Tuna","Fisch",
      "Thunfischcreme mit Lite Mayonnaise – cremig und beliebt.",
      "Mild, cremig, leicht salzig","Cremig-weich","Wie Thunfischsalat auf dem Brötchen",
      gp(c=3,h=2), nw(74,145,10,0.9,2.5,1.0,12,0.9),
      dict(sub15=nw(227,334,12,1.8,37,8,20,1.6), wrap=nw(250,436,16,1.6,53,5.5,19,2.1), salat=nw(293,182,10,1,8.5,5.7,14,1.0),
           potato=nw(412,620,33,11,54,3.6,27,1.6)),
      al(["eier","fisch","senf"]),"nein","nein",P(7.80,12.60,7.80,9.80,7.49),
      dict(motiv="creme", farbe="#E9DCC0", farbe2="#C9B48A"),
      passt=["gemuese-gurken","gemuese-mais","gemuese-zwiebeln","brot-honey-oat"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Die Mayonnaise ist bereits in der Thunfischcreme enthalten.")
haupt("haupt-italian-bmt","Italian B.M.T.®","Schwein",
      "Salami, Peperoni-Salami und Kochschinken – die würzige Wurst-Kombi.",
      "Herzhaft-würzig, leicht pfeffrig","Dünne Scheiben","Wie ein italienisches Salami-Schinken-Panino",
      gp(w=2,h=3,sch=1), None,
      dict(sub15=nw(217,369,16,6.4,36,7.6,21,2.3), wrap=nw(236,454,18,5.6,52,5.1,19,2.7), salat=nw(279,200,13,5,7.5,5.3,14,1.6),
           potato=nw(402,654,36,16,53,3.2,27,2.4)),
      al([]),"nein","nein",P(7.80,14.90,7.80,9.80,7.49),
      dict(motiv="scheiben", farbe="#B8333A", farbe2="#E89AA0"), schaerfe=1,
      passt=["kaese-scheibenkaese","gemuese-oliven","gemuese-jalapenos","sauce-chipotle"], produktarten=("sub","wrap","salat","potato"),
      bestandteile=["zutat-salami","zutat-peperoni","zutat-ham"],
      einzel_unbekannt=True,
      hinweis="Wie viele Scheiben je Wurstsorte in einem B.M.T. stecken, ist offiziell nicht angegeben.")
haupt("haupt-bbq-rib","BBQ Rib","Schwein",
      "Geformtes, gewürztes Schweinefleisch-Patty in rauchiger BBQ-Soße.",
      "Rauchig, süßlich, herzhaft","Saftig, fest","Wie ein McRib-artiges Rippchen-Patty",
      gp(s=2,h=3,r=3), nw(72,209,17,6.5,1.4,0.7,12,1.0),
      dict(sub15=nw(217,474,26,11,38,7.8,23,2.4), wrap=nw(240,576,30,10,53,5.3,21,3.0), salat=nw(234,271,20,7.7,7.2,4.1,14,1.5),
           potato=nw(445,756,41,18,66,26,16,1.8)),
      al(["senf"]),"nein","nein",P(7.90,13.90,7.90,9.90,7.49,"Eigene Schätzung – Quellen widersprüchlich"),
      dict(motiv="patty", farbe="#7A2E1C", farbe2="#A9471F"),
      passt=["sauce-bbq","gemuese-zwiebeln","topping-roestzwiebeln","kaese-cheddar"], produktarten=("sub","wrap","salat","potato"))
haupt("haupt-philly","Philly Beef & Cheese","Rind",
      "Zarte Rindfleischstreifen mit grüner Paprika und Zwiebeln – ideal getoastet mit Käse.",
      "Herzhaft, kräftig nach Rind","Zarte, saftige Streifen","Wie ein Philly-Cheesesteak",
      gp(w=1,h=3,c=1), nw(71,86,1.4,0.4,8.0,3.9,11,0.7),
      dict(sub15=nw(221,304,7.2,3.8,39,9.7,20,1.7), wrap=nw(244,406,11,3.7,55,7.2,19,2.2), salat=nw(287,152,5.4,3,11,7.4,14,1.1),
           potato=nw(394,547,24,11,56,4.9,25,1.4)),
      al(["gluten"],details="Gerste"),"nein","nein",P(8.70,14.20,8.70,9.90,7.49),
      dict(motiv="streifen", farbe="#6B3A24", farbe2="#4E7A3A"),
      passt=["kaese-scheibenkaese","kaese-cheddar","sauce-chipotle","brot-italian"], produktarten=("sub","wrap","salat","potato"))
haupt("haupt-beef-chili","Beef Chili","Rind",
      "Neu: würziges Rinder-Chili – serviert mit Brot, Käse, Gemüse und Soße.",
      "Würzig-tomatig, mild-scharf","Stückig, saftig","Wie Chili con Carne",
      gp(w=3,h=3,sch=1), None,
      dict(sub15=nw(241,354,8,3,48,8.6,22,4.6), wrap=nw(266,439,12,3.7,60,7,21,6.4), salat=nw(249,175,6,3,14,5.8,16,3.6),
           potato=nw(485,538,19,10,63,5.8,27,2.9)),
      al([]),"nein","nein",P(8.50,14.50,8.50,10.40,7.49,"Eigene Schätzung (neues Produkt)"),
      dict(motiv="chili", farbe="#8E2F1F", farbe2="#C2562E"), schaerfe=1, verf="neu",
      produktarten=("sub","wrap","salat","potato"), einzel_unbekannt=True,
      hinweis="Neues Produkt (11/2026). In der Allergenliste ohne Hauptallergene aufgeführt. Salz-Referenzwerte laut PDF teils auffällig – siehe Datenlücken.")
haupt("haupt-salami","Salami","Schwein",
      "Feine Salamischeiben – würzig und unkompliziert.",
      "Würzig, salzig","Dünne Scheiben","Wie Salami-Brötchen",
      gp(w=2,h=2), nw(18,73,6.3,2.3,0.6,0,3.6,0.7),
      dict(sub15=nw(169,254,7.6,3.3,35,7.1,12,1.2), wrap=nw(192,355,11,3.1,50,4.6,11,1.8), salat=nw(235,101,5.9,2.4,6.4,4.8,5.3,0.6),
           potato=nw(356,547,29,13,52,2.7,19,1.4)),
      al([]),"nein","nein",P(6.40,11.20,6.40,8.40,7.49),
      dict(motiv="scheiben", farbe="#B23A3A", farbe2="#F0A8A8"),
      passt=["kaese-scheibenkaese","gemuese-oliven","gemuese-gewuerzgurken"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Einzelwert für eine Portion à 18 g – wie viele Portionen in einem Sub stecken, ist nicht angegeben.", einzel_unbekannt=True)
haupt("haupt-ham","Ham (Kochschinken)","Schwein",
      "Klassischer Kochschinken – mild und leicht.",
      "Mild, leicht salzig","Zarte Scheiben","Wie ein Schinkenbrötchen",
      gp(h=2), nw(28,34,1,0.3,0.7,0.4,5.4,0.5),
      dict(sub15=nw(195,240,3.6,1.4,35,7.6,17,1.2), wrap=nw(218,342,7.4,1.3,51,5.1,16,1.7), salat=nw(261,88,1.9,0.6,7.1,5.3,10,0.6),
           potato=nw(380,526,24,11,53,3.2,23,1.2)),
      al([]),"nein","nein",P(6.50,11.20,6.50,8.90,7.49),
      dict(motiv="scheiben", farbe="#E59AA0", farbe2="#F7C9CC"),
      passt=["kaese-scheibenkaese","sauce-honey-mustard","gemuese-gurken"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Aus Fleischstücken zusammengefügt (laut Allergenliste). Einzelwert für 28 g – Menge pro Sub nicht angegeben.", einzel_unbekannt=True)
haupt("haupt-spicy-vegan-patty","Spicy Vegan Patty","Vegan",
      "Würziges Gemüse-Patty aus natürlichen Zutaten – die vegane Würzbombe.",
      "Würzig, leicht scharf","Außen kross, innen weich","Wie ein würziger Gemüse-Bratling",
      gp(w=3,h=2,sch=2), nw(85,169,8.8,0.8,10.2,1.6,11,1.1),
      dict(sub15=nw(238,301,9.6,1.9,44,9.2,21,1.7), wrap=nw(261,403,13,1.7,60,6.7,20,2.2), salat=nw(304,149,7.8,1.1,16,6.9,15,1.1),
           potato=nw(423,587,30,11,61,4.8,28,1.7)),
      al(["gluten","soja","sellerie"],["senf"],details="Weizen"),"ja","ja",P(7.70,12.90,7.70,9.70,7.49),
      dict(motiv="patty", farbe="#8A5A2B", farbe2="#5E8C3A"), schaerfe=2,
      passt=["sauce-garlic-herb","sauce-sweet-onion","kaese-vegan-slices","topping-guacamole"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Vegan laut Rezeptur; nicht geeignet bei Milch- oder Eierallergie (Kreuzkontamination).")
haupt("haupt-veggie-delite","Veggie Delite®","Vegetarisch",
      "Ohne Fleisch: nur Brot, Käse nach Wahl und so viel Gemüse, wie du willst.",
      "Frisch, je nach Belag","Knackig","Wie ein großer Salat im Brot",
      gp(f=3), None,
      dict(sub15=nw(165,231,5.5,3.1,35,7.4,11,0.9), wrap=nw(188,333,9.3,3,51,4.9,9.7,1.5), salat=nw(231,79,3.8,2.3,6.5,5.1,4.5,0.3),
           potato=nw(419,490,23,10,54,4.6,16,0.7)),
      al([]),"ja","ja",P(6.39,11.10,6.30,7.80,7.49),
      dict(motiv="leer", farbe="#7CB342", farbe2="#AED581"),
      passt=["kaese-frischkaese","topping-guacamole","sauce-sweet-onion"], produktarten=("sub","wrap","salat","potato"),
      hinweis="Keine Hauptzutat – vegetarisch/vegan hängt von Brot, Käse und Soßen ab. Die offizielle Referenz enthält Käse.")

# Einzel-Bestandteile (für B.M.T.-Summe, nicht direkt wählbar)
add(id="zutat-salami", name="Salami (Portion)", kategorie=H, gruppe="Bestandteil", aktiv=True,
    beschreibung="Portion Salami (Bestandteil).", geschmack="Würzig", konsistenz="Scheiben", vergleich="",
    geschmacksprofil=gp(w=2,h=2), naehrwerte=nw(18,73,6.3,2.3,0.6,0,3.6,0.7), allergene=al([]),
    vegetarisch="nein", vegan="nein", bild=dict(motiv="scheiben", farbe="#B23A3A", farbe2="#F0A8A8"), produktarten=[])
add(id="zutat-peperoni", name="Peperoni-Salami (Portion)", kategorie=H, gruppe="Bestandteil",
    beschreibung="Portion Peperoni-Salami (Bestandteil).", geschmack="Würzig-pikant", konsistenz="Scheiben", vergleich="",
    geschmacksprofil=gp(w=2,h=2,sch=1), naehrwerte=nw(18,73,6.3,2.2,0.6,0,3.6,0.7), allergene=al([]),
    vegetarisch="nein", vegan="nein", bild=dict(motiv="scheiben", farbe="#C2402E", farbe2="#F0A08A"), produktarten=[])
add(id="zutat-ham", name="Kochschinken (Portion)", kategorie=H, gruppe="Bestandteil",
    beschreibung="Portion Kochschinken (Bestandteil).", geschmack="Mild", konsistenz="Scheiben", vergleich="",
    geschmacksprofil=gp(h=2), naehrwerte=nw(28,34,1,0.3,0.7,0.4,5.4,0.5), allergene=al([]),
    vegetarisch="nein", vegan="nein", bild=dict(motiv="scheiben", farbe="#E59AA0", farbe2="#F7C9CC"), produktarten=[])

# ---------------- KÄSE ----------------
K = "kaese"
add(id="kaese-scheibenkaese", name="Scheibenkäse", kategorie=K,
    beschreibung="Die Standard-Käsescheiben (Schmelzkäse-Art). Schmilzt beim Toasten perfekt.",
    geschmack="Mild, sahnig", konsistenz="Weich, getoastet schmelzend", vergleich="Wie Burger-Käsescheiben",
    geschmacksprofil=gp(c=2,h=1), naehrwerte=nw(12,42,3.5,2.2,0.4,0.4,2.3,0.3), allergene=al(["milch"]),
    vegetarisch="unbekannt", vegan="nein", bild=dict(motiv="kaese-dreiecke", farbe="#F6C344", farbe2="#E8A818"),
    passtZu=["haupt-philly","haupt-italian-bmt","haupt-chicken-teriyaki"],
    hinweis="Ob mikrobielles oder tierisches Lab verwendet wird, ist nicht angegeben.")
add(id="kaese-cheddar", name="Cheddar", kategorie=K,
    beschreibung="Kräftiger orangefarbener Cheddar.",
    geschmack="Kräftig, leicht nussig", konsistenz="Fest, schmilzt getoastet", vergleich="Wie der Käse auf Nachos",
    geschmacksprofil=gp(w=1,h=2,c=1), naehrwerte=nw(11,46,3.8,2.3,0.0,0.0,2.8,0.2), allergene=al(["milch"]),
    vegetarisch="unbekannt", vegan="nein", bild=dict(motiv="kaese-dreiecke", farbe="#F29B30", farbe2="#D9771A"),
    passtZu=["haupt-bbq-rib","haupt-philly","haupt-nacho-chicken"])
add(id="kaese-mozzarella-emmental", name="Mozzarella-Emmental-Mix (gerieben)", kategorie=K,
    beschreibung="Geriebene Käsemischung – verteilt sich gleichmäßig und zieht getoastet Fäden.",
    geschmack="Mild bis nussig", konsistenz="Gerieben, getoastet fadenziehend", vergleich="Wie Pizzakäse",
    geschmacksprofil=gp(c=2,h=1), naehrwerte=nw(14,45,3.4,2.2,0.6,0.1,3.2,0.2), allergene=al(["milch"]),
    vegetarisch="unbekannt", vegan="nein", bild=dict(motiv="kaese-gerieben", farbe="#FBE7A1", farbe2="#F2D06B"),
    passtZu=["haupt-italian-bmt","haupt-chicken-fajita"])
add(id="kaese-frischkaese", name="Frischkäse", kategorie=K,
    beschreibung="Cremiger Frischkäse – wird gestrichen statt gelegt.",
    geschmack="Mild, leicht säuerlich", konsistenz="Cremig, streichzart", vergleich="Wie Frischkäse auf dem Bagel",
    geschmacksprofil=gp(c=3,f=1), naehrwerte=nw(14,28,2.2,1.5,0.5,0.5,1.2,0.1), allergene=al(["milch"]),
    vegetarisch="unbekannt", vegan="nein", bild=dict(motiv="kaese-creme", farbe="#FFFDF4", farbe2="#EDE6D0"),
    passtZu=["haupt-rotisserie","haupt-veggie-delite","haupt-tuna"])
add(id="kaese-vegan-slices", name="Vegan Slices", kategorie=K,
    beschreibung="Pflanzliche Käse-Alternative für vegane Subs.",
    geschmack="Mild", konsistenz="Weich, schmilzt etwas", vergleich="Wie veganer Scheibenkäse aus dem Supermarkt",
    geschmacksprofil=gp(c=1), naehrwerte=nw(10,30,2.4,2.1,1.9,0.0,0.0,0.1), allergene=al([]),
    vegetarisch="ja", vegan="ja", bild=dict(motiv="kaese-dreiecke", farbe="#FFF0B3", farbe2="#F0D97A"),
    passtZu=["haupt-spicy-vegan-patty","haupt-pb-chicken-teriyaki"],
    hinweis="Vegan laut Rezeptur; nicht geeignet bei Milchallergie (Kreuzkontamination möglich).")
add(id="kaese-gouda", name="Gouda", kategorie=K,
    beschreibung="Gouda – bei Baked Potato und einigen neuen Produkten im Einsatz.",
    geschmack="Mild-nussig", konsistenz="Weich, schmelzend", vergleich="Wie junger Gouda vom Käsebrot",
    geschmacksprofil=gp(c=2,h=1), naehrwerte=nw(30,103,8.4,5.4,0.0,0.0,6.9,0.5), allergene=al(["milch"]),
    vegetarisch="unbekannt", vegan="nein", verfuegbarkeit="filialabhaengig",
    bild=dict(motiv="kaese-dreiecke", farbe="#F7D25C", farbe2="#E0B030"),
    hinweis="Portion laut Nährwertliste 30 g. Nicht überall als freie Käsewahl angeboten.")

# ---------------- GEMÜSE & TOPPINGS ----------------
G = "gemuese"
def gem(id, name, beschr, geschmack, kons, vergl, profil, n, allerg, motiv, farbe, farbe2=None, schaerfe=0, verf="regulaer", hinweis=None, passt=()):
    d = dict(id=id, name=name, kategorie=G, beschreibung=beschr, geschmack=geschmack, konsistenz=kons, vergleich=vergl,
             geschmacksprofil=profil, naehrwerte=n, allergene=allerg, vegetarisch="ja", vegan="ja", schaerfe=schaerfe,
             bild=dict(motiv=motiv, farbe=farbe, **({"farbe2": farbe2} if farbe2 else {})), verfuegbarkeit=verf, passtZu=list(passt))
    if hinweis: d["hinweis"] = hinweis
    add(**d)
gem("gemuese-salat","Salat","Knackige Salatstreifen – fast immer mit dabei.","Frisch, neutral","Knackig","Wie Eisbergsalat",gp(f=3),nw(14,1.5,0,0,0.2,0.2,0.2,0),al([]),"salat","#7CC243","#5A9E2F")
gem("gemuese-tomaten","Tomaten","Frische Tomatenscheiben.","Fruchtig, leicht säuerlich","Saftig","Wie Tomaten auf dem Burger",gp(f=3,s=1),nw(30,5.4,0.1,0,0.8,0.8,0.3,0),al([]),"tomate","#E53935","#FF8A80")
gem("gemuese-gurken","Gurken","Frische Salatgurken-Scheiben.","Frisch, wässrig-mild","Knackig","Wie Gurke im Salat",gp(f=3),nw(18,2.7,0,0,0.6,0.3,0.1,0),al([]),"gurke","#7CB342","#DCEDC8")
gem("gemuese-paprika","Paprika","Paprikastreifen.","Mild-süßlich","Knackig","Wie Paprika-Sticks",gp(f=2,s=1),nw(12,3.0,0,0,0.5,0.3,0.1,0),al([]),"paprika","#E53935","#43A047")
gem("gemuese-zwiebeln","Rote Zwiebeln","Rote Zwiebelringe.","Würzig-scharf, leicht süß","Knackig","Wie Zwiebeln auf dem Döner",gp(w=2,f=1,s=1),nw(7,2.5,0,0,0.6,0.4,0.1,0),al([]),"zwiebel","#9C3D7A","#E1BEE7")
gem("gemuese-rucola","Rucola","Würziger Rucola-Salat.","Nussig-pfeffrig","Zart","Wie Rucola auf der Pizza",gp(w=1,f=3),nw(7,2.0,0,0,0.1,0,0.2,0),al([]),"rucola","#4E8C2E","#7CB342",verf="filialabhaengig",hinweis="Laut Nährwertliste im Sortiment, nicht in jeder Filiale an der Theke.")
gem("gemuese-jalapenos","Jalapeños","Eingelegte grüne Chili-Scheiben.","Scharf und säuerlich","Knackig","Wie die grünen Ringe auf Nachos",gp(w=2,sch=3,f=1),nw(7,0.8,0,0,0.1,0.1,0.0,0.3),al(["sulfite"]),"jalapeno","#558B2F","#9CCC65",schaerfe=3)
gem("gemuese-oliven","Oliven","Schwarze Olivenscheiben.","Salzig-herb","Weich","Wie Oliven auf der Pizza",gp(w=1,h=1),nw(3,2.9,0.3,0,0.0,0.0,0.0,0.1),al([]),"olive","#2E2E2E","#555555",hinweis="Laut Allergenliste können vereinzelt Olivenkerne zurückbleiben.")
gem("gemuese-gewuerzgurken","Gewürzgurken","Saure Gurkenscheiben.","Säuerlich-würzig","Knackig","Wie die Gurke im Burger",gp(w=1,f=2),nw(7.5,0.7,0,0,0.1,0.0,0.0,0.2),al([]),"gewuerzgurke","#689F38","#AED581")
gem("gemuese-mais","Mais","Süße Maiskörner.","Süßlich","Knackig-weich","Wie Mais aus der Dose",gp(s=2,f=1),nw(7,5.6,0.1,0,0.8,0.4,0.2,0),al([]),"mais","#FDD835","#FBC02D")
gem("gemuese-karotten","Karotten","Geraspelte Karotten.","Süßlich-frisch","Knackig","Wie Karottensalat",gp(s=1,f=2),None,al([]),"karotte","#FB8C00","#FFB74D",verf="filialabhaengig",hinweis="Nur in der Allergenliste genannt, keine Nährwerte und nicht in jeder Filiale.")
gem("gemuese-spinat","Spinat","Junge Spinatblätter.","Mild, leicht herb","Zart","Wie Babyspinat-Salat",gp(f=2),None,al([]),"rucola","#2E7D32","#66BB6A",verf="filialabhaengig",hinweis="Nur in der Allergenliste genannt, keine Nährwerte und nicht in jeder Filiale.")
# Toppings (Teil der Gemüsetheke)
gem("topping-roestzwiebeln","Röstzwiebeln","Knusprige Röstzwiebeln als Topping.","Herzhaft-röstig","Knusprig","Wie Röstzwiebeln auf dem Hotdog",gp(h=2,r=1),nw(7,41,3.0,1.0,2.9,0.6,0.3,0),al(["gluten"],details="Weizen"),"roestzwiebel","#B7792F","#8A5520",verf="filialabhaengig",hinweis="Ob Röstzwiebeln extra kosten, ist filialabhängig.")

# ---------------- SOSSEN ----------------
S = "sauce"
def sauce(id, name, beschr, geschmack, kons, vergl, profil, n, allerg, farbe, schaerfe=0, vegan="unbekannt", veg="ja", passt=(), verf="regulaer", hinweis=None):
    d = dict(id=id, name=name, kategorie=S, beschreibung=beschr, geschmack=geschmack, konsistenz=kons, vergleich=vergl,
             geschmacksprofil=profil, naehrwerte=n, allergene=allerg, vegetarisch=veg, vegan=vegan, schaerfe=schaerfe,
             bild=dict(motiv="sauce", farbe=farbe), passtZu=list(passt), verfuegbarkeit=verf)
    if hinweis: d["hinweis"] = hinweis
    add(**d)
sauce("sauce-sweet-onion","Sweet Onion","Süße Zwiebelsoße – der Liebling vieler Einsteiger.","Süß, leicht zwiebelig","Dickflüssig, glänzend","Wie eine süße Zwiebel-Barbecue-Soße",gp(s=3),nw(14,23,0.1,0,5.6,4.8,0.1,0.1),al(["senf"]),"#C68A3C",vegan="ja",passt=["haupt-chicken-teriyaki","haupt-pb-chicken-teriyaki","haupt-spicy-vegan-patty"])
sauce("sauce-chipotle","Chipotle Southwest","Rauchige, cremige Chili-Soße.","Rauchig, würzig, leicht scharf","Cremig","Wie eine rauchige Chili-Mayo",gp(w=2,c=2,sch=1,r=2),nw(14,62,6.3,0.5,1.3,0.8,0.1,0.2),al(["eier","senf"]),"#E07A3F",schaerfe=1,vegan="nein",passt=["haupt-chicken-fajita","haupt-philly","haupt-italian-bmt"])
sauce("sauce-xspicy-chipotle","X-spicy Chipotle","Die extra scharfe Variante – nur für Mutige.","Scharf, rauchig","Cremig","Wie Chili-Mayo mit ordentlich Feuer",gp(w=2,c=2,sch=3,r=2),nw(14,60,6.1,0.5,1.1,0.7,0.2,0.3),al(["senf"]),"#C8402A",schaerfe=3,vegan="ja",passt=["haupt-rotisserie","haupt-spicy-vegan-patty"])
sauce("sauce-honey-mustard","Honey & Wholegrain Mustard","Honig-Senf-Soße mit ganzen Senfkörnern.","Süß-würzig, mild senfig","Cremig mit Körnchen","Wie Honig-Senf-Dressing",gp(s=2,w=1,c=1),nw(14,29,1.9,0.1,2.7,2.3,0.3,0.2),al(["senf"]),"#D4A72C",vegan="unbekannt",passt=["haupt-ham","haupt-rotisserie"])
sauce("sauce-lite-mayo","Lite Mayonnaise","Leichte Mayonnaise (35 % Fett).","Mild, cremig","Cremig","Wie Mayo – nur leichter",gp(c=3),nw(14,46,4.9,0.3,0.6,0.6,0,0.2),al(["eier","senf"]),"#FFF6D8",vegan="nein",passt=["haupt-tuna","haupt-ham"])
sauce("sauce-joghurt","Joghurt-Soße","Frische Joghurt-Soße.","Frisch, leicht säuerlich","Cremig, flüssiger","Wie Tzatziki ohne Gurke",gp(f=2,c=2),nw(14,18,1.4,0,1.3,0.6,0.1,0.2),al(["milch"]),"#F7F7F2",vegan="nein",passt=["haupt-chicken-tandoori","haupt-spicy-vegan-patty"])
sauce("sauce-garlic-herb","Garlic & Herb","Knoblauch-Kräuter-Soße (vegan).","Knoblauchig, kräutrig","Cremig","Wie eine Knoblauchsoße vom Döner – nur vegan",gp(w=2,c=2),nw(14,22,0.2,0,4.9,4.2,0,0.1),al([]),"#EDEBD7",vegan="ja",passt=["haupt-rotisserie","haupt-pb-doelicious","haupt-chicken-tandoori"])
sauce("sauce-bbq","BBQ-Soße","Rauchige Barbecue-Soße (vegan).","Rauchig, süß","Dickflüssig","Wie Grill-Soße",gp(s=2,r=3),nw(14,21,0,0,4.9,4.2,0.1,0.4),al(["senf"]),"#6D2B17",vegan="ja",passt=["haupt-bbq-rib","haupt-rotisserie"])
sauce("sauce-caesar","Caesar","Käse-Knoblauch-Soße nach Caesar-Art.","Würzig, käsig, knoblauchig","Cremig","Wie Caesar-Salad-Dressing",gp(w=2,c=3,h=1),nw(14,50,4.8,0.5,1.2,0.7,0.4,0.3),al(["eier","milch","soja"]),"#EFE3C2",vegan="nein",passt=["haupt-rotisserie","haupt-chicken-teriyaki"])
sauce("sauce-doener","Döner-Soße","Würzige Joghurt-Soße im Döner-Stil.","Würzig, knoblauchig","Cremig","Wie die weiße Soße beim Döner",gp(w=2,c=2),nw(14,33,2.6,0.3,1.8,0.9,0.2,0.4),al(["milch"]),"#F3EEE0",vegan="nein",passt=["haupt-doelicious"],verf="filialabhaengig",
      hinweis="Nährwert aus der Liste 03/2026 (in 11/2026 nicht mehr aufgeführt).")
sauce("sauce-ketchup","Ketchup","Tomatenketchup.","Süß-tomatig","Dickflüssig","Wie Pommes-Ketchup",gp(s=2),nw(14,18,0,0,4,3.2,0,0.4),al([]),"#C62828",vegan="unbekannt",verf="filialabhaengig")
sauce("sauce-balsamico","Balsamico-Essig","Ein Spritzer dunkler Essig.","Säuerlich-fruchtig","Flüssig","Wie Balsamico im Salat",gp(f=2,s=1),nw(3.5,1,0,0,0,0,0,0),al(["sulfite"]),"#3E2723",vegan="ja")
sauce("sauce-olivenoel","Olivenöl","Ein Schuss Olivenöl.","Mild-fruchtig","Flüssig","Wie Öl im Salat",gp(f=1),nw(3.5,32,3.5,0.4,0,0,0,0),al([]),"#C0CA33",vegan="ja")
sauce("sauce-cranberry","Cranberry-Soße","Fruchtige Cranberry-Soße (saisonal).","Fruchtig-süß","Dickflüssig","Wie Preiselbeeren zum Braten",gp(s=3,f=1),nw(14,15,0,0,3.6,2.9,0.1,0),al([]),"#8E1B3A",vegan="unbekannt",verf="saisonal")
# Döner Sauce: Nährwert aus März-PDF
for a in artikel:
    if a["id"] == "sauce-doener":
        a["quellen"] = ["subway-naehrwerte-2026-03", Q_AL]

# ---------------- GEWÜRZE ----------------
add(id="gewuerz-salz", name="Meersalz", kategorie="gewuerz", beschreibung="Eine Prise Meersalz zum Schluss.",
    geschmack="Salzig", konsistenz="Körnig", vergleich="Wie Salz aus dem Streuer", geschmacksprofil=gp(w=1),
    naehrwerte=None, allergene=al([]), vegetarisch="ja", vegan="ja", bild=dict(motiv="salz", farbe="#ECEFF1"),
    hinweis="Keine Nährwertangabe – Salzmenge nicht berechenbar.")
add(id="gewuerz-pfeffer", name="Pfeffer", kategorie="gewuerz", beschreibung="Frisch gemahlener Pfeffer.",
    geschmack="Pfeffrig-würzig", konsistenz="Fein", vergleich="Wie Pfeffer aus der Mühle", geschmacksprofil=gp(w=2,sch=1),
    naehrwerte=None, allergene=al([]), vegetarisch="ja", vegan="ja", schaerfe=1, bild=dict(motiv="pfeffer", farbe="#37474F"),
    hinweis="Laut Allergenliste „Meersalz / Pfefferkörner“. Weitere Gewürze (z. B. Oregano) sind offiziell nicht gelistet.")

# ---------------- EXTRAS ----------------
E = "extra"
add(id="extra-doppelt-fleisch", name="Doppelte Portion Hauptzutat", kategorie=E,
    beschreibung="Die doppelte Menge Fleisch bzw. Hauptzutat – für den großen Hunger.",
    geschmack="Mehr vom Guten", konsistenz="—", vergleich="Wie ein doppelter Burger",
    geschmacksprofil=gp(h=1), naehrwerte=None, allergene=dict(status="bekannt", enthalten=[], spuren=[], details="wie Hauptzutat"),
    vegetarisch="unbekannt", vegan="unbekannt", aufpreis=dict(p15=2.50, p30=5.00, hinweis="Richtwert; 30 cm eigene Hochrechnung"),
    bild=dict(motiv="plus", farbe="#00843D"), quellen=[Q_P2, Q_MENU],
    hinweis="Nährwerte werden aus der Hauptzutat verdoppelt, sofern ein Einzelwert vorliegt. Allergene wie die Hauptzutat.")
add(id="extra-kaese", name="Extra Käse (doppelt)", kategorie=E,
    beschreibung="Eine zweite Portion deines gewählten Käses – wie bei vielen Signature-Subs („doppelt Scheibenkäse“).",
    geschmack="Käsiger", konsistenz="—", vergleich="Wie Extra-Käse auf der Pizza",
    geschmacksprofil=gp(c=1,h=1), naehrwerte=None, allergene=dict(status="bekannt", enthalten=[], spuren=[], details="wie gewählter Käse"),
    vegetarisch="unbekannt", vegan="unbekannt", aufpreis=dict(p15=1.00, p30=2.00, hinweis="Richtwert; 30 cm eigene Hochrechnung"),
    bild=dict(motiv="kaese-dreiecke", farbe="#F6C344", farbe2="#E8A818"), quellen=[Q_P2, Q_MENU],
    hinweis="Nährwerte: gewählter Käse wird verdoppelt.")
add(id="extra-bacon", name="Bacon", kategorie=E,
    beschreibung="Knuspriger Speck als Extra.", geschmack="Rauchig, salzig", konsistenz="Knusprig",
    vergleich="Wie Frühstücksspeck", geschmacksprofil=gp(h=3,r=2), naehrwerte=nw(9,37,2.8,1.0,0.2,0.3,3.0,0.3),
    allergene=al([]), vegetarisch="nein", vegan="nein", aufpreis=dict(p15=1.50, p30=3.00, hinweis="Richtwert; 30 cm eigene Hochrechnung"),
    bild=dict(motiv="bacon", farbe="#B5452F", farbe2="#F2C9A0"), quellen=[Q_NW, Q_AL, Q_P2])
add(id="topping-guacamole", name="Guacamole", kategorie=E,
    beschreibung="Cremige Avocado-Creme.", geschmack="Cremig, frisch, leicht zitronig", konsistenz="Cremig",
    vergleich="Wie Guacamole zu Nachos", geschmacksprofil=gp(c=3,f=2), naehrwerte=nw(35,24,6.0,0.3,0.9,0.4,0.7,0.2),
    allergene=al([]), vegetarisch="ja", vegan="ja", aufpreis=dict(p15=1.50, p30=3.00, hinweis="Richtwert (Quelle: „Avocado“); 30 cm eigene Hochrechnung"),
    bild=dict(motiv="sauce", farbe="#7CB342"), quellen=[Q_NW, Q_AL, Q_P2], passtZu=["haupt-chicken-fajita","haupt-spicy-vegan-patty"],
    hinweis="Laut Nährwertliste 35 g, 24 kcal bei 6,0 g Fett – diese Angaben passen rechnerisch nicht zusammen (siehe Datenlücken).")
add(id="topping-nachos", name="Nachos (Doritos® Nacho Cheese)", kategorie=E,
    beschreibung="Knusprige Nacho-Chips direkt in den Sub – wie beim Signature „Fiesta Fajita“.",
    geschmack="Käsig-würzig", konsistenz="Knusprig", vergleich="Wie Doritos im Sandwich",
    geschmacksprofil=gp(w=2,h=2), naehrwerte=nw(12,60,3.1,0.4,6.9,0.3,0.8,0.1),
    allergene=al(["gluten","milch"],["soja"],details="Weizen"), vegetarisch="unbekannt", vegan="nein",
    aufpreis=dict(p15=0.80, p30=1.60, hinweis="Eigene Schätzung – kein Preis in den Quellen"),
    bild=dict(motiv="nachos", farbe="#F2A93B", farbe2="#E07A1F"), quellen=[Q_NW, Q_AL, Q_MENU, Q_EIGEN])

# ---------------- SNACKS & BEILAGEN ----------------
SN = "snack"
def snack(id, name, beschr, geschmack, kons, vergl, n, allerg, preiswert, motiv, farbe, farbe2=None, veg="unbekannt", vegan="unbekannt", preis_h=None, verf="regulaer", hinweis=None, profil=None, schaerfe=0, quellen=None):
    d = dict(id=id, name=name, kategorie=SN, beschreibung=beschr, geschmack=geschmack, konsistenz=kons, vergleich=vergl,
             geschmacksprofil=profil or gp(h=2), naehrwerte=n, allergene=allerg, vegetarisch=veg, vegan=vegan,
             preis=preis(preiswert, preis_h), bild=dict(motiv=motiv, farbe=farbe, **({"farbe2": farbe2} if farbe2 else {})),
             verfuegbarkeit=verf, schaerfe=schaerfe, quellen=quellen or [Q_NW, Q_AL, Q_MENU])
    if hinweis: d["hinweis"] = hinweis
    add(**d)
snack("snack-lays-salted","Lay's Chips Salted","Kartoffelchips mit Salz (Tüte).","Salzig","Knusprig","Klassische Chips",nw(28,148,9.4,0.7,14,0.1,1.7,0.4),al([]),1.79,"chips","#F7D417","#D9A400",veg="ja",vegan="unbekannt",preis_h="Eigene Schätzung")
snack("snack-lays-paprika","Lay's Chips Paprika","Kartoffelchips mit Paprika-Geschmack.","Würzig-paprikalastig","Knusprig","Paprika-Chips",nw(28,146,8.8,0.7,14,0.7,1.7,0.4),al(["gluten","milch","soja"],details="Weizen"),1.79,"chips","#E53935","#B71C1C",veg="unbekannt",vegan="nein",preis_h="Eigene Schätzung")
snack("snack-doritos-nacho","Doritos Nacho Cheese","Maischips mit Käsegeschmack.","Käsig-würzig","Knusprig","Nacho-Chips",nw(44,220,11,1.5,26,1.2,2.9,0.5),al(["gluten","milch"],["soja"],details="Weizen"),1.99,"chips","#F57C00","#E65100",vegan="nein",preis_h="Eigene Schätzung")
snack("snack-doritos-chili","Doritos Sweet Chili Pepper","Maischips mit süß-scharfem Paprika-Geschmack.","Süß-scharf","Knusprig","Sweet-Chili-Chips",nw(44,219,11,1.4,26,2.3,2.9,0.5),al(["gluten","soja"],details="Weizen"),1.99,"chips","#7B1FA2","#4A148C",preis_h="Eigene Schätzung",schaerfe=1)
snack("snack-waffle-fries","Waffle Fries (Medium)","Gewürzte Waffel-Pommes.","Herzhaft gewürzt","Außen knusprig, innen weich","Wie Pommes im Gitter-Look",nw(100,184,8.2,1.1,23,0.3,2.8,0.9),al(["gluten"],details="Weizen"),2.99,"fries","#F2B63D","#D99520",veg="unbekannt",preis_h="Eigene Schätzung",verf="filialabhaengig",hinweis="Nährwert für 100 g; die Portionsgröße „Medium“ ist nicht angegeben.")
snack("snack-nacho-bites-6","Nacho Chicken Bites (6 Stück)","6 knusprige Hähnchen-Bites in Nacho-Panade. Dip gegen Aufpreis.","Herzhaft-würzig","Knusprig","Wie Chicken Nuggets",nw(108,270,12.6,1.8,21,1.2,15.6,1.2),al(["gluten"],["milch","soja"],details="Weizen"),4.99,"bites","#D98B2B","#A85C14",veg="nein",vegan="nein",preis_h="Eigene Schätzung",hinweis="Nährwerte = 6 × offizieller Wert pro Bite (18 g). Auch als 4er und 9er erhältlich.")
snack("snack-mozz-bites-5","Mozzarella & Cheddar Bites (5 Stück)","5 panierte Käse-Bites mit Dip nach Wahl.","Käsig","Außen knusprig, innen fadenziehend","Wie Mozzarella-Sticks",nw(75,255,15,6.1,19,1,11,1.3),al(["gluten","milch"],details="Weizen"),3.99,"bites","#F5C24B","#E09A1F",veg="unbekannt",vegan="nein",preis_h="Eigene Schätzung",verf="filialabhaengig",hinweis="Nährwert ohne Dip.")
snack("snack-dipper-triple-cheese","Triple Cheese Footlong Dipper","Gegrillter Wrap mit Mozzarella-Emmental-Mix und Scheibenkäse, mit Dip.","Käsig","Knusprig gegrillt","Wie eine Käse-Quesadilla",nw(148,453,19,9.5,49,3.3,18,2.1),UNBEKANNT,3.40,"wrap","#F1D9A6","#F6C344",veg="unbekannt",vegan="nein",verf="filialabhaengig",quellen=[Q_NW, Q_MENU, Q_P1],hinweis="Nicht in der Allergenliste aufgeführt – Allergene unbekannt (enthält laut Beschreibung Weizen und Käse).")
snack("snack-dipper-peperoni","Peperoni-Salami & Cheese Footlong Dipper","Gegrillter Wrap mit Peperoni-Salami und Scheibenkäse, mit Dip.","Würzig-käsig","Knusprig gegrillt","Wie eine Salami-Quesadilla",nw(138,433,19,7.6,49,3.4,15,2.5),UNBEKANNT,3.40,"wrap","#F1D9A6","#C2402E",veg="nein",vegan="nein",verf="filialabhaengig",quellen=[Q_NW, Q_MENU, Q_P1],hinweis="Nicht in der Allergenliste aufgeführt – Allergene unbekannt.")
snack("snack-buddyfruits","BuddyFruits Fruchtmousse","Fruchtpüree im Quetschbeutel (90 g).","Fruchtig-süß","Püriert","Wie Apfelmus zum Trinken",nw(90,56,0.0,0.0,12,11,0,0),al([]),1.79,"pouch","#E53935","#FFCDD2",veg="ja",vegan="unbekannt",preis_h="Eigene Schätzung",profil=gp(s=2,f=2),
      hinweis="Nährwert-Spalten im offiziellen PDF bei Getränken teils verschoben – Werte plausibilisiert (siehe Datenlücken).")

# ---------------- COOKIES ----------------
C = "cookie"
def cookie(id, name, beschr, geschmack, n, allerg, motiv_farbe, chip_farbe, vegan="nein", verf="regulaer", hinweis=None, preiswert=1.49):
    d = dict(id=id, name=name, kategorie=C, beschreibung=beschr, geschmack=geschmack, konsistenz="Außen leicht knusprig, innen weich",
             vergleich="Wie ein amerikanischer Soft-Cookie", geschmacksprofil=gp(s=3), naehrwerte=n, allergene=allerg,
             vegetarisch="unbekannt", vegan=vegan, preis=preis(preiswert), bild=dict(motiv="cookie", farbe=motiv_farbe, farbe2=chip_farbe),
             verfuegbarkeit=verf, quellen=[Q_NW, Q_AL, Q_MENU, Q_P2])
    if hinweis: d["hinweis"] = hinweis
    add(**d)
SP_N = ["schalenfruechte"]
cookie("cookie-chocolate-chunk","Chocolate Chunk Cookie","Der Klassiker mit Schokostücken.","Süß, schokoladig",nw(45,214,10,5.1,28,16,2.3,0.3),al(["gluten","eier","milch","soja"],SP_N,details="Weizen"),"#D9A35E","#4E2A12")
cookie("cookie-double-chocolate","Double Chocolate Cookie (vegan)","Dunkler Schoko-Cookie mit Schokostücken – vegan.","Sehr schokoladig",nw(45,209,9.5,5.4,27,18,2.3,0.4),al(["gluten","soja"],["eier","milch","schalenfruechte"],details="Weizen"),"#4E2A12","#2B160A",vegan="ja",hinweis="Vegan laut Rezeptur; kann Spuren von Ei und Milch enthalten.")
cookie("cookie-rainbow","Chocolate Chip mit Rainbow Candy Cookie","Mit bunten Schoko-Linsen.","Süß, schokoladig",nw(45,214,9.8,5,28,18,2.2,0.1),al(["gluten","eier","milch","soja"],SP_N,details="Weizen"),"#E3B06A","#E53935")
cookie("cookie-macadamia","White Chip Macadamia Nut Cookie","Mit weißer Schokolade und Macadamianüssen.","Süß, nussig, vanillig",nw(45,215,10,5.1,27,16,2.3,0.4),al(["gluten","eier","milch","soja","schalenfruechte"],details="Weizen; Macadamianuss"),"#E8C48A","#FFF8E1")
cookie("cookie-raspberry-cheesecake","Raspberry Cheesecake Cookie","Mit Himbeer- und Cheesecake-Stückchen.","Fruchtig-süß, cremig",nw(45,208,9.6,5.4,27,16,2.5,0.3),al(["gluten","eier","milch","soja"],SP_N,details="Weizen, Hafer"),"#E7B98A","#C2185B")
cookie("cookie-salted-caramel","Salted Caramel Brownie Cookie","Schokoladiger Brownie-Cookie mit Karamellstückchen.","Schokoladig, karamellig",None,al(["gluten","eier","milch"],["soja","schalenfruechte"],details="Weizen, Hafer"),"#5D3417","#D9A35E",hinweis="Keine Nährwerte in der Liste 11/2026.")
cookie("cookie-pumpkin","Pumpkin Spiced Cookie","Herbst-Cookie mit Pumpkin Spice und Schokostückchen.","Würzig-süß nach Zimt",nw(45,194,8.3,4,26.9,16.6,2.29,0.2),al(["gluten","eier","soja"],["milch","schalenfruechte"],details="Weizen, Hafer"),"#D98A3D","#4E2A12",verf="saisonal")
cookie("cookie-matcha","Matcha & White Chip Cookie","Mit Matcha-Geschmack und weißer Schokolade.","Süß mit leicht herber Matcha-Note",nw(45,193,7.9,4.2,27.4,16,2.4,0.3),al(["gluten","eier","milch","soja"],SP_N,details="Weizen, Gerste, Hafer"),"#9CBF5A","#FFF8E1",verf="saisonal")
cookie("cookie-brookie","Brookie Cookie Cup","Brownie im Cookie-Becher – innen fudgy.","Sehr schokoladig",nw(56,266,13,6.2,28,20,2.7,None),al(["gluten","eier","milch","soja"],SP_N,details="Weizen, Gerste, Hafer"),"#5D3417","#3B1F0D",verf="saisonal",
       hinweis="Salzwert im PDF (13,5 g) offensichtlich fehlerhaft – als unbekannt erfasst.", preiswert=2.49)
cookie("cookie-hazelnut","Chocolate Hazelnut Cookie","Schoko-Cookie mit Haselnuss.","Schokoladig-nussig",nw(48,223,10.2,4.7,29.9,18.4,2.2,0.3),al(["gluten","milch","soja"],["eier","schalenfruechte"],details="Weizen, Hafer; Haselnuss (Spuren)"),"#6D4122","#C9A26B",verf="saisonal")
cookie("cookie-filled","Chocolate Filled Cookie","Cookie mit Schokoladenfüllung.","Schokoladig",nw(45,195,8.8,3.8,25,16,1.9,0.2),al(["gluten","eier","milch","soja"],SP_N,details="Weizen, Hafer, Dinkel"),"#C98B4A","#3B1F0D",verf="saisonal")
cookie("cookie-oreo-cup","Oreo® Cookie Cup","Kakao-Keksbecher mit Vanillecreme und Oreo-Stückchen.","Schokoladig-vanillig",None,al(["gluten","milch","soja"],["eier","schalenfruechte"],details="Weizen, Hafer"),"#2B2B2B","#FFFFFF",verf="saisonal",hinweis="Keine Nährwerte in der Liste 11/2026.",preiswert=2.49)
cookie("cookie-mini-caramel","Mini Chocolate Chip Cookies mit Karamell-Dip","8 Mini-Cookies mit Karamell-Dip.","Süß, karamellig",nw(126,532,21,11,79,48,4.8,0.8),al(["gluten","eier","milch","soja"],SP_N,details="Weizen; Karamellsoße: Milch"),"#D9A35E","#B8742A",verf="saisonal",preiswert=3.49)

# ---------------- GETRÄNKE ----------------
D = "getraenk"
def drink(id, name, beschr, n, allerg, preiswert, farbe, motiv="flasche", veg="ja", vegan="unbekannt", hinweis=None, profil=None, verf="regulaer", preis_h=None):
    d = dict(id=id, name=name, kategorie=D, beschreibung=beschr, geschmack="", konsistenz="Flüssig", vergleich="",
             geschmacksprofil=profil or gp(s=2), naehrwerte=n, allergene=allerg, vegetarisch=veg, vegan=vegan,
             preis=preis(preiswert, preis_h), bild=dict(motiv=motiv, farbe=farbe), verfuegbarkeit=verf, quellen=[Q_NW, Q_AL, Q_MENU, Q_P2])
    if hinweis: d["hinweis"] = hinweis
    add(**d)
SPALT = "Im offiziellen PDF stehen die Zuckerwerte bei Getränken teils in den Fett-Spalten. Kohlenhydrate/Zucker hier aus kcal plausibilisiert; Fett = 0 angenommen (siehe Datenlücken)."
GET_AL = dict(status="bekannt", enthalten=[], spuren=[], quelle=Q_AL, details="Verpacktes Produkt: keine Hauptallergene gelistet")
drink("drink-pepsi","Pepsi® Regular 0,5 l","Cola mit Zucker und Süßungsmitteln.",nw(500,143,0,0,35,35,0,0),GET_AL,3.29,"#0D47A1",hinweis=SPALT)
drink("drink-pepsi-zero","Pepsi® Zero Zucker 0,5 l","Cola ohne Zucker.",nw(500,2,0,0,0,0,0,0),GET_AL,3.29,"#111111",profil=gp(s=1))
drink("drink-schwip-schwap","Schwip Schwap® 0,5 l","Cola-Orange-Mix.",nw(500,198,0,0,49,48,0,0),GET_AL,3.29,"#E65100",hinweis=SPALT)
drink("drink-schwip-schwap-zero","Schwip Schwap® Zero Zucker 0,5 l","Cola-Orange ohne Zucker.",nw(500,7,0,0,1.5,1.5,0,0),GET_AL,3.29,"#BF360C",profil=gp(s=1),hinweis=SPALT)
drink("drink-7up-zero","7UP Zero® 0,5 l","Zitrone-Limette, kalorienfrei laut Speisekarte.",None,GET_AL,3.29,"#2E7D32",profil=gp(s=1,f=2),
      hinweis="Die Nährwertliste nennt 98 kcal, die Speisekarte „kalorienfrei“ – widersprüchlich, daher als unbekannt erfasst.")
drink("drink-eistee-pfirsich","Lipton® Ice Tea Peach 0,5 l","Eistee Pfirsich.",nw(500,67,0,0,15,15,0,0.15),GET_AL,3.29,"#F9A825",hinweis=SPALT)
drink("drink-eistee-zitrone","Lipton® Ice Tea Lemon 0,5 l","Eistee Zitrone.",nw(500,66,0,0,15,15,0,0.15),GET_AL,3.29,"#FBC02D")
drink("drink-mountain-dew","Mountain Dew® 0,5 l","Zitrus-Limonade.",nw(500,253,0,0,60,60,0,0),GET_AL,3.29,"#7CB342",hinweis=SPALT)
drink("drink-wasser-classic","Adelholzener Classic 0,5 l","Mineralwasser mit Kohlensäure.",nw(500,0,0,0,0,0,0,0),GET_AL,2.49,"#4FC3F7",profil=gp(f=3),vegan="ja")
drink("drink-wasser-still","Adelholzener Still 0,5 l","Mineralwasser ohne Kohlensäure.",nw(500,0,0,0,0,0,0,0),GET_AL,2.49,"#81D4FA",profil=gp(f=3),vegan="ja")
drink("drink-capri-sun","Capri-Sun Fruit Crush Tropical 0,2 l","Fruchtsaftgetränk.",nw(200,58,0,0,13,13,0,0),GET_AL,1.79,"#FF7043",motiv="pouch",preis_h="Eigene Schätzung",hinweis=SPALT)
drink("drink-kaffee","Kaffee (medium)","Frisch gebrühter Kaffee.",None,dict(status="bekannt",enthalten=[],spuren=["milch"],quelle=Q_AL),2.49,"#4E342E",motiv="becher",profil=gp(h=1),hinweis="Keine Nährwertangaben.")
drink("drink-cappuccino","Cappuccino (medium)","Espresso mit Milchschaum.",None,al(["milch"]),2.99,"#8D6E63",motiv="becher",vegan="nein",preis_h="Eigene Schätzung",hinweis="Keine Nährwertangaben.")
drink("drink-latte","Latte Macchiato (medium)","Milch mit Espresso.",None,al(["milch"]),3.29,"#BCAAA4",motiv="becher",vegan="nein",preis_h="Eigene Schätzung",hinweis="Keine Nährwertangaben.")
drink("drink-kakao","Kakao (large)","Heiße Schokolade.",None,al(["milch"]),2.99,"#5D4037",motiv="becher",vegan="nein",preis_h="Eigene Schätzung",hinweis="Keine Nährwertangaben.")
drink("drink-tee","Tee (medium)","Heißer Tee.",None,dict(status="bekannt",enthalten=[],spuren=["milch"],quelle=Q_AL),2.29,"#A1887F",motiv="becher",profil=gp(f=1),preis_h="Eigene Schätzung",hinweis="Keine Nährwertangaben.")

# ---------------- SIGNATURE ----------------
SG = "signature"
def sig(id, name, typ, beschr, n, rezept, preise, hinweis=None, profil=None, schaerfe=0, quellen=None):
    d = dict(id=id, name=name, kategorie=SG, signatureTyp=typ, beschreibung=beschr, geschmack="", konsistenz="", vergleich="",
             geschmacksprofil=profil or gp(h=2), naehrwerte=n, allergene=dict(status="unbekannt", enthalten=[], spuren=[], details="Ergibt sich aus den Zutaten"),
             vegetarisch="nein", vegan="nein", rezept=rezept, preise=preise, bild=dict(motiv="sub", farbe="#E9B872"),
             schaerfe=schaerfe, quellen=quellen or [Q_MENU, Q_NW, Q_P1])
    if hinweis: d["hinweis"] = hinweis
    add(**d)
def R(art, brot, haupt, kaese=(), gemuese=(), saucen=(), extras=(), toasten=True):
    return dict(produktart=art, groesse=15, brotId=brot, hauptzutatId=haupt, kaeseIds=list(kaese), gemueseIds=list(gemuese),
                saucenIds=list(saucen), extraIds=list(extras), toasten=toasten)
sig("sig-fiesta-fajita","Fiesta Fajita","Sub","Chicken Fajita mit doppelt Scheibenkäse, Guacamole und Doritos Nacho Cheese, dazu Salat, Paprika, rote Zwiebeln, Mais und Chipotle Southwest.",
    nw(255,506,25,5.7,51,8.5,27,3.4), R("sub","brot-italian","haupt-chicken-fajita",["kaese-scheibenkaese"],["gemuese-salat","gemuese-paprika","gemuese-zwiebeln","gemuese-mais"],["sauce-chipotle"],["extra-kaese","topping-guacamole","topping-nachos"]),
    dict(sub15=preis(9.79),sub30=preis(17.90)), profil=gp(w=3,c=2,h=2,sch=1), schaerfe=1, hinweis="Brotsorte in der Beschreibung nicht genannt – im Konfigurator mit Italian vorbelegt.")
sig("sig-furious-chicken","Furious Chicken","Sub","Rotisserie-Style Chicken mit Waffle Fries und doppelt Scheibenkäse, dazu Salat, Gurke, Paprika, rote Zwiebeln, Jalapeños, Garlic & Herb und X-spicy Chipotle.",
    nw(270,522,23,5.7,50,7,27,3.0), R("sub","brot-italian","haupt-rotisserie",["kaese-scheibenkaese"],["gemuese-salat","gemuese-gurken","gemuese-paprika","gemuese-zwiebeln","gemuese-jalapenos"],["sauce-garlic-herb","sauce-xspicy-chipotle"],["extra-kaese"]),
    dict(sub15=preis(10.19),sub30=preis(18.90)), profil=gp(w=3,h=3,sch=3), schaerfe=3, hinweis="Die Waffle Fries im Sub sind im Konfigurator nicht abbildbar. Brotsorte nicht genannt.")
sig("sig-tasty-tandoori","Tasty Tandoori","Sub","Chicken Tandoori mit doppelt Scheibenkäse, dazu Salat, Paprika und rote Zwiebeln mit Garlic & Herb und Sweet Onion.",
    nw(199,388,14,5.9,39,10,26,2.3), R("sub","brot-italian","haupt-chicken-tandoori",["kaese-scheibenkaese"],["gemuese-salat","gemuese-paprika","gemuese-zwiebeln"],["sauce-garlic-herb","sauce-sweet-onion"],["extra-kaese"]),
    dict(sub15=preis(9.00),sub30=preis(14.60)), profil=gp(w=3,s=1,h=2,sch=1), schaerfe=1)
sig("sig-beef-texicana","Beef Texicana","Sub","Philly Beef mit Cheddar und Scheibenkäse auf Italian, dazu Salat, Tomaten, Paprika, rote Zwiebeln und Jalapeños mit Chipotle Southwest und BBQ.",
    nw(248,449,20,9.4,42,11,27,2.7), R("sub","brot-italian","haupt-philly",["kaese-cheddar","kaese-scheibenkaese"],["gemuese-salat","gemuese-tomaten","gemuese-paprika","gemuese-zwiebeln","gemuese-jalapenos"],["sauce-chipotle","sauce-bbq"]),
    dict(sub15=preis(9.50),sub30=preis(15.60)), profil=gp(w=3,h=3,sch=2,r=2), schaerfe=2)
sig("sig-philly-boss","The Philly Boss","Sub","Philly Beef mit doppelt Cheddar, dazu Rucola, Tomaten, Paprika, rote Zwiebeln und Chipotle Southwest.",
    None, R("sub","brot-italian","haupt-philly",["kaese-cheddar"],["gemuese-rucola","gemuese-tomaten","gemuese-paprika","gemuese-zwiebeln"],["sauce-chipotle"],["extra-kaese"]),
    dict(sub15=preis(8.59),sub30=preis(14.89)), profil=gp(w=2,h=3,sch=1), schaerfe=1, quellen=[Q_MENU, Q_P1], hinweis="Keine offiziellen Nährwerte in der Liste 11/2026. Brotsorte nicht genannt.")
sig("sig-bbq-master","The BBQ Master","Sub","Signature-Sub aus der Reihe „Unsere Kreationen“. Die genaue Zusammensetzung ist auf der aktuellen Online-Speisekarte nicht beschrieben.",
    nw(297,622,32,13,56,22,26,4.4), None, dict(sub15=preis(8.19),sub30=preis(14.29)), profil=gp(s=2,h=3,r=3),
    hinweis="Nur in der Nährwertliste gefunden – Rezeptur unbekannt, daher nicht in den Konfigurator übernehmbar.", quellen=[Q_NW, Q_P1])
sig("sig-chick-n-garlic","Chick'n'Garlic","Panini","Rotisserie-Style Chicken Panini mit dreifach Scheibenkäse, Zwiebeln, roter Paprika und Garlic & Herb.",
    nw(196,444,21,8.2,35,7.5,27,2.2), None, dict(sub15=preis(11.10)), profil=gp(w=2,c=2,h=2),
    hinweis="Panini werden mit eigenem Panini-Brot gepresst – nicht im Sub-Konfigurator abbildbar. Preisquelle wirkt hoch (evtl. Menüpreis).")
sig("sig-philly-supreme","Philly Supreme","Panini","Philly Beef Panini mit dreifach Scheibenkäse, roter Paprika, roten Zwiebeln und Chipotle Southwest.",
    nw(196,441,20,8.6,40,10,25,2.5), None, dict(sub15=preis(11.10)), profil=gp(w=2,c=2,h=3,sch=1), schaerfe=1,
    hinweis="Panini – nicht im Sub-Konfigurator abbildbar.")
sig("sig-smoky-beast","Smoky Beast","Panini","Rotisserie-Style Chicken Panini mit Bacon, doppelt Scheibenkäse und Frischkäse, roter Paprika, roten Zwiebeln und BBQ-Soße.",
    nw(207,421,16,8.1,40,12,29,2.5), None, dict(sub15=preis(11.40)), profil=gp(s=1,c=2,h=3,r=3),
    hinweis="Panini – nicht im Sub-Konfigurator abbildbar.")

# Bild-Defaults
for a in artikel:
    a.setdefault("bild", dict(motiv="leer", farbe="#CCCCCC"))

quellen = [
    dict(id=Q_NW, titel="Subway Deutschland – Nährwertinformationen November 2026 (PDF)", art="offiziell", stand="11/2026", abgerufen=HEUTE,
         url="https://media.subway.com/dam/urn:aaid:aem:3eb71f48-f637-454a-9f75-8e0c9a15cfa3/original/as/GermanyNutritionalInformationFullMenuC52026ADGER.pdf",
         hinweis="Verlinkt auf subway.com/de-de/menunutrition/nutrition. Werte pro Portion; 15 cm. Footlong = Werte verdoppeln (außer Salate)."),
    dict(id="subway-naehrwerte-2026-03", titel="Subway Deutschland – Nährwertinformationen März 2026 (PDF)", art="offiziell", stand="03/2026", abgerufen=HEUTE,
         url="https://www.subway.com/v1v2/assets/de-at/nutrition/documents/germany-nutritional-information-full-menu-c2-march-2026-german.pdf",
         hinweis="Nur für Produkte genutzt, die in der Liste 11/2026 fehlen (Döner Sauce)."),
    dict(id=Q_AL, titel="Subway Deutschland – Allergeninformationen, Zusatzstoffe, Verpackte Produkte (PDF)", art="offiziell", stand="10/2026", abgerufen=HEUTE,
         url="https://media.subway.com/dam/urn:aaid:aem:fb24e208-77da-4ec6-af3e-08a1088c489c/original/as/PO_A4_AZ_Komplett_2026_10_After_Dark_DE.indd.pdf"),
    dict(id=Q_MENU, titel="Subway Deutschland – Online-Speisekarte (Subs, Wraps, Salate, Beilagen, Cookies, Getränke)", art="offiziell", stand="12/2026", abgerufen=HEUTE,
         url="https://www.subway.com/de-de/menunutrition/menu", hinweis="Ohne Filialauswahl – keine Preise angezeigt."),
    dict(id=Q_P1, titel="subwaypreise.de – Preisübersicht (Drittanbieter)", art="drittanbieter", stand="05/2026", abgerufen=HEUTE,
         url="https://subwaypreise.de/", hinweis="Durchschnittspreise, nicht offiziell. Teils widersprüchlich."),
    dict(id=Q_P2, titel="essenspreise.de – Subway Preise (Drittanbieter)", art="drittanbieter", stand="10/2026", abgerufen=HEUTE,
         url="https://www.essenspreise.de/subway-preise/", hinweis="Circa-Preise; enthält auch Produkte, die in DE nicht (mehr) angeboten werden – nur für Extras, Cookies, Getränke, Menü genutzt."),
    dict(id=Q_EIGEN, titel="Eigene Einschätzung (Geschmack, Konsistenz, Vergleiche, einzelne Preise)", art="eigen", stand="12/2026", abgerufen=HEUTE, url="",
         hinweis="Subjektiv bzw. geschätzt – nicht offiziell."),
]

menue = dict(
    aufpreis15=3.29, aufpreis30=3.49, aufpreisWrap=3.29, aufpreisSalat=3.29, aufpreisPotato=3.29,
    beschreibung="Menü = dein Hauptprodukt + ein Getränk (0,5 l) + ein Cookie oder eine Tüte Chips.",
    getraenke=["drink-pepsi","drink-pepsi-zero","drink-schwip-schwap","drink-schwip-schwap-zero","drink-7up-zero","drink-eistee-pfirsich","drink-eistee-zitrone","drink-mountain-dew","drink-wasser-classic","drink-wasser-still"],
    beilagen=["cookie-chocolate-chunk","cookie-double-chocolate","cookie-rainbow","cookie-macadamia","cookie-raspberry-cheesecake","snack-lays-salted","snack-lays-paprika","snack-doritos-nacho","snack-doritos-chili"],
    hinweis="Menü-Aufpreis ist ein geschätzter Richtwert (abgeleitet aus Drittanbieter-Preisen 10/2026). Inhalt und Preis des Menüs unterscheiden sich je nach Filiale.",
)

hinweise = dict(
    naehrwertMethode="Summe der offiziellen Einzelwerte pro Portion (15 cm). Bei 30 cm werden Brot und Belag verdoppelt (offizielle Regel: Footlong = 2 × 15 cm). Fehlt ein Einzelwert, wird die Summe als unvollständig markiert.",
    salat="Für die Salatbasis (Salatmenge in der Schüssel) gibt es keinen Einzelwert. Für Salate wird daher die offizielle Standard-Referenz angezeigt; die Summe bleibt unvollständig.",
    potato="Baked Potato: Kartoffel (286 g), Butter (10 g) und doppelte Portion Käse laut Speisekarte.",
)

daten = dict(version=1, stand=HEUTE, name="Subway Deutschland – recherchiert am 10.12.2026", artikel=artikel, quellen=quellen, menue=menue, hinweise=hinweise)

# Interne Bestandteile für Baked Potato
artikel.append(dict(id="zutat-kartoffel", name="Ofenkartoffel", kategorie="brot", beschreibung="Große Ofenkartoffel – Basis der Baked Potato.",
    geschmack="Mild, buttrig", konsistenz="Innen weich und fluffig", vergleich="Wie eine Folienkartoffel", geschmacksprofil=gp(h=2),
    schaerfe=0, passtZu=[], naehrwerte=nw(286,246,1.43,0.0,49.7,1.7,7.7,0.1), allergene=al([]), vegetarisch="ja", vegan="ja",
    verfuegbarkeit="neu", quellen=[Q_NW, Q_AL, Q_MENU], aktualisiert=HEUTE, aktiv=True, bild=dict(motiv="kartoffel", farbe="#C9A06A", farbe2="#F5E6C4"),
    hinweis="Nur für Baked Potato. Laut Speisekarte mit Butter und doppelter Portion Käse."))
artikel.append(dict(id="zutat-butter", name="Butter (ungesalzen)", kategorie="extra", beschreibung="Butter auf der Baked Potato.",
    geschmack="Buttrig", konsistenz="Schmelzend", vergleich="", geschmacksprofil=gp(c=2), schaerfe=0, passtZu=[],
    naehrwerte=nw(10,74.4,8.2,5.4,0.1,0.1,0.1,0.0), allergene=al(["milch"]), vegetarisch="ja", vegan="nein",
    verfuegbarkeit="neu", quellen=[Q_NW, Q_AL], aktualisiert=HEUTE, aktiv=False, bild=dict(motiv="kaese-creme", farbe="#FFF3B0")))

# Validierung: IDs eindeutig, passtZu existiert
ids = [a["id"] for a in artikel]
assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
idset = set(ids)
for a in artikel:
    for p in a.get("passtZu", []):
        assert p in idset, (a["id"], p)
    for p in a.get("bestandteile", []) or []:
        assert p in idset
    r = a.get("rezept")
    if r:
        for k, v in r.items():
            if isinstance(v, list):
                for x in v: assert x in idset, (a["id"], x)
            elif isinstance(v, str) and k.endswith("Id"):
                assert v in idset, (a["id"], v)
for i in menue["getraenke"] + menue["beilagen"]:
    assert i in idset, i

json.dump(daten, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(artikel), "Artikel geschrieben")
