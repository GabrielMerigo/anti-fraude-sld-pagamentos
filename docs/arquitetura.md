Documentação de Arquitetura
Backend NestJS — Clean Architecture
com Drizzle ORM  •  PNPM
⚠️  Convenções Obrigatórias deste Projeto
• Gerenciador de pacotes: PNPM  (nunca use npm ou yarn)
• ORM / Banco de dados: Drizzle ORM  (nunca use Prisma, TypeORM ou Sequelize)

Todos os exemplos de instalação e comandos neste documento utilizam pnpm.

1. Visão Geral
A aplicação está organizada em 3 camadas principais, seguindo o princípio de separação de responsabilidades:

┌─────────────────────────────────────┐
│          Controllers                │   ← HTTP/REST (Infra)
├─────────────────────────────────────┤
│          Use Cases                  │   ← Lógica de Aplicação
├─────────────────────────────────────┤
│     Entities + Repositories         │   ← Regras de Negócio (Domain)
└─────────────────────────────────────┘

2. Setup Inicial do Projeto
Todos os pacotes devem ser instalados com PNPM. Nunca utilize npm install ou yarn add.

2.1  Instalação de dependências
# Instalar dependências do projeto
pnpm install
 
# Adicionar um novo pacote
pnpm add <pacote>
 
# Adicionar pacote de desenvolvimento
pnpm add -D <pacote>
 
# Remover pacote
pnpm remove <pacote>

2.2  Pacotes principais do projeto
# Framework e core
pnpm add @nestjs/common @nestjs/core @nestjs/platform-express
 
# Drizzle ORM
pnpm add drizzle-orm
pnpm add -D drizzle-kit
 
# Driver de banco (escolha um)
pnpm add postgres          # PostgreSQL
pnpm add better-sqlite3    # SQLite
 
# Validação
pnpm add class-validator class-transformer

3. Camadas da Arquitetura
3.1  Domain (Domínio)
A camada de domínio contém as regras de negócio puras e é completamente independente de frameworks e detalhes de implementação.

Entities
// src/domain/entities/client.ts
export interface Client {
  id: string;
  name: string;
  status: ClientStatus;
  // ...
}

Repository Interfaces
// src/domain/repositories/client.repository.ts
export abstract class ClientRepository {
  abstract findById(id: string): Promise<Client | null>;
  abstract create(data: Partial<Client>): Promise<Client>;
}

Adapter Interfaces
export abstract class TokenizationAdapter {
  abstract generate(payload: TokenPayload): string;
  abstract verify(token: string): TokenPayload;
}
 
export abstract class EncryptionAdapter {
  abstract hash(plainText: string): Promise<string>;
  abstract compare(plainText: string, hashed: string): Promise<boolean>;
}

Regras do Domain
• Não possui dependências externas
• Não conhece frameworks (NestJS, Express, etc.)
• Não conhece banco de dados ou APIs externas
• Apenas TypeScript puro

3.2  Use Cases (Casos de Uso)
A camada de casos de uso contém a lógica de aplicação e orquestra as regras de negócio do domínio.

@Injectable()
export class CreatePixChargeUseCase {
  constructor(
    private receivableRepository: ReceivableRepository,
    private clientRepository: ClientRepository,
    private orinPayService: OrinPayService,
  ) {}
 
  async execute(input: CreatePixChargeInput): Promise<Receivable> {
    const client = await this.clientRepository.findById(input.clientId);
 
    if (!client.profileCompleted) {
      throw new BadRequestException('Perfil não completo');
    }
 
    const orinpayResponse = await this.orinPayService.createPixCharge(/* ... */);
    return await this.receivableRepository.create(/* ... */);
  }
}

3.3  Infrastructure (Infraestrutura)
A camada de infraestrutura contém todos os detalhes de implementação e integrações com frameworks e bibliotecas externas.

Controllers
@Controller('receivables')
export class ReceivablesController {
  constructor(private createPixChargeUseCase: CreatePixChargeUseCase) {}
 
  @Post()
  @Auth()
  async create(@Body() dto: CreatePixChargeDto): Promise<ReceivableOutput> {
    return await this.createPixChargeUseCase.execute(dto);
  }
}

DTOs
export class CreatePixChargeDto {
  @IsString()
  clientId: string;
 
  @IsNumber()
  @Min(1)
  amount: number;
}

4. Banco de Dados com Drizzle ORM
🗄️  Drizzle ORM — ORM oficial deste projeto
Drizzle é o único ORM utilizado nesta aplicação.
Não utilize Prisma, TypeORM, Sequelize ou qualquer outro ORM.

