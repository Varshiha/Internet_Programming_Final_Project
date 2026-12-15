$(document).ready(function(){
	loadPage();
});

function loadPage() {
	var loggedIn = getLoggedInUser();
	if (!loggedIn || !loggedIn.user_id) {
		alert("No logged-in user found.");
        window.location = "login.html";
		return;
	}

	var currentUrl = window.location.href;
	var account_id = currentUrl.split("=")[1];

	getUserById(loggedIn.user_id, function (fullUser) {
		if (!fullUser) {
			return;
		}

		if(!getBankAccount(fullUser, account_id)){
			alert("Invalid account");
			window.location = "profile.html";
			return;
		}
	getTransactions(account_id, function(data){
		if(data == null){
			return;
		}
		loadAccountDetails(fullUser, data);
		loadTransactions(data);

		/*$("select").on("change", function () {
				loadTransactions(data);
			});*/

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
	$("#transferLink").attr("href", "transfer.html?account_id=" + account.bank_account_id);
}

function loadTransactions(data) {
	var tableBody = $("tbody");
	tableBody.empty();

	if (!data || !Array.isArray(data.transactions)) {
		return;
	}

	//var sortOrder = $("select").val();

	
	var sortedTransactions = data.transactions.slice().sort(function (a, b) {
		return b.transaction_date.localeCompare(a.transaction_date);
	});

	var newest20 = sortedTransactions.slice(0, 20);
	var olderTransactions = sortedTransactions.slice(20);

	// Balance before 20 new transactions
	var baseBalance = calculateBalance(data.opening_balance, olderTransactions);

	/*if (sortOrder === "oldest") {
		var ascending20 = newest20.slice().sort(function (a, b) {
			return a.transaction_date.localeCompare(b.transaction_date);
		});

		var runningBalance = baseBalance;

		for (var i = 0; i < ascending20.length; i++) {
			var t = ascending20[i];
			var amount = Number(t.amount);

			if (t.transaction_type === "deposit") {
				runningBalance += amount;
			} else if (t.transaction_type === "withdrawal") {
				runningBalance -= amount;
			}

			tableBody.append(generateRow(t, runningBalance));
		}
	} 

	else {*/
		
		var runningBalance = calculateBalance(baseBalance, newest20);

		for (var i = 0; i < newest20.length; i++) {
			var t = newest20[i];
			var amount = Number(t.amount);

			tableBody.append(generateRow(t, runningBalance));

			if (t.transaction_type === "deposit") {
				runningBalance -= amount;
			} else if (t.transaction_type === "withdrawal") {
				runningBalance += amount;
			}
		}
	//}

	$("#dateButton").off("click").on("click", function () {
		var fromDate = $("#fromDate").val();
		var toDate = $("#toDate").val();

		if (!fromDate || !toDate) {
			alert("Dates must not be null");
			return;
		}
		if (fromDate > toDate) {
			alert("From date must be before To date");
			return;
		}

		tableBody.empty();

		var runningBalance = calculateBalance(data.opening_balance, sortedTransactions);

		for (var i = 0; i < sortedTransactions.length; i++) {
			var t = sortedTransactions[i];
			var trDate = t.transaction_date;
			var amount = Number(t.amount);

			if (trDate >= fromDate && trDate <= toDate) {
				tableBody.append(generateRow(t, runningBalance));
			}

			if (t.transaction_type === "deposit") {
				runningBalance -= amount;
			} else if (t.transaction_type === "withdrawal") {
				runningBalance += amount;
			}
		}
	});
}

function generateRow(transaction, updatedBalance){
	var row = $("<tr/>");
	row.append($("<td/>").html(transaction.transaction_date));
	row.append($("<td/>").html(transaction.transaction_type));
	row.append($("<td/>").text(transaction.description));
	row.append($("<td/>").html("$" + Number(transaction.amount).toFixed(2)));
	row.append($("<td/>").html("$" + Number(updatedBalance).toFixed(2)));

	return row;
}

function getBankAccount(user, account_id) {

	if (!user || !Array.isArray(user.bank_accounts)) {
		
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




