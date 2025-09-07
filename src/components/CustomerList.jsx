import React from "react";

export default function CustomerList({ customers, selectedId, onSelect }) {
  return (
    <div className="card">
      <h3>Customers</h3>
      <div className="controls">
        <label htmlFor="customer">Pick customer:</label>
        <select
          id="customer"
          value={selectedId ?? ""}
          onChange={(e) => onSelect(e.target.value)}
        >
          <option value="">-- All customers --</option>
          {customers.map((c) => (
            <option key={c.customerId} value={c.customerId}>
              {c.customerName}
            </option>
          ))}
        </select>
      </div>
      <p className="muted" style={{ marginTop: ".5rem" }}>
        Select a customer to view monthly rewards and transactions.
      </p>
    </div>
  );
}
