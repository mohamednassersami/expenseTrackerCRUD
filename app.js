// 1) Get Elements
// ==== Values ====
const description = document.querySelector("#description");
const amount = document.querySelector("#amount");
const type = document.querySelector("#type");
const date = document.querySelector("#date");

// ==== Buttons ====
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

// === Form and List ===
const transactionForm = document.querySelector("#transactionForm");
const transactionsList = document.querySelector("#transactionsList");

// === Addons ===
const formTitle = document.getElementById("formTitle");
const message = document.getElementById("message");

// === Filter Buttons ===
const filterButtons = document.querySelectorAll(".filter-btn");

// 2) Initialize Variables (Look a like DB)
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let updateId = null;
let currentFilter = "all";

// 3) Save Transactions to LocalStorage
function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// 4) Prevent HTML Injection
function escapeHTML(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

// 5) Form Submit (Create / Update)
transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // Create Transaction Object
  const transaction = {
    id: updateId === null ? Date.now() : updateId,
    description: description.value.trim(),
    amount: Number(amount.value),
    type: type.value,
    date: date.value,
  };

  // Validation
  if (
    transaction.description === "" ||
    transaction.type === "" ||
    transaction.date === "" ||
    transaction.amount <= 0 ||
    !Number.isFinite(transaction.amount)
  ) {
    showMessage("Please enter valid data", "danger");
    return;
  }

  if (updateId === null) {
    createTransaction(transaction);
  } else {
    updateTransaction(transaction);
  }

  saveTransactions();
  clearForm();
  displayTransactions();
});

// 6) Create Transaction
function createTransaction(transaction) {
  transactions.push(transaction);
  showMessage("Transaction added successfully", "success");
}

// 7) Display Transactions
const emptyMessages = {
  all: "No transactions yet. Add your first one using the form.",
  income: "No income added yet.",
  expense: "No expenses added yet.",
};

// Set Today's Date
function setTodayDate() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  date.value = now.toISOString().split("T")[0];
}

function displayTransactions() {
  let cards = "";

  // Display Data Using Current Filter
  const visibleTransactions = transactions.filter((transaction) => {
    return currentFilter === "all" || transaction.type === currentFilter;
  });

  visibleTransactions.forEach((transaction) => {
    const isIncome = transaction.type === "income";
    const amountClass = isIncome ? "amount-income" : "amount-expense";
    const sign = isIncome ? "+" : "-";

    const typeLabel = isIncome ? "Income" : "Expense";
    const shortDate = new Date(
      `${transaction.date}T00:00:00`,
    ).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    cards += `
  <div class="transaction d-flex flex-wrap align-items-center gap-3">
    <div class="transaction-info">
      <strong>${escapeHTML(transaction.description)}</strong>
      <div class="small text-secondary">${shortDate} · <span class="${amountClass}">${typeLabel}</span></div>
    </div>
    <div class="transaction-actions d-flex flex-wrap align-items-center justify-content-between gap-3">
      <strong class="${amountClass} transaction-amount">${sign}${transaction.amount.toFixed(2)} EGP</strong>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-light btn-sm" onclick="editTransaction(${transaction.id})">Edit</button>
        <button class="btn btn-outline-danger btn-sm" onclick="deleteTransaction(${transaction.id})">Delete</button>
      </div>
    </div>
  </div>
`;
  });

  if (visibleTransactions.length === 0) {
    cards = `
      <div class="transaction text-center text-secondary">
        ${emptyMessages[currentFilter]}
      </div>
    `;
  }

  // Display Transactions
  transactionsList.innerHTML = cards;

  // Update Balance
  updateBalance();
}

// 8) Edit Transaction
function editTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);

  description.value = transaction.description;
  amount.value = transaction.amount;
  type.value = transaction.type;
  date.value = transaction.date;

  // Save Transaction ID
  updateId = id;

  // Change Button Text
  submitBtn.textContent = "Update Transaction";

  // Change Form Title
  formTitle.textContent = "Update Transaction";

  // Show Cancel Button
  cancelBtn.classList.remove("d-none");

  // Scroll to Form
  transactionForm.scrollIntoView({
    behavior: "smooth",
  });
}

// 9) Update Transaction
function updateTransaction(transaction) {
  const index = transactions.findIndex((item) => item.id === updateId);
  transactions[index] = transaction;
  showMessage("Transaction Updated Successfully", "success");
}

// 10) Delete Transaction
function deleteTransaction(id) {
  if (!confirm("Delete this transaction?")) {
    showMessage("Delete cancelled", "secondary");
    return;
  }

  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  if (updateId === id) clearForm();
  displayTransactions();
  showMessage("Transaction deleted successfully", "success");
}

// 11) Filter Transactions
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    displayTransactions();
  });
});

// 12) Clear Form
function clearForm() {
  transactionForm.reset();
  setTodayDate();
  updateId = null;
  submitBtn.textContent = "Add Transaction";
  formTitle.textContent = "New Transaction";
  cancelBtn.classList.add("d-none");
}

// 13) Cancel Update
cancelBtn.addEventListener("click", () => {
  clearForm();
  showMessage("Edit cancelled", "secondary");
});

// 14) Update Balance
function updateBalance() {
  const totalIncome = transactions.reduce((total, transaction) => {
    return total + (transaction.type === "income" ? transaction.amount : 0);
  }, 0);

  const totalExpenses = transactions.reduce((total, transaction) => {
    return total + (transaction.type === "expense" ? transaction.amount : 0);
  }, 0);

  const currentBalance = totalIncome - totalExpenses;

  document.getElementById("totalIncome").textContent = totalIncome.toFixed(2);
  document.getElementById("totalExpenses").textContent =
    totalExpenses.toFixed(2);
  document.getElementById("balance").textContent =
    `${currentBalance.toFixed(2)} EGP`;
}

// 15) Show Alert Messages
let messageTimeout;
function showMessage(text, alertType) {
  clearTimeout(messageTimeout);

  message.innerHTML = `
  <div class="alert alert-${alertType}">${escapeHTML(text)}</div>
  `;

  // Remove Message After 3 seconds
  messageTimeout = setTimeout(() => {
    message.innerHTML = "";
  }, 3000);
}

// 16) Start Application
setTodayDate();
displayTransactions();
