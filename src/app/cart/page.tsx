export const dynamic = 'force-dynamic';

export default function ShoppingCart() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>
      <p className="text-muted-foreground">
        Review your selected audiobooks before checkout.
      </p>
    </div>
  );
}
