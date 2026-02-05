import mpesaLogo from "@/assets/mpesa-logo.png";
import emolaLogo from "@/assets/emola-logo.png";
import { cn } from "@/lib/utils";

type PaymentMethod = "mpesa" | "emola";

interface PaymentMethodSelectorProps {
  selected: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
}

const PaymentMethodSelector = ({ selected, onSelect }: PaymentMethodSelectorProps) => {
  const methods = [
    {
      id: "mpesa" as PaymentMethod,
      name: "M-Pesa",
      logo: mpesaLogo,
      bgColor: "bg-[#E31B23]",
    },
    {
      id: "emola" as PaymentMethod,
      name: "e-Mola",
      logo: emolaLogo,
      bgColor: "bg-[#F7931A]",
    },
  ];

  return (
    <div className="space-y-3">
      <p className="text-center text-muted-foreground font-medium">
        Selecione um método de pagamento
      </p>
      <div className="flex justify-center gap-4">
        {methods.map((method) => (
          <button
            key={method.id}
            type="button"
            onClick={() => onSelect(method.id)}
            className={cn(
              "w-24 h-24 rounded-xl border-2 overflow-hidden transition-all duration-200 hover:scale-105",
              selected === method.id
                ? "payment-card-selected shadow-lg"
                : "border-border hover:border-muted-foreground/50"
            )}
          >
            <img
              src={method.logo}
              alt={method.name}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default PaymentMethodSelector;
