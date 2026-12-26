import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type PersonalData = {
  name: string;
  email: string;
  contact: string;
};

declare global {
  interface Window {
    checkoutElements?: {
      init: (mode: string, options: { off: string }) => {
        attach: (selector: string) => void;
      };
    };
  }
}

type CardCheckoutFormProps = {
  amount: number;
  offerId: string;
};

export default function CardCheckoutForm({ amount, offerId }: CardCheckoutFormProps) {
  const { register } = useForm<PersonalData>();

  useEffect(() => {
    const scriptUrl = "https://checkout.hotmart.com/lib/hotmart-checkout-elements.js";
    const attachCheckout = () => {
      if (!window.checkoutElements) return;
      const elements = window.checkoutElements.init("overlayCheckout", { off: offerId });
      elements.attach("#payment_button");
    };

    if (window.checkoutElements) {
      attachCheckout();
      return;
    }

    let script = document.querySelector<HTMLScriptElement>(`script[src="${scriptUrl}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = scriptUrl;
      script.type = "text/javascript";
      script.onload = attachCheckout;
      script.onerror = () => toast.error("Unable to load Hotmart checkout.");
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", attachCheckout, { once: true });
    }
  }, [offerId]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name"><Input autoComplete="name" {...register("name")} /></Field>
        <Field label="Email"><Input type="email" autoComplete="email" {...register("email")} /></Field>
      </div>
      <Field label="Phone number">
        <Input type="tel" autoComplete="tel" {...register("contact")} />
      </Field>
      <Button id="payment_button" type="button" className="h-14 w-full bg-[#635bff] text-base hover:bg-[#554bdb]">
        <LockKeyhole className="mr-2 size-4" />{`Pay ${amount.toFixed(2)} ZAR`}
      </Button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}
