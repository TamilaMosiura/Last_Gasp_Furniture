const mainContainer = document.getElementById('main-content');
const invoiceContainer = document.getElementById('invoice-container');
const purchasedItemsTable = document.getElementById('purchased-items-table');

const productNames = ["Chair", "Recliner", "Table", "Umbrella"];
const productPrices = [25.50, 37.75, 49.95, 24.89];

// Step 9: All valid US state and territory abbreviations
const stateAbbreviations = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
    "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
    "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
    "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "PR",
    "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "VI", "WA",
    "WV", "WI", "WY"
];

const TAX_RATE = 0.15;
const FREE_SHIPPING_AFTER = 100;

const ZONE_TO_SHIPING_PRICE = [0.00, 20.00, 30.00, 35.00, 45.00, 50.00, 50.00];


// Step 1. Ask item desired to be purchased.
function askForPurchase() {
    const purchasedProducts = [];
    const purchasedProductsQty = [];


    while (true) {
        const productInput = prompt(
            `What item would you like to buy today: Chair, Recliner, Table or Umbrella?`
        );

        // Handle cancellation 
        if (productInput === null) {
            alert("You canceled the purchase. You can start over again later!");
            return;
        }

        const productInputLower = productInput.toLocaleLowerCase();
        // Step 2a. [item name] is the actual name of the item entered.
        const actualProductName = getProductByUserInput(productInputLower);

        // Handle not valid product
        if (!actualProductName) {
            alert("Your product is not valid. Please, try again!");
            continue;
        }

        // Step 2. After the user enters the names of the product, ask for the quantity of item desired to be purchased. 
        const productQtyInput = prompt(
            `How many ${actualProductName} would you like to buy?`
        );

        // Handle cancellation 
        if (productQtyInput === null) {
            alert("You canceled the purchase. You can start over again later!");
            return;
        }

        // Handle not valid qty
        const productQty = Number(productQtyInput)
        const isIntProductQty = isProductQtyInteger(productQty)
        if (!isIntProductQty || productQty <= 0) {
            alert("Your product qty is not valid. Please, try again!");
            continue;
        }

        // Step 2b. Store the item name and quantity and ask if they want to shop some more:
        purchasedProducts.push(actualProductName);
        purchasedProductsQty.push(productQty);

        // Step 3. If yes return to UI #1, if no proceed to #4.
        const continueShoping = prompt(
            `Continue shopping? y/n`
        );

        // Handle cancellation, "no" and any other value the same as "NO"
        if (!continueShoping || continueShoping.toLocaleLowerCase() !== 'y') {
            break;
        }

        // otherwise return to UI #1
    }

    // Step 4. Ask for state shipped to.
    const stateAbbreviation = askUserForState();
    // Operation canceled
    if (stateAbbreviation === null) {
        return;
    }
    const shippingZone = getShippingZone(stateAbbreviation);


    // As there can be duplicates, I decided to gather all products together 
    const gatheredProductsInfo = gatherProductsInfo(purchasedProducts, purchasedProductsQty);

    // Step 5. Perform business calculations.
    const summary = performCalculations(shippingZone, gatheredProductsInfo);

    // Step 6. Display Invoice.
    displayInvoice(gatheredProductsInfo, stateAbbreviation, summary);
}

function askUserForState() {
    while (true) {
        const stateInput = prompt(
            `Please enter the two-letter state abbreviation.`
        );

        // Handle cancellation 
        if (stateInput === null) {
            alert("Operation canceled. Order not created.");
            return null;
        }

        // Step 4a. Ensure that user only enters a valid two letter state abbreviation.
        const stateAbbreviation = getStateAbbreviation(stateInput)
        if (!stateAbbreviation) {
            alert("Abbreviation input is not valid. Please try again");
            continue;
        }

        return stateAbbreviation;
    }
}

function getProductByUserInput(product) {
    const foundProduct = productNames.find((p) => p.toLowerCase() === product);
    return foundProduct;
}

function isProductQtyInteger(prodQty) {
    if (isNaN(prodQty)) {
        return false;
    }

    if (parseInt(prodQty) !== prodQty) {
        return false;
    }

    return true;
}

function getStateAbbreviation(input) {
    const upperInput = input.toUpperCase();
    return stateAbbreviations.find((abr) => abr === upperInput);
}

