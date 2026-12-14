
function loadPage() {
	var loggedIn = getLoggedInUser();
	if (!loggedIn || !loggedIn.user_id) {
		alert("No logged-in user found.");
		return;
	}

	var currentUrl = window.location.href;
	var account_id = currentUrl.split("=")[1];
	var url = "json/transactions_" + account_id + ".json";

	getUserById(loggedIn.user_id, function (fullUser) {
		if (!fullUser) {
			return;
		}

		$.ajax({
			method: "GET",
			url: url,
			dataType: "json"
		})
		.done(function (data) {
			loadAccountDetails(fullUser, data);
			// loadTransactions(data);
		})
		.fail(function () {
			alert("Account and transaction details unavailable.");
		});
	});
}


function loadAccountDetails(user, data){
	var account = getBankAccount(user, data.bank_account_id);

	if (!account) {
		$("#account_type").html("Unknown Account");
		$("#account_id").html(data.bank_account_id);
		$("#account_balance").html("N/A");
		return;
	}

	var type = account.account_type.charAt(0).toUpperCase() + account.account_type.slice(1);
	var balance = calculateBalance(data.opening_balance, data.transactions);
	

	$("#account_type").html(type + " Account");
	$("#account_id").html(account.bank_account_id);
	$("#account_balance").html("$" + Number(balance).toFixed(2));
}

function loadTransactions(data){
	
}

function generateRows(){

}

function getBankAccount(user, account_id) {

	/*if (!user || !Array.isArray(user.bank_accounts)) {
		
		return null;
	}*/


	if (!user ){
		console.log("user is problem");
		return null;
	}
	else if(!Array.isArray(user.bank_accounts)) {
		console.log("bank_accounts is problem");
		return null;
	}

	var accounts = user.bank_accounts;

	for (var i = 0; i < accounts.length; i++) {
		if (accounts[i].bank_account_id == account_id) {
			return accounts[i];
		}
	}

	return null;
}