Instalação:
  pnpm add drizzle-orm
  pnpm add -D drizzle-kit

4.1  Estrutura de Pastas
src/
└── infra/
    └── database/
        ├── drizzle/
        │   ├── schema/
        │   │   ├── clients.schema.ts
        │   │   ├── receivables.schema.ts
        │   │   └── index.ts
        │   ├── migrations/         # geradas pelo drizzle-kit
        │   └── drizzle.config.ts
        ├── drizzle.service.ts      # provider NestJS
        └── repositories/
            ├── client.repository.impl.ts
            └── receivable.repository.impl.ts

4.2  Definição de Schema
Os schemas são definidos com TypeScript puro usando os helpers do Drizzle. O schema é a fonte de verdade do banco de dados.

// src/infra/database/drizzle/schema/clients.schema.ts
import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
 
export const clients = pgTable('clients', {
  id:        uuid('id').defaultRandom().primaryKey(),
  name:      varchar('name', { length: 255 }).notNull(),
  email:     varchar('email', { length: 255 }).notNull().unique(),
  status:    varchar('status', { length: 50 }).notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
 
// Tipos inferidos automaticamente
export type Client    = typeof clients.$inferSelect;
export type NewClient = typeof clients.$inferInsert;

4.3  Drizzle Service (Provider NestJS)
// src/infra/database/drizzle.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './drizzle/schema';
 
@Injectable()
export class DrizzleService implements OnModuleInit {
  public db: NodePgDatabase<typeof schema>;
  private pool: Pool;
 
  constructor(private config: ConfigService) {}
 
  onModuleInit() {
    this.pool = new Pool({
      connectionString: this.config.get<string>('DATABASE_URL'),
    });
    this.db = drizzle(this.pool, { schema });
  }
}

4.4  Repository Implementation com Drizzle
Os repositórios implementam as interfaces do domínio usando Drizzle como mecanismo de persistência:

// src/infra/database/repositories/client.repository.impl.ts
import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { ClientRepository } from 'src/domain/repositories/client.repository';
import { Client } from 'src/domain/entities/client';
import { DrizzleService } from '../drizzle.service';
import { clients } from '../drizzle/schema/clients.schema';
 
@Injectable()
export class ClientRepositoryDrizzle extends ClientRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }
 
  async findById(id: string): Promise<Client | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(clients)
      .where(eq(clients.id, id))
      .limit(1);
 
    return result ?? null;
  }
 
  async create(data: Partial<Client>): Promise<Client> {
    const [created] = await this.drizzle.db
      .insert(clients)
      .values(data as any)
      .returning();
 
    return created;
  }
}

4.5  Migrations com drizzle-kit
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';
 
export default defineConfig({
  schema: './src/infra/database/drizzle/schema/index.ts',
  out:    './src/infra/database/drizzle/migrations',
  driver: 'pg',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!,
  },
});

Comandos de migration (sempre com pnpm):

# Gerar migration a partir das mudanças no schema
pnpm drizzle-kit generate:pg
 
# Aplicar migrations no banco
pnpm drizzle-kit migrate
 
# Inspecionar banco atual
pnpm drizzle-kit introspect:pg
 
# Abrir Drizzle Studio (UI para o banco)
pnpm drizzle-kit studio

4.6  Module Configuration
// src/infra/modules/database.module.ts
@Module({
  providers: [
    DrizzleService,
    // Bind interface → implementação Drizzle
    {
      provide:  ClientRepository,
      useClass: ClientRepositoryDrizzle,
    },
    {
      provide:  ReceivableRepository,
      useClass: ReceivableRepositoryDrizzle,
    },
  ],
  exports: [DrizzleService, ClientRepository, ReceivableRepository],
})
export class DatabaseModule {}

5. Padrão Adapter (Inversão de Dependência)
O padrão Adapter é utilizado para integrar bibliotecas e serviços de terceiros sem criar dependências diretas no domínio.

5.1  Instalação dos adapters
# Autenticação JWT
pnpm add @nestjs/jwt
 
# Criptografia
pnpm add bcrypt
pnpm add -D @types/bcrypt

5.2  Exemplo completo — Autenticação
Domain — Contrato abstrato
// src/domain/adapters/tokenization.adapter.ts
export abstract class TokenizationAdapter {
  abstract generate(payload: TokenPayload): string;
  abstract verify(token: string): TokenPayload;
  abstract decode(token: string): TokenPayload | null;
}

