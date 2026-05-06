# 🚀 Guia de Instalação - Bradesco Insurance

Este guia vai te ajudar a rodar o projeto no seu PC Windows passo a passo.

## 📋 Pré-requisitos

Antes de começar, você precisa ter instalado:

1. **Python 3.13** (ou 3.11+)
   - Download: https://www.python.org/downloads/
   - ⚠️ Marque a opção "Add Python to PATH" durante a instalação

2. **Node.js 18+** (para o frontend)
   - Download: https://nodejs.org/
   - Instale a versão LTS

3. **MySQL 8.0+**
   - Download: https://dev.mysql.com/downloads/installer/
   - Ou use XAMPP: https://www.apachefriends.org/

4. **Redis** (para processamento assíncrono)
   - Download Windows: https://github.com/microsoftarchive/redis/releases
   - Ou use WSL2 com Redis
   - Ou use Docker Desktop (mais fácil)

5. **Git** (opcional, mas recomendado)
   - Download: https://git-scm.com/download/win

6. **Docker Desktop** (opcional, mas recomendado para facilitar)
   - Download: https://www.docker.com/products/docker-desktop/

---

## 🎯 Opção 1: Executar com Docker (RECOMENDADO - Mais Fácil)

Esta é a forma mais simples, pois o Docker cuida de todas as dependências.

### Passo 1: Instalar Docker Desktop

1. Baixe e instale o Docker Desktop para Windows
2. Inicie o Docker Desktop e aguarde ele inicializar completamente

### Passo 2: Configurar arquivo .env

1. Na raiz do projeto, copie o arquivo `.env.example` para `.env`:
   ```powershell
   copy .env.example .env
   ```

2. Edite o arquivo `.env` e ajuste as configurações se necessário (geralmente os valores padrão funcionam)

### Passo 3: Executar o projeto

Abra o PowerShell na pasta do projeto e execute:

```powershell
docker-compose up --build
```

Isso vai:
- Construir as imagens Docker
- Baixar dependências
- Criar os containers
- Iniciar todos os serviços

### Passo 4: Acessar a aplicação

- **Frontend/API**: http://localhost:8000
- **Admin Django**: http://localhost:8000/admin

### Comandos úteis Docker:

```powershell
# Parar os containers
docker-compose down

# Ver logs
docker-compose logs -f

# Reconstruir tudo
docker-compose up --build --force-recreate
```

---

## 🛠️ Opção 2: Executar Localmente (Sem Docker)

Se preferir rodar sem Docker, siga estes passos:

### Passo 1: Configurar MySQL

1. Instale o MySQL e crie um banco de dados:
   ```sql
   CREATE DATABASE bradesco_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Crie um usuário (ou use root):
   ```sql
   CREATE USER 'bradesco_user'@'localhost' IDENTIFIED BY 'sua_senha';
   GRANT ALL PRIVILEGES ON bradesco_db.* TO 'bradesco_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

### Passo 2: Configurar Redis

**Opção A - Usando WSL2 (Recomendado):**
```powershell
# No WSL2
sudo apt update
sudo apt install redis-server
redis-server
```

**Opção B - Usando Docker apenas para Redis:**
```powershell
docker run -d -p 6379:6379 redis:7
```

**Opção C - Instalar Redis no Windows:**
- Baixe de: https://github.com/microsoftarchive/redis/releases
- Execute `redis-server.exe`

### Passo 3: Configurar Backend (Django)

1. Abra o PowerShell na pasta do projeto

2. Crie um ambiente virtual:
   ```powershell
   python -m venv venv
   ```

3. Ative o ambiente virtual:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
   Se der erro de política de execução, execute primeiro:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

4. Instale as dependências:
   ```powershell
   pip install -r requirements.txt
   ```

5. Configure o arquivo `.env`:
   ```powershell
   copy .env.example .env
   ```
   Edite o `.env` e ajuste as credenciais do MySQL:
   ```
   DATABASE_USER=bradesco_user
   DATABASE_PASSWORD=sua_senha
   ```

