export default function AdvanceOffer({ offer, onApply, applying, error }) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
      <p className="text-sm font-medium text-green-700 mb-1">Advance Offer</p>
      <p className="text-4xl font-bold text-green-800 mb-1">
        ₦{offer.amountNaira.toLocaleString()}
      </p>
      <p className="text-sm text-green-600 mb-4">
        Repayable at 15% of weekly revenue · No fixed installments
      </p>

      <div className="bg-white rounded-xl p-4 mb-4 text-sm text-gray-600 space-y-1">
        <p>✓ Funds disbursed within minutes</p>
        <p>✓ Repayment pauses automatically if revenue drops</p>
        <p>✓ No collateral, no paperwork, no branch visit</p>
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>
      )}

      <button
        onClick={onApply}
        disabled={applying}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg transition-colors"
      >
        {applying ? "Processing..." : "Apply for Advance →"}
      </button>
    </div>
  );
}
