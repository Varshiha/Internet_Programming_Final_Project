var balances = {};

$(document).ready(function(){
	loadProfile();

	 $("#transferForm").submit(function(event){
      	event.preventDefault();
        validateTransfer();
    });

});

function loadProfile(){
    $.ajax({
        url:"json/profile_4444.json", type: "GET", dataType: "json",
        success: function(data){
            displayAccounts(data.bank_accounts);
        },
        error: function(){
            alert("Unable to load profile")
        }
    });
}

function displayAccounts(accounts){
    for(var i = 0; i < accounts.length; i++){
        var account = accounts[i];
         var option = $("<option>");
         option.val(account.bank_account_id);
         option.text(account.bank_account_id + " - " + account.account_type);

        $("#fromAccount").append(option);
        $("#toAccount").append(option.clone());

        loadBalance(account.bank_account_id);

    }
}

function loadBalance(accountId){
    $.ajax({
        url:"json/transactions_" + accountId + ".json", type: "GET", dataType: "json",
        success: function(data){
        	var balance = data.opening_balance;
            var transactions = data.transactions;

            for(var i = 0; i < transactions.length; i++){
            	var transaction = transactions[i];

            	if(transaction.transaction_type == "deposit"){
            		balance += transaction.amount;
            	}else if(transaction.transaction_type == "withdrawal"){
            		balance -= transaction.amount;
            	}
            }
            
            balances[accountId] = balance;
            console.log(balances);
        },
        error: function(){
             alert("Unable to load account balance");
        }
    });
}

function validateTransfer(){
	var fromAccount = $("#fromAccount").val();
	var toAccount = $("#toAccount").val();
	var amount = parseFloat($("#amount").val());
	if(fromAccount == "" || toAccount == ""){
		alert("Please select both accounts");
		return;
	}

	if(fromAccount == toAccount){
		alert("Cannot transfer to the same account");
		return;
	}

	if(isNaN(amount) || amount <= 0){
		alert("Please enter a valid amount");
		return;
	}

	 if(balances[fromAccount] === undefined ||
       balances[toAccount] === undefined){
        alert("Account balances are not available");
        return;
    }

    if(amount > balances[fromAccount]){
        alert("Insufficient funds");
        return;
    }

    
    calculateTransfer(fromAccount, toAccount, amount);
}

function calculateTransfer(fromAccount, toAccount, amount){
	balances[fromAccount] -= amount;
	balances[toAccount] += amount;
	var confirmationCode = generateConfirmationCode();

	window.location = "transfer_confirmation.html?" +
        "fromAccount=" + fromAccount +
        "&toAccount=" + toAccount +
        "&fromBalance=" + balances[fromAccount].toFixed(2) +
        "&toBalance=" + balances[toAccount].toFixed(2) +
        "&confirmationCode=" + confirmationCode;


    alert("Transfer successful!");
}

function generateConfirmationCode(){
    return Math.floor(Math.random() * 9000) + 1000;
}

