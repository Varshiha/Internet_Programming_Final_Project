var balances = {};
var accountTransactions = {};
$(document).ready(function(){
    loadProfile();
    var today = new Date();
    $("#transferDate").val(today.toLocaleDateString("en-CA"));

    $("#transferForm").submit(function(event){
        event.preventDefault();
        validateTransfer();
    });
});

function loadProfile(){
    var user = getLoggedInUser();
    if(user == null){
        window.location = "login.html";
        return;
    }
    var userId = user.user_id;
    var url = "json/profile_" + userId + ".json";

    $.ajax({
        method: "GET",
        url: url,
        dataType: "json"
    })
    .done(function(data){
        displayAccounts(data.bank_accounts);
        preselectAccount();
    })
    .fail(function(){
        alert("Unable to load transfer page");
    });
}

function displayAccounts(accounts){
    for(var i = 0; i < accounts.length; i++){
        var account = accounts[i];
        var option = $("<option>");
        option.val(account.bank_account_id);
        option.html(account.bank_account_id + " - " + account.account_type)

        $("#fromAccount").append(option);
        $("#toAccount").append(option.clone());
        loadBalance(account.bank_account_id);
    }
}

function loadBalance(accountId){
    getTransactions(accountId, function(data){
        if(data == null){
            return;
        }

        accountTransactions[accountId] = data;
        var balance = calculateBalance(data.opening_balance, data.transactions);
        balances[accountId] = balance;

    });
}

function preselectAccount(){
    var params = new URLSearchParams(window.location.search);
    var accountId = params.get("account_id");

    if(accountId != null){
        $("#fromAccount").val(accountId);
    }
}

function validateTransfer(){
    var from = $("#fromAccount").val();
    var to = $("#toAccount").val();
    var amount = parseFloat($("#amount").val());
    var date = $("#transferDate").val();
    var description = $("#description").val();

    if(from == null || to == null || from == "" || to == ""){
        alert("Please select both accounts");
        return;
    }

    if(from == to){
        alert("Cannot transfer to the same account");
        return;
    }

    if(isNaN(amount) || amount <= 0){
        alert("Please enter a valid amount");
        return;
    }

    if(balances[from] == undefined || balances[to] == undefined){
        alert("Account balances are unavailable");
        return;
    }

    if(amount > balances[from]){
        alert("Insufficient funds");
        return;
    }
    calculateTransfer(from, to, amount, date, description);
}

function calculateTransfer(from, to, amount, date, description){
    var withdrawal = {
        transaction_id: "TXN" + Date.now() + "W",
        transaction_date: date,
        transaction_type: "withdrawal",
        description: description,
        amount: amount,
        currency: accountTransactions[from].currency
    };

    var deposit = {
        transaction_id: "TXN" + Date.now() + "D",
        transaction_date: date,
        transaction_type: "deposit",
        description: description,
        amount: amount,
        currency: accountTransactions[to].currency
    };

    accountTransactions[from].transactions.push(withdrawal);
    accountTransactions[to].transactions.push(deposit);

    saveTransactions(from, accountTransactions[from]);
    saveTransactions(to, accountTransactions[to]);


    balances[from] -= amount;
    balances[to] += amount;
    var confirmationCode = generateConfirmationCode();

    window.location = "transfer_confirmation.html?" +
        "fromAccount=" + from +
        "&toAccount=" + to +
        "&fromBalance=" + balances[from].toFixed(2) +
        "&toBalance=" + balances[to].toFixed(2) +
        "&confirmationCode=" + confirmationCode +
        "&transferDate=" + date +
        "&description=" + encodeURIComponent(description);
}

function generateConfirmationCode(){
    return Math.floor(Math.random() * 9000) + 1000;
}