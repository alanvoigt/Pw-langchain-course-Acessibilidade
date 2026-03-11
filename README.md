## Servidor MCP: Elementos de Página Web

Servidor MCP simples que acessa uma URL e retorna todos os elementos do DOM da página.

### Instalação

```bash
npm install
```

### Execução local

```bash
npm run dev
```

Isso inicia o servidor MCP via stdio, pronto para ser conectado pelo Cursor ou outro cliente MCP compatível.

### Ferramenta disponível

- **get_page_elements**: recebe um objeto `{ url: string }` e retorna um JSON com:
  - `url`: URL acessada
  - `total`: número total de elementos encontrados
  - `elements`: lista com, para cada elemento:
    - `tag`: tag HTML (`div`, `a`, `button`, etc.)
    - `id`: id (se existir)
    - `classes`: classes CSS (se existirem)
    - `text`: texto visível (sem espaços extras)
    - `attributes`: mapa de todos os atributos do elemento

