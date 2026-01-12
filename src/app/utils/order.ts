import { calculateRentalDays, isDateBeforeToday } from ".";
import { OrderWithRelations } from "../types/order";
import { OrderStatusEnum } from "../types/status";

export const checkDelayedRental = (order: OrderWithRelations): boolean => {
  return order.Status?.code === OrderStatusEnum.RENTING &&
    (order.overdueReturnDate ? isDateBeforeToday(order.overdueReturnDate) : isDateBeforeToday(order.rentalEndDate));
}
export const calculateDaysForPayment = (order: OrderWithRelations): number => {
  return !order.overdueReturnDate
    ? calculateRentalDays(order.rentalStartDate, order.rentalEndDate)
    : calculateRentalDays(order.rentalEndDate, order.overdueReturnDate)
}