import { Transaction } from 'sequelize';
import { Sequence } from '../models';

const padNumber = (num: number, size = 5) => num.toString().padStart(size, '0');

export const executeGenerateSequence = async (code: string, transaction: Transaction) => {
  const now = new Date();
  const formatDate = `${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getFullYear().toString().slice(-2)}`;
  const [sequence] = await Sequence.findOrCreate({
    where: { code },
    defaults: { currentValue: 1 },
    transaction,
  });

  if (!sequence.isNewRecord) {
    sequence.currentValue += 1;
    await sequence.save({ transaction });
  }

  const result = `${code}${formatDate}${padNumber(sequence.currentValue)}`;
  return result;
};
