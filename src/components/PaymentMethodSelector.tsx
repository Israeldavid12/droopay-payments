import { cn } from "@/lib/utils";

type PaymentMethod = "mpesa" | "emola";

interface PaymentMethodSelectorProps {
  selected: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
}

const PaymentMethodSelector = ({ selected, onSelect }: PaymentMethodSelectorProps) => {
  const methods = [
    {
      id: "emola" as PaymentMethod,
      name: "e-Mola",
    },
    {
      id: "mpesa" as PaymentMethod,
      name: "M-Pesa",
    },
  ];

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground text-sm">
        Selecione um método de pagamento
      </p>
      <div className="flex gap-3">
        {methods.map((method) => (
          <button
            key={method.id}
            type="button"
            onClick={() => onSelect(method.id)}
            className={cn(
              "flex-1 py-3 px-6 rounded-lg font-medium text-sm transition-all duration-200 border-2",
              selected === method.id
                ? "bg-secondary text-secondary-foreground border-secondary"
                : "bg-card text-secondary border-secondary hover:bg-secondary/10"
            )}
          >
            {method.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PaymentMethodSelector;
