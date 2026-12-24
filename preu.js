// Càlcul del preu. Sense DOM, perquè es pugui provar amb Node (preu.test.js).
(function (arrel) {
  const cents = (x) => Math.round((x + Number.EPSILON) * 100) / 100;

  // Arrodoneix sempre cap amunt al múltiple de `pas` (0 = cèntims exactes).
  function amunt(x, pas) {
    if (!(pas > 0)) return cents(x);
    return cents(Math.ceil(cents(x) / pas - 1e-9) * pas);
  }

  function calculaPreu(peca, cfg) {
    const { grams, preuKg, hores, minutsFeina, extres, peces, amic } = peca;

    const material = cents((grams / 1000) * preuKg);
    const electricitat = cents((cfg.watts / 1000) * hores * cfg.preuKwh);
    const costHoraMaquina =
      (cfg.vidaHores > 0 ? cfg.preuImpressora / cfg.vidaHores : 0) + cfg.mantenimentHora;
    const maquina = cents(hores * costHoraMaquina);
    const fallades = cents((material + electricitat + maquina) * (cfg.fallades / 100));
    const cobraFeina = !amic || cfg.feinaAmics;
    const feina = cobraFeina ? cents((minutsFeina / 60) * cfg.preuHora) : 0;
    const cost = cents(material + electricitat + maquina + fallades + feina + extres);

    const marge = amic ? cfg.margeAmics : cfg.marge;
    const comissioPct = amic ? 0 : Math.min(cfg.comissio, 90);
    const buit = grams <= 0 && hores <= 0 && minutsFeina <= 0 && extres <= 0;
    const objectiu = (cost * (1 + marge / 100)) / (1 - comissioPct / 100);
    const minim = amic ? 0 : cfg.minim;
    const preu = buit ? 0 : amunt(Math.max(objectiu, minim), cfg.arrodoniment);
    const comissio = cents(preu * (comissioPct / 100));

    return {
      material, electricitat, costHoraMaquina, maquina, fallades, feina, extres, cost,
      marge, comissio, preu,
      benefici: cents(preu - cost - comissio),
      aplicaMinim: !buit && minim > objectiu,
      perPeca: peces > 0 ? cents(preu / peces) : preu,
    };
  }

  arrel.calculaPreu = calculaPreu;
  if (typeof module !== "undefined") module.exports = { calculaPreu };
})(typeof window !== "undefined" ? window : globalThis);
