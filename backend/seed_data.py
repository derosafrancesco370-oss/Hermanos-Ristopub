def d(name, price=None, description="", price_note="", section="", ingredients=None, frozen=False, variants=None):
    return {
        "name": name, "price": price, "description": description, "price_note": price_note,
        "section": section, "ingredients": ingredients or [], "frozen": frozen, "variants": variants or [],
    }


def ing(text):
    return [p.strip() for p in text.split(",") if p.strip()]


def componi_items():
    s = "Carne e Salumi"
    carne = [d("Hamburgher di scottona", 6.00, price_note="180 gr", section=s), d("Porchetta d'Ariccia", 6.00, section=s),
             d("Petto di pollo", 5.50, section=s), d("Cotoletta di pollo (Homemade)", 6.00, section=s),
             d("Bandidos", 6.00, section=s), d("Pulled pork", 6.00, section=s), d("Polpettine fritte", 6.00, section=s),
             d("Cheesesteak", 7.00, section=s), d("Carne o polpette alla genovese", 7.50, section=s),
             d("Carne o polpette al ragù", 7.50, section=s), d("Wurstel", 4.50, section=s), d("Bacon", 4.50, section=s),
             d("Mortadella", 4.50, section=s), d("Prosciutto crudo", 4.50, section=s), d("Prosciutto cotto", 4.50, section=s)]
    s = "Formaggio o Crema"
    form = [d("Provola di Agerola", 2.00, section=s), d("Fonduta di grana", 2.00, section=s),
            d("Fonduta di sottiletta", 2.00, section=s), d("Fonduta di cheddar", 2.00, section=s),
            d("Scaglie di grana", 2.00, section=s), d("Bocconcini di Bufala", 2.50, section=s),
            d("Crema di Pistacchio", 2.50, section=s)]
    s = "Contorni"
    cont = [d("Patatine fritte", 1.50, section=s), d("Patatine dolci", 2.50, section=s, frozen=True),
            d("Patate al forno", 2.00, section=s), d("Melanzane arrostite", 1.50, section=s),
            d("Zucchine arrostite", 1.50, section=s), d("Melanzane a funghetto", 2.00, section=s),
            d("Friarielli", 2.00, section=s), d("Parmigiana rossa", 2.50, section=s),
            d("Parmigiana bianca", 2.50, section=s), d("Funghi in padella", 2.00, section=s),
            d("Cipolla caramellata", 2.00, section=s), d("Uova", 1.00, section=s), d("Rucola", 1.00, section=s),
            d("Insalata", 1.00, section=s), d("Pomodori all'insalata", 1.00, section=s), d("Crocchè", 2.50, section=s)]
    s = "Creme e Salse"
    creme = [d("Crema di pistacchio", 2.50, section=s), d("Crema Hot Hermanos", 2.00, section=s),
             d("Crema friarielli", 2.00, section=s), d("Salsa Andalouse", 2.00, section=s)]
    s = "Aggiunte Carni e Salumi"
    agg = [d("Porchetta", 5.00, section=s), d("Pulled pork", 5.00, section=s), d("Hamburgher", 5.00, section=s),
           d("Salsiccia", 4.00, section=s), d("Polpettine fritte", 4.00, section=s), d("Bacon", 2.00, section=s),
           d("Mortadella", 2.00, section=s), d("Prosciutto cotto", 2.00, section=s), d("Prosciutto crudo", 3.00, section=s)]
    return carne + form + cont + creme + agg


