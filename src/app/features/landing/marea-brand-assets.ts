/**
 * Official Marea Alta brand files from `Marea_Alta_Recursos/` (served as static assets).
 */
const BRAND = 'assets/images/brand';

export const MareaBrandAssets = {
  empaque: `${BRAND}/empaque.png`,
  /** Cropped lower label (traceability icons) — trace lookup magnifier */
  empaqueLabelDetail: `${BRAND}/empaque-label-detail.png`,
  /** Illustrative lot-code strip for trace lookup zoom */
  traceLabelLotStrip: `${BRAND}/trace-label-lot-strip.svg`,
  fondos: {
    tramaOlasAzul: `${BRAND}/fondos/trama-olas-azul.png`,
    tramaOlasCeleste: `${BRAND}/fondos/trama-olas-celeste.png`,
    isotipoMaAzul: `${BRAND}/fondos/isotipo-ma-azul.png`,
    heroCamaronRosado: `${BRAND}/fondos/hero-camaron-rosado.png`,
  },
  logos: {
    /** Dark/navy toolbar */
    wordmarkBlanco: `${BRAND}/logos/marea-alta-blanco-vertical.png`,
    isotipoBlanco: `${BRAND}/logos/isotipo-blanco.png`,
    /** Light backgrounds */
    wordmarkAzul: `${BRAND}/logos/marea-alta-azul-vertical.png`,
    isotipoAzul: `${BRAND}/logos/isotipo-azul.png`,
    svg: {
      wordmark1: `${BRAND}/logos/svg/Marea_Alta_1.svg`,
      isotipo1: `${BRAND}/logos/svg/Marea_Alta_Isotipo_1.svg`,
    },
  },
  sellos: {
    calidadExportacionBlanco: `${BRAND}/sellos/calidad-exportacion-blanco.png`,
    calidadExportacionAzul: `${BRAND}/sellos/calidad-exportacion-azul.png`,
    productoPremiumAzul: `${BRAND}/sellos/producto-premium-azul.png`,
  },
} as const;