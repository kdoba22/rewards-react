import React, { useEffect, useMemo, useState } from "react";
import CustomerList from "./components/CustomerList.jsx";
import RewardsSummary from "./components/RewardsSummary.jsx";
import TransactionsTable from "./components/TransactionsTable.jsx";
import { aggregate, filterLastNMonths } from "./utils/rewards.js";
import { format } from "date-fns";
import "./styles.css";

const MONTHS_OPTIONS = [3, 4, 5, 6];

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [months, setMonths] = useState(3);

  // Simulate an async API fetch
  useEffect(() => {
    setLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      fetch(`/data/transactions.json?ts=${Date.now()}`)
        .then((data) => {
          if (!data.ok) throw new Error("Failed to fetch transactions");
          return data.json();
        })
        .then((data) => {
          setTransactions(data);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // Unique list of customers
  const customers = useMemo(() => {
    const map = new Map();
    for (const t of transactions) map.set(t.customerId, t.customerName);
    return Array.from(map.entries()).map(([customerId, customerName]) => ({
      customerId,
      customerName,
    }));
  }, [transactions]);

  // Filter by last N months (anchored to the newest transaction date)
  const filteredTxns = useMemo(
    () => filterLastNMonths(transactions, months),
    [transactions, months]
  );

  // Apply customer filter if set
  const visibleTxns = useMemo(() => {
    return selectedCustomerId
      ? filteredTxns.filter((t) => t.customerId === selectedCustomerId)
      : filteredTxns;
  }, [filteredTxns, selectedCustomerId]);

  // Aggregate the visible set
  const { byCustomerMonth, totals } = useMemo(
    () => aggregate(visibleTxns),
    [visibleTxns]
  );

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.customerId === selectedCustomerId),
    [customers, selectedCustomerId]
  );

  // For UI hints (“Months in view”)
  const monthsPresent = useMemo(() => {
    const set = new Set(
      visibleTxns.map((t) => {
        const [y, m, d] = t.date.split("-").map(Number);
        const dt = new Date(y, m - 1, d, 12);
        return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
          2,
          "0"
        )}`;
      })
    );
    return Array.from(set)
      .sort()
      .map((ym) => {
        const [y, m] = ym.split("-").map(Number);
        const d = new Date(y, m - 1, 1, 12);
        return { key: ym, label: format(d, "LLLL yyyy") };
      });
  }, [visibleTxns]);

  return (
    <>
      <header>
        <h1>Retailer Rewards Dashboard</h1>
      </header>

      <div className="container">
        <div
          className="card controls"
          style={{ justifyContent: "space-between" }}
        >
          <div className="controls">
            <label htmlFor="months">Show last</label>
            <select
              id="months"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
            >
              {MONTHS_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m} months
                </option>
              ))}
            </select>
            <span className="muted">
              Months in view:{" "}
              {monthsPresent.map((m) => m.label).join(" • ") || "—"}
            </span>
          </div>
          <div className="controls">
            {loading ? <span className="pill">Loading…</span> : null}
            {error ? (
              <span className="pill" style={{ background: "#fecaca" }}>
                Error: {error}
              </span>
            ) : null}
          </div>
        </div>

        <div className="row">
          <div>
            <CustomerList
              customers={customers}
              selectedId={selectedCustomerId}
              onSelect={setSelectedCustomerId}
            />
            <RewardsSummary
              customer={selectedCustomer}
              monthsData={
                selectedCustomer
                  ? byCustomerMonth[selectedCustomer.customerId]
                  : Object.values(byCustomerMonth)[0]
              }
              totalPoints={
                selectedCustomer
                  ? totals[selectedCustomer.customerId]
                  : Object.values(totals)[0]
              }
            />
          </div>
          <div>
            <TransactionsTable transactions={visibleTxns} />
          </div>
        </div>
      </div>
    </>
  );
}
