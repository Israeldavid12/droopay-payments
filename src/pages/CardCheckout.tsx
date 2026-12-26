import CardCheckoutForm from "@/components/CardCheckoutForm";
import { ShieldCheck } from "lucide-react";
import { useSearchParams } from "react-router-dom";

const DEFAULT_AMOUNT = 0.0;
const DEFAULT_PRODUCT_NAME = "";
const DEFAULT_HOTMART_OFFER_ID = "85wruzaz";

function getAmount(value: string | null) {
  if (value === null) return DEFAULT_AMOUNT;

  const amount = Number(value.replace(",", "."));
  return Number.isFinite(amount) && amount > 0 ? amount : DEFAULT_AMOUNT;
}

export default function CardCheckout() {
  const [searchParams] = useSearchParams();
  const productName = searchParams.get("name") || searchParams.get("product_name") || DEFAULT_PRODUCT_NAME;
  const amount = getAmount(searchParams.get("price"));
  const offerId = searchParams.get("off") || searchParams.get("offer_id") || DEFAULT_HOTMART_OFFER_ID;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <section className="mx-auto max-w-xl overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-200/70">
        <div className="border-b bg-slate-50 p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Secure checkout</p>
          <div className="mt-2 flex justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">{productName}</h1>
              <p className="mt-1 text-sm text-slate-500">{productName}</p>
            </div>
            <strong className="text-lg text-slate-900">{amount.toFixed(2)} ZAR</strong>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-emerald-700">
            <ShieldCheck className="size-4" /> 100% secure purchase
          </p>
        </div>
        <div className="p-5 sm:p-7">
          <CardCheckoutForm amount={amount} offerId={offerId} />
        </div>
      </section>
    </main>
  );
}
