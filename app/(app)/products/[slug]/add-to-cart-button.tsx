import AddToCartControl from "@/components/add-to-cart-control";

type AddToCartButtonProps = {
  productId: string;
  maxQuantity: number;
  disabled?: boolean;
};

export default function AddToCartButton({
  productId,
  maxQuantity,
  disabled = false,
}: AddToCartButtonProps) {
  return (
    <AddToCartControl
      productId={productId}
      maxQuantity={maxQuantity}
      disabled={disabled}
    />
  );
}
