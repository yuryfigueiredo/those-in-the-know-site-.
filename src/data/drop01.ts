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
    code: 'TITK-01/04',
    name: 'Símbolo — Oversized',
    material: 'algodão',
    fit: 'oversized · preta',
    weightGsm: null,
    yarnTitle: null,
    priceBRL: 249,
    utmContent: 'oversized-preta',
  },
  {
    code: 'TITK-02/04',
    name: 'Símbolo — Oversized (Claras)',
    material: 'algodão',
    fit: 'oversized · off-white & areia',
    weightGsm: null,
    yarnTitle: null,
    priceBRL: 249,
    utmContent: 'oversized-claras',
  },
  {
    code: 'TITK-03/04',
    name: 'Símbolo — Algodão Peruano',
    material: 'algodão peruano',
    fit: 'regular · branca',
    weightGsm: null,
    yarnTitle: null,
    priceBRL: 259,
    utmContent: 'peruano-branca',
  },
  {
    code: 'TITK-04/04',
    name: 'Símbolo — Algodão Peruano (Escuras)',
    material: 'algodão peruano',
    fit: 'regular · preta & marinho',
    weightGsm: null,
    yarnTitle: null,
    priceBRL: 259,
    utmContent: 'peruano-escuras',
  },
];

export function formatPrice(value: number): string {
  return `R$ ${value}`;
}
