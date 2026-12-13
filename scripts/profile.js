$(document).ready(function(){
    loadProfile();
});

function loadProfile(){
    $.ajax({
        url:"json/profile_4444.json", type: "GET", dataType: "json",
        success: function(data){
            displayUserInfo(data);
            displayAccounts(data.bank_accounts);
        },
        error: function(){
            alert("Unable to load profile")
        }
    });
}

function displayUserInfo(data){
    $("#welcome").text("Welcome, " + data.username);
    $("#userId").text("User ID: " + data.user_id);
    $("#username").text("Username: " + data.username);
}

function displayAccounts(accounts){
    $("#accountBody").empty();
    for(var i = 0; i < accounts.length; i++){
        var account = accounts[i];
        var tr = $("<tr>");
        var td1 = $("<td>").text(account.bank_account_id);
        var td2 = $("<td>").text(account.account_type);
        var td3 = $("<td>").text("Pending");

        tr.append(td1);
        tr.append(td2);
        tr.append(td3);

        $("#accountBody").append(tr);
        loadBalance(account.bank_account_id, td3);
    }
}

function loadBalance(accountId, td){
    $.ajax({
        url:"json/transactions_" + accountId + ".json", type: "GET", dataType: "json",
        success: function(data){
            var transactions = data.transactions;
            var balance = data.opening_balance;

            if(transactions.length > 0){
                var last = transactions.length - 1;
                balance = transactions[last].account_balance;
            }
            td.text("$" + balance.toFixed(2));
        },
        error: function(){
            td.text("Unavailable");
        }
    });
}