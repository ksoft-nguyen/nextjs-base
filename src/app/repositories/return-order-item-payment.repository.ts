import { ReturnOrderItemPayment } from '../models';
import Repository from '../utils/repository';

export default class ReturnOrderItemPaymentRepository extends Repository<ReturnOrderItemPayment> {
  constructor() {
    super(ReturnOrderItemPayment);
  }
}