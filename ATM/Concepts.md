// concepts used 

- DOM manipulation
- Event handling
- Arrays and objects
- Conditional logic
- Functions
- LocalStorage
- Data persistence
- State management
- Input validation
- UI updates based on application state

- Greedy algorithms
- Math.floor() and Math.min()
- Functions and return values
- Conditional validation
- DOM event listeners
- Array methods: filter(), map()
- Object.entries()
- Updating application state
- Separating business logic from UI logic


- Save cash inventory.
- Persist transaction history.
- Restore previous ATM state on page reload.
- Display transaction records dynamically.
- Prevent the initial balance from resetting every time the page loads.

ATM maintains two things:
1. The total money available.
2. The number of notes available for each denomination.
This distinction is important. An ATM might have ₹10,000 available but not enough notes of the required denominations to dispense a particular transaction.



ATM Dashboard: Balance · Withdraw · Transaction History

Transaction Engine: Validate · Check balance · Calculate notes

ATM State Manager: Update cash inventory · Update balance

LocalStorage: t ATM state and transaction history



// atmState is an object containing three properties:
- notes: Another object containing denomination and quantity.
- transactions: An array that will store transaction records.
- passcode: Our demo transaction passcode.
// Why use an object for notes?
- Because denominations are dynamic. Instead of creating six separate variables, we can loop through all denominations.

# Here we learn three important things:
- getElementById() selects an HTML element.
- textContent changes its displayed text.
- toLocaleString("en-IN") formats numbers using Indian number formatting.



# cash inventory display 

function updateInventoryUI() {

    const inventoryElement =
        document.getElementById("inventory");

    inventoryElement.innerHTML = "";

    for (let denomination in atmState.notes) {

        let quantity = atmState.notes[denomination];

        let item = document.createElement("div");

        item.classList.add("inventory-item");

        item.innerHTML = `
            <span>₹${denomination} Notes</span>
            <span>${quantity} notes</span>
        `;

        inventoryElement.appendChild(item);
    }
}

Notice the sequence:
1. Select the inventory container.
2. Clear its existing contents.
3. Loop through the notes object.
4. Create a new HTML element.
5. Add its class.
6. Insert the denomination and quantity.
7. Append it to the container.


1. Understand LocalStorage
LocalStorage is a browser feature that allows websites to store data persistently.

- Your ATM Application: JavaScript variables · Current application state

- Browser LocalStorage: Saved ATM data · Survives page refreshes


- There are four important operations:
Method	Purpose
setItem()	Save data
getItem()	Retrieve data
removeItem()	Delete specific data
clear()	Delete all LocalStorage data for the origin
One catch: LocalStorage stores strings, not JavaScript objects.

Therefore, we use:
- JSON.stringify() to convert objects into strings.
- JSON.parse() to convert strings back into objects.




function loadATM() {

    const savedData = localStorage.getItem("atmData");

    if (savedData) {

        atmState = JSON.parse(savedData);

    }

}

What happens here?
1. Browser checks whether "atmData" exists.
2. If it exists, we retrieve the string.
3. JSON.parse() converts it into an object.
4. We replace our initial ATM state with the saved state.
Important: We must load saved data before rendering the dashboard.



- Customer passcode : 1234 - Withdrawal

- Admin passcode: 9999 - Vault
