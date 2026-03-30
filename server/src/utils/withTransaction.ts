import { Transaction } from 'sequelize';
import sequelize from '../config/db';

type TransactionCallback<T> = (transaction: Transaction) => Promise<T>;

const withTransaction = async <T>(callback: TransactionCallback<T>): Promise<T> => {
  const transaction = await sequelize.transaction();

  try {
    const result = await callback(transaction);
    
    // Only commit if the transaction hasn't been manually finished inside the callback
    if (!(transaction as any).finished) {
      await transaction.commit();
    }
    
    return result;
  } catch (error) {
    // Only rollback if the transaction hasn't been finished already
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
    throw error;
  }
};

export default withTransaction;