SEED = [
    {"name": "Antipasti", "layout": "cards", "note": "", "dishes": [
        d("Paccheri Hermanos", 7.50, "Paccheri ripieni con una gustosa farcitura, preparati secondo la ricetta dello chef", "3 pz"),
        d("Mais Sfizioso", 7.50, "Mais cremoso con prosciutto cotto, burro e formaggio fuso accompagnato da pane croccante"),
        d("Bruschetta Classica", 4.00, "Pane tostato e croccante, condito con datterini e aromi", "2 pz"),
        d("Bruschetta Hermanos", 9.00, "• Porchetta - Friarielli - Fonduta di grana\n• Lardo di patanegra e tarallo sbriciolato\n• Datterini e Crema di pistacchio", "3 pz"),
        d("Prosciutto crudo e Bocconcini di Bufala", 10.00, "Prosciutto selezionato accompagnato da bocconcini di bufala"),
        d("Fagioli alla Messicana", 8.00, "Fagioli dal gusto deciso, con salsiccia, pomodoro e note speziate"),
        d("Parmigiana Rossa", 8.00, "Parmigiana di melanzane secondo la tradizione napoletana"),
        d("Tagliere Hermanos", 22.00, "Misto di salumi e formaggi selezionati", "x 2"),
    ]},
    {"name": "Fritti", "layout": "cards", "note": "", "dishes": [
        d("Crocchè", 3.00, "Croccante fuori, morbido dentro, con tutto il gusto delle patate fresche"),
        d("Crocchè Blanco", 5.00, "Cuore cremoso con bacon croccante e fonduta di cheddar"),
        d("Crocchè Rojo", 5.50, "Il gusto della parmigiana rossa incontra la cremosità della provola"),
        d("Crocchè Lejenda", 5.50, "Mortadella, crema di pistacchio e fonduta di Grana: un mix irresistibile"),
        d("Fiore di zucca", 4.50, "Delicato fiore in pastella dorata, dal cuore morbido e saporito", "2 pz"),
        d("Frittatina Classica", 3.50, "Besciamella, macinato di manzo, piselli e formaggio, avvolti in una panatura croccante."),
        d("Frittatina Cacio e Pepe", 4.00, "Cremosa frittatina con pecorino, grana e una decisa nota di pepe nero."),
        d("Frittatina Salsiccia e Friarielli", 4.00, "Cremosa e filante, con il gusto deciso della salsiccia e dei friarielli saltati in padella"),
        d("Frittatina dello Chef", 6.00, "Una frittatina dal ripieno speciale, ideata dallo chef per sorprendere a ogni morso."),
        d("Bandidos", 7.00, "Straccetti di pollo croccanti e dorati, dal gusto irresistibile", "6 pz", frozen=True),
        d("Anelli di cipolla", 5.00, "Cipolla avvolta in una panatura croccante", "6 pz", frozen=True),
        d("Pepite di pollo", 5.00, "Bocconcini di pollo teneri e gustosi, ricoperti da panatura croccante", "6 pz", frozen=True),
        d("Doble Stick", 4.00, "Sfiziosi stick impanati, croccanti fuori e dal cuore morbido e aromatizzato", "2 pz", frozen=True),
        d("Alette di pollo", 5.00, "Alette di pollo saporite e dorate, perfette per chi ama i sapori intensi", "4 pz", frozen=True),
        d("Pulled Balls", 6.00, "Sfere croccanti dal cuore tenero di pulled pork impanate con cornflakes", "3 pz"),
        d("Tris di Polpette Hermanos", 8.50, "Tre irresistibili varianti: fritta, al ragù e alla genovese. Tre sapori della tradizione, tutti da gustare"),
    ]},
    {"name": "Componi le tue Patatine", "layout": "list", "note": "", "builder": True, "dishes": [
        d("Fritta stick fresca", 5.00, section="Patata"), d("Al forno", 6.00, section="Patata"),
        d("Dolce fritta", 7.00, section="Patata", frozen=True),
        d("Porchetta", 3.00, section="Carne"), d("Salsiccia", 3.00, section="Carne"), d("Pulled", 3.00, section="Carne"),
        d("Polpettine", 3.00, section="Carne"), d("Cheesesteak", 3.00, section="Carne"),
        d("Wurstel / Bacon / Mortadella", 2.00, section="Carne"),
        d("Provola di Agerola", 2.00, section="Formaggio o Crema"), d("Fonduta di grana", 2.00, section="Formaggio o Crema"),
        d("Fonduta di sottiletta", 2.00, section="Formaggio o Crema"), d("Fonduta di cheddar", 2.00, section="Formaggio o Crema"),
        d("Scaglie di grana", 2.00, section="Formaggio o Crema"), d("Bocconcini di Bufala", 3.00, section="Formaggio o Crema"),
        d("Crema di Pistacchio", 2.50, section="Formaggio o Crema"), d("Nutella", 2.00, section="Formaggio o Crema"),
    ]},
    {"name": "Primi Piatti", "layout": "cards", "note": "", "dishes": [
        d("Ziti alla Genovese", 13.00, "Ziti avvolti da una lenta e gustosa cottura di cipolle e carne, secondo la più autentica tradizione napoletana."),
        d("Mezzo pacchero allo Scarpariello", 12.00, "Mezzi paccheri con pomodorini freschi, basilico e una delicata mantecatura di formaggi, per un’esplosione di gusto e tradizione."),
        d("Mezzani alla Lardiata", 13.00, "Mezzani con lardo patanegra, pomodoro e un profumato soffritto, un piatto dal sapore intenso e genuinamente napoletano."),
        d("Pasta e patate con provola", 12.00, "La tradizione napoletana in un piatto cremoso e avvolgente, con patate, provola filante e una mantecatura irresistibile."),
        d("Pennette al sugo", 8.00, "Pennette avvolte da un classico sugo di pomodoro, preparato con semplicità e passione, come vuole la tradizione."),
        d("Primo dello Chef", 14.00, "Una proposta speciale firmata dal nostro chef, preparata con ingredienti selezionati e tutta la creatività della cucina."),
    ]},
    {"name": "Secondi", "layout": "cards", "note": "", "dishes": [
        d("Hamburgher di scottona", 13.00, "Con contorno a scelta", "200 gr"),
        d("Hamburgher di salsiccia", 10.00, "Con contorno a scelta", "200 gr"),
        d("Scaloppina di pollo al Limone o al Vino", 13.00, "Con contorno a scelta"),
        d("Porchetta di Ariccia", 11.00, "Con contorno a scelta"),
        d("Petto di pollo arrostito", 10.00, "Con contorno a scelta"),
        d("Cotoletta di pollo 'Homemade'", 10.00, "Con contorno a scelta"),
        d("Polpettine Fritte", 12.00, "Con contorno a scelta"),
        d("Contorno al piatto", 8.00),
    ]},
    {"name": "Componi Tu", "layout": "list", "note": "Panino +1,50 · Cozzetto +2,50", "builder": True,
     "base_options": [{"label": "Panino", "price": 1.50}, {"label": "Cozzetto", "price": 2.50}], "dishes": componi_items()},
    {"name": "Burger & Panini", "layout": "cards", "note": "Panino o Cozzetto (+2,00)", "dishes": [
        d("Fuego 2.0", 12.50, "Bandidos, bacon, fonduta di sottiletta, cipolla caramellata e crema Hot Hermanos", ingredients=ing("Bandidos, bacon, fonduta di sottiletta, cipolla caramellata, crema Hot Hermanos")),
        d("El Muchacho", 12.00, "Hamburgher di scottona, bacon, fonduta di cheddar e patatine", ingredients=ing("Hamburgher di scottona, bacon, fonduta di cheddar, patatine")),
        d("Gringos", 13.00, "Hamburgher di scottona, mortadella, cialda di grana, provola di agerola e crema di pistacchio", ingredients=ing("Hamburgher di scottona, mortadella, cialda di grana, provola di agerola, crema di pistacchio")),
        d("El Chapo", 10.00, "Hamburgher di salsiccia, provola e friarielli", ingredients=ing("Hamburgher di salsiccia, provola, friarielli")),
        d("Texas", 13.00, "Porchetta di ariccia, fonduta di sottiletta, provola di agerola, parmigiana rossa e patatine", ingredients=ing("Porchetta di ariccia, fonduta di sottiletta, provola di agerola, parmigiana rossa, patatine")),
        d("El Queso", 14.00, "Cheesesteak, provola di agerola, patate al forno e cipolla caramellata", ingredients=ing("Cheesesteak, provola di agerola, patate al forno, cipolla caramellata")),
        d("Hermanos", 19.00, "Doppio Hamburgher di scottona, doppia provola di agerola, doppio cheddar, doppio bacon e doppio crocchè di patate", "Doppio strato", ingredients=ing("Doppio hamburgher di scottona, doppia provola di agerola, doppio cheddar, doppio bacon, doppio crocchè di patate")),
        d("Sanchez", 13.00, "Hamburgher di scottona, prosciutto crudo, rucola, bocconcini di bufala e scaglie di grana", ingredients=ing("Hamburgher di scottona, prosciutto crudo, rucola, bocconcini di bufala, scaglie di grana")),
        d("El Pulled", 13.00, "Pulled pork, bacon, patate al forno e fonduta di cheddar", ingredients=ing("Pulled pork, bacon, patate al forno, fonduta di cheddar")),
        d("Porcellino 2.0", 14.00, "Hamburgher di scottona, prosciutto cotto, bocconcini di bufala, patatine e crocchè di patate", ingredients=ing("Hamburgher di scottona, prosciutto cotto, bocconcini di bufala, patatine, crocchè di patate")),
        d("Tigrotto", 16.00, "Hamburgher di scottona, doppio bacon, doppio cheddar e doppie patatine", "Doppio strato", ingredients=ing("Hamburgher di scottona, doppio bacon, doppio cheddar, doppie patatine")),
        d("El Crujiente", 13.00, "Cotoletta di pollo Homemade, prosciutto cotto, insalata iceberg, bocconcini di bufala e pomodoro", ingredients=ing("Cotoletta di pollo Homemade, prosciutto cotto, insalata iceberg, bocconcini di bufala, pomodoro")),
        d("El Dindondero", 13.00, "Polpettine fritte, bacon, doppia provola e parmigiana bianca", ingredients=ing("Polpettine fritte, bacon, doppia provola, parmigiana bianca")),
        d("El Genovés", 13.50, "Carne alla genovese, anelli di cipolla, provola di agerola e basilico cristallizzato", ingredients=ing("Carne alla genovese, anelli di cipolla, provola di agerola, basilico cristallizzato")),
        d("Ragù", 13.50, "Stracotto al ragù, fonduta di grana e basilico cristallizzato", ingredients=ing("Stracotto al ragù, fonduta di grana, basilico cristallizzato")),
        d("El Narcos", 14.00, "Porchetta di ariccia, cialda di grana, provola di agerola, patate al forno, cipolla caramellata e crema di pistacchio", ingredients=ing("Porchetta di ariccia, cialda di grana, provola di agerola, patate al forno, cipolla caramellata, crema di pistacchio")),
    ]},
    {"name": "Dolci", "layout": "cards", "note": "", "dishes": [
        d("Pan di Stelle", None, "Un dolce goloso e irresistibile, con crema delicata e biscotti Pan di Stelle, completato al momento con una generosa colata di Nutella."),
        d("Tiramisù", None, "Il grande classico della pasticceria italiana, con morbida crema al mascarpone, savoiardi e caffè, per un piacere senza tempo."),
        d("Sbriciolata alla Nutella", None, "Una fragrante base di pasta frolla sbriciolata, con un cuore cremoso alla Nutella, ricoperta al momento da una golosa cascata di Nutella."),
        d("Cheesecake", None, "Una delicata crema al formaggio su una base croccante di biscotto, per un dessert cremoso e irresistibilmente delicato."),
    ]},
    {"name": "Bibite", "layout": "list", "note": "", "dishes": [
        d("Acqua Ferrarelle", 2.50, price_note="0,50 cl"), d("Acqua Electa", 2.50, price_note="0,50 cl"),
        d("Coca Cola", 3.00), d("Coca Cola Vetro", 3.00), d("Fanta", 3.00), d("Sprite", 3.00),
    ]},
    {"name": "Birre", "layout": "list", "note": "", "dishes": [
        d("Ichnusa non filtrata", 4.00, section="Birre in bottiglia"), d("Leffe Blonde", 5.00, section="Birre in bottiglia"),
        d("Leffe Rouge", 5.00, section="Birre in bottiglia"), d("Ceres", 4.00, section="Birre in bottiglia"),
        d("Iron Strong Ale", 5.00, price_note="8,5%", section="Birre Special \"Artigianali\""),
        d("Celting Fang IPA", 5.00, price_note="6,5%", section="Birre Special \"Artigianali\""),
        d("Hapstring PILS", 5.00, price_note="5,2%", section="Birre Special \"Artigianali\""),
        d("Nastro Azzurro", None, section="Birre alla spina", variants=[{"label": "0,20 cl", "price": 4.00}, {"label": "0,40 cl", "price": 6.00}]),
        d("San Benoit Ambrée", None, section="Birre alla spina", variants=[{"label": "0,30 cl", "price": 5.00}, {"label": "0,50 cl", "price": 7.00}]),
    ]},
]
