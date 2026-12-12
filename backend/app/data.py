"""Contenus de DÉMONSTRATION (fictifs, à valider par un enseignant)."""
# compétence: (libellé, prérequis)
SKILLS = {
    "ops": ("Multiplication et division", []),
    "frac": ("Fractions", ["ops"]),
    "dec": ("Nombres décimaux", ["ops"]),
    "prop": ("Proportionnalité", ["frac", "dec"]),
    "eq": ("Équations", ["ops", "frac"]),
}

def q(id, skill, text, answer, choices=None, errors=None):
    # errors: réponse fausse -> (type d'erreur, prérequis mis en cause ou None)
    return dict(id=id, skill=skill, text=text, answer=answer, choices=choices, errors=errors or {})

QUESTIONS = [
    q("o1", "ops", "Calcule 7 × 8.", "56"),
    q("o2", "ops", "Calcule 96 ÷ 4.", "24"),
    q("f1", "frac", "Quelle fraction est égale à 3/4 ?", "6/8", ["6/8", "4/5", "3/8"],
      {"4/5": ("ajout au numérateur et au dénominateur", None)}),
    q("f2", "frac", "Calcule 1/2 + 1/4.", "3/4", ["2/6", "3/4", "1/8"],
      {"2/6": ("addition des dénominateurs", None)}),
    q("f3", "frac", "Combien font les 2/3 de 12 ?", "8", errors={"18": ("fraction inversée", None), "4": ("oubli du numérateur", None)}),
    q("d1", "dec", "Quel est le plus grand nombre ?", "2,5", ["2,45", "2,5", "2,405"],
      {"2,45": ("décimales comparées comme des entiers", None), "2,405": ("décimales comparées comme des entiers", None)}),
    q("d2", "dec", "Calcule 3,5 + 0,75.", "4,25", errors={"3,80": ("alignement des décimales", None)}),
    q("d3", "dec", "Calcule 0,4 × 10.", "4"),
    q("p1", "prop", "3 cahiers coûtent 12 DH. Combien coûtent 5 cahiers (en DH) ?", "20",
      errors={"14": ("raisonnement additif", None)}),
    q("p2", "prop", "Pour 4 personnes il faut 200 g de farine. Pour 6 personnes (en g) ?", "300",
      errors={"202": ("raisonnement additif", None)}),
    q("p3", "prop", "Les 3/5 d'une classe de 30 élèves sont des filles. Combien de filles ?", "18",
      errors={"50": ("fraction inversée", "frac"), "6": ("oubli du numérateur", "frac")}),
    q("e1", "eq", "Résous x + 7 = 12.", "5", errors={"19": ("opération non inversée", None)}),
    q("e2", "eq", "Résous 3x = 21.", "7", errors={"18": ("soustraction au lieu de division", "ops")}),
    q("e3", "eq", "Résous x/2 = 6.", "12", errors={"3": ("confusion multiplier/diviser", "frac")}),
]

# leçon: explication, autre explication, exemple, exercices (niveau 1 à 3)
LESSONS = {
    "ops": ("Diviser, c'est partager en parts égales.", "Multiplier, c'est compter des paquets identiques.",
            "4 paquets de 6 = 4 × 6 = 24, donc 24 ÷ 4 = 6.", [("6 × 7", "42"), ("72 ÷ 8", "9"), ("144 ÷ 12", "12")]),
    "frac": ("Une fraction représente des parts égales d'un tout.", "Imagine une pizza : 3/4 = 3 parts sur 4 parts égales.",
             "2/3 de 12 : 12 ÷ 3 = 4, puis 4 × 2 = 8.", [("1/2 de 10", "5"), ("3/4 de 20", "15"), ("5/6 de 42", "35")]),
    "dec": ("Après la virgule : dixièmes, puis centièmes.", "Pense aux dirhams et centimes : 2,5 DH = 2,50 DH.",
            "3,50 + 0,75 = 4,25.", [("1,2 + 0,5", "1,7"), ("4,5 - 1,25", "3,25"), ("0,25 × 8", "2")]),
    "prop": ("Les deux grandeurs sont multipliées par le même nombre.", "Trouve d'abord le prix d'un seul objet.",
             "3 cahiers : 12 DH. 1 cahier : 4 DH. 5 cahiers : 20 DH.", [("2 stylos = 6 DH. 4 stylos ?", "12"), ("5 kg = 40 DH. 3 kg ?", "24"), ("8 L pour 100 km. L pour 250 km ?", "20")]),
    "eq": ("On fait la même opération des deux côtés.", "Vois l'équation comme une balance en équilibre.",
           "3x = 21, on divise par 3 : x = 7.", [("x + 4 = 9, x = ?", "5"), ("5x = 45, x = ?", "9"), ("2x + 3 = 17, x = ?", "7")]),
}
