import { useState } from "react";
import { useNavigate } from "react-router-dom";

const BANK_CODES = [
  { code: "057", name: "Zenith Bank" },
  { code: "058", name: "GTBank" },
  { code: "044", name: "Access Bank" },
  { code: "011", name: "First Bank" },
  { code: "035", name: "Wema Bank" },
  { code: "032", name: "Union Bank" },
];

export default function Onboard() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customerId: "", name: "", email: "", phone: "",
    bankCode: "057", accountNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function set(k) {
    return (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/merchants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      navigate(`/dashboard/${data.merchantId}`, { state: data });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-green-700">TradeLedger</h1>
          <p className="text-gray-500 mt-1">Revenue-based financing for Nomba merchants</p>
        </div>

        <form onSubmit={submit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Get your credit score in 60 seconds</h2>

          {[
            { label: "Nomba Customer ID", key: "customerId", placeholder: "cus_..." },
            { label: "Business Name", key: "name", placeholder: "Adaeze's Food Stall" },
            { label: "Email", key: "email", placeholder: "adaeze@example.com", type: "email" },
            { label: "Phone", key: "phone", placeholder: "08012345678" },
            { label: "Account Number", key: "accountNumber", placeholder: "0000000000" },
          ].map(({ label, key, placeholder, type = "text" }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={set(key)}
                placeholder={placeholder}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bank</label>
            <select
              value={form.bankCode}
              onChange={set("bankCode")}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {BANK_CODES.map((b) => (
                <option key={b.code} value={b.code}>{b.name}</option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? "Analysing your revenue..." : "Check My Credit Score →"}
          </button>
        </form>
      </div>
    </div>
  );
}