function getShippingZone(stateAbbreviation) {
    switch (stateAbbreviation) {
        // Zone 1
        case "ME":
        case "NH":
        case "VT":
        case "MA":
        case "CT":
        case "RI":
        case "NJ":
        case "NY":
            return 1;

        // Zone 2
        case "PA":
        case "MD":
        case "DE":
        case "OH":
        case "IN":
        case "KY":
        case "WV":
        case "VA":
        case "NC":
        case "SC":
            return 2;

        // Zone 3
        case "MN":
        case "WI":
        case "MI":
        case "IA":
        case "KS":
        case "IL":
        case "MO":
        case "TN":
        case "AL":
        case "GA":
        case "FL":
            return 3;

        // Zone 4
        case "ND":
        case "SD":
        case "NE":
        case "CO":
        case "OK":
        case "AR":
        case "MS":
        case "LA":
            return 4;

        // Zone 5
        case "WA":
        case "OR":
        case "ID":
        case "MT":
        case "WY":
        case "NV":
        case "CA":
        case "UT":
        case "AZ":
        case "NM":
        case "TX":
            return 5;

        // Zone 6
        case "AK":
        case "HI":
            return 6;
    }
}

function performCalculations(shippingZone, productsInfo) {
    let itemTotal = 0;
    for (let i = 0; i < productNames.length; i++) {
        const productName = productNames[i];
        const userProduct = productsInfo[productName]
        if (!userProduct) {
            continue;
        }
        const productQty = productsInfo[productName];
        itemTotal += productPrices[i] * productQty;
    }

    // use ternary operator for orders over $100 receive free shipping
    const shippingToState = (itemTotal > FREE_SHIPPING_AFTER) ? 0 : ZONE_TO_SHIPING_PRICE[shippingZone - 1];
    const subtotal = itemTotal + shippingToState;
    const tax = itemTotal * TAX_RATE;

    const invoiceTotal = subtotal + tax;

    return {
        itemTotal,
        shippingToState,
        subtotal,
        tax,
        invoiceTotal,
    }
}

function gatherProductsInfo(prods, qtys) {
    const items = {};
    for (let i = 0; i < prods.length; i++) {
        const prod = prods[i];
        const qty = qtys[i];
        if (items[prod]) {
            items[prod] += qty;
        } else {
            items[prod] = qty;
        }
    }
    return items;
}

function displayInvoice(productsInfo, stateAbbreviation, summary) {
    const itemTotalEl = document.getElementById('itemTotal')
    const stateEl = document.getElementById('state')
    const shippingEl = document.getElementById('shipping')
    const subtotalEl = document.getElementById('subtotal')
    const taxEl = document.getElementById('tax')
    const totalEl = document.getElementById('total')

    mainContainer.hidden = true;
    invoiceContainer.hidden = false;

    // Step 6b: Build item rows for the upper invoice section
    let itemRows = "";

    const userProducts = Object.keys(productsInfo)

    for (let i = 0; i < userProducts.length; i++) {
        const userProductName = userProducts[i];
        const userProductQty = productsInfo[userProductName];

        const idxInProductsList = productNames.indexOf(userProductName);
        const unitPrice = productPrices[idxInProductsList];
        const lineTotal = userProductQty * unitPrice;
        itemRows +=
            "<tr>" +
            "<td>" + userProductName + "</td>" +
            "<td>" + userProductQty + "</td>" +
            "<td class=\"right\">$" + unitPrice.toFixed(2) + "</td>" +
            "<td class=\"right\">$" + lineTotal.toFixed(2) + "</td>" +
            "</tr>";
    }

    purchasedItemsTable.innerHTML = itemRows;


    itemTotalEl.innerText = summary.itemTotal.toFixed(2);
    stateEl.innerText = stateAbbreviation;
    shippingEl.innerText = summary.shippingToState;
    subtotalEl.innerText = summary.subtotal.toFixed(2);
    taxEl.innerText = summary.tax.toFixed(2);
    totalEl.innerText = summary.invoiceTotal.toFixed(2);
}

function resetPage() {
    mainContainer.hidden = false;
    invoiceContainer.hidden = true;

    window.scrollTo(0, 0);
}
