import { nombaRequest } from "./auth.js";

export function toNombaDate(d) {
  return d.toISOString().split("T")[0];
}

export function subDays(d, n) {
  return new Date(d.getTime() - n * 24 * 60 * 60 * 1000);
}

export async function fetchTransactions(dateFrom, dateTo) {
  const all = [];
  let page = 1;

  while (true) {
    const res = await nombaRequest(
      "GET",
      `/transactions?dateFrom=${dateFrom}&dateTo=${dateTo}&page=${page}`
    );
    const batch = res.data?.transactions ?? [];
    all.push(...batch);
    if (batch.length === 0 || !res.data?.nextPage) break;
    page++;
  }

  return all;
}

export async function getMerchantHistory() {
  const dateTo = toNombaDate(new Date());
  const dateFrom = toNombaDate(subDays(new Date(), 90));
  return fetchTransactions(dateFrom, dateTo);
}
