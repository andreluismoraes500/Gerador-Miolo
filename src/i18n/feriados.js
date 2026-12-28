// Feriados e datas comemorativas por país (nomes já no idioma local).
// Só feriados NACIONAIS / mais comuns; regiões e estados podem ter outros. BR continua usando as listas do projeto.
// Retorna [{ mes (0-based), dia, nome, tipo: "f" | "d" }]  ("f" = feriado, "d" = data comemorativa)
function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(ano, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
// n-ésimo dia da semana (dow 0=dom) do mês; n=-1 → o último
function nesimo(ano, mes, dow, n) {
  if (n > 0) return 1 + ((7 + dow - new Date(ano, mes, 1).getDay()) % 7) + 7 * (n - 1);
  const ult = new Date(ano, mes + 1, 0);
  return ult.getDate() - ((7 + ult.getDay() - dow) % 7);
}

const REGRAS = {
  US: (A, F, D, P, N) => {
    F(0, 1, "New Year's Day"); F(0, N(0, 1, 3), "Martin Luther King Jr. Day"); F(1, N(1, 1, 3), "Presidents' Day");
    F(4, N(4, 1, -1), "Memorial Day"); F(5, 19, "Juneteenth"); F(6, 4, "Independence Day"); F(8, N(8, 1, 1), "Labor Day");
    F(9, N(9, 1, 2), "Columbus Day"); F(10, 11, "Veterans Day"); F(10, N(10, 4, 4), "Thanksgiving"); F(11, 25, "Christmas Day");
    D(1, 14, "Valentine's Day"); D(2, 17, "St. Patrick's Day"); P(0, "Easter Sunday", "d"); D(4, N(4, 0, 2), "Mother's Day"); D(5, N(5, 0, 3), "Father's Day");
    D(9, 31, "Halloween"); D(11, 24, "Christmas Eve"); D(11, 31, "New Year's Eve");
  },
  CA: (A, F, D, P, N) => {
    F(0, 1, "New Year's Day"); P(-2, "Good Friday", "f"); P(0, "Easter Sunday", "d");
    F(4, ((d) => d)(24 - ((new Date(A, 4, 24).getDay() + 6) % 7)), "Victoria Day"); F(6, 1, "Canada Day"); D(7, N(7, 1, 1), "Civic Holiday");
    F(8, N(8, 1, 1), "Labour Day"); F(8, 30, "Truth and Reconciliation Day"); F(9, N(9, 1, 2), "Thanksgiving"); D(10, 11, "Remembrance Day");
    F(11, 25, "Christmas Day"); F(11, 26, "Boxing Day"); D(1, 14, "Valentine's Day"); D(4, N(4, 0, 2), "Mother's Day"); D(5, N(5, 0, 3), "Father's Day"); D(9, 31, "Halloween");
  },
  GB: (A, F, D, P, N) => {
    F(0, 1, "New Year's Day"); P(-2, "Good Friday", "f"); P(0, "Easter Sunday", "d"); P(1, "Easter Monday", "f");
    F(4, N(4, 1, 1), "Early May bank holiday"); F(4, N(4, 1, -1), "Spring bank holiday"); F(7, N(7, 1, -1), "Summer bank holiday");
    F(11, 25, "Christmas Day"); F(11, 26, "Boxing Day"); D(1, 14, "Valentine's Day"); P(-21, "Mothering Sunday", "d"); D(5, N(5, 0, 3), "Father's Day");
    D(9, 31, "Halloween"); D(10, 5, "Bonfire Night"); D(11, 24, "Christmas Eve"); D(11, 31, "New Year's Eve");
  },
  AU: (A, F, D, P, N) => {
    F(0, 1, "New Year's Day"); F(0, 26, "Australia Day"); P(-2, "Good Friday", "f"); P(0, "Easter Sunday", "d"); P(1, "Easter Monday", "f");
    F(3, 25, "Anzac Day"); F(5, N(5, 1, 2), "King's Birthday"); F(11, 25, "Christmas Day"); F(11, 26, "Boxing Day");
    D(1, 14, "Valentine's Day"); D(4, N(4, 0, 2), "Mother's Day"); D(8, N(8, 0, 1), "Father's Day");
  },
  ES: (A, F, D, P, N) => {
    F(0, 1, "Año Nuevo"); F(0, 6, "Reyes Magos"); P(-2, "Viernes Santo", "f"); P(0, "Domingo de Pascua", "d"); F(4, 1, "Día del Trabajo");
    F(7, 15, "Asunción de la Virgen"); F(9, 12, "Fiesta Nacional de España"); F(10, 1, "Todos los Santos"); F(11, 6, "Día de la Constitución");
    F(11, 8, "Inmaculada Concepción"); F(11, 25, "Navidad"); D(1, 14, "San Valentín"); D(2, 19, "Día del Padre"); D(4, N(4, 0, 1), "Día de la Madre");
    D(11, 24, "Nochebuena"); D(11, 31, "Nochevieja");
  },
  MX: (A, F, D, P, N) => {
    F(0, 1, "Año Nuevo"); D(0, 6, "Día de Reyes"); F(1, N(1, 1, 1), "Día de la Constitución"); D(1, 2, "Día de la Candelaria"); F(2, N(2, 1, 3), "Natalicio de Benito Juárez");
    P(-2, "Viernes Santo", "d"); P(0, "Domingo de Pascua", "d"); F(4, 1, "Día del Trabajo"); D(4, 10, "Día de las Madres"); D(5, N(5, 0, 3), "Día del Padre");
    F(8, 16, "Día de la Independencia"); D(10, 2, "Día de Muertos"); F(10, N(10, 1, 3), "Día de la Revolución"); D(11, 12, "Virgen de Guadalupe"); D(11, 24, "Nochebuena"); F(11, 25, "Navidad");
  },
  AR: (A, F, D, P, N) => {
    F(0, 1, "Año Nuevo"); P(-48, "Carnaval", "f"); P(-47, "Carnaval", "f"); F(2, 24, "Día de la Memoria"); F(3, 2, "Día de Malvinas"); P(-2, "Viernes Santo", "f"); P(0, "Domingo de Pascua", "d");
    F(4, 1, "Día del Trabajador"); F(4, 25, "Revolución de Mayo"); F(5, 20, "Paso a la Inmortalidad de Belgrano"); D(5, N(5, 0, 3), "Día del Padre"); F(6, 9, "Día de la Independencia");
    F(7, 17, "Paso a la Inmortalidad de San Martín"); D(7, N(7, 0, 3), "Día de las Infancias"); F(9, 12, "Día de la Diversidad Cultural"); D(9, N(9, 0, 3), "Día de la Madre");
    F(10, 20, "Día de la Soberanía Nacional"); F(11, 8, "Inmaculada Concepción"); F(11, 25, "Navidad"); D(1, 14, "San Valentín");
  },
  PT: (A, F, D, P, N) => {
    F(0, 1, "Ano Novo"); P(-47, "Carnaval", "d"); P(-2, "Sexta-feira Santa", "f"); P(0, "Páscoa", "f"); F(3, 25, "Dia da Liberdade"); F(4, 1, "Dia do Trabalhador");
    P(60, "Corpo de Deus", "f"); F(5, 10, "Dia de Portugal"); F(7, 15, "Assunção de Nossa Senhora"); F(9, 5, "Implantação da República"); F(10, 1, "Todos os Santos");
    F(11, 1, "Restauração da Independência"); F(11, 8, "Imaculada Conceição"); F(11, 25, "Natal"); D(1, 14, "Dia dos Namorados"); D(2, 19, "Dia do Pai"); D(4, N(4, 0, 1), "Dia da Mãe"); D(11, 24, "Véspera de Natal");
  },
};

export function feriadosDoPais(codigo, ano) {
  const regra = REGRAS[codigo];
  if (!regra) return [];
  const lista = [];
  const F = (mes, dia, nome) => lista.push({ mes, dia, nome, tipo: "f" });
  const D = (mes, dia, nome) => lista.push({ mes, dia, nome, tipo: "d" });
  const P = (off, nome, tipo) => { const d = pascoa(ano); d.setDate(d.getDate() + off); lista.push({ mes: d.getMonth(), dia: d.getDate(), nome, tipo }); };
  const N = (mes, dow, n) => nesimo(ano, mes, dow, n);
  regra(ano, F, D, P, N);
  return lista;
}
export const temFeriados = (codigo) => !!REGRAS[codigo];
