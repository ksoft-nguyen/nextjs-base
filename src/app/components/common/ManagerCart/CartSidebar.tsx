'use client';

import { useCart } from '@/app/context/cartContext';
import { ButtonCommon } from '../Button/ButtonCommon';
import { Plus, ShoppingCart } from '@phosphor-icons/react';
import { useCallback } from 'react';
import { PaymentCartStatusEnum } from '@/app/types/cart';

interface CartSidebarProps {
  top?: string;
  setShowCartFlex?: React.Dispatch<React.SetStateAction<boolean>>;
  onSwitchCart?: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ top = 'top-[60px]', setShowCartFlex, onSwitchCart }) => {
  const { allCartIds, activeCartId, switchCart, createNewCart, getCartIsPayment } = useCart();

  const orders = allCartIds.map((id) => ({
    id,
    label: `#${id}`,
    isPayment: getCartIsPayment(id),
  }));

  const handleChoiceCart = useCallback(
    (id: string) => {
      setShowCartFlex?.(true);
      onSwitchCart?.();
      setTimeout(() => switchCart(id), 200);
    },
    [switchCart, setShowCartFlex, onSwitchCart]
  );

  return (
    <div className={`fixed ${top} right-0 z-50 w-[60px] flex flex-col`} style={{ height: 'calc(100vh - 60px)' }}>
      {/* Nút thêm */}
      <div className='flex-shrink-0 flex justify-center py-2'>
        <ButtonCommon
          size='sm'
          icon={<Plus size={20} />}
          onClick={() => {
            createNewCart();
            onSwitchCart?.();
          }}
          color='soft'
          radius='rounded'
          className='!h-8 -rotate-90 mb-8'
        >
          Thêm
        </ButtonCommon>
      </div>

      {/* Danh sách giỏ hàng scroll được */}
      <div className='flex-1 flex flex-col items-center gap-18 pb-4 pt-9'>
        {orders.map((order) => {
          const isActive = order.id === activeCartId;
          return (
            <ButtonCommon
              key={order.id}
              size='sm'
              icon={<ShoppingCart size={20} />}
              onClick={() => handleChoiceCart(order.id)}
              color='soft'
              radius='rounded'
              className={`!h-8 -rotate-90 
                ${isActive ? 'bg-[var(--KeyColor01)] text-white hover:text-white' : ''} 
                ${order.isPayment === PaymentCartStatusEnum.Update_Order ? 'border-2 border-[var(--colorRed)]' : ''}
              `}
            >
              {order.label}
            </ButtonCommon>
          );
        })}
      </div>
    </div>
  );
};

export default CartSidebar;
