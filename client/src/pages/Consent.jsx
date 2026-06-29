import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function Consent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const advanceId = searchParams.get("advanceId");
  const consentUrl = searchParams.get("consentUrl");

  const [advance, setAdvance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    if (!advanceId) return;
    fetch(`/advances/${advanceId}`)
      .then((r) => r.json())
      .then((d) => {
        setAdvance(d);
        setLoading(false);
        if (d.status === "active" || d.status === "disbursed") setAuthorized(true);
      })
      .catch(() => setLoading(false));
  }, [advanceId]);

  function openConsentWindow() {
    if (!consentUrl) return;
    window.open(consentUrl, "_blank", "noopener,noreferrer");
    setPolling(true);
    // Poll advance status every 3s for up to 2 minutes after user opens consent window
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const d = await fetch(`/advances/${advanceId}`).then((r) => r.json());
        if (d.status === "active" || d.status === "disbursed") {
          setAdvance(d);
          setAuthorized(true);
          clearInterval(interval);
          setPolling(false);
        }
      } catch {}
      if (attempts >= 40) {
        clearInterval(interval);
        setPolling(false);
      }
    }, 3000);
  }

  if (!advanceId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">No advance ID provided.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Loading advance details…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-md w-full p-8 space-y-6">

        <div className="text-center">
          <h1 className="text-xl font-bold text-green-700">TradeLedger</h1>
          <p className="text-gray-500 text-sm mt-1">Advance Mandate Authorization</p>
        </div>

        {authorized ? (
          <div className="space-y-4 text-center">
            <div className="text-4xl">✓</div>
            <p className="font-semibold text-green-700">Mandate Authorized</p>
            <p className="text-sm text-gray-500">
              Your advance of ₦{((advance?.amount ?? 0) / 100).toLocaleString()} has been activated.
              Repayments will be collected at 15% of your weekly revenue.
            </p>
            <button
              onClick={() => navigate(`/dashboard/${advance?.merchantId ?? ""}`)}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-lg w-full"
            >
              View Your Dashboard →
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {advance && (
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Advance amount</span>
                  <span className="font-semibold">₦{((advance.amount ?? 0) / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Repayment rate</span>
                  <span className="font-semibold">15% of weekly revenue</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Repayment method</span>
                  <span className="font-semibold">Direct debit mandate (on-demand)</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Factor fee</span>
                  <span className="font-semibold">Fixed at origination</span>
                </div>
              </div>
            )}

            <p className="text-xs text-gray-400">
              By authorizing this mandate, you agree that TradeLedger may debit 15% of your weekly
              Nomba settlement each Monday until the advance balance is fully repaid. Early repayment
              is allowed at any time. The factor fee does not accrue interest.
            </p>

            {consentUrl ? (
              <button
                onClick={openConsentWindow}
                disabled={polling}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold px-6 py-3 rounded-lg w-full"
              >
                {polling ? "Waiting for authorization…" : "Authorize Mandate →"}
              </button>
            ) : (
              <p className="text-sm text-amber-600 bg-amber-50 border border-amber-100 rounded-lg p-3">
                Consent URL not available. Return to your dashboard and try applying again.
              </p>
            )}

            {polling && (
              <p className="text-xs text-gray-400 text-center">
                Complete the authorization in the new tab — this page will update automatically.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
