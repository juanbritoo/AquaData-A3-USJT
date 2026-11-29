export const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export const inteiro = new Intl.NumberFormat('pt-BR');
export const plural = (n, singular, pluralTexto) => `${inteiro.format(n)} ${n === 1 ? singular : pluralTexto}`;
