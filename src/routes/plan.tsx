import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Coins, Download, Receipt } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, SegmentedControl } from "@/components/vidora/brand-mark";
import { getPlanSummary } from "@/lib/plan-summary";
import { PlanComparison } from "@/components/account/plan-comparison";
import { useVidora, type BillingFrequency } from "@/lib/vidora-store";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "Plans & Billing — Vidora" },
      {
        name: "description",
        content:
          "Compare Vidora Free, Creator Pro, Business, and Elite plans and review billing receipts.",
      },
      { property: "og:title", content: "Plans & Billing — Vidora" },
      {
        property: "og:description",
        content:
          "Compare Vidora Free, Creator Pro, Business, and Elite plans and review billing receipts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ManagePlanPage,
});

function ManagePlanPage() {
  const { receipts, creatorCoins, activePlanId, addCreatorCoins } = useVidora();
  const plan = getPlanSummary(activePlanId);
  const [billing, setBilling] = React.useState<BillingFrequency>("monthly");

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-7 md:px-8 md:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-primary-soft">
            Plans & billing
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
            Your plan
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            A clear comparison of monthly allowances, creative capacity, and support.
          </p>
        </div>
        <SegmentedControl<BillingFrequency>
          value={billing}
          onChange={setBilling}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "annual", label: "Annual" },
          ]}
        />
      </div>

      <section className="mt-7 border-y border-border py-5" aria-label="Current plan and credits">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            {plan.name}{" "}
            <span className="ml-2 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary-soft">
              Your plan
            </span>
          </h2>
          <Button variant="outline" size="sm" asChild>
            <a href="#top-up">
              <Coins className="size-3.5" />
              Add credits
            </a>
          </Button>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Remaining subscription credits</p>
            <p className="mt-2 text-2xl font-semibold">{plan.remainingCredits ?? "Unavailable"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total monthly credits</p>
            <p className="mt-2 text-2xl font-semibold">{plan.totalCredits}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Creator Coins remaining</p>
            <p className="mt-2 text-2xl font-semibold">{creatorCoins}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Creator Coins are separate from subscription credits. Paid plans are available for
          comparison only.
        </p>
      </section>

      {billing === "annual" && (
        <p className="mt-4 rounded-xl border border-border bg-background px-4 py-3 text-xs text-muted-foreground">
          Annual rates are not published yet. Monthly prices are shown for comparison.
        </p>
      )}

      <div className="mt-5">
        <PlanComparison billing={billing} />
      </div>
      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
        Subscription Credits arrive monthly and do not roll over. Creator Coins are separate
        top-ups.
      </p>

      <section className="mt-10 border-t border-border pt-7">
        <div className="flex items-center gap-2.5">
          <Receipt className="size-4 text-muted-foreground" strokeWidth={1.7} />
          <h2 className="text-base font-semibold text-foreground">Billing & receipts</h2>
        </div>
        <div className="mt-4">
          {receipts.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No billing history yet"
              description="Your invoices and receipts will appear here after your first transaction."
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {receipts.map((row) => (
                    <tr key={row.id} className="hover:bg-elevated/40">
                      <td className="whitespace-nowrap px-4 py-3.5 text-muted-foreground">
                        {row.date}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-foreground">{row.description}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-foreground">
                        {row.amount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="inline-flex rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-medium capitalize text-success">
                          {row.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => toast(`Downloaded receipt ${row.id} (demo)`)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-soft cursor-pointer"
                        >
                          <Download className="size-3.5" /> PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      <section id="top-up" className="mt-8 border-t border-border pt-7">
        <h2 className="text-base font-semibold">Add Creator Coins</h2>
        <p className="mt-2 text-xs text-muted-foreground">
          Demo top-ups only. No payment is taken.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { coins: 100, price: "$15" },
            { coins: 300, price: "$39" },
            { coins: 750, price: "$89" },
          ].map((pack) => (
            <article key={pack.coins} className="rounded-lg border border-border bg-surface p-4">
              <Coins className="size-4 text-primary-soft" />
              <h3 className="mt-3 font-semibold">{pack.coins} Creator Coins</h3>
              <p className="mt-1 text-sm text-muted-foreground">{pack.price}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full"
                onClick={() => {
                  addCreatorCoins(pack.coins);
                  toast.success(`Added ${pack.coins} demo Creator Coins`);
                }}
              >
                Preview top-up
              </Button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