6. Execute as migrations:
   ```powershell
   python manage.py migrate
   ```

7. (Opcional) Crie um superusuário para acessar o admin:
   ```powershell
   python manage.py createsuperuser
   ```

8. Popule dados iniciais (bancos, estados, cidades):
   ```powershell
   # Execute os scripts SQL na ordem:
   mysql -u bradesco_user -p bradesco_db < scripts/state_federations.sql
   mysql -u bradesco_user -p bradesco_db < scripts/banks.sql
   mysql -u bradesco_user -p bradesco_db < scripts/cities.sql
   ```

9. Colete arquivos estáticos:
   ```powershell
   python manage.py collectstatic --noinput
   ```

10. Inicie o servidor Django:
    ```powershell
    python manage.py runserver
    ```

### Passo 4: Configurar Frontend (React)

1. Abra um **novo terminal** PowerShell na pasta do projeto

2. Navegue para a pasta client:
   ```powershell
   cd client
   ```

3. Instale as dependências:
   ```powershell
   npm install
   ```

4. Inicie o servidor de desenvolvimento:
   ```powershell
   npm run dev
   ```

### Passo 5: Configurar Celery (Processamento Assíncrono)

1. Abra um **terceiro terminal** PowerShell na pasta do projeto

2. Ative o ambiente virtual novamente:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

3. Certifique-se que o Redis está rodando

4. Inicie o Celery Worker:
   ```powershell
   celery -A bradesco_insurance worker --loglevel=info --pool=solo
   ```
   ⚠️ No Windows, use `--pool=solo` ao invés do padrão

5. (Opcional) Em outro terminal, inicie o Celery Beat (agendador):
   ```powershell
   .\venv\Scripts\Activate.ps1
   celery -A bradesco_insurance beat --loglevel=info
   ```

---

## 🎉 Acessando a Aplicação

Após seguir os passos acima:

- **Frontend (Desenvolvimento)**: http://localhost:5173
- **Backend API**: http://localhost:8000/v1/
- **Admin Django**: http://localhost:8000/admin/
- **API Docs**: http://localhost:8000/v1/ (se houver)

---

## 🔧 Solução de Problemas Comuns

### Erro: "mysqlclient" não instala no Windows

**Solução:**
1. Instale o MySQL Connector C: https://dev.mysql.com/downloads/connector/c/
2. Ou use `pip install mysqlclient` com pré-compilado:
   ```powershell
   pip install --only-binary :all: mysqlclient
   ```

### Erro: Redis não conecta

**Solução:**
- Verifique se o Redis está rodando: `redis-cli ping` (deve retornar PONG)
- No Windows, use Docker: `docker run -d -p 6379:6379 redis:7`

### Erro: Celery não funciona no Windows

**Solução:**
- Use `--pool=solo` ao iniciar o worker:
  ```powershell
  celery -A bradesco_insurance worker --loglevel=info --pool=solo
  ```

### Erro: Porta já em uso

**Solução:**
- Mude a porta no Django: `python manage.py runserver 8001`
- Ou no Vite: `npm run dev -- --port 5174`

### Erro: CORS bloqueado

**Solução:**
- Verifique se `CORS_ALLOWED_ORIGINS` no `.env` inclui a URL do frontend
- Exemplo: `CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174`

---

## 📝 Próximos Passos

1. Acesse o admin e configure as credenciais do Bradesco
2. Crie usuários através do admin ou API
3. Teste a criação de cotações
4. Configure o 2Captcha se precisar resolver CAPTCHAs automaticamente

---

## 🆘 Precisa de Ajuda?

Se encontrar problemas:
1. Verifique os logs do Django: `python manage.py runserver`
2. Verifique os logs do Celery
3. Verifique se todas as dependências estão instaladas
4. Verifique se o banco de dados está acessível

---

**Boa sorte! 🚀**

