function getLoggedInUser(){
	var cookies = document.cookie.split(";");

	for(var i = 0; i < cookies.length; i++){
		var cookie = cookies[i].trim();

		if(cookie.startsWith("user=")){
			try{
				var user = JSON.parse(cookie.substring(5));

				if(user == null || !user.user_id || !user.token){
					return null;
				}

				return user;
			}catch(error){
				return null;
			}
		}
	}
	return null;
}

function calculateBalance(openingBalance, transactions){
	var balance = openingBalance;

	for(var i = 0; i < transactions.length; i++){
        var transaction = transactions[i];

		if(transaction.transaction_type == "deposit"){
            balance += transaction.amount;
        }else if(transaction.transaction_type == "withdrawal"){
            balance -= transaction.amount;
        }
    }

    return balance;
}

function getUserById(user_id, callback) {
	var url = "json/profile_" + user_id + ".json";

	$.ajax({
		method: "GET",
		url: url,
		dataType: "json"
	})
	.done(function (data) {
		callback(data);
	})
	.fail(function () {
		alert("User profile unavailable.");
		callback(null);
	});
}

function logout(){
	document.cookie = "user=; max-age=0";
	window.location = "login.html";
}

function saveTransactions(accountId, data){
	var key = "transactions_" + accountId;
	localStorage.setItem(key, JSON.stringify(data));
}

function getTransactions(accountId, callback){
	var key = "transactions_" + accountId;
	var storedTransactions = localStorage.getItem(key);
	if(storedTransactions != null){
		callback(JSON.parse(storedTransactions));
		return;
	}
	var url = "json/transactions_" + accountId + ".json";

	$.ajax({
		method:"GET",
		url: url,
		dataType: "json"
	}).done(function(data){
		callback(data);
	})
	.fail(function(){
		alert("Unable to load transactions");
		callback(null);
	});

}