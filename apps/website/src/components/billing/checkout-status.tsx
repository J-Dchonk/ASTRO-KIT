import { useEffect, useState } from "react";
import { actions } from "astro:actions";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkoutStateFrom, type CheckoutState } from "./checkout-state";

// Stripe sends the customer here after Checkout. Access is confirmed only once
// the webhook has stored the subscription, so this island polls for it.
export function CheckoutStatus({ initialStatus }: { initialStatus: CheckoutState }) {
  const [status, setStatus] = useState<CheckoutState>(initialStatus);

  useEffect(() => {
    if (status !== "processing") return;
    let active = true;
    const timeout = setTimeout(async () => {
      const result = await actions.getSubscription().catch(() => ({ error: { message: "Network error" } }));
      if (active) setStatus(checkoutStateFrom(result));
    }, 2000);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [status]);

  const message = {
    processing: {
      title: "Traitement de votre paiement",
      description: "Nous attendons la confirmation de Stripe. Cela peut prendre quelques instants…",
    },
    success: { title: "Paiement confirmé !", description: "Votre abonnement a bien été activé." },
    error: {
      title: "Erreur de traitement du paiement",
      description: "Le paiement n’a pas pu être confirmé. Veuillez contacter l’assistance.",
    },
  }[status];

  return (
    <div className="h-full flex flex-col items-center justify-center bg-background px-6 py-12">
      <div className="max-w-lg w-full text-center space-y-8">
        <div className="flex justify-center">
          {status === "success" ? <CheckCircle2 className="w-16 h-16 text-primary" /> :
            status === "error" ? <AlertCircle className="w-16 h-16 text-destructive" /> :
              <Loader2 className="w-12 h-12 text-primary animate-spin" />}
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">{message.title}</h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto leading-relaxed">{message.description}</p>
        </div>
        {status === "success" && <Button asChild size="lg" className="px-8 py-3"><a href="/app">Continuer vers le tableau de bord</a></Button>}
        {status === "error" && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => setStatus("processing")} variant="outline" size="lg">Réessayer</Button>
            <Button asChild size="lg"><a href="/app/billing">Retour aux offres</a></Button>
          </div>
        )}
      </div>
    </div>
  );
}
