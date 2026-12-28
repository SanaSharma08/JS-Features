

// 1. ATM INITIAL STATE


const DEMO_PASSCODE = "1234";
const ADMIN_PASSCODE = "9999";

const DENOMINATIONS = [500, 200, 100, 50, 20, 10];

let atmState = {
    notes: {
        500: 100,
        200: 100,
        100: 200,
        50: 100,
        20: 100,
        10: 300
    },
    transactions: []
};



// 2. BALANCE CALCULATION


function calculateBalance() {

    let total = 0;

    for (let denomination in atmState.notes) {
        total += denomination * atmState.notes[denomination];
    }

    return total;
}



// 3. UPDATE BALANCE UI


function updateBalanceUI() {

    const balanceElement = document.getElementById("balance");

    balanceElement.textContent =
        "₹" + calculateBalance().toLocaleString("en-IN");

}



// 4. UPDATE INVENTORY UI


function updateInventoryUI() {

    const inventoryElement = document.getElementById("inventory");

    inventoryElement.innerHTML = "";

    for (let denomination of DENOMINATIONS) {

        let quantity = atmState.notes[denomination];

        let item = document.createElement("div");

        item.classList.add("inventory-item");

        const noteName = document.createElement("span");
        noteName.textContent = `₹${denomination} Notes`;

        const noteQuantity = document.createElement("span");
        noteQuantity.textContent = `${quantity} notes`;

        item.append(noteName, noteQuantity);

        inventoryElement.appendChild(item);
    }
}



// 5. CALCULATE NOTES REQUIRED


function calculateNotes(amount) {

    let notesToDispense = {};
    let remainingAmount = amount;

    for (let note of DENOMINATIONS) {

        let required = Math.floor(remainingAmount / note);

        let available = atmState.notes[note];

        let count = Math.min(required, available);

        notesToDispense[note] = count;

        remainingAmount -= count * note;
    }

    if (remainingAmount !== 0) {
        return null;
    }

    return notesToDispense;
}



// 6. WITHDRAW MONEY


function withdrawMoney(amount) {

    let notes = calculateNotes(amount);

    if (notes === null) {

        return {
            success: false,
            message: "ATM cannot dispense this exact amount."
        };
    }

    for (let denomination in notes) {

        atmState.notes[denomination] -= notes[denomination];

    }

    return {
        success: true,
        message: "Cash withdrawn successfully!",
        notes: notes
    };
}



// 7. HANDLE WITHDRAWAL


function handleWithdrawal() {

    const amountInput = document.getElementById("amount");
    const passcodeInput = document.getElementById("passcode");
    const message = document.getElementById("message");

    const amount = Number(amountInput.value);
    const passcode = passcodeInput.value;

    // Validate passcode
    if (passcode !== DEMO_PASSCODE) {

        message.textContent = "Incorrect passcode!";
        return;
    }

    // Validate amount
    if (!Number.isSafeInteger(amount) || amount <= 0) {

        message.textContent = "Enter a valid positive amount.";
        return;
    }

    // Check balance
    if (amount > calculateBalance()) {

        message.textContent = "Insufficient ATM balance!";
        return;
    }

    // Check denomination compatibility
    if (amount % 10 !== 0) {

        message.textContent = "Amount must be a multiple of ₹10.";
        return;
    }

    // Perform withdrawal
    const result = withdrawMoney(amount);

    if (!result.success) {

        message.textContent = result.message;
        return;
    }

    // Generate note breakdown
    let breakdown = Object.entries(result.notes)
        .filter(([note, count]) => count > 0)
        .map(([note, count]) => `₹${note} × ${count}`)
        .join(", ");

    // Record transaction
    atmState.transactions.push({

        id: Date.now(),
        type: "WITHDRAWAL",
        amount: amount,
        notes: result.notes,
        date: new Date().toLocaleString("en-IN")

    });

    saveATM();

    updateBalanceUI();
    updateInventoryUI();
    updateHistoryUI();

    message.textContent =
        `${result.message} Notes: ${breakdown}`;

    amountInput.value = "";
    passcodeInput.value = "";
}



// 8. LOCAL STORAGE


function saveATM() {

    localStorage.setItem(
        "atmData",
        JSON.stringify(atmState)
    );

}


