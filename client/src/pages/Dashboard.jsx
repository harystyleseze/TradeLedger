import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import ScoreCard from "../components/ScoreCard.jsx";
import AdvanceOffer from "../components/AdvanceOffer.jsx";
import RepaymentChart from "../components/RepaymentChart.jsx";
import BuyerLedger from "../components/BuyerLedger.jsx";

export default function Dashboard() {
  const { merchantId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(location.state ?? null);
  const [advance, setAdvance] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [applying, setApplying] = useState(false);
  const [consentUrl, setConsentUrl] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!data) {
      fetch(`/merchants/${merchantId}`)
        .then((r) => r.json())
        .then(setData)
        .catch(() => navigate("/"));
    }
  }, [merchantId]);

  useEffect(() => {
    fetch(`/merchants/${merchantId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.advances?.[0]) setAdvance(d.advances[0]);
        if (d.buyerAccounts) {
          // Shape from GET /merchants/:id includes payments nested under each buyerAccount
          setBuyers(
            d.buyerAccounts.map((ba) => ({
              id: ba.id,
              buyerName: ba.customerReference,
              accountNumber: ba.accountNumber,
              bankCode: ba.bankCode,
              paymentCount: ba.payments?.length ?? 0,
              totalReceivedNaira: (ba.payments ?? []).reduce((s, p) => s + p.amount / 100, 0),
              payments: (ba.payments ?? []).map((p) => ({
                amount: p.amount,
                amountNaira: p.amount / 100,
                payer: p.payer,
                receivedAt: p.receivedAt,
              })),
            }))
          );
        }
      });
  }, [merchantId]);

  async function applyForAdvance() {
    setApplying(true);
    setError(null);
    try {
      const res = await fetch("/advances/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ merchantId, scoreId: data.scoreId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      // Navigate to styled consent page instead of showing raw URL
      navigate(
        `/consent?advanceId=${result.advanceId}&consentUrl=${encodeURIComponent(result.consentUrl)}`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  }

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400">Loading...</p>
    </div>
  );

  const score = data.score;
  const scoreColor = score >= 70 ? "text-green-600" : score >= 40 ? "text-amber-500" : "text-red-500";
  const ringColor = score >= 70 ? "border-green-500" : score >= 40 ? "border-amber-400" : "border-red-400";
  const breakdown = data.breakdown ?? data.scores?.[0]?.breakdown;

  // DVA dimensions to show when enriched
  const dvaDimensions = breakdown ? [
    { label: "Buyer Diversity", key: "buyerDiversityScore", max: 15 },
    { label: "Receivables Regularity", key: "receivablesRegularityScore", max: 10 },
    { label: "Concentration Penalty", key: "concentrationPenalty", max: 0, penalty: true },
  ].filter(({ key }) => breakdown[key] !== undefined) : [];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-green-700">TradeLedger</h1>
          <a href="/admin" className="text-sm text-gray-400 hover:text-gray-600">Admin →</a>
        </div>

        {/* Score Card */}
        <ScoreCard score={score} breakdown={breakdown} scoreColor={scoreColor} ringColor={ringColor} />

        {/* Advance Offer or Active Advance */}
        {advance ? (
          <RepaymentChart advance={advance} />
        ) : data.advanceOffer ? (
          <AdvanceOffer
            offer={data.advanceOffer}
            onApply={applyForAdvance}
            applying={applying}
            error={error}
          />
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <p className="text-gray-500 text-sm">
              {data.reason === "insufficient_history"
                ? "Not enough transaction history yet. Keep using Nomba and check back in 30 days."
                : data.reason === "insufficient_days"
                ? "Need at least 7 active trading days to score."
                : "Score is below the 40-point minimum for an advance."}
            </p>
          </div>
        )}

        {/* Score breakdown */}
        {breakdown && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h3 className="font-semibold mb-4">Score Breakdown</h3>
            <div className="space-y-3">
              {[
                { label: "Revenue Level", key: "revenueScore", max: 30 },
                { label: "Consistency", key: "consistencyScore", max: 20 },
                { label: "Operational Streak", key: "streakScore", max: 20 },
                { label: "Growth Trend", key: "growthScore", max: 15 },
                { label: "Channel Diversity", key: "diversityScore", max: 15 },
              ].map(({ label, key, max }) => {
                const val = breakdown[key] ?? 0;
                const pct = (val / max) * 100;
                return (
                  <div key={key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium">{val}/{max}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {dvaDimensions.length > 0 && (
                <>
                  <div className="pt-1 pb-0.5 border-t border-gray-50">
                    <p className="text-xs text-green-600 font-medium">+ Buyer Payment Intelligence</p>
                  </div>
                  {dvaDimensions.map(({ label, key, max, penalty }) => {
                    const val = breakdown[key] ?? 0;
                    const pct = penalty
                      ? val < 0 ? 100 : 0
                      : max > 0 ? (val / max) * 100 : 0;
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{label}</span>
                          <span className={`font-medium ${val < 0 ? "text-red-500" : "text-green-600"}`}>
                            {val > 0 ? `+${val}` : val}{penalty ? "" : `/${max}`}
                          </span>
                        </div>
                        {!penalty && (
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-400 rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )}
                        {penalty && val < 0 && (
                          <div className="h-2 bg-red-100 rounded-full overflow-hidden">
                            <div className="h-full bg-red-400 rounded-full w-full" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        )}

        {/* Buyer Ledger — shown for all merchants to encourage DVA adoption */}
        <BuyerLedger merchantId={merchantId} initialBuyers={buyers} />

      </div>
    </div>
  );
}
