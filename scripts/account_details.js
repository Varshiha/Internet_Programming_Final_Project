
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
			loadTransactions(data);
			$("select").on("change", function () {
				loadTransactions(data);
			});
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

function loadTransactions(data) {
	var tableBody = $("tbody");
	tableBody.empty();

	if (!data || !Array.isArray(data.transactions)) {
		return;
	}

	var sortOrder = $("select").val();

	var sortedTransactions = data.transactions.slice().sort(function (a, b) {
		return b.transaction_date.localeCompare(a.transaction_date);
	});
	var newestSortedTransactions = sortedTransactions.slice(0, 20);

	if (sortOrder === "oldest") {
		newestSortedTransactions.sort(function (a, b) {
			return a.transaction_date.localeCompare(b.transaction_date);
		});
	} else {
		newestSortedTransactions.sort(function (a, b) {
			return b.transaction_date.localeCompare(a.transaction_date);
		});
	}

	var runningBalance = Number(data.opening_balance);

	for (var i = 0; i < newestSortedTransactions.length; i++) {
		var t = newestSortedTransactions[i];
		var amount = Number(t.amount);

		if (t.transaction_type === "deposit") {
			runningBalance += amount;
		} else if (t.transaction_type === "withdrawal") {
			runningBalance -= amount;
		}

		tableBody.append(generateRow(t, runningBalance));
	}
}

function generateRow(transaction, updatedBalance){
	var row = $("<tr/>");
	row.append($("<td/>").html(transaction.transaction_date));
	row.append($("<td/>").html(transaction.transaction_type));
	row.append($("<td/>").html(transaction.description));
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