function loadATM() {

    const savedData = localStorage.getItem("atmData");

    if (!savedData) return;

    try {

        const parsedData = JSON.parse(savedData);

        if (
            !parsedData.notes ||
            !Array.isArray(parsedData.transactions)
        ) {
            throw new Error("Invalid ATM data");
        }

        for (let note of DENOMINATIONS) {

            if (
                !Number.isSafeInteger(parsedData.notes[note]) ||
                parsedData.notes[note] < 0
            ) {
                throw new Error("Invalid note inventory");
            }

        }

        atmState.notes = parsedData.notes;
        atmState.transactions = parsedData.transactions;

    } catch (error) {

        console.error("ATM data loading failed:", error);

        localStorage.removeItem("atmData");

        alert("Invalid saved data. Starting with default inventory.");

    }

}



// 9. TRANSACTION HISTORY


function updateHistoryUI() {

    const historyElement = document.getElementById("history");

    historyElement.innerHTML = "";

    if (atmState.transactions.length === 0) {

        historyElement.textContent = "No transactions yet.";

        return;
    }

    const transactions = [...atmState.transactions].reverse();

    transactions.forEach(transaction => {

        const item = document.createElement("div");

        item.classList.add("inventory-item");

        const details = document.createElement("div");

        const title = document.createElement("strong");

        title.textContent = transaction.type;

        const date = document.createElement("p");

        date.textContent = transaction.date;

        details.append(title, date);

        const amount = document.createElement("strong");

        const sign = transaction.type === "CASH_DEPOSIT" ? "+" : "-";

        amount.textContent =
            `${sign} ₹${transaction.amount.toLocaleString("en-IN")}`;

        item.append(details, amount);

        historyElement.appendChild(item);

    });

}



// 10. ADMIN VAULT


function openVault() {

    const adminPasscode = prompt("Enter Admin Passcode:");

    if (adminPasscode === null) return;

    if (adminPasscode !== ADMIN_PASSCODE) {

        alert("Incorrect Admin Passcode!");
        return;
    }

    const denominationInput = prompt(
        "Select denomination:\n500, 200, 100, 50, 20, 10"
    );

    if (denominationInput === null) return;

    const denomination = Number(denominationInput);

    if (!DENOMINATIONS.includes(denomination)) {

        alert("Invalid denomination!");
        return;
    }

    const quantityInput = prompt(
        `How many ₹${denomination} notes do you want to add?`
    );

    if (quantityInput === null) return;

    if (!/^\d+$/.test(quantityInput)) {

        alert("Enter a valid positive quantity!");
        return;
    }

    const quantity = Number(quantityInput);

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {

        alert("Enter a valid positive quantity!");
        return;
    }

    // Calculate deposited amount
    const depositedAmount = denomination * quantity;

    if (!Number.isSafeInteger(depositedAmount)) {

        alert("Deposit amount is too large!");
        return;
    }

    // Update ATM inventory
    atmState.notes[denomination] += quantity;

    // Record cash replenishment
    atmState.transactions.push({

        id: Date.now(),
        type: "CASH_DEPOSIT",
        amount: depositedAmount,

        notes: {
            [denomination]: quantity
        },

        date: new Date().toLocaleString("en-IN")

    });

    // Save and refresh UI
    saveATM();

    updateBalanceUI();
    updateInventoryUI();
    updateHistoryUI();

    alert(
        `Successfully added ${quantity} notes of ₹${denomination}.\n` +
        `Amount added: ₹${depositedAmount.toLocaleString("en-IN")}`
    );

}



// 11. INITIALIZE ATM


function initializeATM() {

    loadATM();

    updateBalanceUI();

    updateInventoryUI();

    updateHistoryUI();

}



// 12. EVENT LISTENERS


document
    .getElementById("withdrawBtn")
    .addEventListener("click", handleWithdrawal);

document
    .getElementById("vaultBtn")
    .addEventListener("click", openVault);


// Start application
initializeATM();


// 13. PASSWORD TOGGLE

const passcodeInput = document.getElementById("passcode");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", function () {

    if (passcodeInput.type === "password") {

        passcodeInput.type = "text";
        togglePassword.textContent = "🙈";
        togglePassword.setAttribute("aria-label", "Hide passcode");

    } else {

        passcodeInput.type = "password";
        togglePassword.textContent = "👁️";
        togglePassword.setAttribute("aria-label", "Show passcode");

    }

});
