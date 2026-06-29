import { useEffect, useState } from "react";

export default function Admin() {
  const [portfolio, setPortfolio] = useState(null);
  const [reconciling, setReconciling] = useState(false);

  useEffect(() => {
    fetch("/admin/advances")
      .then((r) => r.json())
      .then(setPortfolio);
  }, []);

  async function triggerReconcile() {
    setReconciling(true);
    await fetch("/admin/reconcile", { method: "POST" });
    setTimeout(() => setReconciling(false), 3000);
  }

  const statusColor = {
    active: "bg-green-100 text-green-700",
    pending_consent: "bg-yellow-100 text-yellow-700",
    settled: "bg-gray-100 text-gray-500",
    delinquent: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">TradeLedger Admin</h1>
            <p className="text-gray-500 text-sm">Loan portfolio overview</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={triggerReconcile}
              disabled={reconciling}
              className="text-sm px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:text-gray-400"
            >
              {reconciling ? "Reconciling..." : "Run Reconciliation"}
            </button>
            <a href="/" className="text-sm px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              + New Merchant
            </a>
          </div>
        </div>

        {!portfolio ? (
          <p className="text-gray-400">Loading...</p>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-50 flex gap-6 text-sm text-gray-500">
              <span>{portfolio.count} advances</span>
              <span>
                Total disbursed: ₦{(portfolio.advances.reduce((s, a) => s + a.amountNaira, 0)).toLocaleString()}
              </span>
              <span>
                Outstanding: ₦{(portfolio.advances.reduce((s, a) => s + a.balanceNaira, 0)).toLocaleString()}
              </span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-50">
                  {["Merchant", "Amount (₦)", "Repaid (₦)", "Balance (₦)", "Progress", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {portfolio.advances.map((a) => (
                  <tr key={a.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{a.merchant}</p>
                      <p className="text-gray-400 text-xs">{a.email}</p>
                    </td>
                    <td className="px-4 py-3">{a.amountNaira.toLocaleString()}</td>
                    <td className="px-4 py-3">{a.totalRepaidNaira.toLocaleString()}</td>
                    <td className="px-4 py-3">{a.balanceNaira.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${a.progressPercent}%` }}
                          />
                        </div>
                        <span className="text-gray-500">{a.progressPercent}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[a.status] ?? "bg-gray-100 text-gray-500"}`}>
                        {a.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
