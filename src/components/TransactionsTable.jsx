import React from "react";
import { format } from "date-fns";
import { calcPoints } from "../utils/rewards.js";

export default function TransactionsTable({ transactions }) {
  return (
    <div className="card">
      <h3>Transactions</h3>
      {transactions.length === 0 ? (
        <p className="muted">No transactions for the current selection.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id}>
                <td>{format(new Date(t.date), "yyyy-MM-dd")}</td>
                <td>{t.customerName}</td>
                <td>${t.amount.toFixed(2)}</td>
                <td>{calcPoints(t.amount).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
