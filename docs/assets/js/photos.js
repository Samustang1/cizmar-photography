/*
  INSTAGRAM: sem vlož odkaz na svoj Instagram, napríklad "https://www.instagram.com/tvojnick/".
  Kým je prázdny, odkazy na Instagram sa na webe nezobrazia.
*/
window.INSTAGRAM = "";

/*
  Zoznam fotiek v sekcii Práca.
  Vlastnú fotku nahraj do assets/img/ a do "src" napíš napríklad "assets/img/auto-01.jpg".
  type: exterier | interier | motorsport | detail
  featured: true = fotka sa ukáže aj na úvodnej stránke
  shape: wide (2 stĺpce) | tall alebo third (1 stĺpec)
  Dočasne sú tu ukážkové fotky z Unsplash, nie sú moje.
*/
const U = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=82`;

window.PHOTOS = [
  { src: U("1553440569-bcc63803a83d", 1600), alt: "Červený Mercedes-AMG na lesnej ceste", featured: true, title: "Mercedes-AMG", place: "Lesná cesta", type: "exterier", shape: "wide" },
  { src: U("1550355291-bbee04a92027", 1200), alt: "Detail prednej časti červeného auta", featured: true, title: "Predný nárazník", place: "Červené auto", type: "detail", shape: "tall" },
  { src: U("1503736334956-4c8f8e92946d", 1600), alt: "Žlté pretekárske Ferrari v pohybe", featured: true, title: "Ferrari", place: "Trať", type: "motorsport", shape: "third" },
  { src: U("1544636331-e26879cd4d9b", 1600), alt: "Predná časť Bugatti v noci", featured: true, title: "Bugatti", place: "Noc", type: "exterier", shape: "third" },
  { src: U("1542282088-fe8426682b8f", 1200), alt: "Modré svetlo prednej časti Audi v garáži", featured: true, title: "Audi", place: "Garáž", type: "detail", shape: "third" },
  { src: U("1580273916550-e323be2ae537", 1200), alt: "Šedé BMW M4 pri západe slnka", title: "BMW M4", place: "Západ slnka", type: "detail", shape: "tall" },
  { src: U("1494976388531-d1058494cdd8", 1600), alt: "Ford Mustang z prednej časti na asfalte", title: "Ford Mustang", place: "Asfalt", type: "motorsport", shape: "wide" },
  { src: U("1503376780353-7e6692767b70", 1600), alt: "Čierne Porsche Panamera na diaľnici", title: "Porsche Panamera", place: "Diaľnica", type: "exterier", shape: "wide" },
  { src: U("1494905998402-395d579af36f", 1600), alt: "Čierny Ford Mustang v teplom svetle", title: "Ford Mustang", place: "Zlatá hodina", type: "exterier", shape: "tall" }
];
