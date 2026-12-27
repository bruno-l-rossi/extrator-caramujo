# Extrator Caramujo 🎚️

Extensão de Chrome que baixa o áudio ou o vídeo do YouTube já no formato do estúdio: **WAV** pro FL Studio, **MP3** de referência e **MP4** pro Final Cut.

Só funciona no Mac. Tudo roda na sua máquina.

## Como instalar

Precisa do [Homebrew](https://brew.sh).

1. [Baixe o projeto aqui](https://github.com/bruno-l-rossi/extrator-caramujo/archive/refs/heads/main.zip) e descompacte.
2. No Terminal, dentro da pasta, rode `bash servidor/instalar.sh`. No fim tem que aparecer `ffmpeg True | js True`.
3. No Chrome, abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e escolha a pasta `extensao`.

Não apague a pasta depois: o Chrome usa os arquivos dela.

## O que cada botão faz

Abra um vídeo e clique no ícone da extensão.

| Botão | Sai em | Atalho |
|---|---|---|
| Sample | WAV | Option+Shift+S |
| Referência | MP3 | Option+Shift+R |
| Vídeo | MP4 até 1080p | Option+Shift+V |

## O que mais dá pra fazer

- **Baixar vários:** clique em quantos quiser. Eles entram na fila.
- **Baixar sem abrir o vídeo:** clique com o botão direito num link do YouTube.
- **Baixar em 4K:** abra **Mais opções**.
- **Trocar as pastas** e a resolução em **Opções**.
- **Achar a fonte de um sample:** cada download fica anotado em `~/Music/@rideblan33/origens.jsonl`, com link, canal e data.

## Dúvidas comuns

**Deu erro 403.** O servidor tenta outros caminhos sozinho. Se continuar, ligue o login do Chrome em **Opções**.

**O servidor não reconhece a extensão.** Ficou uma versão antiga no Chrome. Remova e carregue a pasta `extensao` de novo.

**Aparece "servidor desatualizado".** Rode o `instalar.sh` de novo.

**Deu outro erro.** Clique em **Testar**, copie o relatório e [conte aqui](https://github.com/bruno-l-rossi/extrator-caramujo/issues/new).

---

Quer mexer no código? Veja os [detalhes técnicos](docs/detalhes-tecnicos.md) e o [histórico de versões](CHANGELOG.md).

Uso pessoal. Baixar do YouTube vai contra os termos da plataforma, e lançar música com sample pede liberação do dono.
