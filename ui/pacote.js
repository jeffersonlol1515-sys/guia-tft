// No app, troca os dados que vieram na instalação pelos mais novos já baixados e conferidos.
if (window.janela?.pacote) Object.assign(window, window.janela.pacote.globais);
