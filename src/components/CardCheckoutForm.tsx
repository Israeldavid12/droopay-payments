import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().email("Please enter a valid email address"),
  contact: z.string(),
  number: z.string().regex(/^(?:\d{4} ?){3}\d{1,7}$/, "Invalid card number"),
  holderName: z.string().trim().min(2, "Please enter the cardholder name"),
  expiryMonth: z.string().regex(/^(0[1-9]|1[0-2])$/, "Invalid month"),
  expiryYear: z.string().regex(/^\d{2,4}$/, "Invalid year"),
  cvc: z.string().regex(/^\d{3,4}$/, "Invalid CVC"),
});

type FormData = z.infer<typeof schema>;

type CardCheckoutFormProps = {
  amount: number;
  productName: string;
};

const digits = (value: string, length: number) => value.replace(/\D/g, "").slice(0, length);

export default function CardCheckoutForm({ amount, productName }: CardCheckoutFormProps) {
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  const [searchParams] = useSearchParams();
  const fbc = searchParams.get("fbc");
  const fbp = searchParams.get("fbp");
  const [clientIp, setClientIp] = useState<string>("");

  useEffect(() => {
    async function getIP() {
      try {
        const response = await fetch(
          "https://api.ipify.org?format=json"
        );

        const data = await response.json();

        setClientIp(data.ip);

        console.log("IP:", data.ip);

      } catch (error) {
        console.error(error);
      }
    }

    getIP();
  }, []);



  async function getToken() {
    try {
      const token_request = await axios.post('https://payment.droopay.com/api/oauth/token', {
        client_id: 'c0f280e4-7e71-4711-ae4c-745dba742d17',
        client_secret: 'pY2c_jToRW4GXpK7B8HXM',
      })

      const token = token_request.data.access_token;
      return token;
    } catch (error) {
      console.error("Error fetching token:", error);
    }
  }

  const submit = async (data: FormData) => {
    try {
      const token = await getToken();
      if (!token) throw new Error("Unable to retrieve access token.");
      const response = await fetch("https://payment.droopay.com/api/open/payment/card/live", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          payment_number: data.contact,
          buyer_name: data.name,
          buyer_email: data.email,
          buyer_contact: data.contact,
          amount: 12.4,
          product_name: productName,
          card_info: {
            number: data.number.replace(/\s/g, ""),
            cvc: data.cvc,
            holderName: data.holderName,
            expiryMonth: data.expiryMonth,
            expiryYear: data.expiryYear.length === 2 ? `20${data.expiryYear}` : data.expiryYear,
          },
          fbc,
          fbp,
          client_ip_address: clientIp,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error("Unable to process your payment.");

      toast.success("Payment processed successfully.");
      if (result.redirect_url || result.upsell_1) window.location.assign(result.redirect_url || result.upsell_1);
    } catch (error) {
      toast.error(error instanceof Error ? "An error occurred while processing your payment." : "An error occurred while processing your payment.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5">
      {/* <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-[#635bff] text-white"><CreditCard className="size-5" /></span>
            <div><p className="font-semibold text-slate-900">Card</p><p className="text-xs text-slate-500">Credit or debit</p></div>
          </div>
          <span className="rounded bg-white px-2 py-1 text-xs font-bold text-slate-600 shadow-sm">VISA · ●●</span>
        </div> */}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name?.message}><Input autoComplete="name" {...register("name")} /></Field>
        <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
      </div>
      <Field label="Phone number" error={errors.contact?.message}>
        <div className="flex rounded-md border border-input"><span className="flex items-center border-r px-3 text-sm text-slate-500">+27</span><input className="h-10 w-full rounded-r-md px-3 text-sm outline-none" inputMode="numeric" placeholder="" {...register("contact", { onChange: (e) => setValue("contact", digits(e.target.value, 10), { shouldValidate: true }) })} /></div>
      </Field>
      <div className="space-y-4 rounded-xl border border-slate-200 p-4">
        <Field label="Card number" error={errors.number?.message}><Input inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" {...register("number", { onChange: (e) => setValue("number", digits(e.target.value, 19).replace(/(.{4})/g, "$1 ").trim(), { shouldValidate: true }) })} /></Field>
        <Field label="Cardholder name" error={errors.holderName?.message}><Input autoComplete="cc-name" {...register("holderName")} /></Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Month" error={errors.expiryMonth?.message}><Input inputMode="numeric" placeholder="MM" maxLength={2} {...register("expiryMonth", { onChange: (e) => setValue("expiryMonth", digits(e.target.value, 2), { shouldValidate: true }) })} /></Field>
          <Field label="Year" error={errors.expiryYear?.message}><Input inputMode="numeric" placeholder="YYYY" maxLength={4} {...register("expiryYear", { onChange: (e) => setValue("expiryYear", digits(e.target.value, 4), { shouldValidate: true }) })} /></Field>
          <Field label="CVC" error={errors.cvc?.message}><Input type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={4} {...register("cvc", { onChange: (e) => setValue("cvc", digits(e.target.value, 4), { shouldValidate: true }) })} /></Field>
        </div>
      </div>
      <Button type="submit" disabled={isSubmitting} className="h-14 w-full bg-[#635bff] text-base hover:bg-[#554bdb]"><LockKeyhole className="mr-2 size-4" />{isSubmitting ? "Processing..." : `Pay ${amount.toFixed(2)} ZAR`}</Button>
      <p className="flex justify-center gap-1.5 text-xs text-slate-500"><ShieldCheck className="size-4" /> Your card details are processed securely.</p>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}{error && <p className="text-xs text-destructive">{error}</p>}</div>;
}
