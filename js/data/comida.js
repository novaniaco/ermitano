// Menú para una persona con trabajo físico, sin microondas durante el día. Cantidades orientativas.
const m = (desayuno, colacion, almuerzo, merienda, cena) => ({ desayuno, colacion, almuerzo, merienda, cena });
export const MENU = {
  1: m('3 huevos revueltos, 2 panes, 1 guineo y café con leche', 'Sánduche de queso, 1 guineo y 1 puñado de maní (30 g)', 'Pollo con arroz, menestra y ensalada', '1 vaso de leche con 4 cucharadas de avena', 'Arroz (1½ tazas), atún (1 lata) y tomate con cebolla'),
  2: m('Avena en leche (1 vaso y medio) con guineo, y 2 huevos', '2 panes con maní molido y 1 mandarina', 'Seco de pollo o carne con arroz y ensalada', '1 guineo y 1 puñado de maní en el trabajo', 'Lentejas (1 taza) con arroz y 1 huevo'),
  3: m('Tigrillo: 1 verde majado, 2 huevos y queso, con café con leche', 'Tostado con chochos (1 taza) y 1 fruta', 'Pescado con arroz, patacones y ensalada', 'Yogur con 4 cucharadas de avena', 'Pollo (1 presa) con papas (2 medianas) y verduras'),
  4: m('3 huevos, 2 panes con queso y 1 fruta', 'Sánduche de huevo duro y 1 guineo. Cómelo temprano', 'Menestra con carne, arroz y ensalada', '1 vaso de leche, 1 guineo y maní', 'Tallarín con atún (1 lata) y verduras'),
  5: m('Avena en leche con guineo y maní, y 2 huevos', 'Sánduche de queso y 1 manzana', 'Pollo con arroz y menestra', '1 vaso de leche y 1 pan', 'Arroz con huevo (2), fréjol (1 taza) y ensalada'),
  6: m('3 huevos, 2 panes y 1 fruta', 'Pan con maní molido, 1 guineo y agua', 'Plato con pollo, pescado o carne, arroz y ensalada', 'Yogur o leche, y 1 puñado de maní', 'Papas con queso, huevo y verduras'),
  0: m('Bolón de verde con queso, 2 huevos y fruta', 'Fruta y 1 puñado de maní', 'Comida en familia: proteína, arroz o papa y ensalada', 'Batido de leche, guineo, avena y maní', 'Caldo de pollo con papa y arroz'),
};
export const COMIDAS = { desayuno: 'Desayuno', colacion: 'Media mañana', almuerzo: 'Almuerzo', merienda: 'Merienda', cena: 'Cena' };
export const CAMBIOS = {
  desayuno: ['Avena, leche, guineo y 2 huevos', 'Bolón o tigrillo con 2 huevos', 'Pan con queso, 2 huevos y fruta'],
  colacion: ['Sánduche de queso y fruta', 'Tostado con chochos y fruta', 'Pan con maní molido y guineo', 'Atún de lata abre fácil con galletas saladas'],
  almuerzo: ['Pollo con arroz y menestra', 'Pescado con arroz y ensalada', 'Carne o chuleta con arroz y ensalada', 'Menestra con huevo, si no hay otra proteína'],
  merienda: ['Leche con avena', 'Yogur con fruta', 'Batido de guineo, maní y leche', 'Guineo y maní si estás fuera'],
  cena: ['Arroz con atún', 'Lentejas o fréjol con arroz y huevo', 'Pollo con papas y verduras', 'Tallarín con atún'],
};
export const RECETAS = [
  ['Batido de la huerta', '5 min', '1½ vasos de leche, 1 guineo, 4 cucharadas de avena y 2 de maní.', 'Licúa todo. Tómalo en casa; no lo lleves sin frío.'],
  ['Tigrillo', '20 min', '1 verde, 2 huevos, 40 g de queso y cebolla.', 'Cocina el verde y májalo. Sofríe la cebolla, añade el verde, los huevos y el queso.'],
  ['Lentejas para tres cenas', '45 min', '1½ tazas de lenteja, 1 papa, cebolla, ajo y zanahoria.', 'Sofríe las verduras, añade la lenteja y agua. Cocina hasta que ablande. Refrigera y consume en 3 días.'],
  ['Arroz con atún', '10 min', '1½ tazas de arroz cocido, 1 lata de atún, tomate, cebolla y limón.', 'Mezcla el atún con las verduras y sirve sobre el arroz caliente.'],
  ['Chochos con tostado', '10 min', '1 taza de chochos listos, tostado, tomate, cebolla y limón.', 'Mezcla todo menos el tostado, que va aparte para que no se ablande. Llévalo frío.'],
];
export const COMPRAS = [
  ['huevos', 'Huevos', '20 unidades'], ['leche', 'Leche', '4 litros'], ['queso', 'Queso fresco', '500 g'], ['yogur', 'Yogur', '1 litro'],
  ['pollo', 'Pollo', '1 kg'], ['atun', 'Atún', '3 latas'], ['lenteja', 'Lenteja o fréjol', '500 g'], ['mani', 'Maní sin sal', '300 g'],
  ['avena', 'Avena', '500 g'], ['pan', 'Pan', '16 unidades'], ['arroz', 'Arroz', '1,5 kg'], ['papa', 'Papa', '1,5 kg'], ['verde', 'Verde', '5 unidades'],
  ['guineo', 'Guineo', '12 unidades'], ['fruta', 'Otras frutas', '7 unidades'], ['verdura', 'Tomate, cebolla y verduras', '2 kg'], ['chochos', 'Chochos y tostado', '500 g'],
];
