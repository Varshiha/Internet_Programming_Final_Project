
function verifyUser() {
	user_id = document.querySelector("input[name='user_id']").value;
	user_name = document.querySelector("input[name='user_name']").value;
	pswd = document.querySelector("input[name='pswd']").value;

	if(user_id == "" || user_name == "" || pswd == ""){
		alert("Invalid credentials. Fields cannot be null.");
		clearInputBoxes();
		return;
	}

	var url = "json/profile_" + user_id + ".json"

	var xhttp = new XMLHttpRequest();
	
	xhttp.onreadystatechange = function() {
	 	
	 	if (this.readyState === 4) {
			if (this.status === 200) {
				var data = JSON.parse(this.responseText);
				
				if (data.user_id == user_id && data.username == user_name && data.password == pswd) {
					login(user_id, user_name, pswd);
				} 

				else {
					alert("Invalid credentials. Please retry.");
					clearInputBoxes();
				}
			} 
			else {
				alert("Invalid credentials. Please retry.");
				clearInputBoxes();
			}
		}
	};
	
	xhttp.open("GET", url, true);
	xhttp.send();
}

function login(user_id, user_name, pswd){
	var user = {};
	user.user_id = user_id;
	user.username = user_name;
	//user.password = pswd;
	user.token = generateToken();
	
	var jsonString = JSON.stringify(user);
	document.cookie = "user=" + jsonString;

	//console.log(document.cookie);

	window.location = "profile.html?user_id="+user_id;
}

function clearInputBoxes(){
	document.querySelector("input[name='user_id']").value = "";
	document.querySelector("input[name='user_name']").value = "";
	document.querySelector("input[name='pswd']").value = "";
}

function generateToken(){
	return Math.floor(Math.random() * 90000000) + 10000000;
}


