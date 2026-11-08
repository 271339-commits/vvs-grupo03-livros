// Regras de negócio em FUNÇÕES PURAS: recebem valores e devolvem valores (ou lançam ErroNegocio).
// Não acessam banco nem HTTP. Por isso são testadas diretamente, sem mock.
const { ErroNegocio } = require('./erros');

const REGEX_ISBN = /^[0-9]{13}$/;
const MIN_TEXTO = 2;
const MAX_TEXTO = 150;
const MODOS_BUSCA = ['prefixo', 'contem'];
const LIMITE_PADRAO = 20;
const LIMITE_MAXIMO = 60;

// "7" -> 7. Lança 400 se não for um inteiro positivo.
function validarId(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) throw new ErroNegocio(400, 'ID inválido');
  return n;
}

// Regra de formato: 13 dígitos; pontuação é removida (ex.: 978-85-333-0227-3)
function normalizarIsbn(valor) {
  return valor.replace(/\D/g, '');
}

// Confere os 3 campos. Devolve os dados prontos para gravar (texto sem espaços nas pontas, isbn normalizado)
// ou lança 400 com TODOS os problemas encontrados na mensagem.
function validarDados(dados) {
  const { titulo, isbn, generoId } = dados || {};
  const erros = [];

  if (typeof titulo !== 'string' || titulo.trim().length < MIN_TEXTO || titulo.trim().length > MAX_TEXTO) {
    erros.push(`Campo titulo deve ter entre ${MIN_TEXTO} e ${MAX_TEXTO} caracteres`);
  }
  const isbnNormalizado = typeof isbn === 'string' ? normalizarIsbn(isbn) : '';
  if (!REGEX_ISBN.test(isbnNormalizado)) {
    erros.push('Campo isbn inválido');
  }
  if (!Number.isInteger(generoId) || generoId <= 0) {
    erros.push('Campo generoId deve ser um inteiro positivo');
  }
  if (erros.length > 0) throw new ErroNegocio(400, erros.join('; '));

  return { titulo: titulo.trim(), isbn: isbnNormalizado, generoId };
}

// Monta o padrão do LIKE: prefixo -> "Ab%", contem -> "%Ab%". Lança 400 se o modo não existir.
function montarPadrao(termo, modo) {
  if (!MODOS_BUSCA.includes(modo)) {
    throw new ErroNegocio(400, `Modo de busca inválido. Use: ${MODOS_BUSCA.join(' ou ')}`);
  }
  const t = String(termo).trim();
  return modo === 'prefixo' ? `${t}%` : `%${t}%`;
}

// "10" -> 10. Lança 400 se não for inteiro entre 1 e LIMITE_MAXIMO.
function validarLimite(limite) {
  const lim = Number(limite);
  if (!Number.isInteger(lim) || lim < 1 || lim > LIMITE_MAXIMO) {
    throw new ErroNegocio(400, `Limite deve ser um inteiro entre 1 e ${LIMITE_MAXIMO}`);
  }
  return lim;
}

module.exports = {
  validarId, normalizarIsbn, validarDados, montarPadrao, validarLimite,
  MIN_TEXTO, MAX_TEXTO, LIMITE_PADRAO, LIMITE_MAXIMO,
};
