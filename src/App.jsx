
import { useState } from "react";
import "./App.css";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "bundles", label: "My Bundles", icon: "◉" },
  { id: "usage", label: "Data Usage", icon: "⌁" },
  { id: "reports", label: "Reports", icon: "▥" },
];

const today = () => {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
};

const loadData = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  const [bundles, setBundles] = useState(() =>
    loadData("datavalue-bundles")
  );

  const [usageRecords, setUsageRecords] = useState(() =>
    loadData("datavalue-usage")
  );

  const [targetDate, setTargetDate] = useState(
    () => localStorage.getItem("datavalue-target-date") || ""
  );

  const [network, setNetwork] = useState("MTN");
  const [price, setPrice] = useState("");
  const [data, setData] = useState("");
  const [unit, setUnit] = useState("GB");
  const [purchaseDate, setPurchaseDate] = useState(today());
  const [expiryDate, setExpiryDate] = useState("");

  const [usageMode, setUsageMode] = useState("quick");
  const [selectedBundle, setSelectedBundle] = useState("");
  const [usageDate, setUsageDate] = useState(today());
  const [quickAmount, setQuickAmount] = useState("");
  const [quickUnit, setQuickUnit] = useState("MB");
  const [activities, setActivities] = useState([
    { id: crypto.randomUUID(), name: "YouTube", amount: "" },
  ]);
  const [message, setMessage] = useState("");

  const saveBundles = (updated) => {
    setBundles(updated);
    localStorage.setItem("datavalue-bundles", JSON.stringify(updated));
  };

  const saveUsage = (updated) => {
    setUsageRecords(updated);
    localStorage.setItem("datavalue-usage", JSON.stringify(updated));
  };

  const saveTargetDate = (value) => {
    setTargetDate(value);
    localStorage.setItem("datavalue-target-date", value);
  };

  const getUsedMB = (bundleId) =>
    usageRecords
      .filter((record) => record.bundleId === bundleId)
      .reduce((sum, record) => sum + record.totalMB, 0);

  const getRemainingGB = (bundle) =>
    Math.max(0, bundle.totalGB - getUsedMB(bundle.id) / 1024);

  const activeBundles = bundles.filter((bundle) => {
    const remaining = getRemainingGB(bundle);
    const notExpired = !bundle.expiryDate || bundle.expiryDate >= today();
    return remaining > 0 && notExpired;
  });

  const totalRemaining = activeBundles.reduce(
    (sum, bundle) => sum + getRemainingGB(bundle),
    0
  );

  const currentMonth = today().slice(0, 7);

  const monthlySpending = bundles
    .filter((bundle) => bundle.purchaseDate.startsWith(currentMonth))
    .reduce((sum, bundle) => sum + bundle.price, 0);

  const daysRemaining = targetDate
    ? Math.max(
        0,
        Math.ceil(
          (new Date(`${targetDate}T00:00:00`) -
            new Date(`${today()}T00:00:00`)) /
            86400000
        )
      )
    : 0;

  const dailyAllowance =
    daysRemaining > 0 ? (totalRemaining * 1024) / daysRemaining : 0;

  const addBundle = (event) => {
    event.preventDefault();

    const volume = Number(data);
    const amount = Number(price);

    if (!volume || !amount || volume <= 0 || amount <= 0) return;

    const volumeGB = unit === "MB" ? volume / 1024 : volume;

    const newBundle = {
      id: crypto.randomUUID(),
      network,
      price: amount,
      totalGB: volumeGB,
      remainingGB: volumeGB,
      purchaseDate,
      expiryDate,
    };

    saveBundles([...bundles, newBundle]);

    setPrice("");
    setData("");
    setExpiryDate("");
    setActivePage("bundles");
  };

  const removeBundle = (id) => {
    if (!window.confirm("Remove this bundle and its usage history?")) return;

    saveBundles(bundles.filter((bundle) => bundle.id !== id));
    saveUsage(usageRecords.filter((record) => record.bundleId !== id));
  };

  const addActivity = () => {
    setActivities([
      ...activities,
      { id: crypto.randomUUID(), name: "", amount: "" },
    ]);
  };

  const updateActivity = (id, field, value) => {
    setActivities((current) =>
      current.map((activity) =>
        activity.id === id ? { ...activity, [field]: value } : activity
      )
    );
  };

  const removeActivity = (id) => {
    setActivities((current) =>
      current.filter((activity) => activity.id !== id)
    );
  };

  const recordUsage = (event) => {
    event.preventDefault();
    setMessage("");

    const bundle = bundles.find((item) => item.id === selectedBundle);

    if (!bundle) {
      setMessage("Please select a bundle.");
      return;
    }

    if (bundle.expiryDate && bundle.expiryDate < usageDate) {
      setMessage("This bundle had already expired on the selected date.");
      return;
    }

    let totalMB = 0;
    let savedActivities = [];

    if (usageMode === "quick") {
      const amount = Number(quickAmount);

      if (!amount || amount <= 0) {
        setMessage("Enter a valid amount of data used.");
        return;
      }

      totalMB = quickUnit === "GB" ? amount * 1024 : amount;
    } else {
      if (activities.length === 0) {
        setMessage("Add at least one activity.");
        return;
      }

      for (const activity of activities) {
        const amount = Number(activity.amount);

        if (!activity.name.trim() || !amount || amount <= 0) {
          setMessage("Complete every activity and enter a valid amount.");
          return;
        }

        savedActivities.push({
          name: activity.name.trim(),
          amountMB: amount,
        });

        totalMB += amount;
      }
    }

    const remainingBefore = getRemainingGB(bundle) * 1024;

    if (totalMB > remainingBefore) {
      setMessage(
        `Not enough data in this bundle. Only ${remainingBefore.toFixed(1)} MB remains.`
      );
      return;
    }

    const newRecord = {
      id: crypto.randomUUID(),
      bundleId: bundle.id,
      network: bundle.network,
      date: usageDate,
      mode: usageMode,
      totalMB,
      activities: savedActivities,
    };

    saveUsage([...usageRecords, newRecord]);

    setQuickAmount("");
    setActivities([
      { id: crypto.randomUUID(), name: "YouTube", amount: "" },
    ]);
    setMessage("Usage recorded successfully.");
  };

  const deleteUsageRecord = (id) => {
    if (!window.confirm("Delete this usage record?")) return;

    saveUsage(usageRecords.filter((record) => record.id !== id));
  };

  const pageTitle = {
    dashboard: "Dashboard",
    bundles: "My Bundles",
    add: "Add Purchase",
    usage: "Data Usage",
    reports: "Reports",
  };

  const renderBundle = (bundle) => {
    const remaining = getRemainingGB(bundle);
    const used = bundle.totalGB - remaining;
    const expired = bundle.expiryDate && bundle.expiryDate < today();
    const status = expired
      ? "Expired"
      : remaining <= 0
        ? "Exhausted"
        : "Active";

    return (
      <article className="bundle-card" key={bundle.id}>
        <div className="bundle-top">
          <span className={`network-dot ${bundle.network.toLowerCase()}`} />
          <span className="network-name">{bundle.network}</span>
          <span className={`status-pill ${status.toLowerCase()}`}>
            {status}
          </span>
        </div>

        <div className="bundle-amount">
          <strong>{remaining.toFixed(2)} GB</strong>
          <span>remaining</span>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(100, (remaining / bundle.totalGB) * 100)}%`,
            }}
          />
        </div>

        <div className="bundle-details">
          <span>Used: {used.toFixed(2)} GB</span>
          <span>Purchased: {bundle.totalGB.toFixed(2)} GB</span>
        </div>

        <div className="bundle-footer">
          <span>{bundle.price.toLocaleString()} FCFA</span>
          <button
            className="text-button"
            onClick={() => removeBundle(bundle.id)}
          >
            Remove
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">D</div>
          <span>
            Data<span className="brand-accent">Value</span>
          </span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "selected" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">i</div>
            <strong>Stay in control</strong>
            <p>Keep track of every bundle and every FCFA.</p>
          </div>
          <div className="profile">
            <div className="avatar">U</div>
            <div>
              <strong>My Account</strong>
              <span>Personal workspace</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">MY WORKSPACE /</span>
            <h1>{pageTitle[activePage]}</h1>
          </div>

          <button
            className="primary-button top-add"
            onClick={() => setActivePage("add")}
          >
            + Add Purchase
          </button>
        </header>

        {activePage === "dashboard" && (
          <div className="page-content">
            <section className="welcome-banner">
              <div className="welcome-copy">
                <span className="eyebrow">YOUR INTERNET, UNDER CONTROL</span>
                <h2>Make every megabyte count.</h2>
                <p>
                  Track your data, monitor your spending and stay ahead of your
                  internet needs.
                </p>
                <button
                  className="banner-button"
                  onClick={() => setActivePage("add")}
                >
                  Add your first bundle →
                </button>
              </div>
              <div className="banner-art">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="signal-circle">
                  <span>WiFi</span>
                  <strong>DATA</strong>
                </div>
              </div>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <div className="stat-heading">
                  <span>DATA REMAINING</span>
                  <span className="stat-icon blue">◉</span>
                </div>
                <strong className="stat-value">
                  {totalRemaining.toFixed(2)} <small>GB</small>
                </strong>
                <p>Across your active bundles</p>
              </article>

              <article className="stat-card">
                <div className="stat-heading">
                  <span>MONTHLY SPENDING</span>
                  <span className="stat-icon green">₣</span>
                </div>
                <strong className="stat-value">
                  {monthlySpending.toLocaleString()} <small>FCFA</small>
                </strong>
                <p>Purchases this month</p>
              </article>

              <article className="stat-card">
                <div className="stat-heading">
                  <span>ACTIVE BUNDLES</span>
                  <span className="stat-icon purple">▣</span>
                </div>
                <strong className="stat-value">{activeBundles.length}</strong>
                <p>Currently available bundles</p>
              </article>
            </section>

            <section className="plan-card">
              <div>
                <span className="plan-eyebrow">YOUR DATA PLAN</span>
                <h2>When do you plan to buy data again?</h2>
                <p>Set a target date to calculate your daily data allowance.</p>
              </div>
              <div className="plan-controls">
                <input
                  type="date"
                  min={today()}
                  value={targetDate}
                  onChange={(event) => saveTargetDate(event.target.value)}
                />
                {targetDate && (
                  <button
                    className="text-button"
                    onClick={() => saveTargetDate("")}
                  >
                    Clear date
                  </button>
                )}
              </div>

              {targetDate && daysRemaining > 0 && (
                <div className="allowance-result">
                  <div>
                    <span>YOUR DAILY DATA ALLOWANCE</span>
                    <strong>{dailyAllowance.toFixed(0)} MB</strong>
                  </div>
                  <p>
                    Based on {totalRemaining.toFixed(2)} GB remaining over{" "}
                    {daysRemaining} day{daysRemaining === 1 ? "" : "s"}.
                  </p>
                </div>
              )}

              {targetDate && daysRemaining === 0 && (
                <p className="form-message">
                  Your target date is today. Set a future date to calculate a
                  daily allowance.
                </p>
              )}
            </section>

            <section className="section-heading">
              <div>
                <h2>Your active bundles</h2>
                <p>Keep an eye on your available data.</p>
              </div>
              <button
                className="text-button"
                onClick={() => setActivePage("bundles")}
              >
                View all →
              </button>
            </section>

            {activeBundles.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">◉</div>
                <h3>Your data journey starts here</h3>
                <p>
                  You haven't recorded any bundles yet. Add your first purchase
                  to start tracking your internet.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setActivePage("add")}
                >
                  + Add a bundle
                </button>
              </div>
            ) : (
              <div className="bundle-grid">
                {activeBundles.slice(0, 3).map(renderBundle)}
              </div>
            )}

            <button
              className="primary-button usage-shortcut"
              onClick={() => setActivePage("usage")}
            >
              Record data consumption
            </button>
          </div>
        )}

        {activePage === "bundles" && (
          <div className="page-content">
            <section className="section-heading">
              <div>
                <h2>All your bundles</h2>
                <p>Each purchase is tracked separately.</p>
              </div>
              <button
                className="primary-button"
                onClick={() => setActivePage("add")}
              >
                + Add Purchase
              </button>
            </section>

            {bundles.length === 0 ? (
              <div className="empty-state">
                <h3>No bundles recorded</h3>
                <p>Add a data purchase to see it here.</p>
              </div>
            ) : (
              <div className="bundle-grid">{bundles.map(renderBundle)}</div>
            )}
          </div>
        )}

        {activePage === "add" && (
          <div className="page-content form-page">
            <section className="form-card">
              <h2>Record a new purchase</h2>
              <p>Enter the details of the data bundle you purchased.</p>

              <form onSubmit={addBundle}>
                <label>Network provider</label>
                <select
                  value={network}
                  onChange={(event) => setNetwork(event.target.value)}
                >
                  <option>MTN</option>
                  <option>Orange</option>
                  <option>Camtel</option>
                  <option>Nexttel</option>
                </select>

                <label>Amount paid (FCFA)</label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="e.g. 1000"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />

                <label>Data volume</label>
                <div className="data-field">
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    required
                    placeholder="e.g. 2"
                    value={data}
                    onChange={(event) => setData(event.target.value)}
                  />
                  <select
                    value={unit}
                    onChange={(event) => setUnit(event.target.value)}
                  >
                    <option value="GB">GB</option>
                    <option value="MB">MB</option>
                  </select>
                </div>

                <label>Purchase date</label>
                <input
                  type="date"
                  required
                  value={purchaseDate}
                  onChange={(event) => setPurchaseDate(event.target.value)}
                />

                <label>
                  Expiry date <span>(optional)</span>
                </label>
                <input
                  type="date"
                  min={purchaseDate}
                  value={expiryDate}
                  onChange={(event) => setExpiryDate(event.target.value)}
                />

                <button className="primary-button submit-button">
                  Save Purchase
                </button>
              </form>
            </section>
          </div>
        )}

        {activePage === "usage" && (
          <div className="page-content">
            <section className="usage-summary">
              <div>
                <span>AVAILABLE DATA</span>
                <strong>{totalRemaining.toFixed(2)} GB</strong>
              </div>
              <div>
                <span>TOTAL RECORDED USAGE</span>
                <strong>
                  {(
                    usageRecords.reduce((sum, record) => sum + record.totalMB, 0) /
                    1024
                  ).toFixed(2)}{" "}
                  GB
                </strong>
              </div>
              <div>
                <span>DAILY TARGET</span>
                <strong>
                  {daysRemaining > 0 ? `${dailyAllowance.toFixed(0)} MB` : "Not set"}
                </strong>
              </div>
            </section>

            <section className="form-card usage-form-card">
              <h2>Record data consumption</h2>
              <p>Choose how you want to record your data usage.</p>

              <div className="usage-tabs">
                <button
                  type="button"
                  className={usageMode === "quick" ? "active" : ""}
                  onClick={() => {
                    setUsageMode("quick");
                    setMessage("");
                  }}
                >
                  Quick daily entry
                </button>
                <button
                  type="button"
                  className={usageMode === "activities" ? "active" : ""}
                  onClick={() => {
                    setUsageMode("activities");
                    setMessage("");
                  }}
                >
                  By activity
                </button>
              </div>

              <form onSubmit={recordUsage}>
                <label>Select bundle</label>
                <select
                  required
                  value={selectedBundle}
                  onChange={(event) => setSelectedBundle(event.target.value)}
                >
                  <option value="">Choose a bundle</option>
                  {activeBundles.map((bundle) => (
                    <option key={bundle.id} value={bundle.id}>
                      {bundle.network} — {getRemainingGB(bundle).toFixed(2)} GB
                      remaining
                    </option>
                  ))}
                </select>

                <label>Date of usage</label>
                <input
                  type="date"
                  max={today()}
                  required
                  value={usageDate}
                  onChange={(event) => setUsageDate(event.target.value)}
                />

                {usageMode === "quick" ? (
                  <>
                    <label>Total data consumed</label>
                    <div className="data-field">
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        required
                        placeholder="e.g. 350"
                        value={quickAmount}
                        onChange={(event) => setQuickAmount(event.target.value)}
                      />
                      <select
                        value={quickUnit}
                        onChange={(event) => setQuickUnit(event.target.value)}
                      >
                        <option value="MB">MB</option>
                        <option value="GB">GB</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <label>Activities and data consumed (MB)</label>
                    <div className="activity-list">
                      {activities.map((activity) => (
                        <div className="activity-row" key={activity.id}>
                          <input
                            type="text"
                            placeholder="Activity e.g. YouTube"
                            value={activity.name}
                            onChange={(event) =>
                              updateActivity(
                                activity.id,
                                "name",
                                event.target.value
                              )
                            }
                            required
                          />
                          <input
                            type="number"
                            min="0.01"
                            step="any"
                            placeholder="MB"
                            value={activity.amount}
                            onChange={(event) =>
                              updateActivity(
                                activity.id,
                                "amount",
                                event.target.value
                              )
                            }
                            required
                          />
                          <button
                            type="button"
                            className="remove-activity"
                            onClick={() => removeActivity(activity.id)}
                            aria-label="Remove activity"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="text-button add-activity"
                      onClick={addActivity}
                    >
                      + Add another activity
                    </button>
                    <p className="activity-total">
                      Total:{" "}
                      {activities
                        .reduce(
                          (sum, activity) => sum + (Number(activity.amount) || 0),
                          0
                        )
                        .toFixed(1)}{" "}
                      MB
                    </p>
                  </>
                )}

                {message && (
                  <p
                    className={`form-message ${
                      message.includes("successfully") ? "success" : ""
                    }`}
                  >
                    {message}
                  </p>
                )}

                <button className="primary-button submit-button">
                  Save Consumption
                </button>
              </form>
            </section>

            <section className="section-heading usage-history-heading">
              <div>
                <h2>Consumption history</h2>
                <p>Your recorded data usage.</p>
              </div>
            </section>

            {usageRecords.length === 0 ? (
              <div className="empty-state">
                <h3>No usage recorded yet</h3>
                <p>Your consumption records will appear here.</p>
              </div>
            ) : (
              <div className="history-list">
                {[...usageRecords].reverse().map((record) => (
                  <article className="history-card" key={record.id}>
                    <div>
                      <strong>{record.network}</strong>
                      <span>{record.date}</span>
                      <p>
                        {record.mode === "quick"
                          ? "Quick daily entry"
                          : record.activities.map((item) => item.name).join(", ")}
                      </p>
                    </div>
                    <div className="history-amount">
                      <strong>{record.totalMB.toFixed(1)} MB</strong>
                      <button
                        className="text-button"
                        onClick={() => deleteUsageRecord(record.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activePage === "reports" && (
          <div className="page-content">
            <section className="usage-summary">
              <div>
                <span>ALL-TIME SPENDING</span>
                <strong>
                  {bundles
                    .reduce((sum, bundle) => sum + bundle.price, 0)
                    .toLocaleString()}{" "}
                  FCFA
                </strong>
              </div>
              <div>
                <span>ALL-TIME DATA USED</span>
                <strong>
                  {(
                    usageRecords.reduce((sum, record) => sum + record.totalMB, 0) /
                    1024
                  ).toFixed(2)}{" "}
                  GB
                </strong>
              </div>
              <div>
                <span>RECORDED PURCHASES</span>
                <strong>{bundles.length}</strong>
              </div>
            </section>
            <div className="empty-state">
              <h3>More insights coming</h3>
              <p>
                Detailed spending trends and activity comparisons will be added
                in the next stage.
              </p>
            </div>
          </div>
        )}

        <footer className="app-footer">
          <span>DataValue</span>
          <span>Manage your data. Make smarter decisions.</span>
        </footer>
      </main>

      <nav className="mobile-nav">
        {navigation.map((item) => (
          <button
            key={item.id}
            className={activePage === item.id ? "mobile-selected" : ""}
            onClick={() => setActivePage(item.id)}
          >
            <span>{item.icon}</span>
            <small>{item.label}</small>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
