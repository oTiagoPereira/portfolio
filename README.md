#  Minimalist & Modern Portfolio

Um portfólio de alta performance, minimalista e focado em experiência do usuário, desenvolvido com as tecnologias mais modernas do ecossistema React/Next.js.


##  Funcionalidades

-  **Internacionalização (i18n):** Suporte completo para Português (PT) e Inglês (EN) usando `next-intl`.
-  **Tema Dark/Light:** Integração perfeita com `next-themes` e cores baseadas no sistema.
-  **Animações Fluidas:** Experiência imersiva com `framer-motion` e `lucide-react`.
-  **Integração com GitHub API:** Exibição automática de repositórios em destaque diretamente do seu perfil.
-  **Formulário de Contato:** Sistema funcional de envio de e-mails via API do **Resend** com templates HTML estilizados.
-  **Performance:** Score otimizado no Lighthouse, utilizando fontes locais e carregamento sob demanda.
-  **Totalmente Responsivo:** Design adaptável para qualquer dispositivo.

##  Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router)
- **Linguagem:** [TypeScript](https://www.typescriptlang.org/)
- **Estilização:** [Tailwind CSS](https://tailwindcss.com/)
- **Componentes UI:** [Shadcn/UI](https://ui.shadcn.com/)
- **Animações:** [Framer Motion](https://www.framer.com/motion/)
- **E-mails:** [Resend](https://resend.com/)
- **Validação:** [Zod](https://zod.dev/)

##  Como iniciar

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/oTiagoPereira/portfolio.git
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz e adicione:
   ```env
   RESEND_API_KEY=re_sua_chave
   CONTACT_EMAIL=seu-email@dominio.com
   GITHUB_TOKEN=seu_token_github (opcional para aumentar limite de rate limit)
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=sua_site_key (captcha; vazio = desligado em desenvolvimento)
   TURNSTILE_SECRET_KEY=sua_secret_key (captcha; obrigatória em produção na Vercel)
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

5. **Rode os testes:**
   ```bash
   npm test
   ```

##  Deploy (Vercel)

1. Em **Settings → Environment Variables**, cadastre `RESEND_API_KEY`, `CONTACT_EMAIL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` e, opcionalmente, `GITHUB_TOKEN`.
2. Faça um novo deploy sempre que alterar `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, pois ela é embutida no build.
3. Em **Firewall → Configure → New Rule**, crie o limite de envios do formulário:
   - **If:** Request Path, Equals, `/api/contact`
   - **Then:** Rate Limit, Fixed Window, 10 minutos, 20 requisições, chave IP, ação 429
   - O limite é folgado porque a regra conta também as tentativas com erro; o código bloqueia após 5 envios válidos.
   - Salve e clique em **Review Changes → Publish**.

###  Email do domínio

- `contact@otiagopereira.dev` é o endereço público e precisa do **Email Routing** da Cloudflare ativo, encaminhando para a caixa pessoal.
- `CONTACT_EMAIL` é a caixa pessoal: recebe as mensagens do formulário e não aparece no site.
- O formulário recusa como remetente qualquer endereço `@otiagopereira.dev` e o próprio `CONTACT_EMAIL`.
- No DNS, mantenha o SPF criado pelo Email Routing (só pode haver um) e o DMARC `v=DMARC1; p=reject;` em `_dmarc`. Antes de enviar emails pelo domínio, configure SPF e DKIM do provedor.

##  Estrutura do Projeto

- `/src/app/[locale]`: Rotas e layouts internacionalizados.
- `/src/components`: Componentes reutilizáveis de interface.
- `/src/sections`: Seções principais da página (Hero, Projetos, Contato, etc).
- `/src/data`: Configurações centrais do portfólio (textos, links e filtros).
- `/messages`: Arquivos de tradução (JSON).

##  Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---
Desenvolvido por [Tiago Pereira](https://otiagopereira.dev)
