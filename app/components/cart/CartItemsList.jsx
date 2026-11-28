"use client";
import CartItemCard from "./CartItemCard";

export default function CartItemsList({ cartItems, onUpdateQuantity, onRemove }) {
 return (
  <div className="lg:col-span-2 space-y-4 overflow-x-hidden px-1 sm:px-0">
   {cartItems.map((item, index) => (
    <CartItemCard
     key={`${item._id}-${item.selectedSize}-${item.selectedColor}-${index}`}
     item={item}
     onUpdateQuantity={onUpdateQuantity}
     onRemove={onRemove}
    />
   ))}
  </div>
 );
}
