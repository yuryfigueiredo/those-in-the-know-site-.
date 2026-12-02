export interface Piece {
  code: string;
  name: string;
  material: string;
  fit: string;
  weightGsm: number | null;
  yarnTitle: string | null;
  priceBRL: number;
  utmContent: string;
}

// weightGsm / yarnTitle: preencher com a ficha técnica real da Reserva INK.
// null renderiza como "—" na placa; nunca inventar valores.
export const DROP01: Piece[] = [
  {
    code: 'TITK-01/03',
    name: 'Peça 01',
    material: 'algodão peruano',
    fit: 'oversized',
    weightGsm: null,
    yarnTitle: null,
    priceBRL: 249,
    utmContent: 'peca01',
  },
  {
    code: 'TITK-02/03',
    name: 'Peça 02',
    material: 'algodão peruano',
    fit: 'oversized',
    weightGsm: null,
    yarnTitle: null,
    priceBRL: 249,
    utmContent: 'peca02',
  },
  {
    code: 'TITK-03/03',
    name: 'Peça 03',
    material: 'algodão peruano',
    fit: 'oversized',
    weightGsm: null,
    yarnTitle: null,
    priceBRL: 249,
    utmContent: 'peca03',
  },
];

export function formatPrice(value: number): string {
  return `R$ ${value}`;
}