import { Module } from '@nestjs/common';
import { AllowlistRepository } from 'src/domain/repositories/allowlist.repository';
import { BlocklistRepository } from 'src/domain/repositories/blocklist.repository';
import { ClientRepository } from 'src/domain/repositories/client.repository';
import { CustomerRepository } from 'src/domain/repositories/customer.repository';
import { FraudRuleRepository } from 'src/domain/repositories/fraud-rule.repository';
import { PaymentMethodRepository } from 'src/domain/repositories/payment-method.repository';
import { TransactionRepository } from 'src/domain/repositories/transaction.repository';
import { DrizzleService } from '../database/drizzle.service';
import { AllowlistRepositoryDrizzle } from '../database/repositories/allowlist.repository.impl';
import { BlocklistRepositoryDrizzle } from '../database/repositories/blocklist.repository.impl';
import { ClientRepositoryDrizzle } from '../database/repositories/client.repository.impl';
import { CustomerRepositoryDrizzle } from '../database/repositories/customer.repository.impl';
import { FraudRuleRepositoryDrizzle } from '../database/repositories/fraud-rule.repository.impl';
import { PaymentMethodRepositoryDrizzle } from '../database/repositories/payment-method.repository.impl';
import { TransactionRepositoryDrizzle } from '../database/repositories/transaction.repository.impl';

@Module({
  providers: [
    DrizzleService,
    { provide: ClientRepository, useClass: ClientRepositoryDrizzle },
    { provide: CustomerRepository, useClass: CustomerRepositoryDrizzle },
    { provide: PaymentMethodRepository, useClass: PaymentMethodRepositoryDrizzle },
    { provide: TransactionRepository, useClass: TransactionRepositoryDrizzle },
    { provide: FraudRuleRepository, useClass: FraudRuleRepositoryDrizzle },
    { provide: BlocklistRepository, useClass: BlocklistRepositoryDrizzle },
    { provide: AllowlistRepository, useClass: AllowlistRepositoryDrizzle },
  ],
  exports: [
    DrizzleService,
    ClientRepository,
    CustomerRepository,
    PaymentMethodRepository,
    TransactionRepository,
    FraudRuleRepository,
    BlocklistRepository,
    AllowlistRepository,
  ],
})
export class DatabaseModule {}