Infrastructure — Implementação JWT
// src/infra/integrations/tokenization/jwt.impl.ts
@Injectable()
export class JwtTokenizationAdapter extends TokenizationAdapter {
  constructor(private jwtService: JwtService) { super(); }
 
  generate(payload: TokenPayload): string {
    return this.jwtService.sign(payload);
  }
  verify(token: string): TokenPayload {
    return this.jwtService.verify<TokenPayload>(token);
  }
  decode(token: string): TokenPayload | null {
    try { return this.jwtService.decode(token) as TokenPayload; }
    catch { return null; }
  }
}

5.3  Quando usar Adapters
✅  Use Adapters para
• Bibliotecas de criptografia (bcrypt, argon2)
• Geradores de token (JWT, Paseto)
• Hashing (MD5, SHA256)
• Envio de email (NodeMailer, SendGrid)
• Upload de arquivos (S3, GCP Storage)
• Cache (Redis, Memcached)

❌  Não use Adapters para
• Drizzle ORM — use Repository pattern
• APIs REST externas — use Services diretos
• Lógica de negócio — use Use Cases

6. Fluxo de Dados
Cliente HTTP
     │  Request
     ▼
Controller  ──(DTO validado)──▶  Use Case
                                    │
                          ┌─────────┴──────────┐
                          ▼                    ▼
                    Repository           OrinPay Service
                          │                    │
                          ▼                    ▼
                      Drizzle ORM         API Externa
                    (PostgreSQL)
                          │
                          ▼
                     Entidade  ──────────▶  Controller
                                               │  Response
                                               ▼
                                          Cliente HTTP

7. Estrutura de Pastas Completa
src/
├── domain/
│   ├── entities/
│   │   ├── client.ts
│   │   └── receivable.ts
│   ├── repositories/
│   │   ├── client.repository.ts
│   │   └── receivable.repository.ts
│   └── adapters/
│       ├── tokenization.adapter.ts
│       └── encryption.adapter.ts
│
├── use-cases/
│   ├── auth/
│   │   ├── login.use-case.ts
│   │   └── signup.use-case.ts
│   └── receivables/
│       └── create-pix-charge.use-case.ts
│
└── infra/
    ├── controllers/
    ├── dtos/
    ├── database/
    │   ├── drizzle/
    │   │   ├── schema/          ← definição das tabelas
    │   │   └── migrations/      ← gerado pelo drizzle-kit
    │   ├── drizzle.service.ts
    │   └── repositories/        ← impl com Drizzle
    ├── integrations/
    │   ├── tokenization/
    │   └── encryption/
    ├── guards/
    └── modules/

8. Regra de Dependência
A regra fundamental da Clean Architecture é: dependências apontam sempre para dentro (em direção ao domínio).

  Infra  ──▶  Use Cases  ──▶  Domain
    ✓              ✓             ✗

Camada
Depende de
Não depende de
Domain
Nada
Tudo
Use Cases
Domain
Infra
Infra (Drizzle, JWT…)
Use Cases + Domain
—

9. Benefícios
	•	Testabilidade — lógica de negócio isolada, mocks simples de repositórios
	•	Independência de Framework — fácil trocar NestJS por outro framework
	•	Independência de Banco de Dados — Drizzle abstrai implementação; fácil migrar de banco
	•	Independência de UI/API — casos de uso não conhecem HTTP; reutilizáveis em CLI, gRPC, etc.
	•	Manutenibilidade — código organizado por funcionalidade, separação clara de responsabilidades
	•	Escalabilidade — padrão consistente em toda aplicação, onboarding rápido

10. Checklist para Novas Funcionalidades
Ao adicionar novas funcionalidades, siga sempre esta ordem:

	•	Defina entidades e interfaces de repositório no Domain
	•	Crie o schema Drizzle em src/infra/database/drizzle/schema/
	•	Gere e aplique a migration: pnpm drizzle-kit generate:pg && pnpm drizzle-kit migrate
	•	Implemente o repositório com Drizzle em src/infra/database/repositories/
	•	Implemente o Use Case em src/use-cases/
	•	Crie o Controller, DTO e module em src/infra/
	•	Instale eventuais novas dependências com pnpm add <pacote>


📦  Lembrete final — PNPM sempre
pnpm install          ← instalar dependências
pnpm add <pkg>        ← adicionar pacote
pnpm add -D <pkg>     ← adicionar pacote dev
pnpm remove <pkg>     ← remover pacote
pnpm drizzle-kit ...  ← comandos do ORM
