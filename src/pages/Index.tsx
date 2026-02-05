import CountdownTimer from "@/components/CountdownTimer";
import PaymentBanner from "@/components/PaymentBanner";
import ProductInfo from "@/components/ProductInfo";
import CheckoutForm from "@/components/CheckoutForm";
import PurchaseNotification from "@/components/PurchaseNotification";

const Index = () => {
  // Demo product data - in production, this would come from props or API
  const product = {
    name: "PRODUTO EXEMPLO",
    description: "TAXA ANTI-FRAUDE",
    price: 199.0,
    currency: "MT",
    author: "DROP PAY",
  };

  const handlePaymentSuccess = () => {
    console.log("Payment successful!");
  };

  return (
    <div className="min-h-screen bg-background">
      <CountdownTimer initialMinutes={5} />
      
      <main className="container mx-auto max-w-md px-4 py-6 space-y-6">
        <PaymentBanner />
        
        <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
          <ProductInfo
            productName={product.name}
            productDescription={product.description}
            price={product.price}
            currency={product.currency}
            author={product.author}
          />
          
          <div className="px-4 pb-6">
            <CheckoutForm
              productName={product.name}
              price={product.price}
              onSuccess={handlePaymentSuccess}
            />
          </div>
        </div>
        
        <footer className="text-center py-4">
          <p className="text-sm text-muted-foreground">
            Powered By{" "}
            <span className="font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              DROP PAY
            </span>{" "}
            © 2025 - Todos os direitos
          </p>
        </footer>
      </main>
      
      <PurchaseNotification />
    </div>
  );
};

export default Index;
