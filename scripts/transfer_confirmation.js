$(document).ready(function(){
	displayConfirmation();
});

function displayConfirmation(){
	var user = getLoggedInUser();
    if(user == null){
        window.location = "login.html";
        return;
    }

    var params = new URLSearchParams(window.location.search);
    var from = params.get("fromAccount");
    var to = params.get("toAccount");
    var fromBalance = params.get("fromBalance");
    var toBalance = params.get("toBalance");
    var confirmationCode = params.get("confirmationCode");
    var date = params.get("transferDate");
    var description = params.get("description");

    if(!from || !to || !fromBalance ||!toBalance ||!confirmationCode){
    	window.location = "transfer.html"
    	return;
    }

    $("#fromAccount").text("Account ID: " + from);
    $("#toAccount").text("Account ID: " + to);
    $("#fromBalance").text("New Balance of : $" + fromBalance);
    $("#toBalance").text("New Balance of : $" + toBalance);
    $("#confirmationCode").text("Confirmation Code: " + confirmationCode);
    $("#transferDate").text("Transfer Date: " + date);
    if(description != null && description != ""){
        $("#description").text("Description: " + description);
    }
    
    loadAccountTypes(user.user_id, from, to);
}

function loadAccountTypes(userId, from, to){
	var url = "json/profile_" + userId + ".json";

    $.ajax({
        method: "GET",
        url: url,
        dataType: "json"
    })
    .done(function(data){
        var accounts = data.bank_accounts;

        for(var i = 0; i < accounts.length; i++){
        	var account = accounts[i];
        	if(account.bank_account_id == from){
        		$("#fromType").text("Account Type: " + account.account_type);
        	}
        	if(account.bank_account_id == to){
        		$("#toType").text("Account Type: " + account.account_type);
        	}
        }
    })
    .fail(function(){
        alert("Unable to load profile");
    });
}

