$(document).ready(function(){
    loadProfile();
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
        displayUserInfo(data);
        displayAccounts(data.bank_accounts);
    })
    .fail(function(){
        alert("Unable to load profile");
    });
}

function displayUserInfo(data){
    $("#welcome").html("Welcome, " + data.username);
    $("#userId").html("User ID: " + data.user_id);
    $("#username").html("Username: " + data.username);
}

function generateRow(account){
    var row = $("<tr/>");

    var link = $("<a>");
    link.attr("href", "account_details.html?account_id=" + account.bank_account_id);
    link.html(account.bank_account_id);

    row.append($("<td>").append(link));
    row.append($("<td>").html(account.account_type));

    var balanceCell = $("<td>").html("Pending");
    row.append(balanceCell);
    loadBalance(account.bank_account_id, balanceCell);

    return row;
}

function displayAccounts(accounts){
    var tableBody = $("#accountBody");
    tableBody.empty();

    for(var i = 0; i < accounts.length; i++){
        tableBody.append(generateRow(accounts[i]));
    }
}

function loadBalance(accountId, balanceCell){
    var url = "json/transactions_" + accountId + ".json";
    $.ajax({
        method: "GET",
        url: url,
        dataType: "json"
    })
    .done(function(data){
        var balance = calculateBalance(data.opening_balance, data.transactions);
        balanceCell.html("$" + balance.toFixed(2));
    })
    .fail(function(){
        balanceCell.html("Unavailable");
    });

}