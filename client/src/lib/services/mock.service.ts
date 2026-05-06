// src/lib/services/mock.service.ts
export type LooseQueryResult = {
  result: {
    Proponente: {
      "Data da Venda": string;
      "Nome do Segurado": string;
      CPF: string;
      DataNascimento: string;
      Sexo: "M" | "F";
      Endereco: string;
      Numero: number;
      Complemento: string;
      Bairro: string;
      Cidade: string;
      CEP: string;
      UF: string;
      Telefone: string;
      DadosBancarios: {
        Banco: string;
        AgenciaPagto: string;
        Digito_Agencia: string;
        Conta_Pagto: string;
        Digito_Conta: string;
        Dia_Debito: string;
        MeioPagamento: string;
      };
    };
  };
};

const ufs = ["SP", "RJ", "MG", "BA", "RS", "PR", "SC", "DF", "GO", "MS"];
const nomes = [
  "NEUSA BAEZ RUIZ ZARATE",
  "MARIA JOSE SILVA",
  "JOÃO CARLOS ALMEIDA",
  "ANA PAULA SOUZA",
  "CARLOS EDUARDO PEREIRA"
];
const logradouros = ["RUA PORTINHO", "AV. BRASIL", "RUA ALEGRE", "RUA DAS FLORES", "TRAVESSA DO SOL"];
const bairros = ["JARDIM BONANÇA", "CENTRO", "VILA NOVA", "SANTO ANTONIO", "ALVORADA"];
const cidades = ["CAMPO GRANDE", "SÃO PAULO", "RIO DE JANEIRO", "BELO HORIZONTE", "SALVADOR"];

const random = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T, >(arr: T[]) => arr[random(0, arr.length - 1)];

const padLeft = (s: string, len: number) => (s + Array(len).join("0")).slice(0, len);

export const generateMockForCpf = (cpfRaw: string): LooseQueryResult => {
  const cpf = cpfRaw.replace(/\D/g, "").padStart(11, "0").slice(0, 11);
  const nome = pick(nomes);
  const logradouro = pick(logradouros);
  const bairro = pick(bairros);
  const cidade = pick(cidades);
  const uf = pick(ufs);
  const dia = String(random(1, 28)).padStart(2, "0");
  const mes = String(random(1, 12)).padStart(2, "0");
  const anoVenda = `2025-${mes}-${dia}`; // para consistência
  const birth = `${random(1940, 1995)}-${String(random(1, 12)).padStart(2, "0")}-${String(random(1, 28)).padStart(2, "0")}`;
  const telefone = `(${String(random(10, 99))})${String(random(1000, 9999))}-${String(random(1000, 9999))}`;
  
  return {
    result: {
      Proponente: {
        "Data da Venda": anoVenda,
        "Nome do Segurado": nome,
        CPF: cpf,
        DataNascimento: birth,
        Sexo: pick(["F", "M"]) as "F" | "M",
        Endereco: logradouro,
        Numero: random(1, 9999),
        Complemento: pick(["CASA", "APTO", "BLOCO A", ""]),
        Bairro: bairro,
        Cidade: cidade,
        CEP: padLeft(String(random(10000000, 99999999)), 8),
        UF: uf,
        Telefone: telefone,
        DadosBancarios: {
          Banco: padLeft(String(random(1, 999)), 3),
          AgenciaPagto: String(random(100, 9999)),
          Digito_Agencia: String(random(0, 9)),
          Conta_Pagto: String(random(1000000, 99999999)),
          Digito_Conta: String(random(0, 9)),
          Dia_Debito: String(pick(["05", "10", "15", "20", "25", "30"])),
          MeioPagamento: "CONTA CORRENTE",
        }
      }
    }
  };
};

export const fetchLooseQueryMock = async (cpf: string, delay?: number): Promise<LooseQueryResult> => {
  // simula rede + processamento
  if (!delay) {
    delay = pick([300, 500, 1000, 3000, 5000]);
  }
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.1) {
        reject(new Error("Erro interno na API"));
        return;
      }
      resolve(generateMockForCpf(cpf));
    }, delay);
  });
};
