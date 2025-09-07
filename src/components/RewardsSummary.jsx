import React from "react";
import { format } from "date-fns";

export default function RewardsSummary({ customer, monthsData, totalPoints }) {
  const monthEntries = Object.entries(monthsData ?? {}).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  return (
    <div className="card">
      <h3>
        Rewards Summary{" "}
        {customer ? (
          <span className="pill">{customer.customerName}</span>
        ) : null}
      </h3>
      {monthEntries.length === 0 ? (
        <p className="muted">No rewards in the selected range.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th>Reward Points</th>
            </tr>
          </thead>
          <tbody>
            {monthEntries.map(([ym, pts]) => {
              const [year, month] = ym.split("-").map(Number);
              const d = new Date(year, month - 1, 1);

              return (
                <tr key={ym}>
                  <td>{format(d, "LLLL yyyy")}</td>
                  <td>{Math.round(pts)}</td>
                </tr>
              );
            })}
            <tr className="totals">
              <td>Total</td>
              <td>{Math.round(totalPoints || 0)}</td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}
