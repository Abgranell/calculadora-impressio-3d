const test = require("node:test");
const assert = require("node:assert/strict");
const { calculaPreu } = require("./preu.js");

const cfg = {
  watts: 200, preuKwh: 0.25, preuImpressora: 599, vidaHores: 5000, mantenimentHora: 0.05,
  fallades: 10, preuHora: 12, marge: 40, margeAmics: 0, feinaAmics: false,
  comissio: 0, minim: 5, arrodoniment: 0.5,
};
const peca = { grams: 100, preuKg: 22.99, hores: 4, minutsFeina: 10, extres: 0, peces: 1, amic: false };

test("client: cost, feina, benefici i arrodoniment", () => {
  const r = calculaPreu(peca, cfg);
  assert.equal(r.material, 2.3);
  assert.equal(r.electricitat, 0.2);
  assert.equal(r.maquina, 0.68);
  assert.equal(r.fallades, 0.32);
  assert.equal(r.feina, 2);
  assert.equal(r.cost, 5.5);
  assert.equal(r.preu, 8); // 7,70 cap amunt
});
test("amic: només cobreix el cost, sense feina ni benefici", () => {
  const r = calculaPreu({ ...peca, amic: true }, cfg);
  assert.equal(r.feina, 0);
  assert.equal(r.cost, 3.5);
  assert.equal(r.preu, 3.5);
});
test("el mínim s'aplica a clients i no a amics", () => {
  const petita = { ...peca, grams: 5, hores: 0.3, minutsFeina: 0 };
  assert.equal(calculaPreu(petita, cfg).preu, 5);
  assert.equal(calculaPreu(petita, cfg).aplicaMinim, true);
  assert.equal(calculaPreu({ ...petita, amic: true }, cfg).preu, 0.5);
});
test("la comissió no es menja el benefici", () => {
  const r = calculaPreu(peca, { ...cfg, comissio: 10, arrodoniment: 0 });
  assert.ok(Math.abs(r.benefici - 2.2) < 0.02);
});
test("les parts sumen exactament el preu", () => {
  for (let g = 1; g < 900; g += 37) {
    const r = calculaPreu({ ...peca, grams: g, hores: g / 23, extres: 1.35 }, { ...cfg, comissio: 7 });
    const suma = r.material + r.electricitat + r.maquina + r.fallades + r.feina + r.extres + r.comissio + r.benefici;
    assert.ok(Math.abs(suma - r.preu) < 1e-6);
  }
});
test("tot buit dona 0; preu per peça", () => {
  assert.equal(calculaPreu({ ...peca, grams: 0, hores: 0, minutsFeina: 0 }, cfg).preu, 0);
  assert.equal(calculaPreu({ ...peca, peces: 4 }, cfg).perPeca, 2);
});
