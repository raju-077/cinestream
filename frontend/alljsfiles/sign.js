function clearpassword(passwordaddress,confirmaddress){
    passwordaddress.value = "";
    confirmaddress.value = "";
}
document.getElementById("first-form").addEventListener("submit",async (event)=>{
     event.preventDefault();
     const errormsg = document.getElementById("error-msg");
     errormsg.textContent = "";
     const email =  document.getElementById("email").value;
     const passwordaddress = document.getElementById("password");
     const confirmaddress = document.getElementById("confirmpassword");
     const password = passwordaddress.value.trim();
     const confirm = confirmaddress.value.trim();
     const passwordRegex =  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    if (!passwordRegex.test(password)) {
        clearpassword(passwordaddress,confirmaddress);
        errormsg.textContent = "Password must have uppercase, lowercase, number, special character & minimum 8 characters";
        return;
    }
     if(password!==confirm){
        clearpassword(passwordaddress,confirmaddress);
        errormsg.textContent = "Passwords do not match";
         return;
     }
     try{
        const res = await fetch("/register",{
            method : "post",
            headers: {
                "Content-Type": "application/json"   
            },
            body : JSON.stringify({
                email : email,
                password : password
            })
        });
        const result = await res.json();
        if(res.ok){
            alert(result.message);
            window.location.href = "/login.html";
        }else{
            alert(result.message);
        }
     }catch(err){
         alert("some error occured");
     }
});