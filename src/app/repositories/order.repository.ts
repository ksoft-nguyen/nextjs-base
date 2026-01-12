import { Op, Transaction } from 'sequelize';
import { Customer, MemberRank, Order, OrderItem, OrderItemInput, Status } from '../models';
import Repository from '../utils/repository';
import { OrderStatusEnum } from '../types/status';
import ProductSizeRepository from './product-size.repository';
import CustomerRepository from './customer.repository';
import { schedulerService } from '../services/schedulerService';
import ProductRepository from './product.repository';
import SizeRepository from './size.repository';

export default class OrderRepository extends Repository<Order> {
  constructor() {
    super(Order);
  }

  async cancelOrder(
    transaction: Transaction,
    order: Order,
    prvOrderStatus: Status,
    memberRanks: MemberRank[],
    customer?: Customer
  ): Promise<string> {
    const orderItems = order.OrderItems;
    if (!orderItems) {
      return 'success';
    }
    const remainPoints = Math.max(0, (customer?.points || 0) - order.total);
    switch (prvOrderStatus.code) {
      case OrderStatusEnum.DEPOSITED:
        // New update: don't rollback quantity for deposit order
        // await this.rollbackProductQuantity(orderItems, transaction);
        if (customer) await new CustomerRepository().updatePoints(transaction, customer, remainPoints, memberRanks);
        schedulerService.cancelOrderReminder(order.id);
        break;
      case OrderStatusEnum.RENTING:
        if (order?.ReturnOrderItems && order?.ReturnOrderItems?.length > 0) {
          return 'Không thể huỷ đơn hàng đã trả một phần!';
        }
        await this.rollbackProductQuantity(orderItems, transaction);
        if (customer) await new CustomerRepository().updatePoints(transaction, customer, remainPoints, memberRanks);
        schedulerService.cancelOrderReminder(order.id);
        break;
      case OrderStatusEnum.RETURNED:
        if (customer) await new CustomerRepository().updatePoints(transaction, customer, remainPoints, memberRanks);
        schedulerService.cancelOrderReminder(order.id);
        break;
      case OrderStatusEnum.PURCHASED:
        await this.rollbackProductQuantity(orderItems, transaction);
        if (customer) await new CustomerRepository().updatePoints(transaction, customer, remainPoints, memberRanks);
        schedulerService.cancelOrderReminder(order.id);
        break;
      default:
        break;
    }

    return 'success';
  }
  async rollbackProductQuantity(orderItems: OrderItem[], transaction: Transaction) {
    await Promise.all(
      orderItems.map(async (item) => {
        const productSize = await new ProductSizeRepository().findOne({
          where: {
            productId: item.productId,
            sizeId: item.sizeId,
          },
          transaction,
        });

        if (!productSize) {
          console.log(`ProductSize not found for productId: ${item.productId}, sizeId: ${item.sizeId}`);
          return;
        }

        const remainingQty = Math.max(0, productSize.quantity + (item?.quantity || 0));
        const remainRentQty = Math.max(0, productSize.rentQuantity - (item?.quantity || 0));

        productSize.setDataValue('quantity', remainingQty);
        productSize.setDataValue('rentQuantity', remainRentQty);
        return productSize.save({ transaction });
      })
    );
  }

  async updateOrderItemQuantity(transaction: Transaction, orderItemsInfo: OrderItemInput[]) {
    const productSizeRepository = new ProductSizeRepository();
    const productRepository = new ProductRepository();
    const sizeRepository = new SizeRepository();
    const productIds = orderItemsInfo.map((item) => item.productId);
    const sizeIds = orderItemsInfo.map((item) => item.sizeId);
    const updates = await Promise.all(
      orderItemsInfo.map(async (item) => {
        const [productSize, products, sizes] = await Promise.all([
          productSizeRepository.findOne({
            where: {
              productId: item.productId,
              sizeId: item.sizeId,
            },
            transaction,
          }),
          productRepository.find({
            where: { id: { [Op.in]: productIds } },
            transaction,
          }),
          sizeRepository.find({
            where: { id: { [Op.in]: sizeIds } },
            transaction,
          }),
        ]);
        const product = products.find((p) => p.id === item.productId);
        const size = sizes.find((s) => s.id === item.sizeId);
        if (!productSize) {
          throw new Error(`Không thể tìm thấy size cho sản phẩm: ${product?.name}, size: ${size?.code}`);
        }

        const currentQty = Number(productSize.quantity || 0);
        const currentRentQty = Number(productSize.rentQuantity || 0);
        const rentQty = Number(item.quantity || 0);

        if (rentQty > currentQty) {
          throw new Error(
            `Không đủ số lượng tồn cho sản phẩm: ${product?.name}, size: ${size?.code}, số lượng yêu cầu: ${rentQty}, số lượng hệ thống: ${currentQty}`
          );
        }

        productSize.setDataValue('quantity', currentQty - rentQty);
        productSize.setDataValue('rentQuantity', currentRentQty + rentQty);
        return productSize.save({ transaction });
      })
    );
    console.log(`Updated ${updates.length} ProductSizes for RENT`);
  }
}
